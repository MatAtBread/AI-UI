import { DEBUG, console } from "./debug.js";
import { deferred, isObjectLike, isPromiseLike } from "./deferred.js";
import { isFeeding, startFeed, stopFeed, endFeed } from "./feeds.js";
export const Iterability = Symbol("Iterability");
// NB: This also (incorrectly) passes sync iterators, as the protocol names are the same
function isAsyncIterator(o) {
    return isObjectLike(o) && 'next' in o && typeof o?.next === 'function';
}
function isAsyncIterable(o) {
    return isObjectLike(o) && (Symbol.asyncIterator in o) && typeof o[Symbol.asyncIterator] === 'function';
}
export function isAsyncIter(o) {
    return isAsyncIterable(o) || isAsyncIterator(o);
}
export function asyncIterator(o) {
    if (isAsyncIterable(o))
        return o[Symbol.asyncIterator]();
    if (isAsyncIterator(o))
        return o;
    throw new Error("Not an async provider");
}
export const asyncExtras = {
    filterMap(fn, initialValue = Ignore) {
        return filterMap(this, fn, initialValue);
    },
    map,
    filter,
    unique,
    waitFor,
    multi,
    initially,
    consume,
    merge(...m) {
        return merge(this, ...m);
    },
    combine(others, opts = {}) {
        const sources = Object.assign({ '_this': this }, others);
        return combine(sources, opts);
    }
};
const extraKeys = [...Object.getOwnPropertySymbols(asyncExtras), ...Object.keys(asyncExtras)];
// Like Object.assign, but the assigned properties are not enumerable
const iteratorCallSite = Symbol("IteratorCallSite");
function assignHidden(d, s) {
    const keys = [...Object.getOwnPropertyNames(s), ...Object.getOwnPropertySymbols(s)];
    for (const k of keys) {
        Object.defineProperty(d, k, { ...Object.getOwnPropertyDescriptor(s, k), enumerable: false });
    }
    if (DEBUG) {
        if (!(iteratorCallSite in d))
            Object.defineProperty(d, iteratorCallSite, { value: new Error().stack });
    }
    return d;
}
const _pending = Symbol('pending');
const _items = Symbol('items');
function internalQueueIteratableIterator(stop = () => { }) {
    const q = {
        [_pending]: [],
        [_items]: [],
        [Symbol.asyncIterator]() {
            return q;
        },
        next() {
            if (q[_items]?.length) {
                return Promise.resolve(q[_items].shift());
            }
            if (!q[_pending])
                return Promise.resolve({ done: true, value: undefined });
            const value = deferred();
            // We install a catch handler as the promise might legitimately reject before anything waits for it,
            // and this suppresses the uncaught exception warning.
            value.catch(ex => { });
            q[_pending].unshift(value);
            return value;
        },
        return(v) {
            const value = { done: true, value: undefined };
            if (q[_pending]) {
                try {
                    stop();
                }
                catch (ex) { }
                while (q[_pending].length)
                    q[_pending].pop().resolve(value);
                q[_items] = q[_pending] = null;
            }
            return Promise.resolve(value);
        },
        throw(...args) {
            const value = { done: true, value: args[0] };
            if (q[_pending]) {
                try {
                    stop();
                }
                catch (ex) { }
                while (q[_pending].length)
                    q[_pending].pop().reject(value.value);
                q[_items] = q[_pending] = null;
            }
            return Promise.resolve(value);
        },
        get length() {
            if (!q[_items])
                return -1; // The queue has no consumers and has terminated.
            return q[_items].length;
        },
        push(value) {
            if (!q[_pending])
                return false;
            if (q[_pending].length) {
                q[_pending].pop().resolve({ done: false, value });
            }
            else {
                if (!q[_items]) {
                    console.log('Discarding queue push as there are no consumers');
                }
                else {
                    q[_items].push({ done: false, value });
                }
            }
            return true;
        }
    };
    return withHelpers(q);
}
const _inflight = Symbol('inflight');
const _queued = Symbol('queued');
function internalDebounceQueueIteratableIterator(stop = () => { }, backlog = 'distinct') {
    const q = internalQueueIteratableIterator(stop);
    q[_inflight] = new Set();
    // An index of the values in q[_items], so de-duplication doesn't need to scan the queue.
    // NaN is never added, as `NaN !== NaN`, so NaNs are never de-duplicated (as with the original `===` scan)
    q[_queued] = new Set();
    const next = q.next;
    q.next = function () {
        if (q[_items]?.length)
            q[_queued].delete(q[_items][0].value);
        return next();
    };
    q.push = function (value) {
        if (!q[_pending])
            return false;
        // Debounce
        if (q[_inflight].has(value))
            return true;
        if (q[_pending].length) {
            q[_inflight].add(value);
            const p = q[_pending].pop();
            p.finally(() => q[_inflight].delete(value));
            p.resolve({ done: false, value });
        }
        else {
            if (!q[_items]) {
                console.log('Discarding queue push as there are no consumers');
            }
            else if (backlog === 'latest') {
                q[_items].length = 0;
                q[_queued].clear();
                q[_items].push({ done: false, value });
                if (value === value)
                    q[_queued].add(value);
            }
            else if (value !== value || !q[_queued].has(value)) {
                q[_items].push({ done: false, value });
                if (value === value)
                    q[_queued].add(value);
            }
        }
        return true;
    };
    return q;
}
// Re-export to hide the internals
export const queueIteratableIterator = internalQueueIteratableIterator;
export const debounceQueueIteratableIterator = internalDebounceQueueIteratableIterator;
/* Define a "iterable property" on `obj`.
   This is a property that holds a boxed (within an Object() call) value, and is also an AsyncIterableIterator. which
   yields when the property is set.
   This routine creates the getter/setter for the specified property, and manages the aassociated async iterator.
*/
const _proxiedAsyncIterator = Symbol('_proxiedAsyncIterator');
export function defineIterableProperty(obj, name, v, backlog = 'distinct', latestAssignmentWins = false) {
    // The queue of assigned values, and the multi-consumer iterable that reads it. We don't create these until
    // a value is assigned or a consumer starts iterating. When the last consumer leaves, `multi` closes the queue
    // to release it, so we create a new pair for the next assignment or consumer.
    let queue;
    let consumers;
    function source() {
        if (!queue || queue.length < 0 /* closed */) {
            queue = debounceQueueIteratableIterator(undefined, backlog);
            consumers = queue.multi();
        }
        return consumers;
    }
    const push = (v) => (source(), queue.push(v));
    // The helpers (map, filter...) only invoke [Symbol.asyncIterator] when they are themselves iterated,
    // so nothing is created by a property that is never consumed
    const extras = { [Symbol.asyncIterator]() { return source()[Symbol.asyncIterator](); } };
    extraKeys.forEach((k) => // @ts-ignore
     extras[k] = asyncExtras[k]);
    if (typeof v === 'object' && v && Iterability in v && v[Iterability] === 'shallow') {
        extras[Iterability] = v[Iterability];
    }
    let a = box(v, extras);
    let piped = undefined;
    Object.defineProperty(obj, name, {
        get() { return a; },
        set(v) {
            if (v !== a) {
                if (isAsyncIterable(v)) {
                    // Assigning multiple async iterators to a single iterable is probably a
                    // bad idea from a reasoning point of view, and multiple implementations
                    // are possible:
                    //  * merge?
                    //  * ignore subsequent assignments?
                    //  * terminate the first then consume the second?
                    // The solution here (one of many possibilities) is the letter: only to allow
                    // most recent assignment to work, terminating any preceeding iterator when it next
                    // yields and finds this consumer has been re-assigned.
                    // If the iterator has been reassigned with no change, just ignore it, as we're already consuming it
                    if (piped === v)
                        return;
                    piped = v;
                    // With latestAssignmentWins (#64), this also stops a stream assigned to this property as an attribute
                    // (unless it's a value from that stream)
                    const feed = latestAssignmentWins && !isFeeding() ? { source: v, stop() { if (piped === v)
                            piped = undefined; } } : undefined;
                    if (feed)
                        startFeed(obj, name, feed);
                    let stack = DEBUG ? new Error() : undefined;
                    if (DEBUG)
                        console.info(new Error(`Iterable "${name.toString()}" has been assigned to consume another iterator. Did you mean to declare it?`));
                    consume.call(v, y => {
                        if (v !== piped) {
                            // We're being piped from something else. We want to stop that one and get piped from this one
                            throw new Error(`Piped iterable "${name.toString()}" has been replaced by another iterator`, { cause: stack });
                        }
                        push(y?.valueOf());
                    }).catch(ex => console.info(ex))
                        .finally(() => {
                        if (v === piped)
                            piped = undefined;
                        if (feed)
                            endFeed(obj, name, feed);
                    });
                    // Early return as we're going to pipe values in later
                    return;
                }
                else {
                    if (latestAssignmentWins) {
                        // Stop any stream feeding this property, unless this value is from that stream (#64)
                        if (!isFeeding())
                            stopFeed(obj, name);
                    }
                    else if (piped && DEBUG) {
                        console.log(`Iterable "${name.toString()}" is already piped from another iterator, and might be overrwitten later`);
                    }
                    a = box(v, extras);
                }
            }
            push(v?.valueOf());
        },
        enumerable: true
    });
    return obj;
    function box(a, pds) {
        if (a === null || a === undefined) {
            return assignHidden(Object.create(null, {
                valueOf: { value() { return a; }, writable: true, configurable: true },
                toJSON: { value() { return a; }, writable: true, configurable: true }
            }), pds);
        }
        switch (typeof a) {
            case 'bigint':
            case 'boolean':
            case 'number':
            case 'string':
                // Boxes types, including BigInt
                return assignHidden(Object(a), Object.assign(pds, {
                    toJSON() { return a.valueOf(); }
                }));
            case 'function':
            case 'object':
                // We box objects by creating a Proxy for the object that pushes on get/set/delete, and maps the supplied async iterator to push the specified key
                // The proxies are recursive, so that if an object contains objects, they too are proxied. Objects containing primitives remain proxied to
                // handle the get/set/selete in place of the usual primitive boxing via Object(primitiveValue)
                // @ts-ignore
                return boxObject(a, pds);
        }
        throw new TypeError('Iterable properties cannot be of type "' + typeof a + '"');
    }
    function isProxiedAsyncIterator(o) {
        return isObjectLike(o) && _proxiedAsyncIterator in o;
    }
    function destructure(o, path) {
        const fields = path.split('.').slice(1);
        for (let i = 0; i < fields.length && ((o = o?.[fields[i]]) !== undefined); i++)
            ;
        return o;
    }
    function boxObject(a, pds) {
        let withPath;
        let withoutPath;
        return new Proxy(a, handler());
        function handler(path = '') {
            return {
                // A boxed object has its own keys, and the keys of an AsyncExtraIterable
                has(target, key) {
                    return key === _proxiedAsyncIterator || key === Symbol.toPrimitive || key in target || key in pds;
                },
                // When a key is set in the target, push the change
                set(target, key, value, receiver) {
                    if (Object.hasOwn(pds, key)) {
                        throw new Error(`Cannot set ${name.toString()}${path}.${key.toString()} as it is part of asyncIterator`);
                    }
                    if (Reflect.get(target, key, receiver) !== value) {
                        push({ [_proxiedAsyncIterator]: { a, path } });
                    }
                    return Reflect.set(target, key, value, receiver);
                },
                deleteProperty(target, key) {
                    if (Reflect.deleteProperty(target, key)) {
                        push({ [_proxiedAsyncIterator]: { a, path } });
                        return true;
                    }
                    return false;
                },
                // When getting the value of a boxed object member, prefer asyncExtraIterable over target keys
                get(target, key, receiver) {
                    // If the key is an asyncExtraIterable member, create the mapped queue to generate it
                    if (Object.hasOwn(pds, key)) {
                        if (!path.length) {
                            withoutPath ?? (withoutPath = filterMap(pds, o => isProxiedAsyncIterator(o) ? o[_proxiedAsyncIterator].a : o));
                            return withoutPath[key];
                        }
                        else {
                            withPath ?? (withPath = filterMap(pds, o => isProxiedAsyncIterator(o) ? o[_proxiedAsyncIterator] : { a: o, path: null }));
                            let ai = filterMap(withPath, (o, p) => {
                                const v = destructure(o.a, path);
                                return p !== v || o.path === null || o.path.startsWith(path) ? v : Ignore;
                            }, Ignore, destructure(a, path));
                            return ai[key];
                        }
                    }
                    // If the key is a target property, create the proxy to handle it
                    if (key === 'valueOf' || (key === 'toJSON' && !('toJSON' in target)))
                        return () => destructure(a, path);
                    if (key === Symbol.toPrimitive) {
                        // Special case, since Symbol.toPrimitive is in ha(), we need to implement it
                        return function (hint) {
                            if (Reflect.has(target, key))
                                return Reflect.get(target, key, target).call(target, hint);
                            if (hint === 'string')
                                return target.toString();
                            if (hint === 'number')
                                return Number(target);
                            return target.valueOf();
                        };
                    }
                    if (typeof key === 'string') {
                        if ((!(key in target) || Object.hasOwn(target, key)) && !(Iterability in target && target[Iterability] === 'shallow')) {
                            const field = Reflect.get(target, key, receiver);
                            return (typeof field === 'function') || isAsyncIter(field)
                                ? field
                                : new Proxy(Object(field), handler(path + '.' + key));
                        }
                    }
                    // This is a symbolic entry, or a prototypical value (since it's in the target, but not a target property)
                    return Reflect.get(target, key, receiver);
                }
            };
        }
    }
}
/* A keyed set of promises, from which the next settled entry can be taken. It replaces repeatedly calling
  `Promise.race(map.values())`, which attaches a new reaction to every pending promise on every call, so
  a promise that stays pending while others settle accumulates reactions (and memory) without limit.
  Here each promise has exactly one reaction. Entries settle in the order they settled, and an entry
  that is deleted or replaced before it is taken is never returned.
*/
function settledQueue() {
    const pending = new Map();
    const settled = [];
    let wake;
    function settle(key, promise, ok, value) {
        if (pending.get(key) === promise) {
            settled.push({ key, promise, ok, value });
            const w = wake;
            wake = undefined;
            w?.resolve();
        }
    }
    // Resolve with the next entry to settle, or reject if it rejected, as Promise.race() would
    function next() {
        while (settled.length) {
            const s = settled.shift();
            if (pending.get(s.key) === s.promise)
                return s.ok ? Promise.resolve({ key: s.key, value: s.value }) : Promise.reject(s.value);
        }
        wake ?? (wake = deferred());
        return wake.then(next);
    }
    return {
        next,
        get size() { return pending.size; },
        has(key) { return pending.has(key); },
        delete(key) { return pending.delete(key); },
        set(key, promise) {
            pending.set(key, promise);
            promise.then(v => settle(key, promise, true, v), x => settle(key, promise, false, x));
        }
    };
}
export const merge = (...ai) => {
    const it = new Map();
    const promises = settledQueue();
    let init = () => {
        init = () => { };
        for (let n = 0; n < ai.length; n++) {
            const a = ai[n];
            const iter = Symbol.asyncIterator in a ? a[Symbol.asyncIterator]() : a;
            it.set(n, iter);
            promises.set(n, iter.next());
        }
    };
    const results = new Array(ai.length);
    const merged = {
        [Symbol.asyncIterator]() {
            return {
                __proto__: merged,
                next() {
                    init();
                    return promises.size
                        ? promises.next().then(({ key, value: result }) => {
                            if (result.done) {
                                promises.delete(key);
                                it.delete(key);
                                results[key] = result.value;
                                return this.next();
                            }
                            else {
                                promises.set(key, it.has(key)
                                    ? Promise.resolve(it.get(key).next()).catch(ex => ({ done: true, value: ex }))
                                    : Promise.resolve({ done: true, value: undefined }));
                                return result;
                            }
                        }).catch(ex => {
                            // `ex` is the underlying async iteration exception
                            return this.throw(ex); // ?? Promise.reject({ done: true as const, value: new Error("Iterator merge exception") });
                        })
                        : Promise.resolve({ done: true, value: results });
                },
                async return(r) {
                    for (const key of it.keys()) {
                        if (promises.has(key)) {
                            promises.delete(key);
                            results[key] = await it.get(key)?.return?.({ done: true, value: r }).then(v => v.value, ex => ex);
                        }
                    }
                    return { done: true, value: results };
                },
                async throw(ex) {
                    for (const key of it.keys()) {
                        if (promises.has(key)) {
                            promises.delete(key);
                            results[key] = await it.get(key)?.throw?.(ex).then(v => v.value, ex => ex);
                        }
                    }
                    // Because we've passed the exception on to all the sources, we're now done
                    return { done: true, value: results };
                }
            };
        }
    };
    return withHelpers(merged);
};
export const combine = (src, opts = {}) => {
    const accumulated = opts.initially ? opts.initially : {};
    const si = new Map();
    let pc; // Initialized lazily
    const ci = {
        [Symbol.asyncIterator]() {
            return {
                __proto__: ci,
                next() {
                    if (pc === undefined) {
                        pc = settledQueue();
                        for (const [k, sit] of Object.entries(src)) {
                            const source = sit[Symbol.asyncIterator]();
                            si.set(k, source);
                            pc.set(k, source.next());
                        }
                    }
                    return (function step() {
                        return pc.next().then(({ key: k, value: ir }) => {
                            if (ir.done) {
                                pc.delete(k);
                                si.delete(k);
                                if (!pc.size)
                                    return { done: true, value: undefined };
                                return step();
                            }
                            else {
                                accumulated[k] = ir.value;
                                pc.set(k, si.get(k).next());
                            }
                            if (opts.ignorePartial) {
                                if (Object.keys(accumulated).length < Object.keys(src).length)
                                    return step();
                            }
                            return { done: false, value: accumulated };
                        });
                    })();
                },
                return(v) {
                    for (const ai of si.values()) {
                        ai.return?.(v);
                    }
                    ;
                    return Promise.resolve({ done: true, value: v });
                },
                throw(ex) {
                    for (const ai of si.values())
                        ai.throw?.(ex);
                    return Promise.resolve({ done: true, value: ex });
                }
            };
        }
    };
    return withHelpers(ci);
};
/* By default, the helpers are added to each async iterable the library creates as own, non-enumerable
  properties, exactly as `iterableHelpers()` does for any other object. Calling `inheritHelpers(true)` makes
  the iterables subsequently created by the library (by the helpers, merge, combine and the queues) inherit
  the helpers from a shared prototype instead. This is quicker to create, but is visible to code that inspects
  objects (eg. `Object.getOwnPropertyNames()`, `Object.hasOwn()`, `Object.getPrototypeOf()`).
  `iterableHelpers()` always adds own properties, so it can still augment any object that implements the
  AsyncIterable interface. Boxed values of iterable properties are unaffected: giving each property its own
  prototype made reading them (the most frequent operation) up to 2.7x slower in V8.
*/
let helpersInherited = false;
let helpersPrototype;
export function inheritHelpers(inherit) {
    helpersInherited = inherit;
}
// Attach the helpers to an AsyncIterable created by this library
function withHelpers(ai) {
    if (!helpersInherited)
        return iterableHelpers(ai);
    const proto = helpersPrototype ?? (helpersPrototype = assignHidden(Object.create(Object.prototype), asyncExtras));
    Object.setPrototypeOf(ai, proto);
    if (DEBUG && !(iteratorCallSite in ai))
        Object.defineProperty(ai, iteratorCallSite, { value: new Error().stack });
    return ai;
}
function isExtraIterable(i) {
    return isAsyncIterable(i)
        && extraKeys.every(k => (k in i) && i[k] === asyncExtras[k]);
}
// Attach the pre-defined helpers onto an AsyncIterable and return the modified object correctly typed
export function iterableHelpers(ai) {
    if (!isExtraIterable(ai)) {
        assignHidden(ai, asyncExtras);
    }
    return ai;
}
export function generatorHelpers(g) {
    return function (...args) {
        const ai = g(...args);
        return iterableHelpers(ai);
    };
}
async function consume(f) {
    let last = undefined;
    for await (const u of this) {
        last = f?.(u);
    }
    await last;
}
/* A general filter & mapper that can handle exceptions & returns */
export const Ignore = Symbol("Ignore");
export async function* once(v) {
    yield v;
}
function resolveSync(v, then, except) {
    if (isPromiseLike(v))
        return v.then(then, except);
    try {
        return then(v);
    }
    catch (ex) {
        return except(ex);
    }
}
export function filterMap(source, fn, initialValue = Ignore, initialPrev = Ignore) {
    let fai = {
        [Symbol.asyncIterator]() {
            // Each iterator has its own source iterator and previous value, so (for example) two consumers of
            // `x.map(f)`, where `x` is a multi(), each receive every value, and `prev` is that of the consumer (#56)
            let ai;
            let prev = initialPrev;
            function done(v) {
                ai = null;
                prev = Ignore;
                return { done: true, value: v?.value };
            }
            return {
                __proto__: fai,
                next(...args) {
                    if (initialValue !== Ignore) {
                        if (isPromiseLike(initialValue)) {
                            const init = initialValue.then(value => ({ done: false, value }));
                            initialValue = Ignore;
                            return init;
                        }
                        else {
                            const init = Promise.resolve({ done: false, value: initialValue });
                            initialValue = Ignore;
                            return init;
                        }
                    }
                    return new Promise(function step(resolve, reject) {
                        if (!ai)
                            ai = source[Symbol.asyncIterator]();
                        ai.next(...args).then(p => p.done
                            ? (prev = Ignore, resolve(p))
                            : resolveSync(fn(p.value, prev), f => f === Ignore
                                ? step(resolve, reject)
                                : resolve({ done: false, value: prev = f }), ex => {
                                prev = Ignore; // Remove reference for GC
                                // The filter function failed. We check ai here as it might have been terminated already
                                const sourceResponse = ai?.throw?.(ex) ?? ai?.return?.(ex);
                                // Terminate the source (ai) and consumer (reject)
                                if (isPromiseLike(sourceResponse))
                                    sourceResponse.then(reject, reject);
                                else
                                    reject({ done: true, value: ex });
                            }), ex => {
                            // The source threw. Tell the consumer
                            prev = Ignore; // Remove reference for GC
                            reject({ done: true, value: ex });
                        }).catch(ex => {
                            // The callback threw
                            prev = Ignore; // Remove reference for GC
                            const sourceResponse = ai?.throw?.(ex) ?? ai?.return?.(ex);
                            // Terminate the source (ai) and consumer (reject)
                            if (isPromiseLike(sourceResponse))
                                sourceResponse.then(reject, reject);
                            else
                                reject({ done: true, value: sourceResponse });
                        });
                    });
                },
                throw(ex) {
                    // The consumer wants us to exit with an exception. Tell the source
                    return Promise.resolve(ai?.throw?.(ex) ?? ai?.return?.(ex)).then(done, done);
                },
                return(v) {
                    // The consumer told us to return, so we need to terminate the source
                    return Promise.resolve(ai?.return?.(v)).then(done, done);
                }
            };
        }
    };
    return withHelpers(fai);
}
function map(mapper) {
    return filterMap(this, mapper);
}
function filter(fn) {
    return filterMap(this, async (o) => (await fn(o) ? o : Ignore));
}
/* `isDifferent(next, prev)` returns true if `next` should be yielded, ie. it is different from `prev` (#60).
  The default drops values that are `===` to the previous value. */
function unique(isDifferent) {
    return isDifferent
        ? filterMap(this, (o, p) => {
            if (p === Ignore)
                return o;
            // Only wait if the function is async, so a synchronous test doesn't add a microtask per value
            const d = isDifferent(o, p);
            return isPromiseLike(d) ? d.then(d => d ? o : Ignore) : d ? o : Ignore;
        })
        : filterMap(this, (o, p) => o === p ? Ignore : o);
}
function initially(initValue) {
    return filterMap(this, o => o, initValue);
}
function waitFor(cb) {
    return filterMap(this, o => new Promise(resolve => { cb(() => resolve(o)); return o; }));
}
function multi() {
    const source = this;
    const consumers = new Set();
    let current;
    let ai = undefined;
    // The most recent value (not done) the source produced, and how many values it has produced. A consumer that
    // calls next() after missing some values is given the most recent of them straight away, rather than waiting for
    // the next one, so it always catches up with the final value of a burst (#56)
    let latest;
    let produced = 0;
    // The source has produced a new result. When the source has finished (or failed), `current` keeps
    // the final (resolved or rejected) promise, so consumers that call `next()` later get the same result (#55)
    function step(it) {
        if (it) {
            if (!it.done) {
                latest = it;
                produced += 1;
            }
            current?.resolve(it);
        }
        if (!it?.done) {
            current = deferred();
            if (ai) {
                const c = current;
                ai.next()
                    .then(step)
                    .catch(error => {
                    // Suppress the unhandled rejection warning if no consumer is waiting
                    c.catch(() => { });
                    c.reject({ done: true, value: error });
                });
            }
            else {
                current.resolve({ done: true, value: undefined });
            }
        }
    }
    function done(v) {
        const result = { done: true, value: v?.value };
        // The final consumer may have a next() waiting, which the source won't now settle, so end it here. This has no
        // effect if `current` has already settled
        current?.resolve(result);
        ai = mai = current = null;
        latest = undefined;
        return result;
    }
    let mai = {
        [Symbol.asyncIterator]() {
            // The number of source values this consumer has been given (or is waiting for). Undefined until its first
            // next(), as a new consumer starts with the next value, not the latest one
            let seen;
            return {
                __proto__: mai,
                next() {
                    if (!ai) {
                        ai = source[Symbol.asyncIterator]();
                        step();
                    }
                    consumers.add(this);
                    if (seen !== undefined && seen < produced && latest) {
                        // This consumer has missed one or more values. Give it the most recent one
                        seen = produced;
                        return Promise.resolve(latest);
                    }
                    // Wait for the next value (or the final result if the source has finished)
                    seen = produced + 1;
                    return current;
                },
                throw(ex) {
                    // The consumer wants us to exit with an exception. Tell the source if we're the final one
                    if (!consumers.has(this))
                        throw new Error("AsyncIterator protocol error");
                    consumers.delete(this);
                    if (consumers.size)
                        return Promise.resolve({ done: true, value: ex });
                    return stopSource(() => ai?.throw?.(ex) ?? ai?.return?.(ex), ex);
                },
                return(v) {
                    // The consumer told us to return, so we need to terminate the source if we're the only one
                    if (!consumers.has(this))
                        throw new Error("AsyncIterator protocol error");
                    consumers.delete(this);
                    if (consumers.size)
                        return Promise.resolve({ done: true, value: v });
                    return stopSource(() => ai?.return?.(v), v);
                }
            };
        }
    };
    /* The final consumer has stopped, so stop the source, but don't wait for it. An async generator only settles
      return() (and a pending next()) once whatever it's awaiting has resolved, which may be never. Before, the final
      consumer's return(), and any next() it had waiting, waited for the source, so a `for await` over a multi() of a
      stalled generator could hang at its `break` (#76) */
    function stopSource(stop, v) {
        try {
            const stopping = stop();
            if (isPromiseLike(stopping))
                stopping.then(undefined, () => { });
        }
        catch (ex) {
            // As before, an exception stopping the source isn't passed to the consumer
        }
        return Promise.resolve(done({ done: true, value: v }));
    }
    return withHelpers(mai);
}
/* The helpers as plain functions that take the source as their first parameter, so they can be used with any async
  iterable, whether or not it has had the helpers attached. This is particularly useful for iterable properties,
  whose helpers are typed as optional, so `Iterators.map(this.count, fn)` can be used in place of `this.count.map!(fn)`.
  `filterMap`, `merge` and `combine` are already exported in this form. Note that `combine` (unlike the helper member)
  has no implicit `_this` source. The method implementations are unchanged (and keep their `name`).
*/
function mapOf(source, mapper) {
    return filterMap(source, mapper);
}
function filterOf(source, fn) {
    return filter.call(source, fn);
}
function uniqueOf(source, isDifferent) {
    return unique.call(source, isDifferent);
}
function initiallyOf(source, initValue) {
    return initially.call(source, initValue);
}
function waitForOf(source, cb) {
    return waitFor.call(source, cb);
}
function multiOf(source) {
    return multi.call(source);
}
function consumeOf(source, f) {
    return consume.call(source, f);
}
export { mapOf as map, filterOf as filter, uniqueOf as unique, initiallyOf as initially, waitForOf as waitFor, multiOf as multi, consumeOf as consume };
export function augmentGlobalAsyncGenerators() {
    let g = (async function* () { })();
    while (g) {
        const desc = Object.getOwnPropertyDescriptor(g, Symbol.asyncIterator);
        if (desc) {
            iterableHelpers(g);
            break;
        }
        g = Object.getPrototypeOf(g);
    }
    if (!g) {
        console.warn("Failed to augment the prototype of `(async function*())()`");
    }
}
