import { DEBUG, console, timeOutWarn } from './debug.js';
import { isPromiseLike } from './deferred.js';
import { isNode, isElement } from './dom.js';
import { iterableHelpers, merge, queueIteratableIterator } from "./iterators.js";
export const Ready = Object.freeze({});
// Keyed by document, then event name, then container. The containers are weakly held so that an element that
// used `when(...)` can be garbage collected once it is removed from the DOM.
const eventObservations = new WeakMap();
function docEventHandler(ev) {
    if (!eventObservations.has(this))
        eventObservations.set(this, new Map());
    const observations = eventObservations.get(this).get(ev.type);
    if (observations) {
        let target = ev.target;
        while (isNode(target)) {
            const containerObservations = observations.get(target);
            if (containerObservations) {
                for (const o of containerObservations) {
                    try {
                        const { push, terminate, containerRef, selector, includeChildren } = o;
                        const container = containerRef.deref();
                        if (!container || !container.isConnected) {
                            const msg = "Container `#" + container?.id + ">" + (selector || '') + "` removed from DOM. Removing subscription";
                            containerObservations.delete(o);
                            terminate(new Error(msg));
                        }
                        else {
                            if (selector) {
                                // Push once for each element matching the selector that is (or, if includeChildren, contains)
                                // the event target and is a descendant of the container. This is the same set of elements as
                                // container.querySelectorAll(selector) filtered by those conditions, but found by walking from
                                // the target up to the container (exclusive), rather than searching the whole container.
                                // Note: selectors are never relative to the container (eg. `:scope`), as when() rejects them
                                let matches = 0;
                                let n = ev.target;
                                for (; n && n !== container; n = n.parentNode) {
                                    if (n.nodeType === 1 /* ELEMENT_NODE */ && (includeChildren || n === ev.target) && n.matches(selector))
                                        matches += 1;
                                }
                                if (n === container) {
                                    while (matches--)
                                        push(ev);
                                }
                            }
                            else {
                                if (includeChildren ? container.contains(ev.target) : ev.target === container)
                                    push(ev);
                            }
                        }
                    }
                    catch (ex) {
                        console.warn('docEventHandler', ex);
                    }
                }
                if (!containerObservations.size)
                    observations.delete(target);
            }
            if (target === this)
                break;
            target = target.parentNode;
        }
    }
}
function isCSSSelector(s) {
    return Boolean(s && (s.startsWith('#') || s.startsWith('.') || (s.startsWith('[') && s.endsWith(']'))));
}
function childless(sel) {
    const includeChildren = !sel || !sel.endsWith('>');
    return { includeChildren, selector: includeChildren ? sel : sel.slice(0, -1) };
}
function parseWhenSelector(what) {
    const parts = what.split(':');
    if (parts.length === 1) {
        if (isCSSSelector(parts[0]))
            return [childless(parts[0]), "change"];
        return [{ includeChildren: true, selector: null }, parts[0]];
    }
    if (parts.length === 2) {
        if (isCSSSelector(parts[1]) && !isCSSSelector(parts[0]))
            return [childless(parts[1]), parts[0]];
    }
    return undefined;
}
function doThrow(message) {
    throw new Error(message);
}
function whenEvent(container, what, tracker, owner = container) {
    // The event source ends when the observed element, or the element whose `when()` created it, is removed
    const stopWith = owner === container ? [container] : [container, owner];
    const [{ includeChildren, selector }, eventName] = parseWhenSelector(what) ?? doThrow("Invalid WhenSelector: " + what);
    if (!eventObservations.has(container.ownerDocument))
        eventObservations.set(container.ownerDocument, new Map());
    if (!eventObservations.get(container.ownerDocument).has(eventName)) {
        container.ownerDocument.addEventListener(eventName, docEventHandler, {
            passive: true,
            capture: true
        });
        eventObservations.get(container.ownerDocument).set(eventName, new WeakMap());
    }
    const observations = eventObservations.get(container.ownerDocument).get(eventName);
    // When the consumer(s) stop, remove this observation, and the container's entry once it has none.
    // The container's Set is looked up at the time, not captured here, as an empty Set may have been removed
    // and replaced in the meantime.
    const queue = queueIteratableIterator(() => {
        tracker?.onRemoval(stopWith, details);
        const containerObservations = observations.get(container);
        if (containerObservations?.delete(details) && !containerObservations.size)
            observations.delete(container);
    });
    const details = {
        push: queue.push,
        terminate(ex) { queue.return?.(ex); },
        containerRef: new WeakRef(container),
        includeChildren,
        selector
    };
    // End the queue (and so its consumers) when the container is removed from the document, rather than when the next
    // event of this type happens (#74)
    if (tracker) {
        if (stopWith.some(e => tracker.has(e))) {
            queue.return?.();
            return queue.multi();
        }
        tracker.onRemoval(stopWith, details, () => { queue.return?.(); });
    }
    containerAndSelectorsMounted(container, selector ? [selector] : undefined)
        .then(_ => {
        // Don't start observing if the consumer(s) stopped while waiting for the container to be mounted
        if (queue.length < 0)
            return;
        if (!observations.has(container))
            observations.set(container, new Set());
        observations.get(container).add(details);
    });
    return queue.multi();
}
async function* doneImmediately() {
    return undefined;
}
/* Syntactic sugar: chainAsync decorates the specified iterator so it can be mapped by
  a following function, or used directly as an iterable */
function chainAsync(src) {
    function mappableAsyncIterable(mapper) {
        return src.map(mapper);
    }
    return Object.assign(iterableHelpers(mappableAsyncIterable), {
        [Symbol.asyncIterator]: () => src[Symbol.asyncIterator]()
    });
}
function isValidWhenSelector(what) {
    if (!what)
        throw new Error('Falsy async source will never be ready\n\n' + JSON.stringify(what));
    return typeof what === 'string' && what[0] !== '@' && Boolean(parseWhenSelector(what));
}
async function* once(p) {
    yield p;
}
/* Stop the iterations of `src` when the container is removed from the document, as dynamic content and attributes are.
  An iteration that is waiting for its next value ends at once (`next()` resolves `{ done: true }`), and the source's
  `return()` is called. A container that is never added to the document is never removed (#74) */
function untilRemoved(src, container, tracker) {
    return {
        [Symbol.asyncIterator]() {
            const it = src[Symbol.asyncIterator]();
            if (tracker.has(container)) {
                // Already removed: stop the source, which may be holding resources (eg: a subscription), and end
                it.return?.();
                return doneImmediately();
            }
            const removalKey = {};
            // Set when the container is removed, or the consumer stops: a pending next() then resolves at once
            let stopped = false;
            let resolveStopped;
            const whenStopped = new Promise(resolve => resolveStopped = resolve);
            const stop = (value) => {
                stopped = true;
                tracker.onRemoval([container], removalKey);
                resolveStopped({ done: true, value });
            };
            tracker.onRemoval([container], removalKey, () => {
                if (!stopped) {
                    stop();
                    it.return?.();
                }
            });
            return {
                next(...args) {
                    if (stopped)
                        return Promise.resolve({ done: true, value: undefined });
                    return Promise.race([it.next(...args), whenStopped]).then(r => {
                        if (r.done)
                            stop(r.value);
                        return r;
                    }, ex => {
                        stop();
                        throw ex;
                    });
                },
                return(v) {
                    if (stopped)
                        return Promise.resolve({ done: true, value: v });
                    stop(v);
                    return it.return ? it.return(v) : Promise.resolve({ done: true, value: v });
                },
                throw(ex) {
                    if (stopped)
                        return Promise.reject(ex);
                    stop();
                    return it.throw ? it.throw(ex) : Promise.reject(ex);
                }
            };
        }
    };
}
/* The implementation of `elt.when(...)`: as `when(...)`, but the result stops when `elt` is removed from the document */
export function whenUntilRemoved(tracker, container, ...sources) {
    return whenImpl(container, sources, tracker);
}
export function when(container, ...sources) {
    return whenImpl(container, sources);
}
function whenImpl(container, sources, tracker) {
    // Share the root of the result. Unless it's already shared (an event source, which ends itself when the container
    // is removed), wrap it first, so all its consumers stop when the container is removed (#74)
    const share = (root, alreadyShared) => alreadyShared
        ? iterableHelpers(root)
        : iterableHelpers(tracker ? untilRemoved(root, container, tracker) : root).multi();
    if (!sources || sources.length === 0) {
        return chainAsync(share(whenEvent(container, "change", tracker), true));
    }
    const iterators = sources.filter(what => typeof what !== 'string' || what[0] !== '@').map(what => typeof what === 'string'
        ? whenEvent(container, what, tracker)
        : isElement(what)
            ? whenEvent(what, "change", tracker, container)
            : isPromiseLike(what)
                ? once(what)
                : what); // An iterable property is an AsyncIterable at runtime
    if (sources.includes('@start')) {
        // NB: use a flag, not by replacing `next`, as `for await` reads `next` only once (#57)
        let started = false;
        const start = {
            [Symbol.asyncIterator]: () => start,
            next() {
                if (started)
                    return Promise.resolve({ done: true, value: undefined });
                started = true;
                return Promise.resolve({ done: false, value: {} });
            },
            return(v) {
                started = true;
                return Promise.resolve({ done: true, value: v });
            }
        };
        iterators.push(start);
    }
    if (sources.includes('@ready')) {
        const watchSelectors = sources.filter(isValidWhenSelector).map(what => parseWhenSelector(what)?.[0]);
        const isMissing = (sel) => Boolean(typeof sel === 'string' && !container.querySelector(sel));
        const missing = watchSelectors.map(w => w?.selector).filter(isMissing);
        let events = undefined;
        const ai = {
            [Symbol.asyncIterator]() { return ai; },
            throw(ex) {
                if (events?.throw)
                    return events.throw(ex);
                return Promise.resolve({ done: true, value: ex });
            },
            return(v) {
                if (events?.return)
                    return events.return(v);
                return Promise.resolve({ done: true, value: v });
            },
            next() {
                if (events)
                    return events.next();
                return containerAndSelectorsMounted(container, missing).then(() => {
                    const merged = (iterators.length > 1)
                        ? merge(...iterators)
                        : iterators.length === 1
                            ? iterators[0]
                            : doneImmediately();
                    // Now everything is ready, we simply delegate all async ops to the underlying
                    // merged asyncIterator "events"
                    events = merged[Symbol.asyncIterator]();
                    return { done: false, value: Ready };
                });
            }
        };
        // `ai` is a single iterator, so share it: every consumer gets every event (#67)
        return chainAsync(share(ai));
    }
    // A `when()` result is shared at its root, like an iterable property: every consumer gets every event (#67).
    // A single event or element source (from `whenEvent`) is already shared. Anything else (a `merge()` of several
    // sources, a promise, `@start` or an async iterable passed in) is a single iterator, so it's shared here.
    const alreadyShared = iterators.length === 1 && sources.every(what => typeof what === 'string' || isElement(what));
    const merged = (iterators.length > 1)
        ? merge(...iterators)
        : iterators.length === 1
            ? iterators[0]
            : (doneImmediately());
    return chainAsync(share(merged, alreadyShared));
}
function containerAndSelectorsMounted(container, selectors) {
    function containerIsInDOM() {
        if (container.isConnected)
            return Promise.resolve();
        const promise = new Promise((resolve, reject) => {
            return new MutationObserver((records, mutation) => {
                if (records.some(r => r.addedNodes?.length)) {
                    if (container.isConnected) {
                        mutation.disconnect();
                        resolve();
                    }
                }
                if (records.some(r => [...r.removedNodes].some(r => r === container || r.contains(container)))) {
                    mutation.disconnect();
                    reject(new Error("Removed from DOM"));
                }
            }).observe(container.ownerDocument.body, {
                subtree: true,
                childList: true
            });
        });
        if (DEBUG) {
            const stack = new Error().stack?.replace(/^Error/, `Element not mounted after ${timeOutWarn / 1000} seconds:`);
            const warnTimer = setTimeout(() => {
                console.warn(stack + "\n" + container.outerHTML);
                //reject(new Error("Element not mounted after 5 seconds"));
            }, timeOutWarn);
            promise.finally(() => clearTimeout(warnTimer));
        }
        return promise;
    }
    function allSelectorsPresent(missing) {
        missing = missing.filter(sel => !container.querySelector(sel));
        if (!missing.length) {
            return Promise.resolve(); // Nothing is missing
        }
        const promise = new Promise(resolve => new MutationObserver((records, mutation) => {
            if (records.some(r => r.addedNodes?.length)) {
                if (missing.every(sel => container.querySelector(sel))) {
                    mutation.disconnect();
                    resolve();
                }
            }
        }).observe(container, {
            subtree: true,
            childList: true
        }));
        /* debugging help: warn if waiting a long time for a selectors to be ready */
        if (DEBUG) {
            const stack = new Error().stack?.replace(/^Error/, `Missing selectors after ${timeOutWarn / 1000} seconds: `) ?? '??';
            const warnTimer = setTimeout(() => {
                console.warn(stack + missing + "\n");
            }, timeOutWarn);
            promise.finally(() => clearTimeout(warnTimer));
        }
        return promise;
    }
    if (selectors?.length)
        return containerIsInDOM().then(() => allSelectorsPresent(selectors));
    return containerIsInDOM();
}
