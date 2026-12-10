import { DEBUG, console } from "./debug.js"
import { DeferredPromise, deferred, isObjectLike, isPromiseLike } from "./deferred.js"
import { isFeeding, startFeed, stopFeed, endFeed } from "./feeds.js"

/* IterableProperties can't be correctly typed in TS right now, either the declaration
  works for retrieval (the getter), or it works for assignments (the setter), but there's
  no TS syntax that permits correct type-checking at present.

  Ideally, it would be:

  type IterableProperties<IP> = {
    get [K in keyof IP](): AsyncExtraIterable<IP[K]> & IP[K]
    set [K in keyof IP](v: IP[K])
  }
  See https://github.com/microsoft/TypeScript/issues/43826

  We choose the following type description to avoid the issues above. Because the AsyncExtraIterable
  is Partial it can be omitted from assignments:
    this.prop = value;  // Valid, as long as valus has the same type as the prop
  ...and when retrieved it will be the value type, and optionally the async iterator:
    Div(this.prop) ; // the value
    this.prop.map!(....)  // the iterator (note the trailing '!' to assert non-null value)

  This relies on a hack to `wrapAsyncHelper` in iterators.ts which *accepts* a Partial<AsyncIterator>
  but casts it to a AsyncIterator before use.

  The iterability of properties of an object is determined by the presence and value of the `Iterability` symbol.
  By default, the current implementation does a deep mapping, so an iterable property 'obj' is itself
  iterable, as are it's members. The only defined value at present is "shallow", in which case 'obj' remains
  iterable, but it's membetrs are just POJS values.
*/

// Base types that can be made defined as iterable: basically anything
export type IterablePropertyPrimitive = (string | number | bigint | boolean | undefined | null | object | Function | symbol)
// We should exclude AsyncIterable from the types that can be assigned to iterables (and therefore passed to defineIterableProperty)
export type IterablePropertyValue = IterablePropertyPrimitive // Exclude<IterablePropertyPrimitive, AsyncIterator<any> | AsyncIterable<any>>

export const Iterability = Symbol("Iterability");
export interface Iterability<Depth extends 'shallow' = 'shallow'> { [Iterability]: Depth }

declare global {
  // This is patch to the std lib definition of Array<T>. I don't know why it's absent,
  // as this is the implementation in all JavaScript engines. It is probably a result
  // of its absence in https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/values,
  // which inherits from the Object.prototype, which makes no claim for the return type
  // since it could be overriddem. However, in that case, a TS defn should also override it
  // like Number, String, Boolean etc do.
  interface Array<T> {
    valueOf(): Array<T>;
  }
  // As above, the return type could be T rather than Object, since this is the default impl,
  // but it's not, for some reason.
  interface Object {
    valueOf<T>(this: T): IsIterableProperty<T, Object>
  }
}

/*
      Because TS doesn't implement separate types for read/write, or computed getter/setter names (which DO allow
      different types for assignment and evaluation), it is not possible to define type for array members that permit
      dereferencing of non-clashinh array keys such as `join` or `sort` and AsyncIterator methods which also allows
      simple assignment of the form `this.iterableArrayMember = [...]`.

      The CORRECT type for these fields would be (if TS had syntax for it):
      get [K] (): Omit<Array<E & AsyncExtraIterable<E>, NonAccessibleIterableArrayKeys> & AsyncExtraIterable<E[]>
      set [K] (): Array<E> | AsyncExtraIterable<E[]>
*/
type NonAccessibleIterableArrayKeys = keyof Array<any> & keyof AsyncIterableHelpers

export type IterableType<T> = [T] extends [infer U] ? U & Partial<AsyncExtraIterable<U>> : never;

export type IterableProperties<T> = [T] extends [infer IP] ?
  [IP] extends [Partial<AsyncExtraIterable<unknown>>] | [Iterability<'shallow'>] ? IP
  : [IP] extends [object] ?
    IP extends Array<infer E> ? Omit<IterableProperties<E>[], NonAccessibleIterableArrayKeys> & Partial<AsyncExtraIterable<E[]>>
  : { [K in keyof IP]: IterableProperties<IP[K]> & IterableType<IP[K]> }
  : IterableType<IP>
  : never;

export type IsIterableProperty<Q, R = never> = [Q] extends [Partial<AsyncExtraIterable<infer V>>] ? V : R

/* Things to suppliement the JS base AsyncIterable */
export interface QueueIteratableIterator<T> extends AsyncIterableIterator<T>, AsyncIterableHelpers {
  push(value: T): boolean;
  readonly length: number;
}

export interface AsyncExtraIterable<T> extends AsyncIterable<T>, AsyncIterableHelpers { }

// NB: This also (incorrectly) passes sync iterators, as the protocol names are the same
function isAsyncIterator<T = unknown>(o: any | AsyncIterator<T>): o is AsyncIterator<T> {
  return isObjectLike(o) && 'next' in o && typeof o?.next === 'function'
}
function isAsyncIterable<T = unknown>(o: any | AsyncIterable<T>): o is AsyncIterable<T> {
  return isObjectLike(o) && (Symbol.asyncIterator in o) && typeof o[Symbol.asyncIterator] === 'function'
}
export function isAsyncIter<T = unknown>(o: any | AsyncIterable<T> | AsyncIterator<T>): o is AsyncIterable<T> | AsyncIterator<T> {
  return isAsyncIterable(o) || isAsyncIterator(o)
}

export type AsyncProvider<T> = AsyncIterator<T> | AsyncIterable<T> | AsyncIterableIterator<T>

export function asyncIterator<T>(o: AsyncProvider<T>) {
  if (isAsyncIterable(o)) return o[Symbol.asyncIterator]();
  if (isAsyncIterator(o)) return o;
  throw new Error("Not an async provider");
}

type AsyncIterableHelpers = typeof asyncExtras;
export const asyncExtras = {
  filterMap<U extends PartialIterable, R>(this: U,
    fn: Mapper<HelperAsyncIterable<U>, R>,
    initialValue: NoInfer<R> | typeof Ignore = Ignore
  ) {
    return filterMap(this, fn, initialValue)
  },
  map,
  filter,
  unique,
  waitFor,
  multi,
  initially,
  consume,
  merge<T, A extends Partial<AsyncIterable<any>>[]>(this: PartialIterable<T>, ...m: A) {
    return merge(this, ...m);
  },
  combine<T extends Partial<AsyncIterable<T>>, S extends CombinedIterable, O extends CombineOptions<S & { _this: T }>>(this: PartialIterable<T>, others: S, opts: O = {} as O) {
    const sources = Object.assign({ '_this': this }, others);
    return combine(sources, opts);
  }
};

const extraKeys = [...Object.getOwnPropertySymbols(asyncExtras), ...Object.keys(asyncExtras)] as (keyof typeof asyncExtras)[];

// Like Object.assign, but the assigned properties are not enumerable
const iteratorCallSite = Symbol("IteratorCallSite");
function assignHidden<D extends object, S extends object>(d: D, s: S) {
  const keys = [...Object.getOwnPropertyNames(s), ...Object.getOwnPropertySymbols(s)];
  for (const k of keys) {
    Object.defineProperty(d, k, { ...Object.getOwnPropertyDescriptor(s, k), enumerable: false });
  }
  if (DEBUG) {
    if (!(iteratorCallSite in d)) Object.defineProperty(d, iteratorCallSite, { value: new Error().stack })
  }
  return d as D & S;
}

const _pending = Symbol('pending');
const _items = Symbol('items');
function internalQueueIteratableIterator<T>(stop = () => { }) {
  const q = {
    [_pending]: [] as DeferredPromise<IteratorResult<T>>[] | null,
    [_items]: [] as IteratorResult<T>[] | null,

    [Symbol.asyncIterator]() {
      return q as AsyncIterableIterator<T>;
    },

    next() {
      if (q[_items]?.length) {
        return Promise.resolve(q[_items].shift()!);
      }

      if (!q[_pending])
        return Promise.resolve({ done: true as const, value: undefined });

      const value = deferred<IteratorResult<T>>();
      // We install a catch handler as the promise might legitimately reject before anything waits for it,
      // and this suppresses the uncaught exception warning.
      value.catch(ex => { });
      q[_pending].unshift(value);
      return value;
    },

    return(v?: unknown) {
      const value = { done: true as const, value: undefined };
      if (q[_pending]) {
        try { stop() } catch (ex) { }
        while (q[_pending].length)
          q[_pending].pop()!.resolve(value);
        q[_items] = q[_pending] = null;
      }
      return Promise.resolve(value);
    },

    throw(...args: any[]) {
      const value = { done: true as const, value: args[0] };
      if (q[_pending]) {
        try { stop() } catch (ex) { }
        while (q[_pending].length)
          q[_pending].pop()!.reject(value.value);
        q[_items] = q[_pending] = null;
      }
      return Promise.resolve(value);
    },

    get length() {
      if (!q[_items]) return -1; // The queue has no consumers and has terminated.
      return q[_items].length;
    },

    push(value: T) {
      if (!q[_pending])
        return false;

      if (q[_pending].length) {
        q[_pending].pop()!.resolve({ done: false, value });
      } else {
        if (!q[_items]) {
          console.log('Discarding queue push as there are no consumers');
        } else {
          q[_items].push({ done: false, value })
        }
      }
      return true;
    }
  };
  return withHelpers(q);
}

/* How values pushed to a debounced queue are held while no consumer is waiting for them:
    'distinct' (default): every value not already held is queued, so a late consumer receives each of them in turn
    'latest': only the most recently pushed value is held, so a late consumer receives just the current value
*/
export type IterableBacklog = 'distinct' | 'latest';

const _inflight = Symbol('inflight');
const _queued = Symbol('queued');
function internalDebounceQueueIteratableIterator<T>(stop = () => { }, backlog: IterableBacklog = 'distinct') {
  const q = internalQueueIteratableIterator<T>(stop) as ReturnType<typeof internalQueueIteratableIterator<T>> & { [_inflight]: Set<T>, [_queued]: Set<T> };
  q[_inflight] = new Set<T>();
  // An index of the values in q[_items], so de-duplication doesn't need to scan the queue.
  // NaN is never added, as `NaN !== NaN`, so NaNs are never de-duplicated (as with the original `===` scan)
  q[_queued] = new Set<T>();

  const next = q.next;
  q.next = function () {
    if (q[_items]?.length)
      q[_queued].delete(q[_items][0].value);
    return next();
  }

  q.push = function (value: T) {
    if (!q[_pending])
      return false;

    // Debounce
    if (q[_inflight].has(value))
      return true;

    if (q[_pending].length) {
      q[_inflight].add(value);
      const p = q[_pending].pop()!;
      p.finally(() => q[_inflight].delete(value));
      p.resolve({ done: false, value });
    } else {
      if (!q[_items]) {
        console.log('Discarding queue push as there are no consumers');
      } else if (backlog === 'latest') {
        q[_items].length = 0;
        q[_queued].clear();
        q[_items].push({ done: false, value });
        if (value === value) q[_queued].add(value);
      } else if (value !== value || !q[_queued].has(value)) {
        q[_items].push({ done: false, value });
        if (value === value) q[_queued].add(value);
      }
    }
    return true;
  }
  return q;
}

// Re-export to hide the internals
export const queueIteratableIterator: <T>(stop?: () => void) => QueueIteratableIterator<T> = internalQueueIteratableIterator;
export const debounceQueueIteratableIterator: <T>(stop?: () => void, backlog?: IterableBacklog) => QueueIteratableIterator<T> = internalDebounceQueueIteratableIterator;

declare global {
  interface ObjectConstructor {
    defineProperties<T, M extends { [K: string | symbol]: TypedPropertyDescriptor<any> }>(o: T, properties: M & ThisType<any>): T & {
      [K in keyof M]: M[K] extends TypedPropertyDescriptor<infer T> ? T : never
    };
  }
}

/* Define a "iterable property" on `obj`.
   This is a property that holds a boxed (within an Object() call) value, and is also an AsyncIterableIterator. which
   yields when the property is set.
   This routine creates the getter/setter for the specified property, and manages the aassociated async iterator.
*/

const _proxiedAsyncIterator = Symbol('_proxiedAsyncIterator');
export function defineIterableProperty<T extends object, const N extends string | symbol, V extends IterablePropertyValue>(obj: T, name: N, v: V, backlog: IterableBacklog = 'distinct', latestAssignmentWins = false): T & IterableProperties<{ [k in N]: V }> {
  // The queue of assigned values, and the multi-consumer iterable that reads it. We don't create these until
  // a value is assigned or a consumer starts iterating. When the last consumer leaves, `multi` closes the queue
  // to release it, so we create a new pair for the next assignment or consumer.
  let queue: QueueIteratableIterator<V> | undefined;
  let consumers: AsyncExtraIterable<V> | undefined;
  function source() {
    if (!queue || queue.length < 0 /* closed */) {
      queue = debounceQueueIteratableIterator<V>(undefined, backlog);
      consumers = queue.multi();
    }
    return consumers!;
  }
  const push = (v: V) => (source(), queue!.push(v));

  // The helpers (map, filter...) only invoke [Symbol.asyncIterator] when they are themselves iterated,
  // so nothing is created by a property that is never consumed
  const extras = { [Symbol.asyncIterator]() { return source()[Symbol.asyncIterator]() } } as AsyncExtraIterable<V> & { [Iterability]?: 'shallow' };
  extraKeys.forEach((k) => // @ts-ignore
    extras[k] = asyncExtras[k])
  if (typeof v === 'object' && v && Iterability in v && v[Iterability] === 'shallow') {
    extras[Iterability] = v[Iterability];
  }

  let a = box(v, extras);
  let piped: AsyncIterable<V> | undefined = undefined;

  Object.defineProperty(obj, name, {
    get(): V { return a },
    set(v: V | AsyncExtraIterable<V>) {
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

          piped = v as AsyncIterable<V>;
          // With latestAssignmentWins (#64), this also stops a stream assigned to this property as an attribute
          // (unless it's a value from that stream)
          const feed = latestAssignmentWins && !isFeeding() ? { source: v, stop() { if (piped === v) piped = undefined } } : undefined;
          if (feed) startFeed(obj, name, feed);
          let stack = DEBUG ? new Error() : undefined;
          if (DEBUG)
            console.info(new Error(`Iterable "${name.toString()}" has been assigned to consume another iterator. Did you mean to declare it?`));
          consume.call(v as AsyncIterable<V>, y => {
            if (v !== piped) {
              // We're being piped from something else. We want to stop that one and get piped from this one
              throw new Error(`Piped iterable "${name.toString()}" has been replaced by another iterator`, { cause: stack });
            }
            push(y?.valueOf() as V)
          }).catch(ex => console.info(ex))
            .finally(() => {
              if (v === piped) piped = undefined;
              if (feed) endFeed(obj, name, feed);
            });

          // Early return as we're going to pipe values in later
          return;
        } else {
          if (latestAssignmentWins) {
            // Stop any stream feeding this property, unless this value is from that stream (#64)
            if (!isFeeding()) stopFeed(obj, name);
          } else if (piped && DEBUG) {
            console.log(`Iterable "${name.toString()}" is already piped from another iterator, and might be overrwitten later`);
          }
          a = box(v, extras);
        }
      }
      push(v?.valueOf() as V);
    },
    enumerable: true
  });
  return obj as any;

  function box<V>(a: V, pds: AsyncExtraIterable<V>): V & AsyncExtraIterable<V> {
    if (a === null || a === undefined) {
      return assignHidden(Object.create(null, {
        valueOf: { value() { return a }, writable: true, configurable: true },
        toJSON: { value() { return a }, writable: true, configurable: true }
      }), pds);
    }
    switch (typeof a) {
      case 'bigint':
      case 'boolean':
      case 'number':
      case 'string':
        // Boxes types, including BigInt
        return assignHidden(Object(a), Object.assign(pds, {
          toJSON() { return a.valueOf() }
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

  type WithPath = { [_proxiedAsyncIterator]: { a: V, path: string | null } };
  type PossiblyWithPath = V | WithPath;
  function isProxiedAsyncIterator(o: PossiblyWithPath): o is WithPath {
    return isObjectLike(o) && _proxiedAsyncIterator in o;
  }
  function destructure(o: any, path: string) {
    const fields = path.split('.').slice(1);
    for (let i = 0; i < fields.length && ((o = o?.[fields[i]]) !== undefined); i++);
    return o;
  }
  function boxObject(a: V, pds: AsyncExtraIterable<PossiblyWithPath>) {
    let withPath: AsyncExtraIterable<WithPath[typeof _proxiedAsyncIterator]>;
    let withoutPath: AsyncExtraIterable<V>;
    return new Proxy(a as object, handler()) as V & AsyncExtraIterable<V>;

    function handler(path = ''): ProxyHandler<object> {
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
            push({ [_proxiedAsyncIterator]: { a, path } } as any);
          }
          return Reflect.set(target, key, value, receiver);
        },
        deleteProperty(target, key) {
          if (Reflect.deleteProperty(target, key)) {
            push({ [_proxiedAsyncIterator]: { a, path } } as any);
            return true;
          }
          return false;
        },
        // When getting the value of a boxed object member, prefer asyncExtraIterable over target keys
        get(target, key, receiver) {
          // If the key is an asyncExtraIterable member, create the mapped queue to generate it
          if (Object.hasOwn(pds, key)) {
            if (!path.length) {
              withoutPath ??= filterMap(pds, o => isProxiedAsyncIterator(o) ? o[_proxiedAsyncIterator].a : o);
              return withoutPath[key as keyof typeof pds];
            } else {
              withPath ??= filterMap(pds, o => isProxiedAsyncIterator(o) ? o[_proxiedAsyncIterator] : { a: o, path: null });

              let ai = filterMap(withPath, (o, p) => {
                const v = destructure(o.a, path);
                return p !== v || o.path === null || o.path.startsWith(path) ? v : Ignore;
              }, Ignore, destructure(a, path));
              return ai[key as keyof typeof ai];
            }
          }

          // If the key is a target property, create the proxy to handle it
          if (key === 'valueOf' || (key === 'toJSON' && !('toJSON' in target)))
            return () => destructure(a, path);
          if (key === Symbol.toPrimitive) {
            // Special case, since Symbol.toPrimitive is in ha(), we need to implement it
            return function (hint?: 'string' | 'number' | 'default') {
              if (Reflect.has(target, key))
                return Reflect.get(target, key, target).call(target, hint);
              if (hint === 'string') return target.toString();
              if (hint === 'number') return Number(target);
              return target.valueOf();
            }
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
      }
    }
  }
}

/*
  Extensions to the AsyncIterable:
*/
//const forever = new Promise<any>(() => { });

/* Merge asyncIterables into a single asyncIterable */

/* TS hack to expose the return AsyncGenerator a generator of the union of the merged types */
type CollapseIterableType<T> = T[] extends Partial<AsyncIterable<infer U>>[] ? U : never;
type CollapseIterableTypes<T> = AsyncIterable<CollapseIterableType<T>>;

/* A keyed set of promises, from which the next settled entry can be taken. It replaces repeatedly calling
  `Promise.race(map.values())`, which attaches a new reaction to every pending promise on every call, so
  a promise that stays pending while others settle accumulates reactions (and memory) without limit.
  Here each promise has exactly one reaction. Entries settle in the order they settled, and an entry
  that is deleted or replaced before it is taken is never returned.
*/
function settledQueue<K, T>() {
  const pending = new Map<K, PromiseLike<T>>();
  const settled: { key: K, promise: PromiseLike<T>, ok: boolean, value: any }[] = [];
  let wake: DeferredPromise<void> | undefined;

  function settle(key: K, promise: PromiseLike<T>, ok: boolean, value: any) {
    if (pending.get(key) === promise) {
      settled.push({ key, promise, ok, value });
      const w = wake;
      wake = undefined;
      w?.resolve();
    }
  }

  // Resolve with the next entry to settle, or reject if it rejected, as Promise.race() would
  function next(): Promise<{ key: K, value: T }> {
    while (settled.length) {
      const s = settled.shift()!;
      if (pending.get(s.key) === s.promise)
        return s.ok ? Promise.resolve({ key: s.key, value: s.value }) : Promise.reject(s.value);
    }
    wake ??= deferred<void>();
    return wake.then(next);
  }

  return {
    next,
    get size() { return pending.size },
    has(key: K) { return pending.has(key) },
    delete(key: K) { return pending.delete(key) },
    set(key: K, promise: PromiseLike<T>) {
      pending.set(key, promise);
      promise.then(v => settle(key, promise, true, v), x => settle(key, promise, false, x));
    }
  }
}

export const merge = <A extends Partial<AsyncIterable<TYield> | AsyncIterator<TYield, TReturn, TNext>>[], TYield, TReturn, TNext>(...ai: A) => {
  const it = new Map<number, (undefined | AsyncIterator<any>)>();
  const promises = settledQueue<number, IteratorResult<any>>();

  let init = () => {
    init = () => { }
    for (let n = 0; n < ai.length; n++) {
      const a = ai[n] as AsyncIterable<TYield> | AsyncIterator<TYield, TReturn, TNext>;
      const iter = Symbol.asyncIterator in a ? a[Symbol.asyncIterator]() : a as AsyncIterator<any>;
      it.set(n, iter);
      promises.set(n, iter.next());
    }
  }

  const results: (TYield | TReturn)[] = new Array(ai.length);

  const merged: AsyncIterable<A[number]> = {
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
              } else {
                promises.set(key,
                  it.has(key)
                    ? Promise.resolve(it.get(key)!.next()).catch(ex => ({ done: true, value: ex }))
                    : Promise.resolve({ done: true, value: undefined }))
                return result;
              }
            }).catch(ex => {
              // `ex` is the underlying async iteration exception
              return this.throw!(ex) // ?? Promise.reject({ done: true as const, value: new Error("Iterator merge exception") });
            })
            : Promise.resolve({ done: true as const, value: results });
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
        async throw(ex: any) {
          for (const key of it.keys()) {
            if (promises.has(key)) {
              promises.delete(key);
              results[key] = await it.get(key)?.throw?.(ex).then(v => v.value, ex => ex);
            }
          }
          // Because we've passed the exception on to all the sources, we're now done
          return { done: true, value: results };
        }
      }
    }
  };
  return withHelpers(merged as unknown as CollapseIterableTypes<A[number]>);
}

type CombinedIterable = { [k: string | number | symbol]: PartialIterable };
type CombinedIterableType<S extends CombinedIterable> = {
  [K in keyof S]?: S[K] extends PartialIterable<infer T> ? T : never
};
type RequiredCombinedIterableResult<S extends CombinedIterable> = AsyncExtraIterable<{
  [K in keyof S]: S[K] extends PartialIterable<infer T> ? T : never
}>;
type PartialCombinedIterableResult<S extends CombinedIterable> = AsyncExtraIterable<{
  [K in keyof S]?: S[K] extends PartialIterable<infer T> ? T : never
}>;
export interface CombineOptions<S extends CombinedIterable> {
  ignorePartial?: boolean; // Set to avoid yielding if some sources are absent
  initially?: CombinedIterableType<S>; // optional initial values for individual fields
}
type CombinedIterableResult<S extends CombinedIterable, O extends CombineOptions<S>> = true extends O['ignorePartial'] ? RequiredCombinedIterableResult<S> : PartialCombinedIterableResult<S>

export const combine = <S extends CombinedIterable, O extends CombineOptions<S>>(src: S, opts = {} as O): CombinedIterableResult<S,O> => {
  const accumulated: CombinedIterableType<S> = opts.initially ? opts.initially : {};
  const si = new Map<string | number | symbol, AsyncIterator<any>>();
  let pc: ReturnType<typeof settledQueue<string | number | symbol, IteratorResult<any>>>; // Initialized lazily
  const ci = {
    [Symbol.asyncIterator]() {
      return {
        __proto__: ci,
        next(): Promise<IteratorResult<CombinedIterableType<S>>> {
          if (pc === undefined) {
            pc = settledQueue();
            for (const [k, sit] of Object.entries(src)) {
              const source = sit[Symbol.asyncIterator]!();
              si.set(k, source);
              pc.set(k, source.next());
            }
          }

          return (function step(): Promise<IteratorResult<CombinedIterableType<S>>> {
            return pc.next().then(({ key: k, value: ir }) => {
              if (ir.done) {
                pc.delete(k);
                si.delete(k);
                if (!pc.size)
                  return { done: true, value: undefined };
                return step();
              } else {
                accumulated[k as keyof typeof accumulated] = ir.value;
                pc.set(k, si.get(k)!.next());
              }
              if (opts.ignorePartial) {
                if (Object.keys(accumulated).length < Object.keys(src).length)
                  return step();
              }
              return { done: false, value: accumulated };
            })
          })();
        },
        return(v?: any) {
          for (const ai of si.values()) {
            ai.return?.(v)
          };
          return Promise.resolve({ done: true, value: v });
        },
        throw(ex: any) {
          for (const ai of si.values())
            ai.throw?.(ex)
          return Promise.resolve({ done: true, value: ex });
        }
      }
    }
  };
  return withHelpers(ci);
}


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
let helpersPrototype: AsyncIterableHelpers | undefined;
export function inheritHelpers(inherit: boolean) {
  helpersInherited = inherit;
}

// Attach the helpers to an AsyncIterable created by this library
function withHelpers<A extends AsyncIterable<any>>(ai: A): A & AsyncExtraIterable<A extends AsyncIterable<infer T> ? T : unknown> {
  if (!helpersInherited)
    return iterableHelpers(ai);

  const proto = helpersPrototype ??= assignHidden(Object.create(Object.prototype), asyncExtras);
  Object.setPrototypeOf(ai, proto);
  if (DEBUG && !(iteratorCallSite in ai)) Object.defineProperty(ai, iteratorCallSite, { value: new Error().stack });
  return ai as A extends AsyncIterable<infer T> ? AsyncExtraIterable<T> & A : never;
}

function isExtraIterable<T>(i: any): i is AsyncExtraIterable<T> {
  return isAsyncIterable(i)
    && extraKeys.every(k => (k in i) && (i as any)[k] === asyncExtras[k]);
}

// Attach the pre-defined helpers onto an AsyncIterable and return the modified object correctly typed
export function iterableHelpers<A extends AsyncIterable<any>>(ai: A): A & AsyncExtraIterable<A extends AsyncIterable<infer T> ? T : unknown> {
  if (!isExtraIterable(ai)) {
    assignHidden(ai, asyncExtras);
  }
  return ai as A extends AsyncIterable<infer T> ? AsyncExtraIterable<T> & A : never
}

export function generatorHelpers<G extends (...args: any[]) => R, R extends AsyncGenerator>(g: G) {
  return function (...args: Parameters<G>): ReturnType<G> {
    const ai = g(...args);
    return iterableHelpers(ai) as ReturnType<G>;
  } as (...args: Parameters<G>) => ReturnType<G> & AsyncExtraIterable<ReturnType<G> extends AsyncGenerator<infer T> ? T : unknown>
}

/* AsyncIterable helpers, which can be attached to an AsyncIterator with `iterableHelpers(ai)`, and invoked directly for foreign asyncIterators */

/* types that accept Partials as potentiallu async iterators, since we permit this IN TYPING so
  iterable properties don't complain on every access as they are declared as V & Partial<AsyncIterable<V>>
  due to the setters and getters having different types, but undeclarable in TS due to syntax limitations */
type HelperAsyncIterable<Q extends Partial<AsyncIterable<any>>> = HelperAsyncIterator<Required<Q>[typeof Symbol.asyncIterator]>;
type HelperAsyncIterator<F> =
  F extends () => AsyncIterator<infer T>
  ? T : never;

async function consume<U extends Partial<AsyncIterable<any>>>(this: U, f?: (u: HelperAsyncIterable<U>) => void | PromiseLike<void>): Promise<void> {
  let last: undefined | void | PromiseLike<void> = undefined;
  for await (const u of this as AsyncIterable<HelperAsyncIterable<U>>) {
    last = f?.(u);
  }
  await last;
}

/* A general filter & mapper that can handle exceptions & returns */
export const Ignore = Symbol("Ignore");
export type Mapper<U, R> = (o: U, prev: NoInfer<R> | typeof Ignore) => PromiseLike<R | typeof Ignore> | R | typeof Ignore;
export async function *once<T>(v:T) {
  yield v;
}

type PartialIterable<T = any> = Partial<AsyncIterable<T>>;

type MaybePromised<T> = PromiseLike<T> | T;
function resolveSync<Z, R>(v: MaybePromised<Z>, then: (v: Z) => R, except: (x: any) => any): MaybePromised<R> {
  if (isPromiseLike(v))
    return v.then(then, except);
  try {
    return then(v)
  } catch (ex) {
    return except(ex)
  }
}

export function filterMap<U extends PartialIterable, R>(source: U,
  fn: Mapper<HelperAsyncIterable<U>, R>,
  initialValue: NoInfer<R> | Promise<NoInfer<R>> | typeof Ignore = Ignore,
  initialPrev: NoInfer<R> | typeof Ignore = Ignore
): AsyncExtraIterable<R> {
  let fai: AsyncIterable<R> = {
    [Symbol.asyncIterator]() {
      // Each iterator has its own source iterator and previous value, so (for example) two consumers of
      // `x.map(f)`, where `x` is a multi(), each receive every value, and `prev` is that of the consumer (#56)
      let ai: AsyncIterator<HelperAsyncIterable<U>>;
      let prev = initialPrev;
      function done(v: IteratorResult<HelperAsyncIterator<Required<U>[typeof Symbol.asyncIterator]>, any> | undefined){
        ai = null!;
        prev = Ignore;
        return { done: true, value: v?.value }
      }
      return {
        __proto__: fai,

        next(...args: [] | [undefined]) {
          if (initialValue !== Ignore) {
            if (isPromiseLike(initialValue)) {
              const init = initialValue.then(value => ({ done: false, value }));
              initialValue = Ignore;
              return init;
            } else {
              const init = Promise.resolve({ done: false, value: initialValue });
              initialValue = Ignore;
              return init;
            }
          }

          return new Promise<IteratorResult<R>>(function step(resolve, reject) {
            if (!ai)
              ai = source[Symbol.asyncIterator]!();
            ai.next(...args).then(
              p => p.done
                ? (prev = Ignore, resolve(p))
                : resolveSync(fn(p.value, prev),
                  f => f === Ignore
                    ? step(resolve, reject)
                    : resolve({ done: false, value: prev = f }),
                  ex => {
                    prev = Ignore; // Remove reference for GC
                    // The filter function failed. We check ai here as it might have been terminated already
                    const sourceResponse = ai?.throw?.(ex) ?? ai?.return?.(ex);
                    // Terminate the source (ai) and consumer (reject)
                    if (isPromiseLike(sourceResponse)) sourceResponse.then(reject, reject);
                    else reject({ done: true, value: ex })
                  }
                ),
              ex => {
                // The source threw. Tell the consumer
                prev = Ignore; // Remove reference for GC
                reject({ done: true, value: ex })
              }
            ).catch(ex => {
              // The callback threw
              prev = Ignore; // Remove reference for GC
              const sourceResponse = ai?.throw?.(ex) ?? ai?.return?.(ex);
              // Terminate the source (ai) and consumer (reject)
              if (isPromiseLike(sourceResponse)) sourceResponse.then(reject, reject);
              else reject({ done: true, value: sourceResponse })
            })
          })
        },

        throw(ex: any) {
          // The consumer wants us to exit with an exception. Tell the source
          return Promise.resolve(ai?.throw?.(ex) ?? ai?.return?.(ex)).then(done, done)
        },

        return(v?: any) {
          // The consumer told us to return, so we need to terminate the source
          return Promise.resolve(ai?.return?.(v)).then(done, done)
        }
      }
    }
  };
  return withHelpers(fai)
}

function map<U extends PartialIterable, R>(this: U, mapper: Mapper<HelperAsyncIterable<U>, R>): AsyncExtraIterable<R> {
  return filterMap(this, mapper);
}

function filter<U extends PartialIterable>(this: U, fn: (o: HelperAsyncIterable<U>) => boolean | PromiseLike<boolean>): AsyncExtraIterable<HelperAsyncIterable<U>> {
  return filterMap(this, async o => (await fn(o) ? o : Ignore));
}

/* `isDifferent(next, prev)` returns true if `next` should be yielded, ie. it is different from `prev` (#60).
  The default drops values that are `===` to the previous value. */
function unique<U extends PartialIterable>(this: U, isDifferent?: (next: HelperAsyncIterable<U>, prev: HelperAsyncIterable<U>) => boolean | PromiseLike<boolean>): AsyncExtraIterable<HelperAsyncIterable<U>> {
  return isDifferent
    ? filterMap(this, (o, p) => {
      if (p === Ignore) return o;
      // Only wait if the function is async, so a synchronous test doesn't add a microtask per value
      const d = isDifferent(o, p);
      return isPromiseLike(d) ? d.then(d => d ? o : Ignore) : d ? o : Ignore;
    })
    : filterMap(this, (o, p) => o === p ? Ignore : o);
}

function initially<U extends PartialIterable, I = HelperAsyncIterable<U>>(this: U, initValue: I): AsyncExtraIterable<HelperAsyncIterable<U> | I> {
  return filterMap<U, HelperAsyncIterable<U> | I>(this, o => o, initValue);
}

function waitFor<U extends PartialIterable>(this: U, cb: (done: (value: void | PromiseLike<void>) => void) => void): AsyncExtraIterable<HelperAsyncIterable<U>> {
  return filterMap(this, o => new Promise<HelperAsyncIterable<U>>(resolve => { cb(() => resolve(o)); return o }));
}

function multi<U extends PartialIterable>(this: U): AsyncExtraIterable<HelperAsyncIterable<U>> {
  type T = HelperAsyncIterable<U>;
  const source = this;
  const consumers = new Set<AsyncIterator<T>>();
  let current: DeferredPromise<IteratorResult<T, any>>;
  let ai: AsyncIterator<T, any, undefined> | undefined = undefined;
  // The most recent value (not done) the source produced, and how many values it has produced. A consumer that
  // calls next() after missing some values is given the most recent of them straight away, rather than waiting for
  // the next one, so it always catches up with the final value of a burst (#56)
  let latest: IteratorResult<T, any> | undefined;
  let produced = 0;

  // The source has produced a new result. When the source has finished (or failed), `current` keeps
  // the final (resolved or rejected) promise, so consumers that call `next()` later get the same result (#55)
  function step(it?: IteratorResult<T, any>) {
    if (it) {
      if (!it.done) {
        latest = it;
        produced += 1;
      }
      current?.resolve(it);
    }
    if (!it?.done) {
      current = deferred<IteratorResult<T>>();
      if (ai) {
        const c = current;
        ai.next()
          .then(step)
          .catch(error => {
            // Suppress the unhandled rejection warning if no consumer is waiting
            c.catch(() => { });
            c.reject({ done: true, value: error });
          });
        } else {
          current.resolve({ done: true, value: undefined });
        }
    }
  }

  function done(v: IteratorResult<HelperAsyncIterator<Required<U>[typeof Symbol.asyncIterator]>, any> | undefined) {
    const result = { done: true, value: v?.value };
    // The final consumer may have a next() waiting, which the source won't now settle, so end it here. This has no
    // effect if `current` has already settled
    current?.resolve(result as IteratorResult<T>);
    ai = mai = current = null!;
    latest = undefined;
    return result;
  }

  let mai: AsyncIterable<T> = {
    [Symbol.asyncIterator]() {
      // The number of source values this consumer has been given (or is waiting for). Undefined until its first
      // next(), as a new consumer starts with the next value, not the latest one
      let seen: number | undefined;
      return {
        __proto__: mai,
        next() {
          if (!ai) {
            ai = source[Symbol.asyncIterator]!();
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

        throw(ex: any) {
          // The consumer wants us to exit with an exception. Tell the source if we're the final one
          if (!consumers.has(this))
            throw new Error("AsyncIterator protocol error");
          consumers.delete(this);
          if (consumers.size)
            return Promise.resolve({ done: true, value: ex });
          return stopSource(() => ai?.throw?.(ex) ?? ai?.return?.(ex), ex);
        },

        return(v?: any) {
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
  function stopSource(stop: () => unknown, v: any) {
    try {
      const stopping = stop();
      if (isPromiseLike(stopping)) stopping.then(undefined, () => { });
    } catch (ex) {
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
function mapOf<U extends PartialIterable, R>(source: U, mapper: Mapper<HelperAsyncIterable<U>, R>): AsyncExtraIterable<R> {
  return filterMap(source, mapper);
}
function filterOf<U extends PartialIterable>(source: U, fn: (o: HelperAsyncIterable<U>) => boolean | PromiseLike<boolean>): AsyncExtraIterable<HelperAsyncIterable<U>> {
  return filter.call(source, fn) as AsyncExtraIterable<HelperAsyncIterable<U>>;
}
function uniqueOf<U extends PartialIterable>(source: U, isDifferent?: (next: HelperAsyncIterable<U>, prev: HelperAsyncIterable<U>) => boolean | PromiseLike<boolean>): AsyncExtraIterable<HelperAsyncIterable<U>> {
  return unique.call(source, isDifferent) as AsyncExtraIterable<HelperAsyncIterable<U>>;
}
function initiallyOf<U extends PartialIterable, I = HelperAsyncIterable<U>>(source: U, initValue: I): AsyncExtraIterable<HelperAsyncIterable<U> | I> {
  return initially.call(source, initValue) as AsyncExtraIterable<HelperAsyncIterable<U> | I>;
}
function waitForOf<U extends PartialIterable>(source: U, cb: (done: (value: void | PromiseLike<void>) => void) => void): AsyncExtraIterable<HelperAsyncIterable<U>> {
  return waitFor.call(source, cb) as AsyncExtraIterable<HelperAsyncIterable<U>>;
}
function multiOf<U extends PartialIterable>(source: U): AsyncExtraIterable<HelperAsyncIterable<U>> {
  return multi.call(source) as AsyncExtraIterable<HelperAsyncIterable<U>>;
}
function consumeOf<U extends PartialIterable>(source: U, f?: (u: HelperAsyncIterable<U>) => void | PromiseLike<void>): Promise<void> {
  return consume.call(source, f);
}
export {
  mapOf as map,
  filterOf as filter,
  uniqueOf as unique,
  initiallyOf as initially,
  waitForOf as waitFor,
  multiOf as multi,
  consumeOf as consume
};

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

