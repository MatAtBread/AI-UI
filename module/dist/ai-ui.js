"use strict";
var AIUI = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/ai-ui.ts
  var ai_ui_exports = {};
  __export(ai_ui_exports, {
    Iterators: () => iterators_exports,
    Ready: () => Ready,
    UniqueID: () => UniqueID,
    tag: () => tag,
    when: () => when
  });

  // src/debug.ts
  var DEBUG = globalThis.DEBUG == "*" || globalThis.DEBUG == true || Boolean(globalThis.DEBUG?.match(/(^|\W)AI-UI(\W|$)/)) || false;
  var timeOutWarn = 5e3;
  var _console = {
    log(...args) {
      if (DEBUG) console.log("(AI-UI) LOG:", ...args, new Error().stack?.replace(/Error\n\s*.*\n/, "\n"));
    },
    warn(...args) {
      if (DEBUG) console.warn("(AI-UI) WARN:", ...args, new Error().stack?.replace(/Error\n\s*.*\n/, "\n"));
    },
    info(...args) {
      if (DEBUG) console.info("(AI-UI) INFO:", ...args);
    }
  };

  // src/deferred.ts
  var debugId = Symbol("deferredPromiseID");
  var nothing = (v) => {
  };
  var id = 1;
  function deferred() {
    let resolve = nothing;
    let reject = nothing;
    const promise = new Promise((...r) => [resolve, reject] = r);
    promise.resolve = resolve;
    promise.reject = reject;
    if (DEBUG) {
      promise[debugId] = id++;
      const initLocation = new Error().stack;
      promise.catch((ex) => ex instanceof Error || ex?.value instanceof Error ? _console.log("Deferred rejection", ex, "allocated at ", initLocation) : void 0);
    }
    return promise;
  }
  function isObjectLike(x) {
    return x && typeof x === "object" || typeof x === "function";
  }
  function isPromiseLike(x) {
    return isObjectLike(x) && "then" in x && typeof x.then === "function";
  }

  // src/iterators.ts
  var iterators_exports = {};
  __export(iterators_exports, {
    Ignore: () => Ignore,
    Iterability: () => Iterability,
    asyncExtras: () => asyncExtras,
    asyncIterator: () => asyncIterator,
    augmentGlobalAsyncGenerators: () => augmentGlobalAsyncGenerators,
    combine: () => combine,
    consume: () => consumeOf,
    debounceQueueIteratableIterator: () => debounceQueueIteratableIterator,
    defineIterableProperty: () => defineIterableProperty,
    filter: () => filterOf,
    filterMap: () => filterMap,
    generatorHelpers: () => generatorHelpers,
    inheritHelpers: () => inheritHelpers,
    initially: () => initiallyOf,
    isAsyncIter: () => isAsyncIter,
    iterableHelpers: () => iterableHelpers,
    map: () => mapOf,
    merge: () => merge,
    multi: () => multiOf,
    once: () => once,
    queueIteratableIterator: () => queueIteratableIterator,
    unique: () => uniqueOf,
    waitFor: () => waitForOf
  });

  // src/feeds.ts
  var feeds = /* @__PURE__ */ new WeakMap();
  var feeding = 0;
  function isFeeding() {
    return feeding > 0;
  }
  function asFeed(fn) {
    feeding += 1;
    try {
      fn();
    } finally {
      feeding -= 1;
    }
  }
  function currentFeed(obj, k) {
    return feeds.get(obj)?.get(k);
  }
  function stopFeed(obj, k) {
    const map2 = feeds.get(obj);
    const feed = map2?.get(k);
    if (feed) {
      map2.delete(k);
      feed.stop();
    }
  }
  function startFeed(obj, k, feed) {
    stopFeed(obj, k);
    let map2 = feeds.get(obj);
    if (!map2) feeds.set(obj, map2 = /* @__PURE__ */ new Map());
    map2.set(k, feed);
  }
  function endFeed(obj, k, feed) {
    const map2 = feeds.get(obj);
    if (map2?.get(k) === feed)
      map2.delete(k);
  }

  // src/iterators.ts
  var Iterability = Symbol("Iterability");
  function isAsyncIterator(o) {
    return isObjectLike(o) && "next" in o && typeof o?.next === "function";
  }
  function isAsyncIterable(o) {
    return isObjectLike(o) && Symbol.asyncIterator in o && typeof o[Symbol.asyncIterator] === "function";
  }
  function isAsyncIter(o) {
    return isAsyncIterable(o) || isAsyncIterator(o);
  }
  function asyncIterator(o) {
    if (isAsyncIterable(o)) return o[Symbol.asyncIterator]();
    if (isAsyncIterator(o)) return o;
    throw new Error("Not an async provider");
  }
  var asyncExtras = {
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
      const sources = Object.assign({ "_this": this }, others);
      return combine(sources, opts);
    }
  };
  var extraKeys = [...Object.getOwnPropertySymbols(asyncExtras), ...Object.keys(asyncExtras)];
  var iteratorCallSite = Symbol("IteratorCallSite");
  function assignHidden(d, s) {
    const keys = [...Object.getOwnPropertyNames(s), ...Object.getOwnPropertySymbols(s)];
    for (const k of keys) {
      Object.defineProperty(d, k, { ...Object.getOwnPropertyDescriptor(s, k), enumerable: false });
    }
    if (DEBUG) {
      if (!(iteratorCallSite in d)) Object.defineProperty(d, iteratorCallSite, { value: new Error().stack });
    }
    return d;
  }
  var _pending = Symbol("pending");
  var _items = Symbol("items");
  function internalQueueIteratableIterator(stop = () => {
  }) {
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
          return Promise.resolve({ done: true, value: void 0 });
        const value = deferred();
        value.catch((ex) => {
        });
        q[_pending].unshift(value);
        return value;
      },
      return(v) {
        const value = { done: true, value: void 0 };
        if (q[_pending]) {
          try {
            stop();
          } catch (ex) {
          }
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
          } catch (ex) {
          }
          while (q[_pending].length)
            q[_pending].pop().reject(value.value);
          q[_items] = q[_pending] = null;
        }
        return Promise.resolve(value);
      },
      get length() {
        if (!q[_items]) return -1;
        return q[_items].length;
      },
      push(value) {
        if (!q[_pending])
          return false;
        if (q[_pending].length) {
          q[_pending].pop().resolve({ done: false, value });
        } else {
          if (!q[_items]) {
            _console.log("Discarding queue push as there are no consumers");
          } else {
            q[_items].push({ done: false, value });
          }
        }
        return true;
      }
    };
    return withHelpers(q);
  }
  var _inflight = Symbol("inflight");
  var _queued = Symbol("queued");
  function internalDebounceQueueIteratableIterator(stop = () => {
  }, backlog = "distinct") {
    const q = internalQueueIteratableIterator(stop);
    q[_inflight] = /* @__PURE__ */ new Set();
    q[_queued] = /* @__PURE__ */ new Set();
    const next = q.next;
    q.next = function() {
      if (q[_items]?.length)
        q[_queued].delete(q[_items][0].value);
      return next();
    };
    q.push = function(value) {
      if (!q[_pending])
        return false;
      if (q[_inflight].has(value))
        return true;
      if (q[_pending].length) {
        q[_inflight].add(value);
        const p = q[_pending].pop();
        p.finally(() => q[_inflight].delete(value));
        p.resolve({ done: false, value });
      } else {
        if (!q[_items]) {
          _console.log("Discarding queue push as there are no consumers");
        } else if (backlog === "latest") {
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
    };
    return q;
  }
  var queueIteratableIterator = internalQueueIteratableIterator;
  var debounceQueueIteratableIterator = internalDebounceQueueIteratableIterator;
  var _proxiedAsyncIterator = Symbol("_proxiedAsyncIterator");
  function defineIterableProperty(obj, name, v, backlog = "distinct", latestAssignmentWins = false) {
    let queue;
    let consumers;
    function source() {
      if (!queue || queue.length < 0) {
        queue = debounceQueueIteratableIterator(void 0, backlog);
        consumers = queue.multi();
      }
      return consumers;
    }
    const push = (v2) => (source(), queue.push(v2));
    const extras = { [Symbol.asyncIterator]() {
      return source()[Symbol.asyncIterator]();
    } };
    extraKeys.forEach((k) => (
      // @ts-ignore
      extras[k] = asyncExtras[k]
    ));
    if (typeof v === "object" && v && Iterability in v && v[Iterability] === "shallow") {
      extras[Iterability] = v[Iterability];
    }
    let a = box(v, extras);
    let piped = void 0;
    Object.defineProperty(obj, name, {
      get() {
        return a;
      },
      set(v2) {
        if (v2 !== a) {
          if (isAsyncIterable(v2)) {
            if (piped === v2)
              return;
            piped = v2;
            const feed = latestAssignmentWins && !isFeeding() ? { source: v2, stop() {
              if (piped === v2) piped = void 0;
            } } : void 0;
            if (feed) startFeed(obj, name, feed);
            let stack = DEBUG ? new Error() : void 0;
            if (DEBUG)
              _console.info(new Error(`Iterable "${name.toString()}" has been assigned to consume another iterator. Did you mean to declare it?`));
            consume.call(v2, (y) => {
              if (v2 !== piped) {
                throw new Error(`Piped iterable "${name.toString()}" has been replaced by another iterator`, { cause: stack });
              }
              push(y?.valueOf());
            }).catch((ex) => _console.info(ex)).finally(() => {
              if (v2 === piped) piped = void 0;
              if (feed) endFeed(obj, name, feed);
            });
            return;
          } else {
            if (latestAssignmentWins) {
              if (!isFeeding()) stopFeed(obj, name);
            } else if (piped && DEBUG) {
              _console.log(`Iterable "${name.toString()}" is already piped from another iterator, and might be overrwitten later`);
            }
            a = box(v2, extras);
          }
        }
        push(v2?.valueOf());
      },
      enumerable: true
    });
    return obj;
    function box(a2, pds) {
      if (a2 === null || a2 === void 0) {
        return assignHidden(Object.create(null, {
          valueOf: { value() {
            return a2;
          }, writable: true, configurable: true },
          toJSON: { value() {
            return a2;
          }, writable: true, configurable: true }
        }), pds);
      }
      switch (typeof a2) {
        case "bigint":
        case "boolean":
        case "number":
        case "string":
          return assignHidden(Object(a2), Object.assign(pds, {
            toJSON() {
              return a2.valueOf();
            }
          }));
        case "function":
        case "object":
          return boxObject(a2, pds);
      }
      throw new TypeError('Iterable properties cannot be of type "' + typeof a2 + '"');
    }
    function isProxiedAsyncIterator(o) {
      return isObjectLike(o) && _proxiedAsyncIterator in o;
    }
    function destructure(o, path) {
      const fields = path.split(".").slice(1);
      for (let i = 0; i < fields.length && (o = o?.[fields[i]]) !== void 0; i++) ;
      return o;
    }
    function boxObject(a2, pds) {
      let withPath;
      let withoutPath;
      return new Proxy(a2, handler());
      function handler(path = "") {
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
              push({ [_proxiedAsyncIterator]: { a: a2, path } });
            }
            return Reflect.set(target, key, value, receiver);
          },
          deleteProperty(target, key) {
            if (Reflect.deleteProperty(target, key)) {
              push({ [_proxiedAsyncIterator]: { a: a2, path } });
              return true;
            }
            return false;
          },
          // When getting the value of a boxed object member, prefer asyncExtraIterable over target keys
          get(target, key, receiver) {
            if (Object.hasOwn(pds, key)) {
              if (!path.length) {
                withoutPath ?? (withoutPath = filterMap(pds, (o) => isProxiedAsyncIterator(o) ? o[_proxiedAsyncIterator].a : o));
                return withoutPath[key];
              } else {
                withPath ?? (withPath = filterMap(pds, (o) => isProxiedAsyncIterator(o) ? o[_proxiedAsyncIterator] : { a: o, path: null }));
                let ai = filterMap(withPath, (o, p) => {
                  const v2 = destructure(o.a, path);
                  return p !== v2 || o.path === null || o.path.startsWith(path) ? v2 : Ignore;
                }, Ignore, destructure(a2, path));
                return ai[key];
              }
            }
            if (key === "valueOf" || key === "toJSON" && !("toJSON" in target))
              return () => destructure(a2, path);
            if (key === Symbol.toPrimitive) {
              return function(hint) {
                if (Reflect.has(target, key))
                  return Reflect.get(target, key, target).call(target, hint);
                if (hint === "string") return target.toString();
                if (hint === "number") return Number(target);
                return target.valueOf();
              };
            }
            if (typeof key === "string") {
              if ((!(key in target) || Object.hasOwn(target, key)) && !(Iterability in target && target[Iterability] === "shallow")) {
                const field = Reflect.get(target, key, receiver);
                return typeof field === "function" || isAsyncIter(field) ? field : new Proxy(Object(field), handler(path + "." + key));
              }
            }
            return Reflect.get(target, key, receiver);
          }
        };
      }
    }
  }
  function settledQueue() {
    const pending = /* @__PURE__ */ new Map();
    const settled = [];
    let wake;
    function settle(key, promise, ok, value) {
      if (pending.get(key) === promise) {
        settled.push({ key, promise, ok, value });
        const w = wake;
        wake = void 0;
        w?.resolve();
      }
    }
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
      get size() {
        return pending.size;
      },
      has(key) {
        return pending.has(key);
      },
      delete(key) {
        return pending.delete(key);
      },
      set(key, promise) {
        pending.set(key, promise);
        promise.then((v) => settle(key, promise, true, v), (x) => settle(key, promise, false, x));
      }
    };
  }
  var merge = (...ai) => {
    const it = /* @__PURE__ */ new Map();
    const promises = settledQueue();
    let init = () => {
      init = () => {
      };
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
            return promises.size ? promises.next().then(({ key, value: result }) => {
              if (result.done) {
                promises.delete(key);
                it.delete(key);
                results[key] = result.value;
                return this.next();
              } else {
                promises.set(
                  key,
                  it.has(key) ? Promise.resolve(it.get(key).next()).catch((ex) => ({ done: true, value: ex })) : Promise.resolve({ done: true, value: void 0 })
                );
                return result;
              }
            }).catch((ex) => {
              return this.throw(ex);
            }) : Promise.resolve({ done: true, value: results });
          },
          async return(r) {
            for (const key of it.keys()) {
              if (promises.has(key)) {
                promises.delete(key);
                results[key] = await it.get(key)?.return?.({ done: true, value: r }).then((v) => v.value, (ex) => ex);
              }
            }
            return { done: true, value: results };
          },
          async throw(ex) {
            for (const key of it.keys()) {
              if (promises.has(key)) {
                promises.delete(key);
                results[key] = await it.get(key)?.throw?.(ex).then((v) => v.value, (ex2) => ex2);
              }
            }
            return { done: true, value: results };
          }
        };
      }
    };
    return withHelpers(merged);
  };
  var combine = (src, opts = {}) => {
    const accumulated = opts.initially ? opts.initially : {};
    const si = /* @__PURE__ */ new Map();
    let pc;
    const ci = {
      [Symbol.asyncIterator]() {
        return {
          __proto__: ci,
          next() {
            if (pc === void 0) {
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
                    return { done: true, value: void 0 };
                  return step();
                } else {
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
  var helpersInherited = false;
  var helpersPrototype;
  function inheritHelpers(inherit) {
    helpersInherited = inherit;
  }
  function withHelpers(ai) {
    if (!helpersInherited)
      return iterableHelpers(ai);
    const proto = helpersPrototype ?? (helpersPrototype = assignHidden(Object.create(Object.prototype), asyncExtras));
    Object.setPrototypeOf(ai, proto);
    if (DEBUG && !(iteratorCallSite in ai)) Object.defineProperty(ai, iteratorCallSite, { value: new Error().stack });
    return ai;
  }
  function isExtraIterable(i) {
    return isAsyncIterable(i) && extraKeys.every((k) => k in i && i[k] === asyncExtras[k]);
  }
  function iterableHelpers(ai) {
    if (!isExtraIterable(ai)) {
      assignHidden(ai, asyncExtras);
    }
    return ai;
  }
  function generatorHelpers(g) {
    return function(...args) {
      const ai = g(...args);
      return iterableHelpers(ai);
    };
  }
  async function consume(f) {
    let last = void 0;
    for await (const u of this) {
      last = f?.(u);
    }
    await last;
  }
  var Ignore = Symbol("Ignore");
  async function* once(v) {
    yield v;
  }
  function resolveSync(v, then, except) {
    if (isPromiseLike(v))
      return v.then(then, except);
    try {
      return then(v);
    } catch (ex) {
      return except(ex);
    }
  }
  function filterMap(source, fn, initialValue = Ignore, initialPrev = Ignore) {
    let fai = {
      [Symbol.asyncIterator]() {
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
                const init = initialValue.then((value) => ({ done: false, value }));
                initialValue = Ignore;
                return init;
              } else {
                const init = Promise.resolve({ done: false, value: initialValue });
                initialValue = Ignore;
                return init;
              }
            }
            return new Promise(function step(resolve, reject) {
              if (!ai)
                ai = source[Symbol.asyncIterator]();
              ai.next(...args).then(
                (p) => p.done ? (prev = Ignore, resolve(p)) : resolveSync(
                  fn(p.value, prev),
                  (f) => f === Ignore ? step(resolve, reject) : resolve({ done: false, value: prev = f }),
                  (ex) => {
                    prev = Ignore;
                    const sourceResponse = ai?.throw?.(ex) ?? ai?.return?.(ex);
                    if (isPromiseLike(sourceResponse)) sourceResponse.then(reject, reject);
                    else reject({ done: true, value: ex });
                  }
                ),
                (ex) => {
                  prev = Ignore;
                  reject({ done: true, value: ex });
                }
              ).catch((ex) => {
                prev = Ignore;
                const sourceResponse = ai?.throw?.(ex) ?? ai?.return?.(ex);
                if (isPromiseLike(sourceResponse)) sourceResponse.then(reject, reject);
                else reject({ done: true, value: sourceResponse });
              });
            });
          },
          throw(ex) {
            return Promise.resolve(ai?.throw?.(ex) ?? ai?.return?.(ex)).then(done, done);
          },
          return(v) {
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
    return filterMap(this, async (o) => await fn(o) ? o : Ignore);
  }
  function unique(isDifferent) {
    return isDifferent ? filterMap(this, (o, p) => {
      if (p === Ignore) return o;
      const d = isDifferent(o, p);
      return isPromiseLike(d) ? d.then((d2) => d2 ? o : Ignore) : d ? o : Ignore;
    }) : filterMap(this, (o, p) => o === p ? Ignore : o);
  }
  function initially(initValue) {
    return filterMap(this, (o) => o, initValue);
  }
  function waitFor(cb) {
    return filterMap(this, (o) => new Promise((resolve) => {
      cb(() => resolve(o));
      return o;
    }));
  }
  function multi() {
    const source = this;
    const consumers = /* @__PURE__ */ new Set();
    let current;
    let ai = void 0;
    let latest;
    let produced = 0;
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
          ai.next().then(step).catch((error) => {
            c.catch(() => {
            });
            c.reject({ done: true, value: error });
          });
        } else {
          current.resolve({ done: true, value: void 0 });
        }
      }
    }
    function done(v) {
      const result = { done: true, value: v?.value };
      current?.resolve(result);
      ai = mai = current = null;
      latest = void 0;
      return result;
    }
    let mai = {
      [Symbol.asyncIterator]() {
        let seen;
        return {
          __proto__: mai,
          next() {
            if (!ai) {
              ai = source[Symbol.asyncIterator]();
              step();
            }
            consumers.add(this);
            if (seen !== void 0 && seen < produced && latest) {
              seen = produced;
              return Promise.resolve(latest);
            }
            seen = produced + 1;
            return current;
          },
          throw(ex) {
            if (!consumers.has(this))
              throw new Error("AsyncIterator protocol error");
            consumers.delete(this);
            if (consumers.size)
              return Promise.resolve({ done: true, value: ex });
            return stopSource(() => ai?.throw?.(ex) ?? ai?.return?.(ex), ex);
          },
          return(v) {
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
    function stopSource(stop, v) {
      try {
        const stopping = stop();
        if (isPromiseLike(stopping)) stopping.then(void 0, () => {
        });
      } catch (ex) {
      }
      return Promise.resolve(done({ done: true, value: v }));
    }
    return withHelpers(mai);
  }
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
  function augmentGlobalAsyncGenerators() {
    let g = (async function* () {
    })();
    while (g) {
      const desc = Object.getOwnPropertyDescriptor(g, Symbol.asyncIterator);
      if (desc) {
        iterableHelpers(g);
        break;
      }
      g = Object.getPrototypeOf(g);
    }
    if (!g) {
      _console.warn("Failed to augment the prototype of `(async function*())()`");
    }
  }

  // src/dom.ts
  var XHTML_NS = "http://www.w3.org/1999/xhtml";
  function isNode(x) {
    return x !== null && typeof x === "object" && typeof x.nodeType === "number" && typeof x.nodeName === "string" && typeof x.cloneNode === "function";
  }
  function isElement(x) {
    return isNode(x) && x.nodeType === 1;
  }
  function isHTMLElement(x) {
    return isElement(x) && x.namespaceURI === XHTML_NS;
  }

  // src/when.ts
  var Ready = Object.freeze({});
  var eventObservations = /* @__PURE__ */ new WeakMap();
  function docEventHandler(ev) {
    if (!eventObservations.has(this))
      eventObservations.set(this, /* @__PURE__ */ new Map());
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
                const msg = "Container `#" + container?.id + ">" + (selector || "") + "` removed from DOM. Removing subscription";
                containerObservations.delete(o);
                terminate(new Error(msg));
              } else {
                if (selector) {
                  let matches = 0;
                  let n = ev.target;
                  for (; n && n !== container; n = n.parentNode) {
                    if (n.nodeType === 1 && (includeChildren || n === ev.target) && n.matches(selector))
                      matches += 1;
                  }
                  if (n === container) {
                    while (matches--)
                      push(ev);
                  }
                } else {
                  if (includeChildren ? container.contains(ev.target) : ev.target === container)
                    push(ev);
                }
              }
            } catch (ex) {
              _console.warn("docEventHandler", ex);
            }
          }
          if (!containerObservations.size)
            observations.delete(target);
        }
        if (target === this) break;
        target = target.parentNode;
      }
    }
  }
  function isCSSSelector(s) {
    return Boolean(s && (s.startsWith("#") || s.startsWith(".") || s.startsWith("[") && s.endsWith("]")));
  }
  function childless(sel) {
    const includeChildren = !sel || !sel.endsWith(">");
    return { includeChildren, selector: includeChildren ? sel : sel.slice(0, -1) };
  }
  function parseWhenSelector(what) {
    const parts = what.split(":");
    if (parts.length === 1) {
      if (isCSSSelector(parts[0]))
        return [childless(parts[0]), "change"];
      return [{ includeChildren: true, selector: null }, parts[0]];
    }
    if (parts.length === 2) {
      if (isCSSSelector(parts[1]) && !isCSSSelector(parts[0]))
        return [childless(parts[1]), parts[0]];
    }
    return void 0;
  }
  function doThrow(message) {
    throw new Error(message);
  }
  function whenEvent(container, what, tracker, owner = container) {
    const stopWith = owner === container ? [container] : [container, owner];
    const [{ includeChildren, selector }, eventName] = parseWhenSelector(what) ?? doThrow("Invalid WhenSelector: " + what);
    if (!eventObservations.has(container.ownerDocument))
      eventObservations.set(container.ownerDocument, /* @__PURE__ */ new Map());
    if (!eventObservations.get(container.ownerDocument).has(eventName)) {
      container.ownerDocument.addEventListener(eventName, docEventHandler, {
        passive: true,
        capture: true
      });
      eventObservations.get(container.ownerDocument).set(eventName, /* @__PURE__ */ new WeakMap());
    }
    const observations = eventObservations.get(container.ownerDocument).get(eventName);
    const queue = queueIteratableIterator(() => {
      tracker?.onRemoval(stopWith, details);
      const containerObservations = observations.get(container);
      if (containerObservations?.delete(details) && !containerObservations.size)
        observations.delete(container);
    });
    const details = {
      push: queue.push,
      terminate(ex) {
        queue.return?.(ex);
      },
      containerRef: new WeakRef(container),
      includeChildren,
      selector
    };
    if (tracker) {
      if (stopWith.some((e) => tracker.has(e))) {
        queue.return?.();
        return queue.multi();
      }
      tracker.onRemoval(stopWith, details, () => {
        queue.return?.();
      });
    }
    containerAndSelectorsMounted(container, selector ? [selector] : void 0).then((_) => {
      if (queue.length < 0)
        return;
      if (!observations.has(container))
        observations.set(container, /* @__PURE__ */ new Set());
      observations.get(container).add(details);
    });
    return queue.multi();
  }
  async function* doneImmediately() {
    return void 0;
  }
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
      throw new Error("Falsy async source will never be ready\n\n" + JSON.stringify(what));
    return typeof what === "string" && what[0] !== "@" && Boolean(parseWhenSelector(what));
  }
  async function* once2(p) {
    yield p;
  }
  function untilRemoved(src, container, tracker) {
    return {
      [Symbol.asyncIterator]() {
        const it = src[Symbol.asyncIterator]();
        if (tracker.has(container)) {
          it.return?.();
          return doneImmediately();
        }
        const removalKey = {};
        let stopped = false;
        let resolveStopped;
        const whenStopped = new Promise((resolve) => resolveStopped = resolve);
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
            if (stopped) return Promise.resolve({ done: true, value: void 0 });
            return Promise.race([it.next(...args), whenStopped]).then((r) => {
              if (r.done) stop(r.value);
              return r;
            }, (ex) => {
              stop();
              throw ex;
            });
          },
          return(v) {
            if (stopped) return Promise.resolve({ done: true, value: v });
            stop(v);
            return it.return ? it.return(v) : Promise.resolve({ done: true, value: v });
          },
          throw(ex) {
            if (stopped) return Promise.reject(ex);
            stop();
            return it.throw ? it.throw(ex) : Promise.reject(ex);
          }
        };
      }
    };
  }
  function whenUntilRemoved(tracker, container, ...sources) {
    return whenImpl(container, sources, tracker);
  }
  function whenImpl(container, sources, tracker) {
    const share = (root, alreadyShared2) => alreadyShared2 ? iterableHelpers(root) : iterableHelpers(tracker ? untilRemoved(root, container, tracker) : root).multi();
    if (!sources || sources.length === 0) {
      return chainAsync(share(whenEvent(container, "change", tracker), true));
    }
    const iterators = sources.filter((what) => typeof what !== "string" || what[0] !== "@").map((what) => typeof what === "string" ? whenEvent(container, what, tracker) : isElement(what) ? whenEvent(what, "change", tracker, container) : isPromiseLike(what) ? once2(what) : what);
    if (sources.includes("@start")) {
      let started = false;
      const start = {
        [Symbol.asyncIterator]: () => start,
        next() {
          if (started)
            return Promise.resolve({ done: true, value: void 0 });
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
    if (sources.includes("@ready")) {
      const watchSelectors = sources.filter(isValidWhenSelector).map((what) => parseWhenSelector(what)?.[0]);
      const isMissing = (sel) => Boolean(typeof sel === "string" && !container.querySelector(sel));
      const missing = watchSelectors.map((w) => w?.selector).filter(isMissing);
      let events = void 0;
      const ai = {
        [Symbol.asyncIterator]() {
          return ai;
        },
        throw(ex) {
          if (events?.throw) return events.throw(ex);
          return Promise.resolve({ done: true, value: ex });
        },
        return(v) {
          if (events?.return) return events.return(v);
          return Promise.resolve({ done: true, value: v });
        },
        next() {
          if (events) return events.next();
          return containerAndSelectorsMounted(container, missing).then(() => {
            const merged2 = iterators.length > 1 ? merge(...iterators) : iterators.length === 1 ? iterators[0] : doneImmediately();
            events = merged2[Symbol.asyncIterator]();
            return { done: false, value: Ready };
          });
        }
      };
      return chainAsync(share(ai));
    }
    const alreadyShared = iterators.length === 1 && sources.every((what) => typeof what === "string" || isElement(what));
    const merged = iterators.length > 1 ? merge(...iterators) : iterators.length === 1 ? iterators[0] : doneImmediately();
    return chainAsync(share(merged, alreadyShared));
  }
  function containerAndSelectorsMounted(container, selectors) {
    function containerIsInDOM() {
      if (container.isConnected)
        return Promise.resolve();
      const promise = new Promise((resolve, reject) => {
        return new MutationObserver((records, mutation) => {
          if (records.some((r) => r.addedNodes?.length)) {
            if (container.isConnected) {
              mutation.disconnect();
              resolve();
            }
          }
          if (records.some((r) => [...r.removedNodes].some((r2) => r2 === container || r2.contains(container)))) {
            mutation.disconnect();
            reject(new Error("Removed from DOM"));
          }
        }).observe(container.ownerDocument.body, {
          subtree: true,
          childList: true
        });
      });
      if (DEBUG) {
        const stack = new Error().stack?.replace(/^Error/, `Element not mounted after ${timeOutWarn / 1e3} seconds:`);
        const warnTimer = setTimeout(() => {
          _console.warn(stack + "\n" + container.outerHTML);
        }, timeOutWarn);
        promise.finally(() => clearTimeout(warnTimer));
      }
      return promise;
    }
    function allSelectorsPresent(missing) {
      missing = missing.filter((sel) => !container.querySelector(sel));
      if (!missing.length) {
        return Promise.resolve();
      }
      const promise = new Promise((resolve) => new MutationObserver((records, mutation) => {
        if (records.some((r) => r.addedNodes?.length)) {
          if (missing.every((sel) => container.querySelector(sel))) {
            mutation.disconnect();
            resolve();
          }
        }
      }).observe(container, {
        subtree: true,
        childList: true
      }));
      if (DEBUG) {
        const stack = new Error().stack?.replace(/^Error/, `Missing selectors after ${timeOutWarn / 1e3} seconds: `) ?? "??";
        const warnTimer = setTimeout(() => {
          _console.warn(stack + missing + "\n");
        }, timeOutWarn);
        promise.finally(() => clearTimeout(warnTimer));
      }
      return promise;
    }
    if (selectors?.length)
      return containerIsInDOM().then(() => allSelectorsPresent(selectors));
    return containerIsInDOM();
  }

  // src/tags.ts
  var callStackSymbol = Symbol("callStack");

  // src/ai-ui.ts
  function when(container, ...sources) {
    return whenUntilRemoved(sharedMutationTracker(container.ownerDocument), container, ...sources);
  }
  var UniqueID = Symbol("Unique ID");
  var trackNodes = Symbol("trackNodes");
  var trackLegacy = Symbol("onRemovalFromDOM");
  var htmlAttributeInfo = Symbol("htmlAttributeInfo");
  var htmlAttributeAliases = { class: "className", for: "htmlFor" };
  function fromHtmlAttributes(creator, attrs) {
    let base = creator;
    while (base && !(htmlAttributeInfo in base)) base = base.super;
    const info = base?.[htmlAttributeInfo];
    if (!info) return [attrs, void 0];
    const isDeclared = (k) => {
      for (let f = creator; f?.definition; f = f.super) {
        const d = f.definition;
        if (d.declare && k in d.declare || d.iterable && k in d.iterable || d.override && k in d.override) return true;
      }
      return false;
    };
    let props;
    let attributes;
    for (const k of Object.keys(attrs)) {
      if (k in info.sample() || isDeclared(k)) continue;
      const v = attrs[k];
      const isStatic = v === null || v === void 0 || ["string", "number", "boolean", "bigint"].includes(typeof v);
      let prop;
      let asAttribute = false;
      if (k === "class" && info.namespaced) {
        asAttribute = true;
      } else if (k in htmlAttributeAliases) {
        prop = htmlAttributeAliases[k];
      } else if (k === k.toLowerCase()) {
        if (!k.startsWith("data-") && !k.startsWith("aria-"))
          prop = info.caseMap().get(k.replaceAll("-", ""));
        if (!prop && k.includes("-"))
          asAttribute = true;
      }
      if (asAttribute && !isStatic) {
        if (DEBUG) _console.warn(`createElement: attribute "${k}" is not a property, so it needs a static value`);
        continue;
      }
      if (prop || asAttribute) {
        props ?? (props = { ...attrs });
        delete props[k];
        if (prop) {
          props[prop] = v;
        } else if (v !== false && v !== null && v !== void 0) {
          (attributes ?? (attributes = [])).push([k, v === true ? "" : String(v)]);
        }
      }
    }
    return [props ?? attrs, attributes];
  }
  var aiuiExtendedTagStyles = "--ai-ui-extended-tag-styles";
  var logNode = DEBUG ? ((n) => isNode(n) ? "outerHTML" in n ? n.outerHTML : `${n.textContent} ${n.nodeName}` : String(n)) : (n) => void 0;
  var defaultTagFunctionOptions = Object.freeze({
    iterableBacklog: "latest",
    sharedRemovalTracking: true,
    sharedRemovalError: true,
    latestAssignmentWins: true
  });
  var idCount = Math.floor(Math.random() * 1e9 + 1e9) | 0;
  var standandTags = [
    "a",
    "abbr",
    "address",
    "area",
    "article",
    "aside",
    "audio",
    "b",
    "base",
    "bdi",
    "bdo",
    "blockquote",
    "body",
    "br",
    "button",
    "canvas",
    "caption",
    "cite",
    "code",
    "col",
    "colgroup",
    "data",
    "datalist",
    "dd",
    "del",
    "details",
    "dfn",
    "dialog",
    "div",
    "dl",
    "dt",
    "em",
    "embed",
    "fieldset",
    "figcaption",
    "figure",
    "footer",
    "form",
    "h1",
    "h2",
    "h3",
    "h4",
    "h5",
    "h6",
    "head",
    "header",
    "hgroup",
    "hr",
    "html",
    "i",
    "iframe",
    "img",
    "input",
    "ins",
    "kbd",
    "label",
    "legend",
    "li",
    "link",
    "main",
    "map",
    "mark",
    "menu",
    "meta",
    "meter",
    "nav",
    "noscript",
    "object",
    "ol",
    "optgroup",
    "option",
    "output",
    "p",
    "picture",
    "pre",
    "progress",
    "q",
    "rp",
    "rt",
    "ruby",
    "s",
    "samp",
    "script",
    "search",
    "section",
    "select",
    "slot",
    "small",
    "source",
    "span",
    "strong",
    "style",
    "sub",
    "summary",
    "sup",
    "table",
    "tbody",
    "td",
    "template",
    "textarea",
    "tfoot",
    "th",
    "thead",
    "time",
    "title",
    "tr",
    "track",
    "u",
    "ul",
    "var",
    "video",
    "wbr"
  ];
  function idsInaccessible() {
    throw new Error("<elt>.ids is a read-only map of Elements");
  }
  var safeFunctionSymbols = [...Object.keys(Object.getOwnPropertyDescriptors(Function.prototype))].reduce((a, b) => {
    a[b] = Symbol(b);
    return a;
  }, {});
  function keyFor(id2) {
    return id2 in safeFunctionSymbols ? safeFunctionSymbols[id2] : id2;
  }
  function isChildTag(x) {
    return typeof x === "string" || typeof x === "number" || typeof x === "boolean" || isNode(x) || x === null || x === void 0 || Array.isArray(x) || isPromiseLike(x) || isAsyncIter(x) || typeof x === "object" && Symbol.iterator in x && typeof x[Symbol.iterator] === "function";
  }
  var tag = function(_1, _2, _3) {
    const [nameSpace, tags, specifiedOptions] = typeof _1 === "string" || _1 === null ? [_1, _2, _3] : Array.isArray(_1) ? [null, _1, _2] : [null, standandTags, _1];
    const options = { ...specifiedOptions };
    for (const k in defaultTagFunctionOptions) {
      const key = k;
      if (options[key] === void 0)
        options[key] = defaultTagFunctionOptions[key];
    }
    const commonProperties = options?.commonProperties;
    const latestAssignmentWins = Boolean(options?.latestAssignmentWins);
    const thisDoc = options?.document ?? globalThis.document;
    const isTestEnv = thisDoc.documentURI === "about:testing";
    const DynamicElementError = options?.ErrorTag || function DyamicElementError({ error }) {
      return thisDoc.createComment(error instanceof Error ? error.toString() : "Error:\n" + JSON.stringify(error, null, 2));
    };
    function reportDynamicError(message, error, where, ...debugInfo) {
      if (options?.logDynamicErrors)
        globalThis.console.error("(AI-UI)", message, error, where, ...DEBUG ? debugInfo : []);
      else
        _console.warn(message, error, Array.isArray(where) ? where.map(logNode).join("\n") : logNode(where), ...debugInfo);
    }
    const removedNodes = options?.sharedRemovalTracking ? sharedMutationTracker(thisDoc) : mutationTracker(thisDoc);
    function DomPromiseContainer(label) {
      return thisDoc.createComment(label ? label.toString() : DEBUG ? new Error("promise").stack?.replace(/^Error: /, "") || "promise" : "promise");
    }
    if (!thisDoc.getElementById(aiuiExtendedTagStyles)) {
      thisDoc.head.appendChild(Object.assign(thisDoc.createElement("STYLE"), { id: aiuiExtendedTagStyles }));
    }
    const warned = /* @__PURE__ */ new Set();
    const tagPrototypes = Object.create(
      null,
      {
        when: {
          writable: false,
          configurable: true,
          enumerable: false,
          value: function(...what) {
            return whenUntilRemoved(removedNodes, this, ...what);
          }
        },
        attributes: {
          ...Object.getOwnPropertyDescriptor(Element.prototype, "attributes"),
          set(a) {
            if (isAsyncIter(a)) {
              const ai = asyncIterator(a);
              const step = () => ai.next().then(
                ({ done, value }) => {
                  assignProps(this, value);
                  done || step();
                }
              ).catch(
                (ex) => _console.warn(ex)
              );
              step();
            } else assignProps(this, a);
          }
        },
        ids: {
          // .ids is a getter that when invoked for the first time
          // lazily creates a Proxy that provides live access to children by id
          configurable: true,
          enumerable: true,
          set: idsInaccessible,
          get() {
            const idProxy = new Proxy((() => {
            }), {
              apply(target, thisArg, args) {
                try {
                  return thisArg.constructor.definition.ids[args[0].id](...args);
                } catch (ex) {
                  throw new Error(`<elt>.ids.${args?.[0]?.id} is not a tag-creating function`, { cause: ex });
                }
              },
              construct: idsInaccessible,
              defineProperty: idsInaccessible,
              deleteProperty: idsInaccessible,
              set: idsInaccessible,
              setPrototypeOf: idsInaccessible,
              getPrototypeOf() {
                return null;
              },
              // The target must stay extensible, as it caches the ids and reports them as its own properties,
              // so Proxy rules require isExtensible() to report that. defineProperty and set still refuse new members.
              isExtensible() {
                return true;
              },
              preventExtensions: idsInaccessible,
              getOwnPropertyDescriptor(target, p) {
                if (this.get(target, p, null))
                  return Reflect.getOwnPropertyDescriptor(target, keyFor(p));
              },
              has(target, p) {
                const r = this.get(target, p, null);
                return Boolean(r);
              },
              ownKeys: (target) => {
                const ids = [...this.querySelectorAll(`[id]`)].map((e) => e.id);
                const unique2 = [...new Set(ids)];
                if (DEBUG && ids.length !== unique2.length)
                  _console.log(`Element contains multiple, shadowed decendant ids`, unique2);
                return unique2;
              },
              get: (target, p, receiver) => {
                if (typeof p === "string") {
                  const pk = keyFor(p);
                  if (pk in target) {
                    const ref = target[pk].deref();
                    if (ref && ref.id === p && this.contains(ref))
                      return ref;
                    delete target[pk];
                  }
                  let e;
                  if (DEBUG) {
                    const nl = this.querySelectorAll("#" + CSS.escape(p));
                    if (nl.length > 1) {
                      if (!warned.has(p)) {
                        warned.add(p);
                        _console.log(
                          `Element contains multiple, shadowed decendants with ID "${p}"`
                          /*,`\n\t${logNode(this)}`*/
                        );
                      }
                    }
                    e = nl[0];
                  } else {
                    e = this.querySelector("#" + CSS.escape(p)) ?? void 0;
                  }
                  if (e)
                    Reflect.set(target, pk, new WeakRef(e), target);
                  return e;
                }
              }
            });
            Object.defineProperty(this, "ids", {
              configurable: true,
              enumerable: true,
              set: idsInaccessible,
              get() {
                return idProxy;
              }
            });
            return idProxy;
          }
        }
      }
    );
    if (options?.enableOnRemovedFromDOM) {
      Object.defineProperty(tagPrototypes, "onRemovedFromDOM", {
        configurable: true,
        enumerable: false,
        set: function(fn) {
          removedNodes.onRemoval([this], trackLegacy, fn);
        },
        get: function() {
          removedNodes.getRemovalHandler(this, trackLegacy);
        }
      });
    }
    if (commonProperties)
      deepDefine(tagPrototypes, commonProperties);
    function nodesWithin(region, c) {
      const outer = enclosingRegion;
      enclosingRegion = region;
      try {
        return [...nodes(c)];
      } finally {
        enclosingRegion = outer;
      }
    }
    function* nodes(...childTags) {
      function notViableTag(c) {
        return c === void 0 || c === null || c === Ignore;
      }
      for (const c of childTags) {
        if (notViableTag(c))
          continue;
        if (isPromiseLike(c)) {
          let g = [DomPromiseContainer()];
          const enclosing = enclosingRegion;
          c.then((replacement) => {
            const old = g;
            if (old) {
              g = nodesWithin(enclosing, replacement);
              removedNodes.onRemoval(g, trackNodes, () => {
                g = void 0;
              });
              for (let i = 0; i < old.length; i++) {
                if (i === 0)
                  old[i].replaceWith(...g);
                else
                  old[i].remove();
              }
              enclosing?.replaced(old, g);
            }
          });
          if (g) yield* g;
          continue;
        }
        if (isNode(c)) {
          yield c;
          continue;
        }
        if (c && typeof c === "object" && Symbol.iterator in c && !(Symbol.asyncIterator in c) && c[Symbol.iterator]) {
          for (const ch of c) {
            if (isNode(ch) && !isPromiseLike(ch))
              yield ch;
            else if (typeof ch === "string")
              yield thisDoc.createTextNode(ch);
            else
              yield* nodes(ch);
          }
          continue;
        }
        if (isAsyncIter(c)) {
          const insertionStack = DEBUG ? "\n" + new Error().stack?.replace(/^Error: /, "Insertion :") : "";
          let ap = asyncIterator(c);
          let notYetMounted = true;
          const terminateSource = (force = false) => {
            if (!ap || !replacement.nodes)
              return true;
            if (force || replacement.nodes.every((e) => removedNodes.has(e))) {
              replacement.nodes?.forEach((e) => removedNodes.add(e));
              const reason = DEBUG || !options?.sharedRemovalError ? new Error("Element(s) have been removed from the document: " + replacement.nodes.map(logNode).join("\n") + insertionStack) : sharedRemovalError;
              replacement.nodes = null;
              ap.return?.(reason);
              ap = null;
              return true;
            }
            return false;
          };
          const unboxed = c.valueOf();
          const enclosing = enclosingRegion;
          const replacement = {
            nodes: null,
            // A dynamic child nested in this one has replaced some of the nodes this one shows (#65)
            replaced(old, now) {
              if (!this.nodes) return;
              const was = new Set(old);
              const i = this.nodes.findIndex((e) => was.has(e));
              if (i < 0) return;
              removedNodes.onRemoval(old, replacement);
              this.nodes = [...this.nodes.slice(0, i), ...now, ...this.nodes.slice(i).filter((e) => !was.has(e))];
              removedNodes.onRemoval(now, replacement, terminateSource);
              enclosing?.replaced(old, now);
            },
            [Symbol.iterator]() {
              return this.nodes?.[Symbol.iterator]() ?? { next() {
                return { done: true, value: void 0 };
              } };
            }
          };
          replacement.nodes = unboxed === c ? [] : nodesWithin(replacement, unboxed);
          if (!replacement.nodes.length)
            replacement.nodes = [DomPromiseContainer()];
          removedNodes.onRemoval(replacement.nodes, replacement, terminateSource);
          const debugUnmounted = DEBUG ? (() => {
            const createdAt = Date.now() + timeOutWarn;
            const createdBy = new Error("Created by").stack;
            let f = () => {
              if (notYetMounted && createdAt && createdAt < Date.now()) {
                f = () => {
                };
                _console.warn(`Async element not mounted after ${timeOutWarn / 1e3} seconds. If it is never mounted, it will leak.`, createdBy, replacement.nodes?.map(logNode));
              }
            };
            return f;
          })() : null;
          (function step() {
            ap.next().then((es) => {
              if (!es.done) {
                if (!replacement.nodes) {
                  ap?.throw?.(new Error("Already ternimated"));
                  return;
                }
                const mounted = replacement.nodes.filter((e) => e.isConnected);
                const n = notYetMounted ? replacement.nodes : mounted;
                if (notYetMounted && mounted.length) notYetMounted = false;
                if (!terminateSource(!n.length)) {
                  debugUnmounted?.();
                  const old = replacement.nodes;
                  removedNodes.onRemoval(old, replacement);
                  replacement.nodes = nodesWithin(replacement, unbox(es.value));
                  if (!replacement.nodes.length)
                    replacement.nodes = [DomPromiseContainer()];
                  removedNodes.onRemoval(replacement.nodes, replacement, terminateSource);
                  const retained = n.length > 1 ? new Set(replacement.nodes) : void 0;
                  for (let i = 0; i < n.length; i++) {
                    if (i === 0)
                      n[0].replaceWith(...replacement.nodes);
                    else if (!retained.has(n[i]))
                      n[i].remove();
                    removedNodes.add(n[i]);
                  }
                  enclosing?.replaced(old, replacement.nodes);
                  step();
                }
              }
            }).catch((errorValue) => {
              const error = errorValue?.value ?? errorValue;
              const n = replacement.nodes?.filter((n2) => Boolean(n2?.parentNode));
              if (n?.length) {
                reportDynamicError("Dynamic content termination", error, n[0].parentNode ?? n, insertionStack);
                const errorNode = DynamicElementError({ error });
                n[0].replaceWith(errorNode);
                n.slice(1).forEach((e) => e?.remove());
                enclosing?.replaced(replacement.nodes, [errorNode]);
              } else if (replacement.nodes)
                reportDynamicError("Dynamic content termination (not shown, as it is not in the document)", error, replacement.nodes, insertionStack);
              else
                _console.warn("Can't report error", errorValue);
              replacement.nodes = null;
              ap = null;
            });
          })();
          if (replacement.nodes) yield* replacement;
          continue;
        }
        yield thisDoc.createTextNode(c.toString());
      }
    }
    if (!nameSpace) {
      Object.assign(tag, {
        nodes,
        // Build DOM Node[] from ChildTags
        UniqueID
      });
    }
    const plainObjectPrototype = Object.getPrototypeOf({});
    function isMergeable(value) {
      if (Array.isArray(value)) return true;
      const proto = Object.getPrototypeOf(value);
      return !proto || !Object.getPrototypeOf(proto);
    }
    function canMergeInto(dest) {
      return dest !== null && typeof dest === "object";
    }
    function deepDefine(d, s, declaration) {
      if (s === null || s === void 0 || typeof s !== "object" || s === d)
        return;
      for (const [k, srcDesc] of Object.entries(Object.getOwnPropertyDescriptors(s))) {
        try {
          if ("value" in srcDesc) {
            const value = srcDesc.value;
            if (value && isAsyncIter(value)) {
              Object.defineProperty(d, k, srcDesc);
            } else {
              if (value && typeof value === "object" && !isPromiseLike(value)) {
                if (!(k in d)) {
                  if (declaration) {
                    if (Object.getPrototypeOf(value) === plainObjectPrototype || !Object.getPrototypeOf(value)) {
                      deepDefine(srcDesc.value = {}, value);
                    } else if (Array.isArray(value)) {
                      deepDefine(srcDesc.value = [], value);
                    } else {
                      _console.warn(`Declared propety '${k}' is not a plain object and must be assigned by reference, possibly polluting other instances of this tag`, d, value);
                    }
                  }
                  Object.defineProperty(d, k, srcDesc);
                } else {
                  if (isNode(value)) {
                    _console.info(`Having DOM Nodes as properties of other DOM Nodes is a bad idea as it makes the DOM tree into a cyclic graph. You should reference nodes by ID or via a collection such as .childNodes. Propety: '${k}' value: ${logNode(value)} destination: ${isNode(d) ? logNode(d) : d}`);
                    d[k] = value;
                  } else {
                    if (d[k] !== value) {
                      if (!isMergeable(value)) {
                        d[k] = value;
                      } else if (!canMergeInto(d[k])) {
                        deepDefine(d[k] = Array.isArray(value) ? [] : {}, value);
                      } else if (Array.isArray(d[k]) && d[k].length !== value.length) {
                        if (value.constructor === Object || value.constructor === Array) {
                          deepDefine(d[k] = new value.constructor(), value);
                        } else {
                          d[k] = value;
                        }
                      } else {
                        deepDefine(d[k], value);
                      }
                    }
                  }
                }
              } else {
                if (s[k] !== void 0)
                  d[k] = s[k];
              }
            }
          } else {
            Object.defineProperty(d, k, srcDesc);
          }
        } catch (ex) {
          _console.warn("deepAssign", k, s[k], ex);
          throw ex;
        }
      }
    }
    function unbox(a) {
      if (a === null) return null;
      const v = a?.valueOf();
      return Array.isArray(v) ? Array.prototype.map.call(v, unbox) : v;
    }
    function assignProps(base, props) {
      if (!(callStackSymbol in props)) {
        (function assign(d, s) {
          if (s === null || s === void 0 || typeof s !== "object")
            return;
          const sourceEntries = Object.entries(Object.getOwnPropertyDescriptors(s));
          if (!Array.isArray(s)) {
            sourceEntries.sort((a) => {
              const desc = Object.getOwnPropertyDescriptor(d, a[0]);
              if (desc) {
                if ("value" in desc) return -1;
                if ("set" in desc) return 1;
                if ("get" in desc) return 1;
              }
              return 0;
            });
          }
          const set = isTestEnv || !isElement(d) || isHTMLElement(d) ? (k, v) => {
            d[k] = v;
          } : (k, v) => {
            if ((v === null || typeof v === "number" || typeof v === "boolean" || typeof v === "string") && (!(k in d) || typeof d[k] !== "string"))
              d.setAttribute(k === "className" ? "class" : k, String(v));
            else
              d[k] = v;
          };
          const assigned = latestAssignmentWins ? (k) => {
            if (!isFeeding()) stopFeed(d, k);
          } : void 0;
          for (const [k, srcDesc] of sourceEntries) {
            try {
              if ("value" in srcDesc) {
                const value = srcDesc.value;
                if (isAsyncIter(value)) {
                  assignIterable(value, k);
                } else if (isPromiseLike(value)) {
                  let feed;
                  if (latestAssignmentWins && !isFeeding()) {
                    feed = { source: value, stop() {
                      feed = void 0;
                    } };
                    startFeed(d, k, feed);
                  }
                  const isPromised = Boolean(feed);
                  value.then((v) => {
                    if (isPromised) {
                      if (!feed) return;
                      endFeed(d, k, feed);
                    }
                    if (!removedNodes.has(base)) {
                      if (v && typeof v === "object") {
                        if (isAsyncIter(v)) {
                          assignIterable(v, k);
                        } else {
                          assignObject(v, k);
                        }
                      } else {
                        if (s[k] !== void 0)
                          set(k, v);
                      }
                    }
                  }, (error) => reportDynamicError(`Exception in promised attribute '${k}'`, error, base));
                } else if (!isAsyncIter(value)) {
                  assigned?.(k);
                  if (value && typeof value === "object" && !isPromiseLike(value))
                    assignObject(value, k);
                  else {
                    if (s[k] !== void 0)
                      set(k, s[k]);
                  }
                }
              } else {
                Object.defineProperty(d, k, srcDesc);
              }
            } catch (ex) {
              _console.warn("assignProps", k, s[k], ex);
              throw ex;
            }
          }
          function assignIterable(iter, k) {
            let feed;
            if (latestAssignmentWins && !isFeeding()) {
              if (currentFeed(d, k)?.source === iter) return;
              feed = { source: iter, stop() {
                stop();
              } };
              startFeed(d, k, feed);
            }
            let ap = asyncIterator(iter);
            const removalKey = {};
            const finished = () => {
              ap = null;
              removedNodes.onRemoval([base], removalKey);
              if (feed) endFeed(d, k, feed);
            };
            const stop = () => {
              const it = ap;
              if (it) {
                finished();
                it.return?.();
              }
            };
            let createdAt = Date.now() + timeOutWarn;
            const createdBy = DEBUG && new Error("Created by").stack;
            let mounted = false;
            const update = (es) => {
              if (!ap) return;
              if (es.done) {
                finished();
              } else {
                mounted = mounted || base.isConnected;
                if (removedNodes.has(base)) {
                  return;
                }
                const value = unbox(es.value);
                asFeed(() => {
                  if (typeof value === "object" && value !== null) {
                    assignObject(value, k);
                  } else {
                    if (value !== void 0)
                      set(k, value);
                  }
                });
                if (DEBUG && !mounted && createdAt < Date.now()) {
                  createdAt = Number.MAX_SAFE_INTEGER;
                  _console.warn(`Element with async attribute '${k}' not mounted after ${timeOutWarn / 1e3} seconds. If it is never mounted, it will leak.
Element contains: ${logNode(base)}
${createdBy}`);
                }
                ap?.next().then(update).catch(error);
              }
            };
            const error = (errorValue) => {
              if (!ap) return;
              finished();
              if (errorValue) {
                reportDynamicError(`Dynamic attribute termination '${k}'`, errorValue, base, createdBy || "");
                base.appendChild(DynamicElementError({ error: errorValue }));
              }
            };
            const unboxed = iter.valueOf();
            if (unboxed !== void 0 && unboxed !== iter && !isAsyncIter(unboxed))
              update({ done: false, value: unboxed });
            else
              ap.next().then(update).catch(error);
            if (ap) removedNodes.onRemoval([base], removalKey, stop);
          }
          function assignObject(value, k) {
            if (isNode(value)) {
              _console.info(`Having DOM Nodes as properties of other DOM Nodes is a bad idea as it makes the DOM tree into a cyclic graph. You should reference nodes by ID or via a collection such as .childNodes. Propety: '${k}' value: ${logNode(value)} destination: ${isNode(base) ? logNode(base) : base}`);
              set(k, value);
            } else {
              if (!(k in d) || d[k] === value || !canMergeInto(d[k]) || !isMergeable(value) || Array.isArray(d[k]) && d[k].length !== value.length) {
                if (isMergeable(value)) {
                  const copy = Array.isArray(value) ? [] : {};
                  assign(copy, value);
                  set(k, copy);
                } else {
                  set(k, value);
                }
              } else {
                if (Object.getOwnPropertyDescriptor(d, k)?.set)
                  set(k, value);
                else
                  assign(d[k], value);
              }
            }
          }
        })(base, props);
      }
    }
    function tagHasInstance(e) {
      for (let c = e.constructor; c; c = c.super) {
        if (c === this)
          return true;
      }
      return false;
    }
    function extended(_overrides) {
      const instanceDefinition = typeof _overrides !== "function" ? (instance) => Object.assign({}, _overrides, instance) : _overrides;
      const uniqueTagID = (idCount++).toString(36) + Math.random().toString(36).slice(2);
      const staticExtensions = instanceDefinition({ [UniqueID]: uniqueTagID });
      if (staticExtensions.styles) {
        thisDoc.getElementById(aiuiExtendedTagStyles)?.appendChild(thisDoc.createTextNode(staticExtensions.styles + "\n"));
      }
      const extendTagFn = (attrs, ...children) => {
        const noAttrs = isChildTag(attrs);
        const newCallStack = [];
        const combinedAttrs = { [callStackSymbol]: (noAttrs ? newCallStack : attrs[callStackSymbol]) ?? newCallStack };
        const e = noAttrs ? this(combinedAttrs, attrs, ...children) : this(combinedAttrs, ...children);
        e.constructor = extendTag;
        const tagDefinition = instanceDefinition({ [UniqueID]: uniqueTagID });
        combinedAttrs[callStackSymbol].push(tagDefinition);
        if (DEBUG) {
          const isAncestral = (creator, key) => {
            for (let f = creator; f; f = f.super)
              if (f.definition?.declare && key in f.definition.declare) return true;
            return false;
          };
          if (tagDefinition.declare) {
            const clash = Object.keys(tagDefinition.declare).filter((k) => k in e || isAncestral(this, k));
            if (clash.length) {
              _console.log(`Declared keys '${clash}' in ${extendTag.name} already exist in base '${this.valueOf()}'`);
            }
          }
          if (tagDefinition.override) {
            const clash = Object.keys(tagDefinition.override).filter((k) => !(k in e) && !(commonProperties && k in commonProperties) && !isAncestral(this, k));
            if (clash.length) {
              _console.log(`Overridden keys '${clash}' in ${extendTag.name} do not exist in base '${this.valueOf()}'`);
            }
          }
        }
        deepDefine(e, tagDefinition.declare, true);
        deepDefine(e, tagDefinition.override);
        const reAssign = /* @__PURE__ */ new Set();
        tagDefinition.iterable && Object.keys(tagDefinition.iterable).forEach((k) => {
          if (k in e) {
            _console.log(`Ignoring attempt to re-define iterable property "${k}" as it could already have consumers`);
            reAssign.add(k);
          } else {
            defineIterableProperty(e, k, tagDefinition.iterable[k], options?.iterableBacklog, latestAssignmentWins);
          }
        });
        if (combinedAttrs[callStackSymbol] === newCallStack) {
          if (!noAttrs)
            assignProps(e, attrs);
          for (const base of newCallStack) {
            const children2 = base?.constructed?.call(e);
            if (isChildTag(children2))
              e.append(...nodes(children2));
          }
          const combinedInitialIterableValues = {};
          let hasInitialValues = false;
          for (const base of newCallStack) {
            if (base.iterable) for (const k of Object.keys(base.iterable)) {
              const attrExists = !noAttrs && k in attrs;
              if (!attrExists || reAssign.has(k)) {
                const value = e[k]?.valueOf();
                if (value !== void 0) {
                  combinedInitialIterableValues[k] = value;
                  hasInitialValues = true;
                }
              }
            }
          }
          if (hasInitialValues)
            asFeed(() => Object.assign(e, combinedInitialIterableValues));
        }
        return e;
      };
      const extendTag = Object.assign(extendTagFn, {
        super: this,
        definition: Object.assign(staticExtensions, { [UniqueID]: uniqueTagID }),
        extended,
        valueOf: () => {
          const keys = [...Object.keys(staticExtensions.declare || {}), ...Object.keys(staticExtensions.iterable || {})];
          return `${extendTag.name}: {${keys.join(", ")}}
 \u21AA ${this.valueOf()}`;
        }
      });
      Object.defineProperty(extendTag, Symbol.hasInstance, {
        value: tagHasInstance,
        writable: true,
        configurable: true
      });
      const fullProto = {};
      (function walkProto(creator) {
        if (creator?.super)
          walkProto(creator.super);
        const proto = creator.definition;
        if (proto) {
          deepDefine(fullProto, proto?.override);
          deepDefine(fullProto, proto?.declare);
        }
      })(this);
      deepDefine(fullProto, staticExtensions.override);
      deepDefine(fullProto, staticExtensions.declare);
      Object.defineProperties(extendTag, Object.getOwnPropertyDescriptors(fullProto));
      const creatorName = fullProto && "className" in fullProto && typeof fullProto.className === "string" ? fullProto.className : uniqueTagID;
      const callSite = DEBUG ? new Error().stack?.split("\n")[2] ?? "" : "";
      Object.defineProperty(extendTag, "name", {
        value: "<ai-" + creatorName.replace(/\s+/g, "-") + callSite + ">"
      });
      if (DEBUG) {
        const extraUnknownProps = Object.keys(staticExtensions).filter((k) => !["styles", "ids", "constructed", "declare", "override", "iterable"].includes(k));
        if (extraUnknownProps.length) {
          _console.log(`${extendTag.name} defines extraneous keys '${extraUnknownProps}', which are unknown`);
        }
      }
      return extendTag;
    }
    const createElement = function(name, attrs, ...children) {
      if (Array.isArray(this)) this[0] = 3;
      if (isNode(name)) return name;
      if (name === baseTagCreators.createElement) return [...nodes(...children)];
      const creator = typeof name === "string" && name in baseTagCreators ? baseTagCreators[name] : typeof name === "function" ? name : void 0;
      if (!creator)
        return DynamicElementError({ error: new Error("Illegal type in createElement:" + name) });
      const [props, attributes] = attrs && typeof attrs === "object" ? fromHtmlAttributes(creator, attrs) : [attrs, void 0];
      const e = creator(props, children);
      if (attributes && isElement(e)) for (const [k, v] of attributes) e.setAttribute(k, v);
      return e;
    };
    const baseTagCreators = {
      createElement
    };
    function createTag(k) {
      if (baseTagCreators[k])
        return baseTagCreators[k];
      const tagCreator = (attrs, ...children) => {
        if (isChildTag(attrs)) {
          children.unshift(attrs);
          attrs = {};
        }
        if (!isChildTag(attrs)) {
          if (attrs.debugger) {
            debugger;
            delete attrs.debugger;
          }
          const e = nameSpace ? thisDoc.createElementNS(nameSpace, k.toLowerCase()) : thisDoc.createElement(k);
          e.constructor = tagCreator;
          deepDefine(e, tagPrototypes);
          assignProps(e, attrs);
          if (children.length)
            e.append(...nodes(...children));
          return e;
        }
      };
      const includingExtender = Object.assign(tagCreator, {
        super: () => {
          throw new Error("Can't invoke native elemenet constructors directly. Use document.createElement().");
        },
        extended,
        // How to extend this (base) tag
        valueOf() {
          return `TagCreator: <${nameSpace || ""}${nameSpace ? "::" : ""}${k}>`;
        }
      });
      Object.defineProperty(tagCreator, Symbol.hasInstance, {
        value: tagHasInstance,
        writable: true,
        configurable: true
      });
      Object.defineProperty(tagCreator, "name", { value: "<" + k + ">" });
      let sample;
      let caseMap;
      const attrInfo = {
        namespaced: Boolean(nameSpace),
        sample: () => sample ?? (sample = nameSpace ? thisDoc.createElementNS(nameSpace, k.toLowerCase()) : thisDoc.createElement(k)),
        caseMap() {
          if (!caseMap) {
            caseMap = /* @__PURE__ */ new Map();
            for (const p in attrInfo.sample()) {
              const l = p.toLowerCase();
              if (l !== p && !caseMap.has(l)) caseMap.set(l, p);
            }
          }
          return caseMap;
        }
      };
      Object.defineProperty(tagCreator, htmlAttributeInfo, { value: attrInfo });
      return baseTagCreators[k] = includingExtender;
    }
    tags.forEach(createTag);
    return baseTagCreators;
  };
  var enclosingRegion;
  var sharedRemovalError = Object.freeze(new Error("Element(s) have been removed from the document"));
  var sharedMutationTrackers = /* @__PURE__ */ new WeakMap();
  function sharedMutationTracker(root) {
    let tracker = sharedMutationTrackers.get(root);
    if (!tracker)
      sharedMutationTrackers.set(root, tracker = mutationTracker(root));
    return tracker;
  }
  function mutationTracker(root) {
    const tracked = /* @__PURE__ */ new WeakSet();
    const removals = /* @__PURE__ */ new WeakMap();
    function walk(nodes) {
      for (const node of nodes) {
        if (!node.isConnected) {
          tracked.add(node);
          walk(node.childNodes);
          const removalSet = removals.get(node);
          if (removalSet) {
            removals.delete(node);
            for (const [name, x] of removalSet?.entries()) try {
              x.call(node);
            } catch (ex) {
              _console.info("Ignored exception handling node removal", name, x, logNode(node));
            }
          }
        }
      }
    }
    new MutationObserver((mutations) => {
      mutations.forEach(function(m) {
        if (m.type === "childList" && m.removedNodes.length)
          walk(m.removedNodes);
      });
    }).observe(root, { subtree: true, childList: true });
    return {
      has(e) {
        return !tracked.has(e) ? false : e.isConnected ? (tracked.delete(e), false) : true;
      },
      add(e) {
        return tracked.add(e);
      },
      getRemovalHandler(e, name) {
        return removals.get(e)?.get(name);
      },
      onRemoval(e, name, handler) {
        if (handler) {
          e.forEach((e2) => {
            const map2 = removals.get(e2) ?? /* @__PURE__ */ new Map();
            removals.set(e2, map2);
            map2.set(name, handler);
          });
        } else {
          e.forEach((e2) => {
            const map2 = removals.get(e2);
            if (map2) {
              map2.delete(name);
              if (!map2.size)
                removals.delete(e2);
            }
          });
        }
      }
    };
  }
  return __toCommonJS(ai_ui_exports);
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vc3JjL2FpLXVpLnRzIiwgIi4uL3NyYy9kZWJ1Zy50cyIsICIuLi9zcmMvZGVmZXJyZWQudHMiLCAiLi4vc3JjL2l0ZXJhdG9ycy50cyIsICIuLi9zcmMvZmVlZHMudHMiLCAiLi4vc3JjL2RvbS50cyIsICIuLi9zcmMvd2hlbi50cyIsICIuLi9zcmMvdGFncy50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiaW1wb3J0IHsgaXNQcm9taXNlTGlrZSB9IGZyb20gJy4vZGVmZXJyZWQuanMnO1xuaW1wb3J0IHsgSWdub3JlLCBhc3luY0l0ZXJhdG9yLCBkZWZpbmVJdGVyYWJsZVByb3BlcnR5LCBpc0FzeW5jSXRlciB9IGZyb20gJy4vaXRlcmF0b3JzLmpzJztcbmltcG9ydCB0eXBlIHsgSXRlcmFibGVCYWNrbG9nIH0gZnJvbSAnLi9pdGVyYXRvcnMuanMnO1xuaW1wb3J0IHsgV2hlblBhcmFtZXRlcnMsIFdoZW5SZXR1cm4sIHdoZW5VbnRpbFJlbW92ZWQgfSBmcm9tICcuL3doZW4uanMnO1xuaW1wb3J0IHsgREVCVUcsIGNvbnNvbGUsIHRpbWVPdXRXYXJuIH0gZnJvbSAnLi9kZWJ1Zy5qcyc7XG5pbXBvcnQgeyB0eXBlIEZlZWQsIGFzRmVlZCwgY3VycmVudEZlZWQsIGVuZEZlZWQsIGlzRmVlZGluZywgc3RhcnRGZWVkLCBzdG9wRmVlZCB9IGZyb20gJy4vZmVlZHMuanMnO1xuaW1wb3J0IHsgaXNOb2RlLCBpc0VsZW1lbnQsIGlzSFRNTEVsZW1lbnQgfSBmcm9tICcuL2RvbS5qcyc7XG5pbXBvcnQgdHlwZSB7IENoaWxkVGFncywgQ29uc3RydWN0ZWQsIEluc3RhbmNlLCBPdmVycmlkZXMsIFRhZ0NyZWF0aW9uT3B0aW9ucywgVGFnQ3JlYXRvciwgVGFnQ3JlYXRvckZ1bmN0aW9uLCBFeHRlbmRUYWdGdW5jdGlvbkluc3RhbmNlLCBFeHRlbmRUYWdGdW5jdGlvbiB9IGZyb20gJy4vdGFncy5qcyc7XG5pbXBvcnQgeyBjYWxsU3RhY2tTeW1ib2wgfSBmcm9tICcuL3RhZ3MuanMnO1xuXG4vKiBFeHBvcnQgdXNlZnVsIHN0dWZmIGZvciB1c2VycyBvZiB0aGUgYnVuZGxlZCBjb2RlICovXG5leHBvcnQgeyBSZWFkeSB9IGZyb20gJy4vd2hlbi5qcyc7XG5cbi8qIHdoZW4oY29udGFpbmVyLCAuLi5zb3VyY2VzKTogdGhlIHJlc3VsdCBzdG9wcyB3aGVuIHRoZSBjb250YWluZXIgaXMgcmVtb3ZlZCBmcm9tIHRoZSBkb2N1bWVudCwgYXMgYGVsdC53aGVuKC4uLilgXG4gIGRvZXMuIFRoZSBjb250YWluZXIgY2FuIGJlIGFueSBlbGVtZW50LCBpbmNsdWRpbmcgb25lIEFJLVVJIGRpZG4ndCBjcmVhdGUgKCM3NCkgKi9cbmV4cG9ydCBmdW5jdGlvbiB3aGVuPFMgZXh0ZW5kcyBXaGVuUGFyYW1ldGVycz4oY29udGFpbmVyOiBFbGVtZW50LCAuLi5zb3VyY2VzOiBTKTogV2hlblJldHVybjxTPiB7XG4gIHJldHVybiB3aGVuVW50aWxSZW1vdmVkKHNoYXJlZE11dGF0aW9uVHJhY2tlcihjb250YWluZXIub3duZXJEb2N1bWVudCksIGNvbnRhaW5lciwgLi4uc291cmNlcyk7XG59XG5leHBvcnQgdHlwZSB7IENoaWxkVGFncywgSW5zdGFuY2UsIFRhZ0NyZWF0b3IsIFRhZ0NyZWF0b3JGdW5jdGlvbiB9IGZyb20gJy4vdGFncy5qcydcbmV4cG9ydCAqIGFzIEl0ZXJhdG9ycyBmcm9tICcuL2l0ZXJhdG9ycy5qcyc7XG5cbmV4cG9ydCBjb25zdCBVbmlxdWVJRCA9IFN5bWJvbChcIlVuaXF1ZSBJRFwiKTtcbmNvbnN0IHRyYWNrTm9kZXMgPSBTeW1ib2woXCJ0cmFja05vZGVzXCIpO1xuY29uc3QgdHJhY2tMZWdhY3kgPSBTeW1ib2woXCJvblJlbW92YWxGcm9tRE9NXCIpO1xuXG4vKiBTdXBwb3J0IGZvciBIVE1MIGF0dHJpYnV0ZSBuYW1lcyBpbiBjcmVhdGVFbGVtZW50IChodG0sIEpTWCkgKCM1OSkuIEFJLVVJIGFzc2lnbnMgZWxlbWVudCBwcm9wZXJ0aWVzLCBzb1xuICBgY2xhc3NgLCBgZm9yYCwgYHRhYmluZGV4YCwgYGRhdGEtKmAgZXRjLiAod2hpY2ggYXJlbid0IHByb3BlcnR5IG5hbWVzKSB3b3VsZCBvdGhlcndpc2UgYmUgaWdub3JlZC4gRWFjaCBiYXNlXG4gIHRhZyBjcmVhdG9yIGhhcyBhbiBgaHRtbEF0dHJpYnV0ZUluZm9gLCBkZXNjcmliaW5nIHRoZSBlbGVtZW50cyBpdCBjcmVhdGVzLiAqL1xuY29uc3QgaHRtbEF0dHJpYnV0ZUluZm8gPSBTeW1ib2woXCJodG1sQXR0cmlidXRlSW5mb1wiKTtcbnR5cGUgSHRtbEF0dHJpYnV0ZUluZm8gPSB7XG4gIG5hbWVzcGFjZWQ6IGJvb2xlYW47XG4gIHNhbXBsZSgpOiBFbGVtZW50OyAvLyBBbiBlbGVtZW50IG9mIHRoZSB0eXBlIHRoZSB0YWcgY3JlYXRvciBtYWtlcywgdXNlZCB0byB0ZXN0IGZvciBwcm9wZXJ0eSBuYW1lc1xuICBjYXNlTWFwKCk6IE1hcDxzdHJpbmcsIHN0cmluZz47IC8vIExvd2VyLWNhc2UgcHJvcGVydHkgbmFtZXMgdGhhdCBkaWZmZXIgZnJvbSB0aGUgcHJvcGVydHkgbmFtZSwgZWcuIHRhYmluZGV4IC0+IHRhYkluZGV4XG59O1xuY29uc3QgaHRtbEF0dHJpYnV0ZUFsaWFzZXM6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7IGNsYXNzOiAnY2xhc3NOYW1lJywgZm9yOiAnaHRtbEZvcicgfTtcblxuLyogVHJhbnNsYXRlIEhUTUwgYXR0cmlidXRlIG5hbWVzIGluIGBhdHRyc2AgaW50byB0aGUgcHJvcGVydHkgbmFtZXMgdGhlIHRhZyBjcmVhdG9yIGV4cGVjdHMuIE5hbWVzIHRoYXQgZG9uJ3RcbiAgY29ycmVzcG9uZCB0byBhIHByb3BlcnR5IChzdWNoIGFzIGRhdGEtKiBhbmQgYXJpYS0qKSBhcmUgcmV0dXJuZWQgc2VwYXJhdGVseSwgdG8gYmUgc2V0IHdpdGggc2V0QXR0cmlidXRlICovXG5mdW5jdGlvbiBmcm9tSHRtbEF0dHJpYnV0ZXMoY3JlYXRvcjogYW55LCBhdHRyczogUmVjb3JkPHN0cmluZywgYW55Pik6IFtwcm9wczogUmVjb3JkPHN0cmluZywgYW55PiwgYXR0cmlidXRlczogW3N0cmluZywgc3RyaW5nXVtdIHwgdW5kZWZpbmVkXSB7XG4gIGxldCBiYXNlID0gY3JlYXRvcjtcbiAgd2hpbGUgKGJhc2UgJiYgIShodG1sQXR0cmlidXRlSW5mbyBpbiBiYXNlKSkgYmFzZSA9IGJhc2Uuc3VwZXI7XG4gIGNvbnN0IGluZm86IEh0bWxBdHRyaWJ1dGVJbmZvIHwgdW5kZWZpbmVkID0gYmFzZT8uW2h0bWxBdHRyaWJ1dGVJbmZvXTtcbiAgaWYgKCFpbmZvKSByZXR1cm4gW2F0dHJzLCB1bmRlZmluZWRdO1xuXG4gIC8vIFRydWUgaWYgYGtgIGlzIGRlY2xhcmVkIGJ5IGFuIGV4dGVuZGVkIHRhZ1xuICBjb25zdCBpc0RlY2xhcmVkID0gKGs6IHN0cmluZykgPT4ge1xuICAgIGZvciAobGV0IGYgPSBjcmVhdG9yOyBmPy5kZWZpbml0aW9uOyBmID0gZi5zdXBlcikge1xuICAgICAgY29uc3QgZCA9IGYuZGVmaW5pdGlvbjtcbiAgICAgIGlmICgoZC5kZWNsYXJlICYmIGsgaW4gZC5kZWNsYXJlKSB8fCAoZC5pdGVyYWJsZSAmJiBrIGluIGQuaXRlcmFibGUpIHx8IChkLm92ZXJyaWRlICYmIGsgaW4gZC5vdmVycmlkZSkpIHJldHVybiB0cnVlO1xuICAgIH1cbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cblxuICBsZXQgcHJvcHM6IFJlY29yZDxzdHJpbmcsIGFueT4gfCB1bmRlZmluZWQ7XG4gIGxldCBhdHRyaWJ1dGVzOiBbc3RyaW5nLCBzdHJpbmddW10gfCB1bmRlZmluZWQ7XG4gIGZvciAoY29uc3QgayBvZiBPYmplY3Qua2V5cyhhdHRycykpIHtcbiAgICBpZiAoayBpbiBpbmZvLnNhbXBsZSgpIHx8IGlzRGVjbGFyZWQoaykpIGNvbnRpbnVlO1xuXG4gICAgY29uc3QgdiA9IGF0dHJzW2tdO1xuICAgIGNvbnN0IGlzU3RhdGljID0gdiA9PT0gbnVsbCB8fCB2ID09PSB1bmRlZmluZWQgfHwgWydzdHJpbmcnLCAnbnVtYmVyJywgJ2Jvb2xlYW4nLCAnYmlnaW50J10uaW5jbHVkZXModHlwZW9mIHYpO1xuICAgIGxldCBwcm9wOiBzdHJpbmcgfCB1bmRlZmluZWQ7XG4gICAgbGV0IGFzQXR0cmlidXRlID0gZmFsc2U7XG4gICAgaWYgKGsgPT09ICdjbGFzcycgJiYgaW5mby5uYW1lc3BhY2VkKSB7XG4gICAgICBhc0F0dHJpYnV0ZSA9IHRydWU7IC8vIE5hbWVzcGFjZWQgZWxlbWVudHMgKGVnLiBTVkcpIGhhdmUgYSByZWFkLW9ubHkgY2xhc3NOYW1lXG4gICAgfSBlbHNlIGlmIChrIGluIGh0bWxBdHRyaWJ1dGVBbGlhc2VzKSB7XG4gICAgICBwcm9wID0gaHRtbEF0dHJpYnV0ZUFsaWFzZXNba107XG4gICAgfSBlbHNlIGlmIChrID09PSBrLnRvTG93ZXJDYXNlKCkpIHtcbiAgICAgIGlmICghay5zdGFydHNXaXRoKCdkYXRhLScpICYmICFrLnN0YXJ0c1dpdGgoJ2FyaWEtJykpXG4gICAgICAgIHByb3AgPSBpbmZvLmNhc2VNYXAoKS5nZXQoay5yZXBsYWNlQWxsKCctJywgJycpKTtcbiAgICAgIGlmICghcHJvcCAmJiBrLmluY2x1ZGVzKCctJykpXG4gICAgICAgIGFzQXR0cmlidXRlID0gdHJ1ZTtcbiAgICB9XG5cbiAgICBpZiAoYXNBdHRyaWJ1dGUgJiYgIWlzU3RhdGljKSB7XG4gICAgICAvLyBXZSBjYW4ndCB1c2Ugc2V0QXR0cmlidXRlIGZvciBQcm9taXNlcywgYXN5bmMgaXRlcmFibGVzLCBldGMuIHNvIGxlYXZlIGl0IGFzIGl0IGlzXG4gICAgICBpZiAoREVCVUcpIGNvbnNvbGUud2FybihgY3JlYXRlRWxlbWVudDogYXR0cmlidXRlIFwiJHtrfVwiIGlzIG5vdCBhIHByb3BlcnR5LCBzbyBpdCBuZWVkcyBhIHN0YXRpYyB2YWx1ZWApO1xuICAgICAgY29udGludWU7XG4gICAgfVxuXG4gICAgaWYgKHByb3AgfHwgYXNBdHRyaWJ1dGUpIHtcbiAgICAgIHByb3BzID8/PSB7IC4uLmF0dHJzIH07XG4gICAgICBkZWxldGUgcHJvcHNba107XG4gICAgICBpZiAocHJvcCkge1xuICAgICAgICBwcm9wc1twcm9wXSA9IHY7XG4gICAgICB9IGVsc2UgaWYgKHYgIT09IGZhbHNlICYmIHYgIT09IG51bGwgJiYgdiAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICAgIChhdHRyaWJ1dGVzID8/PSBbXSkucHVzaChbaywgdiA9PT0gdHJ1ZSA/ICcnIDogU3RyaW5nKHYpXSk7XG4gICAgICB9XG4gICAgfVxuICB9XG4gIHJldHVybiBbcHJvcHMgPz8gYXR0cnMsIGF0dHJpYnV0ZXNdO1xufVxuY29uc3QgYWl1aUV4dGVuZGVkVGFnU3R5bGVzID0gXCItLWFpLXVpLWV4dGVuZGVkLXRhZy1zdHlsZXNcIjtcblxuY29uc3QgbG9nTm9kZSA9IERFQlVHXG4/ICgobjogYW55KSA9PiBpc05vZGUobilcbiAgPyAnb3V0ZXJIVE1MJyBpbiBuID8gbi5vdXRlckhUTUwgOiBgJHtuLnRleHRDb250ZW50fSAke24ubm9kZU5hbWV9YFxuICA6IFN0cmluZyhuKSlcbjogKG46IE5vZGUpID0+IHVuZGVmaW5lZDtcblxuLyogQSBob2xkZXIgZm9yIGNvbW1vblByb3BlcnRpZXMgc3BlY2lmaWVkIHdoZW4gYHRhZyguLi5wKWAgaXMgaW52b2tlZCwgd2hpY2ggYXJlIGFsd2F5c1xuICBhcHBsaWVkIChtaXhlZCBpbikgd2hlbiBhbiBlbGVtZW50IGlzIGNyZWF0ZWQgKi9cbmV4cG9ydCBpbnRlcmZhY2UgVGFnRnVuY3Rpb25PcHRpb25zPE90aGVyTWVtYmVycyBleHRlbmRzIFJlY29yZDxzdHJpbmcgfCBzeW1ib2wsIGFueT4gPSB7fT4ge1xuICAvKiogTWVtYmVycyBhZGRlZCB0byBldmVyeSBlbGVtZW50IGNyZWF0ZWQgYnkgdGhlc2UgdGFnIGZ1bmN0aW9ucy4gV2l0aGluIGl0cyBtZXRob2RzIGFuZCBhY2Nlc3NvcnMsIGB0aGlzYCBpcyB0aGUgZWxlbWVudCAqL1xuICBjb21tb25Qcm9wZXJ0aWVzPzogKE90aGVyTWVtYmVycyAmIFRoaXNUeXBlPEVsZW1lbnQgJiBQb0VsZW1lbnRNZXRob2RzICYgT3RoZXJNZW1iZXJzPikgfCB1bmRlZmluZWRcbiAgZG9jdW1lbnQ/OiBEb2N1bWVudFxuICBFcnJvclRhZz86IFRhZ0NyZWF0b3JGdW5jdGlvbjxFbGVtZW50ICYgeyBlcnJvcjogYW55IH0+XG4gIC8qKiBIb3cgdmFsdWVzIGFzc2lnbmVkIHRvIGBpdGVyYWJsZWAgcHJvcGVydGllcyBhcmUgaGVsZCB1bnRpbCBhIGNvbnN1bWVyIHJlYWRzIHRoZW0uIERlZmF1bHQ6ICdsYXRlc3QnLiBTZWUgZ3VpZGUvcHJvdG90eXBlLm1kICovXG4gIGl0ZXJhYmxlQmFja2xvZz86IEl0ZXJhYmxlQmFja2xvZ1xuICAvKiogU2hhcmUgb25lIERPTSByZW1vdmFsIHRyYWNrZXIgKGFuZCBNdXRhdGlvbk9ic2VydmVyKSB3aXRoIGV2ZXJ5IG90aGVyIHRhZygpIGNhbGwgZm9yIHRoZSBzYW1lIGRvY3VtZW50IHRoYXQgYWxzbyBzZXRzIHRoaXMgb3B0aW9uLiBEZWZhdWx0OiB0cnVlLiBTZWUgZ3VpZGUvYXBpLXJlZmVyZW5jZS5tZCAqL1xuICBzaGFyZWRSZW1vdmFsVHJhY2tpbmc/OiBib29sZWFuXG4gIC8qKiBXaGVuIERFQlVHIGlzIG9mZiwgdGVybWluYXRlIHRoZSBzb3VyY2Ugb2YgZHluYW1pYyBjb250ZW50IHJlbW92ZWQgZnJvbSB0aGUgRE9NIHdpdGggYSBzaW5nbGUgc2hhcmVkIEVycm9yLCByYXRoZXIgdGhhbiBjcmVhdGluZyBvbmUgZWFjaCB0aW1lLiBEZWZhdWx0OiB0cnVlLiBTZWUgZ3VpZGUvYXBpLXJlZmVyZW5jZS5tZCAqL1xuICBzaGFyZWRSZW1vdmFsRXJyb3I/OiBib29sZWFuXG4gIC8qKiBSZXBvcnQgZXJyb3JzIHRoYXQgZW5kIGR5bmFtaWMgY29udGVudCAoY2hpbGRyZW4gYW5kIGF0dHJpYnV0ZXMpIHdpdGggY29uc29sZS5lcnJvciwgZXZlbiB3aGVuIERFQlVHIGlzIG9mZi4gRGVmYXVsdDogZmFsc2UuIFNlZSBndWlkZS9hcGktcmVmZXJlbmNlLm1kICovXG4gIGxvZ0R5bmFtaWNFcnJvcnM/OiBib29sZWFuXG4gIC8qKiBBc3NpZ25pbmcgYSB2YWx1ZSwgcHJvbWlzZSBvciBzdHJlYW0gdG8gYW4gYXR0cmlidXRlIG9yIGl0ZXJhYmxlIHByb3BlcnR5IHN0b3BzIGFueSBzdHJlYW0gKG9yIHByb21pc2UpIGFzc2lnbmVkIHRvIGl0IGVhcmxpZXIsIHNvIHRoZSBtb3N0IHJlY2VudCBhc3NpZ25tZW50IHdpbnMuIERlZmF1bHQ6IHRydWUuIFNlZSBndWlkZS9hcGktcmVmZXJlbmNlLm1kICovXG4gIGxhdGVzdEFzc2lnbm1lbnRXaW5zPzogYm9vbGVhblxuICAvKiogQGRlcHJlY2F0ZWQgLSBsZWdhY3kgc3VwcG9ydCAqL1xuICBlbmFibGVPblJlbW92ZWRGcm9tRE9NPzogYm9vbGVhblxufVxuXG4vKiBUaGUgdmFsdWVzIHVzZWQgZm9yIG9wdGlvbnMgbm90IHNwZWNpZmllZCB3aGVuIHRhZygpIGlzIGNhbGxlZC4gQSBzcGVjaWZpZWQgdmFsdWUgYWx3YXlzIG92ZXJyaWRlcyB0aGVzZS4gU2VlIGd1aWRlL2FwaS1yZWZlcmVuY2UubWQgKi9cbmNvbnN0IGRlZmF1bHRUYWdGdW5jdGlvbk9wdGlvbnMgPSBPYmplY3QuZnJlZXplKHtcbiAgaXRlcmFibGVCYWNrbG9nOiAnbGF0ZXN0JyxcbiAgc2hhcmVkUmVtb3ZhbFRyYWNraW5nOiB0cnVlLFxuICBzaGFyZWRSZW1vdmFsRXJyb3I6IHRydWUsXG4gIGxhdGVzdEFzc2lnbm1lbnRXaW5zOiB0cnVlXG59IGFzIGNvbnN0IHNhdGlzZmllcyBQYXJ0aWFsPFRhZ0Z1bmN0aW9uT3B0aW9ucz4pO1xuXG4vKiBNZW1iZXJzIGFwcGxpZWQgdG8gRVZFUlkgdGFnIGNyZWF0ZWQsIGV2ZW4gYmFzZSB0YWdzICovXG5pbnRlcmZhY2UgUG9FbGVtZW50TWV0aG9kcyB7XG4gIGdldCBpZHMoKToge30gJiAodW5kZWZpbmVkIHwgKChhdHRyczogb2JqZWN0LCAuLi5jaGlsZHJlbjogQ2hpbGRUYWdzW10pID0+IFJldHVyblR5cGU8VGFnQ3JlYXRvckZ1bmN0aW9uPGFueT4+KSlcbiAgd2hlbjxUIGV4dGVuZHMgRWxlbWVudCAmIFBvRWxlbWVudE1ldGhvZHMsIFMgZXh0ZW5kcyBXaGVuUGFyYW1ldGVyczxFeGNsdWRlPGtleW9mIFRbJ2lkcyddLCBudW1iZXIgfCBzeW1ib2w+Pj4odGhpczogVCwgLi4ud2hhdDogUyk6IFdoZW5SZXR1cm48Uz47XG4gIC8vIFRoaXMgaXMgYSB2ZXJ5IGluY29tcGxldGUgdHlwZS4gSW4gcHJhY3RpY2UsIHNldChrLCBhdHRycykgcmVxdWlyZXMgYSBkZWVwbHkgcGFydGlhbCBzZXQgb2ZcbiAgLy8gYXR0cmlidXRlcywgaW4gZXhhY3RseSB0aGUgc2FtZSB3YXkgYXMgYSBUYWdGdW5jdGlvbidzIGZpcnN0IG9iamVjdCBwYXJhbWV0ZXJcbiAgc2V0IGF0dHJpYnV0ZXMoYXR0cnM6IG9iamVjdCk7XG4gIGdldCBhdHRyaWJ1dGVzKCk6IE5hbWVkTm9kZU1hcFxufVxuXG4vLyBTdXBwb3J0IGZvciBodHRwczovL3d3dy5ucG1qcy5jb20vcGFja2FnZS9odG0gKG9yIGltcG9ydCBodG0gZnJvbSAnaHR0cHM6Ly9jZG4uanNkZWxpdnIubmV0L25wbS9odG0vbWluaS9pbmRleC5tanMnKVxuLy8gTm90ZTogc2FtZSBzaWduYXR1cmUgYXMgUmVhY3QuY3JlYXRlRWxlbWVudFxudHlwZSBDcmVhdGVFbGVtZW50Tm9kZVR5cGUgPSBUYWdDcmVhdG9yRnVuY3Rpb248YW55PiB8IE5vZGUgfCBrZXlvZiBIVE1MRWxlbWVudFRhZ05hbWVNYXBcbnR5cGUgQ3JlYXRlRWxlbWVudEZyYWdtZW50ID0gQ3JlYXRlRWxlbWVudFsnY3JlYXRlRWxlbWVudCddO1xuZXhwb3J0IGludGVyZmFjZSBDcmVhdGVFbGVtZW50IHtcbiAgLy8gU3VwcG9ydCBmb3IgaHRtLCBKU1gsIGV0Y1xuICBjcmVhdGVFbGVtZW50PE4gZXh0ZW5kcyAoQ3JlYXRlRWxlbWVudE5vZGVUeXBlIHwgQ3JlYXRlRWxlbWVudEZyYWdtZW50KT4oXG4gICAgLy8gXCJuYW1lXCIgY2FuIGEgSFRNTCB0YWcgc3RyaW5nLCBhbiBleGlzdGluZyBub2RlIChqdXN0IHJldHVybnMgaXRzZWxmKSwgb3IgYSB0YWcgZnVuY3Rpb25cbiAgICBuYW1lOiBOLFxuICAgIC8vIFRoZSBhdHRyaWJ1dGVzIHVzZWQgdG8gaW5pdGlhbGlzZSB0aGUgbm9kZSAoaWYgYSBzdHJpbmcgb3IgZnVuY3Rpb24gLSBpZ25vcmUgaWYgaXQncyBhbHJlYWR5IGEgbm9kZSlcbiAgICBhdHRyczogYW55LFxuICAgIC8vIFRoZSBjaGlsZHJlblxuICAgIC4uLmNoaWxkcmVuOiBDaGlsZFRhZ3NbXSk6IE4gZXh0ZW5kcyBDcmVhdGVFbGVtZW50RnJhZ21lbnQgPyBOb2RlW10gOiBOb2RlO1xuICB9XG5cbi8qIFRoZSBpbnRlcmZhY2UgdGhhdCBjcmVhdGVzIGEgc2V0IG9mIFRhZ0NyZWF0b3JzIGZvciB0aGUgc3BlY2lmaWVkIERPTSB0YWdzICovXG5leHBvcnQgaW50ZXJmYWNlIFRhZ0xvYWRlciB7XG4gIC8qKiBCdWlsZHMgRE9NIG5vZGVzIGZyb20gQ2hpbGRUYWdzLCB1c2luZyB0aGUgZG9jdW1lbnQgYW5kIG9wdGlvbnMgb2YgdGhlIG1vc3QgcmVjZW50IGNhbGwgdG8gdGFnKCkgd2l0aG91dCBhIG5hbWVzcGFjZSAqL1xuICBub2RlcyguLi5jOiBDaGlsZFRhZ3NbXSk6IEl0ZXJhYmxlSXRlcmF0b3I8Q2hpbGROb2RlLCB2b2lkLCB1bmtub3duPjtcbiAgVW5pcXVlSUQ6IHR5cGVvZiBVbmlxdWVJRFxuXG4gIC8qXG4gICBTaWduYXR1cmVzIGZvciB0aGUgdGFnIGxvYWRlci4gQWxsIHBhcmFtcyBhcmUgb3B0aW9uYWwgaW4gYW55IGNvbWJpbmF0aW9uLFxuICAgYnV0IG11c3QgYmUgaW4gb3JkZXI6XG4gICAgICB0YWcoXG4gICAgICAgICAgP25hbWVTcGFjZT86IHN0cmluZywgIC8vIGFic2VudCBuYW1lU3BhY2UgaW1wbGllcyBIVE1MXG4gICAgICAgICAgP3RhZ3M/OiBzdHJpbmdbXSwgICAgIC8vIGFic2VudCB0YWdzIGRlZmF1bHRzIHRvIGFsbCBjb21tb24gSFRNTCB0YWdzXG4gICAgICAgICAgP2NvbW1vblByb3BlcnRpZXM/OiBUYWdGdW5jdGlvbk9wdGlvbnM8UT4gLy8gYWJzZW50IGltcGxpZXMgbm9uZSBhcmUgZGVmaW5lZFxuICAgICAgKVxuXG4gICAgICBlZzpcbiAgICAgICAgdGFncygpICAvLyByZXR1cm5zIFRhZ0NyZWF0b3JzIGZvciBhbGwgSFRNTCB0YWdzXG4gICAgICAgIHRhZ3MoWydkaXYnLCdidXR0b24nXSwgeyBteVRoaW5nKCkge30gfSlcbiAgICAgICAgdGFncygnaHR0cDovL25hbWVzcGFjZScsWydGb3JlaWduJ10sIHsgaXNGb3JlaWduOiB0cnVlIH0pXG4gICovXG5cbiAgPFRhZ3MgZXh0ZW5kcyBrZXlvZiBIVE1MRWxlbWVudFRhZ05hbWVNYXA+KCk6IHsgW2sgaW4gTG93ZXJjYXNlPFRhZ3M+XTogVGFnQ3JlYXRvcjxQb0VsZW1lbnRNZXRob2RzICYgSFRNTEVsZW1lbnRUYWdOYW1lTWFwW2tdPiB9ICYgQ3JlYXRlRWxlbWVudFxuICA8VGFncyBleHRlbmRzIGtleW9mIEhUTUxFbGVtZW50VGFnTmFtZU1hcD4odGFnczogVGFnc1tdKTogeyBbayBpbiBMb3dlcmNhc2U8VGFncz5dOiBUYWdDcmVhdG9yPFBvRWxlbWVudE1ldGhvZHMgJiBIVE1MRWxlbWVudFRhZ05hbWVNYXBba10+IH0gJiBDcmVhdGVFbGVtZW50XG4gIDxUYWdzIGV4dGVuZHMga2V5b2YgSFRNTEVsZW1lbnRUYWdOYW1lTWFwLCBRIGV4dGVuZHMgb2JqZWN0PihvcHRpb25zOiBUYWdGdW5jdGlvbk9wdGlvbnM8UT4pOiB7IFtrIGluIExvd2VyY2FzZTxUYWdzPl06IFRhZ0NyZWF0b3I8USAmIFBvRWxlbWVudE1ldGhvZHMgJiBIVE1MRWxlbWVudFRhZ05hbWVNYXBba10+IH0gJiBDcmVhdGVFbGVtZW50XG4gIDxUYWdzIGV4dGVuZHMga2V5b2YgSFRNTEVsZW1lbnRUYWdOYW1lTWFwLCBRIGV4dGVuZHMgb2JqZWN0Pih0YWdzOiBUYWdzW10sIG9wdGlvbnM6IFRhZ0Z1bmN0aW9uT3B0aW9uczxRPik6IHsgW2sgaW4gTG93ZXJjYXNlPFRhZ3M+XTogVGFnQ3JlYXRvcjxRICYgUG9FbGVtZW50TWV0aG9kcyAmIEhUTUxFbGVtZW50VGFnTmFtZU1hcFtrXT4gfSAmIENyZWF0ZUVsZW1lbnRcbiAgPFRhZ3MgZXh0ZW5kcyBzdHJpbmcsIFEgZXh0ZW5kcyBvYmplY3Q+KG5hbWVTcGFjZTogbnVsbCB8IHVuZGVmaW5lZCB8ICcnLCB0YWdzOiBUYWdzW10sIG9wdGlvbnM/OiBUYWdGdW5jdGlvbk9wdGlvbnM8UT4pOiB7IFtrIGluIFRhZ3NdOiBUYWdDcmVhdG9yPFEgJiBQb0VsZW1lbnRNZXRob2RzICYgSFRNTEVsZW1lbnQ+IH0gJiBDcmVhdGVFbGVtZW50XG4gIDxUYWdzIGV4dGVuZHMgc3RyaW5nLCBRIGV4dGVuZHMgb2JqZWN0PihuYW1lU3BhY2U6IHN0cmluZywgdGFnczogVGFnc1tdLCBvcHRpb25zPzogVGFnRnVuY3Rpb25PcHRpb25zPFE+KTogeyBbayBpbiBUYWdzXTogVGFnQ3JlYXRvcjxRICYgUG9FbGVtZW50TWV0aG9kcyAmIEVsZW1lbnQ+IH0gJiBSZWNvcmQ8c3RyaW5nLCBUYWdDcmVhdG9yPFEgJiBQb0VsZW1lbnRNZXRob2RzICYgRWxlbWVudD4+ICYgQ3JlYXRlRWxlbWVudFxufVxuXG5sZXQgaWRDb3VudCA9IChNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiAxZTkgKyAxZTkpKSB8IDA7XG5jb25zdCBzdGFuZGFuZFRhZ3MgPSBbXG4gIFwiYVwiLCBcImFiYnJcIiwgXCJhZGRyZXNzXCIsIFwiYXJlYVwiLCBcImFydGljbGVcIiwgXCJhc2lkZVwiLCBcImF1ZGlvXCIsIFwiYlwiLCBcImJhc2VcIiwgXCJiZGlcIiwgXCJiZG9cIiwgXCJibG9ja3F1b3RlXCIsIFwiYm9keVwiLCBcImJyXCIsIFwiYnV0dG9uXCIsXG4gIFwiY2FudmFzXCIsIFwiY2FwdGlvblwiLCBcImNpdGVcIiwgXCJjb2RlXCIsIFwiY29sXCIsIFwiY29sZ3JvdXBcIiwgXCJkYXRhXCIsIFwiZGF0YWxpc3RcIiwgXCJkZFwiLCBcImRlbFwiLCBcImRldGFpbHNcIiwgXCJkZm5cIiwgXCJkaWFsb2dcIiwgXCJkaXZcIixcbiAgXCJkbFwiLCBcImR0XCIsIFwiZW1cIiwgXCJlbWJlZFwiLCBcImZpZWxkc2V0XCIsIFwiZmlnY2FwdGlvblwiLCBcImZpZ3VyZVwiLCBcImZvb3RlclwiLCBcImZvcm1cIiwgXCJoMVwiLCBcImgyXCIsIFwiaDNcIiwgXCJoNFwiLCBcImg1XCIsIFwiaDZcIiwgXCJoZWFkXCIsXG4gIFwiaGVhZGVyXCIsIFwiaGdyb3VwXCIsIFwiaHJcIiwgXCJodG1sXCIsIFwiaVwiLCBcImlmcmFtZVwiLCBcImltZ1wiLCBcImlucHV0XCIsIFwiaW5zXCIsIFwia2JkXCIsIFwibGFiZWxcIiwgXCJsZWdlbmRcIiwgXCJsaVwiLCBcImxpbmtcIiwgXCJtYWluXCIsIFwibWFwXCIsXG4gIFwibWFya1wiLCBcIm1lbnVcIiwgXCJtZXRhXCIsIFwibWV0ZXJcIiwgXCJuYXZcIiwgXCJub3NjcmlwdFwiLCBcIm9iamVjdFwiLCBcIm9sXCIsIFwib3B0Z3JvdXBcIiwgXCJvcHRpb25cIiwgXCJvdXRwdXRcIiwgXCJwXCIsIFwicGljdHVyZVwiLCBcInByZVwiLFxuICBcInByb2dyZXNzXCIsIFwicVwiLCBcInJwXCIsIFwicnRcIiwgXCJydWJ5XCIsIFwic1wiLCBcInNhbXBcIiwgXCJzY3JpcHRcIiwgXCJzZWFyY2hcIiwgXCJzZWN0aW9uXCIsIFwic2VsZWN0XCIsIFwic2xvdFwiLCBcInNtYWxsXCIsIFwic291cmNlXCIsIFwic3BhblwiLFxuICBcInN0cm9uZ1wiLCBcInN0eWxlXCIsIFwic3ViXCIsIFwic3VtbWFyeVwiLCBcInN1cFwiLCBcInRhYmxlXCIsIFwidGJvZHlcIiwgXCJ0ZFwiLCBcInRlbXBsYXRlXCIsIFwidGV4dGFyZWFcIiwgXCJ0Zm9vdFwiLCBcInRoXCIsIFwidGhlYWRcIiwgXCJ0aW1lXCIsXG4gIFwidGl0bGVcIiwgXCJ0clwiLCBcInRyYWNrXCIsIFwidVwiLCBcInVsXCIsIFwidmFyXCIsIFwidmlkZW9cIiwgXCJ3YnJcIlxuXSBhcyBjb25zdDtcblxuZnVuY3Rpb24gaWRzSW5hY2Nlc3NpYmxlKCk6IG5ldmVyIHtcbiAgdGhyb3cgbmV3IEVycm9yKFwiPGVsdD4uaWRzIGlzIGEgcmVhZC1vbmx5IG1hcCBvZiBFbGVtZW50c1wiKVxufVxuXG4vKiBTeW1ib2xzIHVzZWQgdG8gaG9sZCBJRHMgdGhhdCBjbGFzaCB3aXRoIGZ1bmN0aW9uIHByb3RvdHlwZSBuYW1lcywgc28gdGhhdCB0aGUgUHJveHkgZm9yIGlkcyBjYW4gYmUgbWFkZSBjYWxsYWJsZSAqL1xuY29uc3Qgc2FmZUZ1bmN0aW9uU3ltYm9scyA9IFsuLi5PYmplY3Qua2V5cyhPYmplY3QuZ2V0T3duUHJvcGVydHlEZXNjcmlwdG9ycyhGdW5jdGlvbi5wcm90b3R5cGUpKV0ucmVkdWNlKChhLGIpID0+IHtcbiAgYVtiXSA9IFN5bWJvbChiKTtcbiAgcmV0dXJuIGE7XG59LHt9IGFzIFJlY29yZDxzdHJpbmcsIHN5bWJvbD4pO1xuZnVuY3Rpb24ga2V5Rm9yKGlkOiBzdHJpbmcgfCBzeW1ib2wpIHsgcmV0dXJuIGlkIGluIHNhZmVGdW5jdGlvblN5bWJvbHMgPyBzYWZlRnVuY3Rpb25TeW1ib2xzW2lkIGFzIGtleW9mIHR5cGVvZiBzYWZlRnVuY3Rpb25TeW1ib2xzXSA6IGlkIH07XG5cbmZ1bmN0aW9uIGlzQ2hpbGRUYWcoeDogYW55KTogeCBpcyBDaGlsZFRhZ3Mge1xuICByZXR1cm4gdHlwZW9mIHggPT09ICdzdHJpbmcnXG4gICAgfHwgdHlwZW9mIHggPT09ICdudW1iZXInXG4gICAgfHwgdHlwZW9mIHggPT09ICdib29sZWFuJ1xuICAgIHx8IGlzTm9kZSh4KVxuICAgIHx8IHggPT09IG51bGxcbiAgICB8fCB4ID09PSB1bmRlZmluZWRcbiAgICAvLyBDYW4ndCBhY3R1YWxseSB0ZXN0IGZvciB0aGUgY29udGFpbmVkIHR5cGUsIHNvIHdlIGFzc3VtZSBpdCdzIGEgQ2hpbGRUYWcgYW5kIGxldCBpdCBmYWlsIGF0IHJ1bnRpbWVcbiAgICB8fCBBcnJheS5pc0FycmF5KHgpXG4gICAgfHwgaXNQcm9taXNlTGlrZSh4KVxuICAgIHx8IGlzQXN5bmNJdGVyKHgpXG4gICAgfHwgKHR5cGVvZiB4ID09PSAnb2JqZWN0JyAmJiBTeW1ib2wuaXRlcmF0b3IgaW4geCAmJiB0eXBlb2YgeFtTeW1ib2wuaXRlcmF0b3JdID09PSAnZnVuY3Rpb24nKTtcbn1cblxuLyogdGFnICovXG5cbmV4cG9ydCBjb25zdCB0YWcgPSA8VGFnTG9hZGVyPmZ1bmN0aW9uIDxUYWdzIGV4dGVuZHMgc3RyaW5nLFxuICBUMSBleHRlbmRzIChzdHJpbmcgfCBUYWdzW10gfCBUYWdGdW5jdGlvbk9wdGlvbnM8UT4pLFxuICBUMiBleHRlbmRzIChUYWdzW10gfCBUYWdGdW5jdGlvbk9wdGlvbnM8UT4pLFxuICBRIGV4dGVuZHMgb2JqZWN0XG4+KFxuICBfMTogVDEsXG4gIF8yOiBUMixcbiAgXzM/OiBUYWdGdW5jdGlvbk9wdGlvbnM8UT5cbik6IFJlY29yZDxzdHJpbmcsIFRhZ0NyZWF0b3I8USAmIEVsZW1lbnQ+PiB7XG4gIHR5cGUgTmFtZXNwYWNlZEVsZW1lbnRCYXNlID0gVDEgZXh0ZW5kcyBzdHJpbmcgPyBUMSBleHRlbmRzICcnID8gSFRNTEVsZW1lbnQgOiBFbGVtZW50IDogSFRNTEVsZW1lbnQ7XG5cbiAgLyogV29yayBvdXQgd2hpY2ggcGFyYW1ldGVyIGlzIHdoaWNoLiBUaGVyZSBhcmUgNiB2YXJpYXRpb25zOlxuICAgIHRhZygpICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIFtdXG4gICAgdGFnKGNvbW1vblByb3BlcnRpZXMpICAgICAgICAgICAgICAgICAgICAgICAgICAgW29iamVjdF1cbiAgICB0YWcodGFnc1tdKSAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBbc3RyaW5nW11dXG4gICAgdGFnKHRhZ3NbXSwgY29tbW9uUHJvcGVydGllcykgICAgICAgICAgICAgICAgICAgW3N0cmluZ1tdLCBvYmplY3RdXG4gICAgdGFnKG5hbWVzcGFjZSB8IG51bGwsIHRhZ3NbXSkgICAgICAgICAgICAgICAgICAgW3N0cmluZyB8IG51bGwsIHN0cmluZ1tdXVxuICAgIHRhZyhuYW1lc3BhY2UgfCBudWxsLCB0YWdzW10sIGNvbW1vblByb3BlcnRpZXMpIFtzdHJpbmcgfCBudWxsLCBzdHJpbmdbXSwgb2JqZWN0XVxuICAqL1xuICBjb25zdCBbbmFtZVNwYWNlLCB0YWdzLCBzcGVjaWZpZWRPcHRpb25zXSA9ICh0eXBlb2YgXzEgPT09ICdzdHJpbmcnKSB8fCBfMSA9PT0gbnVsbFxuICAgID8gW18xLCBfMiBhcyBUYWdzW10sIF8zIGFzIFRhZ0Z1bmN0aW9uT3B0aW9uczxRPiB8IHVuZGVmaW5lZF1cbiAgICA6IEFycmF5LmlzQXJyYXkoXzEpXG4gICAgICA/IFtudWxsLCBfMSBhcyBUYWdzW10sIF8yIGFzIFRhZ0Z1bmN0aW9uT3B0aW9uczxRPiB8IHVuZGVmaW5lZF1cbiAgICAgIDogW251bGwsIHN0YW5kYW5kVGFncywgXzEgYXMgVGFnRnVuY3Rpb25PcHRpb25zPFE+IHwgdW5kZWZpbmVkXTtcblxuICAvKiBBcHBseSB0aGUgZGVmYXVsdHMgZm9yIGFueSBvcHRpb24gdGhhdCBpc24ndCBzcGVjaWZpZWQgKG9yIGlzIHNwZWNpZmllZCBhcyB1bmRlZmluZWQpICovXG4gIGNvbnN0IG9wdGlvbnM6IFRhZ0Z1bmN0aW9uT3B0aW9uczxRPiA9IHsgLi4uc3BlY2lmaWVkT3B0aW9ucyB9O1xuICBmb3IgKGNvbnN0IGsgaW4gZGVmYXVsdFRhZ0Z1bmN0aW9uT3B0aW9ucykge1xuICAgIGNvbnN0IGtleSA9IGsgYXMga2V5b2YgdHlwZW9mIGRlZmF1bHRUYWdGdW5jdGlvbk9wdGlvbnM7XG4gICAgaWYgKG9wdGlvbnNba2V5XSA9PT0gdW5kZWZpbmVkKVxuICAgICAgKG9wdGlvbnMgYXMgYW55KVtrZXldID0gZGVmYXVsdFRhZ0Z1bmN0aW9uT3B0aW9uc1trZXldO1xuICB9XG5cbiAgY29uc3QgY29tbW9uUHJvcGVydGllcyA9IG9wdGlvbnM/LmNvbW1vblByb3BlcnRpZXM7XG4gIGNvbnN0IGxhdGVzdEFzc2lnbm1lbnRXaW5zID0gQm9vbGVhbihvcHRpb25zPy5sYXRlc3RBc3NpZ25tZW50V2lucyk7XG4gIGNvbnN0IHRoaXNEb2MgPSBvcHRpb25zPy5kb2N1bWVudCA/PyBnbG9iYWxUaGlzLmRvY3VtZW50O1xuICBjb25zdCBpc1Rlc3RFbnYgPSB0aGlzRG9jLmRvY3VtZW50VVJJID09PSAnYWJvdXQ6dGVzdGluZyc7XG4gIGNvbnN0IER5bmFtaWNFbGVtZW50RXJyb3IgPSBvcHRpb25zPy5FcnJvclRhZyB8fCBmdW5jdGlvbiBEeWFtaWNFbGVtZW50RXJyb3IoeyBlcnJvciB9OiB7IGVycm9yOiBFcnJvciB8IEl0ZXJhdG9yUmVzdWx0PEVycm9yPiB9KSB7XG4gICAgcmV0dXJuIHRoaXNEb2MuY3JlYXRlQ29tbWVudChlcnJvciBpbnN0YW5jZW9mIEVycm9yID8gZXJyb3IudG9TdHJpbmcoKSA6ICdFcnJvcjpcXG4nICsgSlNPTi5zdHJpbmdpZnkoZXJyb3IsIG51bGwsIDIpKTtcbiAgfVxuXG4gIC8qIFJlcG9ydCBhbiBlcnJvciB0aGF0IGhhcyBlbmRlZCBkeW5hbWljIGNvbnRlbnQ6IGFsd2F5cyBpZiB0aGUgbG9nRHluYW1pY0Vycm9ycyBvcHRpb24gaXMgc2V0ICgjNjYpLCBvdGhlcndpc2Ugb25seVxuICAgIGlmIERFQlVHIGlzIG9uLiBgd2hlcmVgIGlzIHRoZSBlbGVtZW50IGFmZmVjdGVkIChvciB0aGUgbm9kZXMsIGlmIHRoZXkgYXJlIG5vdCBpbiBhbiBlbGVtZW50KSAqL1xuICBmdW5jdGlvbiByZXBvcnREeW5hbWljRXJyb3IobWVzc2FnZTogc3RyaW5nLCBlcnJvcjogdW5rbm93biwgd2hlcmU6IE5vZGUgfCBOb2RlW10sIC4uLmRlYnVnSW5mbzogc3RyaW5nW10pIHtcbiAgICBpZiAob3B0aW9ucz8ubG9nRHluYW1pY0Vycm9ycylcbiAgICAgIGdsb2JhbFRoaXMuY29uc29sZS5lcnJvcignKEFJLVVJKScsIG1lc3NhZ2UsIGVycm9yLCB3aGVyZSwgLi4uKERFQlVHID8gZGVidWdJbmZvIDogW10pKTtcbiAgICBlbHNlXG4gICAgICBjb25zb2xlLndhcm4obWVzc2FnZSwgZXJyb3IsIEFycmF5LmlzQXJyYXkod2hlcmUpID8gd2hlcmUubWFwKGxvZ05vZGUpLmpvaW4oJ1xcbicpIDogbG9nTm9kZSh3aGVyZSksIC4uLmRlYnVnSW5mbyk7XG4gIH1cblxuICBjb25zdCByZW1vdmVkTm9kZXMgPSBvcHRpb25zPy5zaGFyZWRSZW1vdmFsVHJhY2tpbmcgPyBzaGFyZWRNdXRhdGlvblRyYWNrZXIodGhpc0RvYykgOiBtdXRhdGlvblRyYWNrZXIodGhpc0RvYyk7XG5cbiAgZnVuY3Rpb24gRG9tUHJvbWlzZUNvbnRhaW5lcihsYWJlbD86IGFueSkge1xuICAgIHJldHVybiB0aGlzRG9jLmNyZWF0ZUNvbW1lbnQobGFiZWw/IGxhYmVsLnRvU3RyaW5nKCkgOkRFQlVHXG4gICAgICA/IG5ldyBFcnJvcihcInByb21pc2VcIikuc3RhY2s/LnJlcGxhY2UoL15FcnJvcjogLywgJycpIHx8IFwicHJvbWlzZVwiXG4gICAgICA6IFwicHJvbWlzZVwiKVxuICB9XG5cbiAgaWYgKCF0aGlzRG9jLmdldEVsZW1lbnRCeUlkKGFpdWlFeHRlbmRlZFRhZ1N0eWxlcykpIHtcbiAgICB0aGlzRG9jLmhlYWQuYXBwZW5kQ2hpbGQoT2JqZWN0LmFzc2lnbih0aGlzRG9jLmNyZWF0ZUVsZW1lbnQoXCJTVFlMRVwiKSwge2lkOiBhaXVpRXh0ZW5kZWRUYWdTdHlsZXN9ICkpO1xuICB9XG5cbiAgLyogUHJvcGVydGllcyBhcHBsaWVkIHRvIGV2ZXJ5IHRhZyB3aGljaCBjYW4gYmUgaW1wbGVtZW50ZWQgYnkgcmVmZXJlbmNlLCBzaW1pbGFyIHRvIHByb3RvdHlwZXMgKi9cbiAgY29uc3Qgd2FybmVkID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHRhZ1Byb3RvdHlwZXM6IFBvRWxlbWVudE1ldGhvZHMgPSBPYmplY3QuY3JlYXRlKFxuICAgIG51bGwsXG4gICAge1xuICAgICAgd2hlbjoge1xuICAgICAgICB3cml0YWJsZTogZmFsc2UsXG4gICAgICAgIGNvbmZpZ3VyYWJsZTogdHJ1ZSxcbiAgICAgICAgZW51bWVyYWJsZTogZmFsc2UsXG4gICAgICAgIHZhbHVlOiBmdW5jdGlvbiAoLi4ud2hhdDogV2hlblBhcmFtZXRlcnMpIHtcbiAgICAgICAgICAvLyBUaGUgcmVzdWx0IHN0b3BzIHdoZW4gdGhpcyBlbGVtZW50IGlzIHJlbW92ZWQgZnJvbSB0aGUgZG9jdW1lbnQgKCM3NClcbiAgICAgICAgICByZXR1cm4gd2hlblVudGlsUmVtb3ZlZChyZW1vdmVkTm9kZXMsIHRoaXMsIC4uLndoYXQpXG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBhdHRyaWJ1dGVzOiB7XG4gICAgICAgIC4uLk9iamVjdC5nZXRPd25Qcm9wZXJ0eURlc2NyaXB0b3IoRWxlbWVudC5wcm90b3R5cGUsICdhdHRyaWJ1dGVzJyksXG4gICAgICAgIHNldCh0aGlzOiBFbGVtZW50LCBhOiBvYmplY3QpIHtcbiAgICAgICAgICBpZiAoaXNBc3luY0l0ZXIoYSkpIHtcbiAgICAgICAgICAgIGNvbnN0IGFpID0gYXN5bmNJdGVyYXRvcihhKTtcbiAgICAgICAgICAgIGNvbnN0IHN0ZXAgPSAoKSA9PiBhaS5uZXh0KCkudGhlbihcbiAgICAgICAgICAgICAgKHsgZG9uZSwgdmFsdWUgfSkgPT4geyBhc3NpZ25Qcm9wcyh0aGlzLCB2YWx1ZSk7IGRvbmUgfHwgc3RlcCgpIH1cbiAgICAgICAgICAgICkuY2F0Y2goXG4gICAgICAgICAgICAgIGV4ID0+IGNvbnNvbGUud2FybihleClcbiAgICAgICAgICAgICk7XG4gICAgICAgICAgICBzdGVwKCk7XG4gICAgICAgICAgfVxuICAgICAgICAgIGVsc2UgYXNzaWduUHJvcHModGhpcywgYSk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBpZHM6IHtcbiAgICAgICAgLy8gLmlkcyBpcyBhIGdldHRlciB0aGF0IHdoZW4gaW52b2tlZCBmb3IgdGhlIGZpcnN0IHRpbWVcbiAgICAgICAgLy8gbGF6aWx5IGNyZWF0ZXMgYSBQcm94eSB0aGF0IHByb3ZpZGVzIGxpdmUgYWNjZXNzIHRvIGNoaWxkcmVuIGJ5IGlkXG4gICAgICAgIGNvbmZpZ3VyYWJsZTogdHJ1ZSxcbiAgICAgICAgZW51bWVyYWJsZTogdHJ1ZSxcbiAgICAgICAgc2V0OiBpZHNJbmFjY2Vzc2libGUsXG4gICAgICAgIGdldCh0aGlzOiBFbGVtZW50KSB7XG4gICAgICAgICAgLy8gTm93IHdlJ3ZlIGJlZW4gYWNjZXNzZWQsIGNyZWF0ZSB0aGUgcHJveHlcbiAgICAgICAgICBjb25zdCBpZFByb3h5ID0gbmV3IFByb3h5KCgoKT0+e30pIGFzIHVua25vd24gYXMgUmVjb3JkPHN0cmluZyB8IHN5bWJvbCwgV2Vha1JlZjxFbGVtZW50Pj4sIHtcbiAgICAgICAgICAgIGFwcGx5KHRhcmdldCwgdGhpc0FyZywgYXJncykge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIHJldHVybiB0aGlzQXJnLmNvbnN0cnVjdG9yLmRlZmluaXRpb24uaWRzW2FyZ3NbMF0uaWRdKC4uLmFyZ3MpXG4gICAgICAgICAgICAgIH0gY2F0Y2ggKGV4KSB7XG4gICAgICAgICAgICAgICAgdGhyb3cgbmV3IEVycm9yKGA8ZWx0Pi5pZHMuJHthcmdzPy5bMF0/LmlkfSBpcyBub3QgYSB0YWctY3JlYXRpbmcgZnVuY3Rpb25gLCB7IGNhdXNlOiBleCB9KTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfSxcbiAgICAgICAgICAgIGNvbnN0cnVjdDogaWRzSW5hY2Nlc3NpYmxlLFxuICAgICAgICAgICAgZGVmaW5lUHJvcGVydHk6IGlkc0luYWNjZXNzaWJsZSxcbiAgICAgICAgICAgIGRlbGV0ZVByb3BlcnR5OiBpZHNJbmFjY2Vzc2libGUsXG4gICAgICAgICAgICBzZXQ6IGlkc0luYWNjZXNzaWJsZSxcbiAgICAgICAgICAgIHNldFByb3RvdHlwZU9mOiBpZHNJbmFjY2Vzc2libGUsXG4gICAgICAgICAgICBnZXRQcm90b3R5cGVPZigpIHsgcmV0dXJuIG51bGwgfSxcbiAgICAgICAgICAgIC8vIFRoZSB0YXJnZXQgbXVzdCBzdGF5IGV4dGVuc2libGUsIGFzIGl0IGNhY2hlcyB0aGUgaWRzIGFuZCByZXBvcnRzIHRoZW0gYXMgaXRzIG93biBwcm9wZXJ0aWVzLFxuICAgICAgICAgICAgLy8gc28gUHJveHkgcnVsZXMgcmVxdWlyZSBpc0V4dGVuc2libGUoKSB0byByZXBvcnQgdGhhdC4gZGVmaW5lUHJvcGVydHkgYW5kIHNldCBzdGlsbCByZWZ1c2UgbmV3IG1lbWJlcnMuXG4gICAgICAgICAgICBpc0V4dGVuc2libGUoKSB7IHJldHVybiB0cnVlIH0sXG4gICAgICAgICAgICBwcmV2ZW50RXh0ZW5zaW9uczogaWRzSW5hY2Nlc3NpYmxlLFxuICAgICAgICAgICAgZ2V0T3duUHJvcGVydHlEZXNjcmlwdG9yKHRhcmdldCwgcCkge1xuICAgICAgICAgICAgICBpZiAodGhpcy5nZXQhKHRhcmdldCwgcCwgbnVsbCkpXG4gICAgICAgICAgICAgICAgcmV0dXJuIFJlZmxlY3QuZ2V0T3duUHJvcGVydHlEZXNjcmlwdG9yKHRhcmdldCwga2V5Rm9yKHApKTtcbiAgICAgICAgICAgIH0sXG4gICAgICAgICAgICBoYXModGFyZ2V0LCBwKSB7XG4gICAgICAgICAgICAgIGNvbnN0IHIgPSB0aGlzLmdldCEodGFyZ2V0LCBwLCBudWxsKTtcbiAgICAgICAgICAgICAgcmV0dXJuIEJvb2xlYW4ocik7XG4gICAgICAgICAgICB9LFxuICAgICAgICAgICAgb3duS2V5czogKHRhcmdldCkgPT4ge1xuICAgICAgICAgICAgICBjb25zdCBpZHMgPSBbLi4udGhpcy5xdWVyeVNlbGVjdG9yQWxsKGBbaWRdYCldLm1hcChlID0+IGUuaWQpO1xuICAgICAgICAgICAgICBjb25zdCB1bmlxdWUgPSBbLi4ubmV3IFNldChpZHMpXTtcbiAgICAgICAgICAgICAgaWYgKERFQlVHICYmIGlkcy5sZW5ndGggIT09IHVuaXF1ZS5sZW5ndGgpXG4gICAgICAgICAgICAgICAgY29uc29sZS5sb2coYEVsZW1lbnQgY29udGFpbnMgbXVsdGlwbGUsIHNoYWRvd2VkIGRlY2VuZGFudCBpZHNgLCB1bmlxdWUpO1xuICAgICAgICAgICAgICByZXR1cm4gdW5pcXVlO1xuICAgICAgICAgICAgfSxcbiAgICAgICAgICAgIGdldDogKHRhcmdldCwgcCwgcmVjZWl2ZXIpID0+IHtcbiAgICAgICAgICAgICAgaWYgKHR5cGVvZiBwID09PSAnc3RyaW5nJykge1xuICAgICAgICAgICAgICAgIGNvbnN0IHBrID0ga2V5Rm9yKHApO1xuICAgICAgICAgICAgICAgIC8vIENoZWNrIGlmIHdlJ3ZlIGNhY2hlZCB0aGlzIElEIGFscmVhZHlcbiAgICAgICAgICAgICAgICBpZiAocGsgaW4gdGFyZ2V0KSB7XG4gICAgICAgICAgICAgICAgICAvLyBDaGVjayB0aGUgZWxlbWVudCBpcyBzdGlsbCBjb250YWluZWQgd2l0aGluIHRoaXMgZWxlbWVudCB3aXRoIHRoZSBzYW1lIElEXG4gICAgICAgICAgICAgICAgICBjb25zdCByZWYgPSB0YXJnZXRbcGtdLmRlcmVmKCk7XG4gICAgICAgICAgICAgICAgICBpZiAocmVmICYmIHJlZi5pZCA9PT0gcCAmJiB0aGlzLmNvbnRhaW5zKHJlZikpXG4gICAgICAgICAgICAgICAgICAgIHJldHVybiByZWY7XG4gICAgICAgICAgICAgICAgICBkZWxldGUgdGFyZ2V0W3BrXTtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgbGV0IGU6IEVsZW1lbnQgfCB1bmRlZmluZWQ7XG4gICAgICAgICAgICAgICAgaWYgKERFQlVHKSB7XG4gICAgICAgICAgICAgICAgICBjb25zdCBubCA9IHRoaXMucXVlcnlTZWxlY3RvckFsbCgnIycgKyBDU1MuZXNjYXBlKHApKTtcbiAgICAgICAgICAgICAgICAgIGlmIChubC5sZW5ndGggPiAxKSB7XG4gICAgICAgICAgICAgICAgICAgIGlmICghd2FybmVkLmhhcyhwKSkge1xuICAgICAgICAgICAgICAgICAgICAgIHdhcm5lZC5hZGQocCk7XG4gICAgICAgICAgICAgICAgICAgICAgY29uc29sZS5sb2coYEVsZW1lbnQgY29udGFpbnMgbXVsdGlwbGUsIHNoYWRvd2VkIGRlY2VuZGFudHMgd2l0aCBJRCBcIiR7cH1cImAvKixgXFxuXFx0JHtsb2dOb2RlKHRoaXMpfWAqLyk7XG4gICAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICAgIGUgPSBubFswXTtcbiAgICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgICAgZSA9IHRoaXMucXVlcnlTZWxlY3RvcignIycgKyBDU1MuZXNjYXBlKHApKSA/PyB1bmRlZmluZWQ7XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGlmIChlKVxuICAgICAgICAgICAgICAgICAgUmVmbGVjdC5zZXQodGFyZ2V0LCBwaywgbmV3IFdlYWtSZWYoZSksIHRhcmdldCk7XG4gICAgICAgICAgICAgICAgcmV0dXJuIGU7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICAvLyAuLmFuZCByZXBsYWNlIHRoZSBnZXR0ZXIgd2l0aCB0aGUgUHJveHlcbiAgICAgICAgICBPYmplY3QuZGVmaW5lUHJvcGVydHkodGhpcywgJ2lkcycsIHtcbiAgICAgICAgICAgIGNvbmZpZ3VyYWJsZTogdHJ1ZSxcbiAgICAgICAgICAgIGVudW1lcmFibGU6IHRydWUsXG4gICAgICAgICAgICBzZXQ6IGlkc0luYWNjZXNzaWJsZSxcbiAgICAgICAgICAgIGdldCgpIHsgcmV0dXJuIGlkUHJveHkgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIC8vIC4uLmFuZCByZXR1cm4gdGhhdCBmcm9tIHRoZSBnZXR0ZXIsIHNvIHN1YnNlcXVlbnQgcHJvcGVydHlcbiAgICAgICAgICAvLyBhY2Nlc3NlcyBnbyB2aWEgdGhlIFByb3h5XG4gICAgICAgICAgcmV0dXJuIGlkUHJveHk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gICk7XG5cbiAgaWYgKG9wdGlvbnM/LmVuYWJsZU9uUmVtb3ZlZEZyb21ET00pIHtcbiAgICBPYmplY3QuZGVmaW5lUHJvcGVydHkodGFnUHJvdG90eXBlcywnb25SZW1vdmVkRnJvbURPTScse1xuICAgICAgY29uZmlndXJhYmxlOiB0cnVlLFxuICAgICAgZW51bWVyYWJsZTogZmFsc2UsXG4gICAgICBzZXQ6IGZ1bmN0aW9uKGZuPzogKCk9PnZvaWQpe1xuICAgICAgICByZW1vdmVkTm9kZXMub25SZW1vdmFsKFt0aGlzXSwgdHJhY2tMZWdhY3ksIGZuKTtcbiAgICAgIH0sXG4gICAgICBnZXQ6IGZ1bmN0aW9uKCl7XG4gICAgICAgIHJlbW92ZWROb2Rlcy5nZXRSZW1vdmFsSGFuZGxlcih0aGlzLCB0cmFja0xlZ2FjeSk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cbiAgLyogQWRkIGFueSB1c2VyIHN1cHBsaWVkIHByb3RvdHlwZXMgKi9cbiAgaWYgKGNvbW1vblByb3BlcnRpZXMpXG4gICAgZGVlcERlZmluZSh0YWdQcm90b3R5cGVzLCBjb21tb25Qcm9wZXJ0aWVzKTtcblxuICAvKiBUaGUgbm9kZXMgZm9yIGBjYCwgYnVpbHQgYXMgdGhlIGNvbnRlbnQgb2YgdGhlIGR5bmFtaWMgY2hpbGQgYHJlZ2lvbmAgKGlmIGFueSksIHNvIGFueSBkeW5hbWljIGNoaWxkcmVuIHdpdGhpblxuICAgIHRoZW0gYXJlIG5lc3RlZCBpbiBpdCAoIzY1KSAqL1xuICBmdW5jdGlvbiBub2Rlc1dpdGhpbihyZWdpb246IER5bmFtaWNSZWdpb24gfCB1bmRlZmluZWQsIGM6IENoaWxkVGFncyk6IENoaWxkTm9kZVtdIHtcbiAgICBjb25zdCBvdXRlciA9IGVuY2xvc2luZ1JlZ2lvbjtcbiAgICBlbmNsb3NpbmdSZWdpb24gPSByZWdpb247XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBbLi4ubm9kZXMoYyldO1xuICAgIH0gZmluYWxseSB7XG4gICAgICBlbmNsb3NpbmdSZWdpb24gPSBvdXRlcjtcbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiAqbm9kZXMoLi4uY2hpbGRUYWdzOiBDaGlsZFRhZ3NbXSk6IEl0ZXJhYmxlSXRlcmF0b3I8Q2hpbGROb2RlLCB2b2lkLCB1bmtub3duPiB7XG4gICAgZnVuY3Rpb24gbm90VmlhYmxlVGFnKGM6IENoaWxkVGFncykge1xuICAgICAgcmV0dXJuIChjID09PSB1bmRlZmluZWQgfHwgYyA9PT0gbnVsbCB8fCBjID09PSBJZ25vcmUpXG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBjIG9mIGNoaWxkVGFncykge1xuICAgICAgaWYgKG5vdFZpYWJsZVRhZyhjKSlcbiAgICAgICAgY29udGludWU7XG5cbiAgICAgIGlmIChpc1Byb21pc2VMaWtlKGMpKSB7XG4gICAgICAgIGxldCBnOiBDaGlsZE5vZGVbXSB8IHVuZGVmaW5lZCA9IFtEb21Qcm9taXNlQ29udGFpbmVyKCldO1xuICAgICAgICBjb25zdCBlbmNsb3NpbmcgPSBlbmNsb3NpbmdSZWdpb247XG4gICAgICAgIGMudGhlbihyZXBsYWNlbWVudCA9PiB7XG4gICAgICAgICAgY29uc3Qgb2xkID0gZztcbiAgICAgICAgICBpZiAob2xkKSB7XG4gICAgICAgICAgICBnID0gbm9kZXNXaXRoaW4oZW5jbG9zaW5nLCByZXBsYWNlbWVudCk7XG4gICAgICAgICAgICByZW1vdmVkTm9kZXMub25SZW1vdmFsKGcsIHRyYWNrTm9kZXMsICgpPT4geyBnID0gdW5kZWZpbmVkIH0pO1xuICAgICAgICAgICAgZm9yIChsZXQgaT0wOyBpIDwgb2xkLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICAgIGlmIChpID09PSAwKVxuICAgICAgICAgICAgICAgIG9sZFtpXS5yZXBsYWNlV2l0aCguLi5nKTtcbiAgICAgICAgICAgICAgZWxzZVxuICAgICAgICAgICAgICBvbGRbaV0ucmVtb3ZlKCk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBlbmNsb3Npbmc/LnJlcGxhY2VkKG9sZCwgZyk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICBpZiAoZykgeWllbGQgKmc7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICBpZiAoaXNOb2RlKGMpKSB7XG4gICAgICAgIHlpZWxkIGMgYXMgQ2hpbGROb2RlO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cblxuICAgICAgLy8gV2UgaGF2ZSBhbiBpbnRlcmVzdGluZyBjYXNlIGhlcmUgd2hlcmUgYW4gaXRlcmFibGUgU3RyaW5nIGlzIGFuIG9iamVjdCB3aXRoIGJvdGggU3ltYm9sLml0ZXJhdG9yXG4gICAgICAvLyAoaW5oZXJpdGVkIGZyb20gdGhlIFN0cmluZyBwcm90b3R5cGUpIGFuZCBTeW1ib2wuYXN5bmNJdGVyYXRvciAoYXMgaXQncyBiZWVuIGF1Z21lbnRlZCBieSBib3hlZCgpKVxuICAgICAgLy8gYnV0IHdlJ3JlIG9ubHkgaW50ZXJlc3RlZCBpbiBjYXNlcyBsaWtlIEhUTUxDb2xsZWN0aW9uLCBOb2RlTGlzdCwgYXJyYXksIGV0Yy4sIG5vdCB0aGUgZnVua3kgb25lc1xuICAgICAgLy8gSXQgdXNlZCB0byBiZSBhZnRlciB0aGUgaXNBc3luY0l0ZXIoKSB0ZXN0LCBidXQgYSBub24tQXN5bmNJdGVyYXRvciAqbWF5KiBhbHNvIGJlIGEgc3luYyBpdGVyYWJsZVxuICAgICAgLy8gRm9yIG5vdywgd2UgZXhjbHVkZSAoU3ltYm9sLmFzeW5jSXRlcmF0b3IgaW4gYykgaW4gdGhpcyBjYXNlLlxuICAgICAgaWYgKGMgJiYgdHlwZW9mIGMgPT09ICdvYmplY3QnICYmIFN5bWJvbC5pdGVyYXRvciBpbiBjICYmICEoU3ltYm9sLmFzeW5jSXRlcmF0b3IgaW4gYykgJiYgY1tTeW1ib2wuaXRlcmF0b3JdKSB7XG4gICAgICAgIGZvciAoY29uc3QgY2ggb2YgYykge1xuICAgICAgICAgIC8vIEZhc3QgcGF0aHMgZm9yIHRoZSBjb21tb25lc3QgY2hpbGRyZW4sIHdoaWNoIHlpZWxkIGV4YWN0bHkgd2hhdCBgeWllbGQgKm5vZGVzKGNoKWAgd291bGQsXG4gICAgICAgICAgLy8gd2l0aG91dCBjcmVhdGluZyBhIGdlbmVyYXRvciBwZXIgY2hpbGQuIEEgdGhlbmFibGUgTm9kZSBpcyBhIHByb21pc2UsIGFzIGFib3ZlLlxuICAgICAgICAgIGlmIChpc05vZGUoY2gpICYmICFpc1Byb21pc2VMaWtlKGNoKSlcbiAgICAgICAgICAgIHlpZWxkIGNoIGFzIENoaWxkTm9kZTtcbiAgICAgICAgICBlbHNlIGlmICh0eXBlb2YgY2ggPT09ICdzdHJpbmcnKVxuICAgICAgICAgICAgeWllbGQgdGhpc0RvYy5jcmVhdGVUZXh0Tm9kZShjaCk7XG4gICAgICAgICAgZWxzZVxuICAgICAgICAgICAgeWllbGQgKm5vZGVzKGNoKTtcbiAgICAgICAgfVxuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cblxuICAgICAgaWYgKGlzQXN5bmNJdGVyPENoaWxkVGFncz4oYykpIHtcbiAgICAgICAgY29uc3QgaW5zZXJ0aW9uU3RhY2sgPSBERUJVRyA/ICgnXFxuJyArIG5ldyBFcnJvcigpLnN0YWNrPy5yZXBsYWNlKC9eRXJyb3I6IC8sIFwiSW5zZXJ0aW9uIDpcIikpIDogJyc7XG4gICAgICAgIGxldCBhcCA9IGFzeW5jSXRlcmF0b3IoYyk7XG4gICAgICAgIGxldCBub3RZZXRNb3VudGVkID0gdHJ1ZTtcblxuICAgICAgICBjb25zdCB0ZXJtaW5hdGVTb3VyY2UgPSAoZm9yY2U6IGJvb2xlYW4gPSBmYWxzZSkgPT4ge1xuICAgICAgICAgIGlmICghYXAgfHwgIXJlcGxhY2VtZW50Lm5vZGVzKVxuICAgICAgICAgICAgcmV0dXJuIHRydWU7XG4gICAgICAgICAgaWYgKGZvcmNlIHx8IHJlcGxhY2VtZW50Lm5vZGVzLmV2ZXJ5KGUgPT4gcmVtb3ZlZE5vZGVzLmhhcyhlKSkpIHtcbiAgICAgICAgICAgIC8vIFdlJ3JlIGRvbmUgLSB0ZXJtaW5hdGUgdGhlIHNvdXJjZSBxdWlldGx5IChpZSB0aGlzIGlzIG5vdCBhbiBleGNlcHRpb24gYXMgaXQncyBleHBlY3RlZCwgYnV0IHdlJ3JlIGRvbmUpXG4gICAgICAgICAgICByZXBsYWNlbWVudC5ub2Rlcz8uZm9yRWFjaChlID0+IHJlbW92ZWROb2Rlcy5hZGQoZSkpO1xuICAgICAgICAgICAgY29uc3QgcmVhc29uID0gREVCVUcgfHwgIW9wdGlvbnM/LnNoYXJlZFJlbW92YWxFcnJvclxuICAgICAgICAgICAgICA/IG5ldyBFcnJvcihcIkVsZW1lbnQocykgaGF2ZSBiZWVuIHJlbW92ZWQgZnJvbSB0aGUgZG9jdW1lbnQ6IFwiXG4gICAgICAgICAgICAgICAgKyByZXBsYWNlbWVudC5ub2Rlcy5tYXAobG9nTm9kZSkuam9pbignXFxuJylcbiAgICAgICAgICAgICAgICArIGluc2VydGlvblN0YWNrKVxuICAgICAgICAgICAgICA6IHNoYXJlZFJlbW92YWxFcnJvcjtcbiAgICAgICAgICAgIHJlcGxhY2VtZW50Lm5vZGVzID0gbnVsbCE7XG4gICAgICAgICAgICBhcC5yZXR1cm4/LihyZWFzb24pO1xuICAgICAgICAgICAgYXAgPSBudWxsITtcbiAgICAgICAgICAgIHJldHVybiB0cnVlO1xuICAgICAgICAgIH1cbiAgICAgICAgICByZXR1cm4gZmFsc2U7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBJdCdzIHBvc3NpYmxlIHRoYXQgdGhpcyBhc3luYyBpdGVyYXRvciBpcyBhIGJveGVkIG9iamVjdCB0aGF0IGFsc28gaG9sZHMgYSB2YWx1ZVxuICAgICAgICBjb25zdCB1bmJveGVkID0gYy52YWx1ZU9mKCk7XG4gICAgICAgIGNvbnN0IGVuY2xvc2luZyA9IGVuY2xvc2luZ1JlZ2lvbjtcbiAgICAgICAgLy8gYHJlcGxhY2VtZW50YCBpcyBhbHNvIHRoZSBrZXkgZm9yIHRoaXMgZHluYW1pYyBjaGlsZCdzIHJlbW92YWwgaGFuZGxlcnMsIHNvIGl0IGRvZXNuJ3QgcmVwbGFjZSB0aG9zZSBvZlxuICAgICAgICAvLyBhbnkgb3RoZXIgZHluYW1pYyBjaGlsZCBzaG93aW5nIHRoZSBzYW1lIG5vZGVzLCBzdWNoIGFzIHRoZSBvbmUgaXQncyBuZXN0ZWQgaW4gKCM2NSlcbiAgICAgICAgY29uc3QgcmVwbGFjZW1lbnQ6IER5bmFtaWNSZWdpb24gJiBJdGVyYWJsZTxDaGlsZE5vZGU+ID0ge1xuICAgICAgICAgIG5vZGVzOiBudWxsLFxuICAgICAgICAgIC8vIEEgZHluYW1pYyBjaGlsZCBuZXN0ZWQgaW4gdGhpcyBvbmUgaGFzIHJlcGxhY2VkIHNvbWUgb2YgdGhlIG5vZGVzIHRoaXMgb25lIHNob3dzICgjNjUpXG4gICAgICAgICAgcmVwbGFjZWQob2xkOiBDaGlsZE5vZGVbXSwgbm93OiBDaGlsZE5vZGVbXSkge1xuICAgICAgICAgICAgaWYgKCF0aGlzLm5vZGVzKSByZXR1cm47XG4gICAgICAgICAgICBjb25zdCB3YXMgPSBuZXcgU2V0KG9sZCk7XG4gICAgICAgICAgICBjb25zdCBpID0gdGhpcy5ub2Rlcy5maW5kSW5kZXgoZSA9PiB3YXMuaGFzKGUpKTtcbiAgICAgICAgICAgIGlmIChpIDwgMCkgcmV0dXJuO1xuICAgICAgICAgICAgcmVtb3ZlZE5vZGVzLm9uUmVtb3ZhbChvbGQsIHJlcGxhY2VtZW50KTtcbiAgICAgICAgICAgIHRoaXMubm9kZXMgPSBbLi4udGhpcy5ub2Rlcy5zbGljZSgwLCBpKSwgLi4ubm93LCAuLi50aGlzLm5vZGVzLnNsaWNlKGkpLmZpbHRlcihlID0+ICF3YXMuaGFzKGUpKV07XG4gICAgICAgICAgICByZW1vdmVkTm9kZXMub25SZW1vdmFsKG5vdywgcmVwbGFjZW1lbnQsIHRlcm1pbmF0ZVNvdXJjZSk7XG4gICAgICAgICAgICBlbmNsb3Npbmc/LnJlcGxhY2VkKG9sZCwgbm93KTtcbiAgICAgICAgICB9LFxuICAgICAgICAgIFtTeW1ib2wuaXRlcmF0b3JdKCkge1xuICAgICAgICAgICAgcmV0dXJuIHRoaXMubm9kZXM/LltTeW1ib2wuaXRlcmF0b3JdKCkgPz8gKHsgbmV4dCgpIHsgcmV0dXJuIHsgZG9uZTogdHJ1ZSBhcyBjb25zdCwgdmFsdWU6IHVuZGVmaW5lZCB9IH0gfSBhcyBJdGVyYXRvcjxDaGlsZE5vZGU+KVxuICAgICAgICAgIH1cbiAgICAgICAgfTtcbiAgICAgICAgcmVwbGFjZW1lbnQubm9kZXMgPSAodW5ib3hlZCA9PT0gYykgPyBbXSA6IG5vZGVzV2l0aGluKHJlcGxhY2VtZW50LCB1bmJveGVkIGFzIENoaWxkVGFncyk7XG4gICAgICAgIGlmICghcmVwbGFjZW1lbnQubm9kZXMubGVuZ3RoKVxuICAgICAgICAgIHJlcGxhY2VtZW50Lm5vZGVzID0gW0RvbVByb21pc2VDb250YWluZXIoKV07XG4gICAgICAgIHJlbW92ZWROb2Rlcy5vblJlbW92YWwocmVwbGFjZW1lbnQubm9kZXMsIHJlcGxhY2VtZW50LCB0ZXJtaW5hdGVTb3VyY2UpO1xuXG4gICAgICAgIC8vIERFQlVHIHN1cHBvcnRcbiAgICAgICAgY29uc3QgZGVidWdVbm1vdW50ZWQgPSBERUJVR1xuICAgICAgICAgID8gKCgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGNyZWF0ZWRBdCA9IERhdGUubm93KCkgKyB0aW1lT3V0V2FybjtcbiAgICAgICAgICAgIGNvbnN0IGNyZWF0ZWRCeSA9IG5ldyBFcnJvcihcIkNyZWF0ZWQgYnlcIikuc3RhY2s7XG4gICAgICAgICAgICBsZXQgZiA9ICgpID0+IHtcbiAgICAgICAgICAgICAgaWYgKG5vdFlldE1vdW50ZWQgJiYgY3JlYXRlZEF0ICYmIGNyZWF0ZWRBdCA8IERhdGUubm93KCkpIHtcbiAgICAgICAgICAgICAgICBmID0gKCkgPT4geyB9O1xuICAgICAgICAgICAgICAgIGNvbnNvbGUud2FybihgQXN5bmMgZWxlbWVudCBub3QgbW91bnRlZCBhZnRlciAke3RpbWVPdXRXYXJuIC8gMTAwMH0gc2Vjb25kcy4gSWYgaXQgaXMgbmV2ZXIgbW91bnRlZCwgaXQgd2lsbCBsZWFrLmAsIGNyZWF0ZWRCeSwgcmVwbGFjZW1lbnQubm9kZXM/Lm1hcChsb2dOb2RlKSk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJldHVybiBmO1xuICAgICAgICAgIH0pKClcbiAgICAgICAgICA6IG51bGw7XG5cbiAgICAgICAgKGZ1bmN0aW9uIHN0ZXAoKSB7XG4gICAgICAgICAgYXAubmV4dCgpLnRoZW4oZXMgPT4ge1xuICAgICAgICAgICAgaWYgKCFlcy5kb25lKSB7XG4gICAgICAgICAgICAgIGlmICghcmVwbGFjZW1lbnQubm9kZXMpIHtcbiAgICAgICAgICAgICAgICBhcD8udGhyb3c/LihuZXcgRXJyb3IoXCJBbHJlYWR5IHRlcm5pbWF0ZWRcIikpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICBjb25zdCBtb3VudGVkID0gcmVwbGFjZW1lbnQubm9kZXMuZmlsdGVyKGUgPT4gZS5pc0Nvbm5lY3RlZCk7XG4gICAgICAgICAgICAgIGNvbnN0IG4gPSBub3RZZXRNb3VudGVkID8gcmVwbGFjZW1lbnQubm9kZXMgOiBtb3VudGVkO1xuICAgICAgICAgICAgICBpZiAobm90WWV0TW91bnRlZCAmJiBtb3VudGVkLmxlbmd0aCkgbm90WWV0TW91bnRlZCA9IGZhbHNlO1xuXG4gICAgICAgICAgICAgIGlmICghdGVybWluYXRlU291cmNlKCFuLmxlbmd0aCkpIHtcbiAgICAgICAgICAgICAgICBkZWJ1Z1VubW91bnRlZD8uKCk7XG4gICAgICAgICAgICAgICAgY29uc3Qgb2xkID0gcmVwbGFjZW1lbnQubm9kZXM7XG4gICAgICAgICAgICAgICAgcmVtb3ZlZE5vZGVzLm9uUmVtb3ZhbChvbGQsIHJlcGxhY2VtZW50KTtcblxuICAgICAgICAgICAgICAgIHJlcGxhY2VtZW50Lm5vZGVzID0gbm9kZXNXaXRoaW4ocmVwbGFjZW1lbnQsIHVuYm94KGVzLnZhbHVlKSk7XG4gICAgICAgICAgICAgICAgaWYgKCFyZXBsYWNlbWVudC5ub2Rlcy5sZW5ndGgpXG4gICAgICAgICAgICAgICAgICByZXBsYWNlbWVudC5ub2RlcyA9IFtEb21Qcm9taXNlQ29udGFpbmVyKCldO1xuICAgICAgICAgICAgICAgIHJlbW92ZWROb2Rlcy5vblJlbW92YWwocmVwbGFjZW1lbnQubm9kZXMsIHJlcGxhY2VtZW50LCB0ZXJtaW5hdGVTb3VyY2UpO1xuXG4gICAgICAgICAgICAgICAgY29uc3QgcmV0YWluZWQgPSBuLmxlbmd0aCA+IDEgPyBuZXcgU2V0KHJlcGxhY2VtZW50Lm5vZGVzKSA6IHVuZGVmaW5lZDtcbiAgICAgICAgICAgICAgICBmb3IgKGxldCBpPTA7IGk8bi5sZW5ndGg7IGkrKykge1xuICAgICAgICAgICAgICAgICAgaWYgKGk9PT0wKVxuICAgICAgICAgICAgICAgICAgICBuWzBdLnJlcGxhY2VXaXRoKC4uLnJlcGxhY2VtZW50Lm5vZGVzKTtcbiAgICAgICAgICAgICAgICAgIGVsc2UgaWYgKCFyZXRhaW5lZCEuaGFzKG5baV0pKVxuICAgICAgICAgICAgICAgICAgICBuW2ldLnJlbW92ZSgpO1xuICAgICAgICAgICAgICAgICAgcmVtb3ZlZE5vZGVzLmFkZChuW2ldKTtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZW5jbG9zaW5nPy5yZXBsYWNlZChvbGQsIHJlcGxhY2VtZW50Lm5vZGVzKTtcblxuICAgICAgICAgICAgICAgIHN0ZXAoKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pLmNhdGNoKChlcnJvclZhbHVlOiBhbnkpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGVycm9yID0gZXJyb3JWYWx1ZT8udmFsdWUgPz8gZXJyb3JWYWx1ZTtcbiAgICAgICAgICAgIGNvbnN0IG4gPSByZXBsYWNlbWVudC5ub2Rlcz8uZmlsdGVyKG4gPT4gQm9vbGVhbihuPy5wYXJlbnROb2RlKSk7XG4gICAgICAgICAgICBpZiAobj8ubGVuZ3RoKSB7XG4gICAgICAgICAgICAgIHJlcG9ydER5bmFtaWNFcnJvcihcIkR5bmFtaWMgY29udGVudCB0ZXJtaW5hdGlvblwiLCBlcnJvciwgblswXS5wYXJlbnROb2RlID8/IG4sIGluc2VydGlvblN0YWNrKTtcbiAgICAgICAgICAgICAgY29uc3QgZXJyb3JOb2RlID0gRHluYW1pY0VsZW1lbnRFcnJvcih7IGVycm9yIH0pO1xuICAgICAgICAgICAgICBuWzBdLnJlcGxhY2VXaXRoKGVycm9yTm9kZSk7XG4gICAgICAgICAgICAgIG4uc2xpY2UoMSkuZm9yRWFjaChlID0+IGU/LnJlbW92ZSgpKTtcbiAgICAgICAgICAgICAgZW5jbG9zaW5nPy5yZXBsYWNlZChyZXBsYWNlbWVudC5ub2RlcyEsIFtlcnJvck5vZGVdKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGVsc2UgaWYgKHJlcGxhY2VtZW50Lm5vZGVzKVxuICAgICAgICAgICAgICByZXBvcnREeW5hbWljRXJyb3IoXCJEeW5hbWljIGNvbnRlbnQgdGVybWluYXRpb24gKG5vdCBzaG93biwgYXMgaXQgaXMgbm90IGluIHRoZSBkb2N1bWVudClcIiwgZXJyb3IsIHJlcGxhY2VtZW50Lm5vZGVzLCBpbnNlcnRpb25TdGFjayk7XG4gICAgICAgICAgICBlbHNlIC8vIEFscmVhZHkgc3RvcHBlZCwgYXMgaXQgd2FzIHJlbW92ZWQgZnJvbSB0aGUgZG9jdW1lbnRcbiAgICAgICAgICAgICAgY29uc29sZS53YXJuKFwiQ2FuJ3QgcmVwb3J0IGVycm9yXCIsIGVycm9yVmFsdWUpO1xuICAgICAgICAgICAgcmVwbGFjZW1lbnQubm9kZXMgPSBudWxsITtcbiAgICAgICAgICAgIGFwID0gbnVsbCE7XG4gICAgICAgICAgfSk7XG4gICAgICAgIH0pKCk7XG5cbiAgICAgICAgaWYgKHJlcGxhY2VtZW50Lm5vZGVzKSB5aWVsZCogcmVwbGFjZW1lbnQ7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICB5aWVsZCB0aGlzRG9jLmNyZWF0ZVRleHROb2RlKGMudG9TdHJpbmcoKSk7XG4gICAgfVxuICB9XG5cbiAgaWYgKCFuYW1lU3BhY2UpIHtcbiAgICBPYmplY3QuYXNzaWduKHRhZywge1xuICAgICAgbm9kZXMsICAgIC8vIEJ1aWxkIERPTSBOb2RlW10gZnJvbSBDaGlsZFRhZ3NcbiAgICAgIFVuaXF1ZUlEXG4gICAgfSk7XG4gIH1cblxuICAvKiogSnVzdCBkZWVwIGNvcHkgYW4gb2JqZWN0ICovXG4gIGNvbnN0IHBsYWluT2JqZWN0UHJvdG90eXBlID0gT2JqZWN0LmdldFByb3RvdHlwZU9mKHt9KTtcbiAgLyogQSBwbGFpbiBvYmplY3QgKGZyb20gYW4gb2JqZWN0IGxpdGVyYWwsIEpTT04gb3IgT2JqZWN0LmNyZWF0ZShudWxsKSksIG9yIGFuIGFycmF5LCBjYW4gYmUgbWVyZ2VkIGludG8gYW5cbiAgICBleGlzdGluZyBvYmplY3QgYnkgZmllbGQgKGEgXCJkZWVwIHBhcnRpYWxcIiksIG9yIGNvcGllZC4gQW55IG90aGVyIG9iamVjdCAoYW4gaW5zdGFuY2Ugb2YgYSBjbGFzcywgYSBEYXRlLCBhIFVSTCxcbiAgICBhIE1hcC4uLikgY2FuJ3QsIGFuZCBpcyBhc3NpZ25lZCBieSByZWZlcmVuY2UuIE9iamVjdC5wcm90b3R5cGUgaXMgdGhlIG9ubHkgc3RhbmRhcmQgb2JqZWN0IHdob3NlIHByb3RvdHlwZSBpc1xuICAgIG51bGwsIHNvIHRoaXMgaXMgYWxzbyB0cnVlIG9mIHBsYWluIG9iamVjdHMgZnJvbSBhbm90aGVyIHJlYWxtICgjNjkpICovXG4gIGZ1bmN0aW9uIGlzTWVyZ2VhYmxlKHZhbHVlOiBvYmplY3QpOiBib29sZWFuIHtcbiAgICBpZiAoQXJyYXkuaXNBcnJheSh2YWx1ZSkpIHJldHVybiB0cnVlO1xuICAgIGNvbnN0IHByb3RvID0gT2JqZWN0LmdldFByb3RvdHlwZU9mKHZhbHVlKTtcbiAgICByZXR1cm4gIXByb3RvIHx8ICFPYmplY3QuZ2V0UHJvdG90eXBlT2YocHJvdG8pO1xuICB9XG4gIC8qIEFuIGV4aXN0aW5nIHZhbHVlIHRoYXQgYSBwbGFpbiBvYmplY3QgY2FuIGJlIG1lcmdlZCBpbnRvOiBhbnl0aGluZyBlbHNlIChudWxsLCB1bmRlZmluZWQsIGEgcHJpbWl0aXZlIG9yIGFcbiAgICBmdW5jdGlvbikgaXMgcmVwbGFjZWQgYnkgdGhlIHZhbHVlIGFzc2lnbmVkIHRvIGl0ICgjNjkpICovXG4gIGZ1bmN0aW9uIGNhbk1lcmdlSW50byhkZXN0OiB1bmtub3duKTogZGVzdCBpcyBvYmplY3Qge1xuICAgIHJldHVybiBkZXN0ICE9PSBudWxsICYmIHR5cGVvZiBkZXN0ID09PSAnb2JqZWN0JztcbiAgfVxuICAvKiogUm91dGluZSB0byAqZGVmaW5lKiBwcm9wZXJ0aWVzIG9uIGEgZGVzdCBvYmplY3QgZnJvbSBhIHNyYyBvYmplY3QgKiovXG4gIGZ1bmN0aW9uIGRlZXBEZWZpbmUoZDogUmVjb3JkPHN0cmluZyB8IHN5bWJvbCB8IG51bWJlciwgYW55PiwgczogYW55LCBkZWNsYXJhdGlvbj86IHRydWUpOiB2b2lkIHtcbiAgICBpZiAocyA9PT0gbnVsbCB8fCBzID09PSB1bmRlZmluZWQgfHwgdHlwZW9mIHMgIT09ICdvYmplY3QnIHx8IHMgPT09IGQpXG4gICAgICByZXR1cm47XG5cbiAgICBmb3IgKGNvbnN0IFtrLCBzcmNEZXNjXSBvZiBPYmplY3QuZW50cmllcyhPYmplY3QuZ2V0T3duUHJvcGVydHlEZXNjcmlwdG9ycyhzKSkpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGlmICgndmFsdWUnIGluIHNyY0Rlc2MpIHtcbiAgICAgICAgICBjb25zdCB2YWx1ZSA9IHNyY0Rlc2MudmFsdWU7XG5cbiAgICAgICAgICBpZiAodmFsdWUgJiYgaXNBc3luY0l0ZXI8dW5rbm93bj4odmFsdWUpKSB7XG4gICAgICAgICAgICBPYmplY3QuZGVmaW5lUHJvcGVydHkoZCwgaywgc3JjRGVzYyk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIC8vIFRoaXMgaGFzIGEgcmVhbCB2YWx1ZSwgd2hpY2ggbWlnaHQgYmUgYW4gb2JqZWN0LCBzbyB3ZSdsbCBkZWVwRGVmaW5lIGl0IHVubGVzcyBpdCdzIGFcbiAgICAgICAgICAgIC8vIFByb21pc2Ugb3IgYSBmdW5jdGlvbiwgaW4gd2hpY2ggY2FzZSB3ZSBqdXN0IGFzc2lnbiBpdFxuICAgICAgICAgICAgaWYgKHZhbHVlICYmIHR5cGVvZiB2YWx1ZSA9PT0gJ29iamVjdCcgJiYgIWlzUHJvbWlzZUxpa2UodmFsdWUpKSB7XG4gICAgICAgICAgICAgIGlmICghKGsgaW4gZCkpIHtcbiAgICAgICAgICAgICAgICAvLyBJZiB0aGlzIGlzIGEgbmV3IHZhbHVlIGluIHRoZSBkZXN0aW5hdGlvbiwganVzdCBkZWZpbmUgaXQgdG8gYmUgdGhlIHNhbWUgdmFsdWUgYXMgdGhlIHNvdXJjZVxuICAgICAgICAgICAgICAgIC8vIElmIHRoZSBzb3VyY2UgdmFsdWUgaXMgYW4gb2JqZWN0LCBhbmQgd2UncmUgZGVjbGFyaW5nIGl0ICh0aGVyZWZvcmUgaXQgc2hvdWxkIGJlIGEgbmV3IG9uZSksIHRha2VcbiAgICAgICAgICAgICAgICAvLyBhIGNvcHkgc28gYXMgdG8gbm90IHJlLXVzZSB0aGUgcmVmZXJlbmNlIGFuZCBwb2xsdXRlIHRoZSBkZWNsYXJhdGlvbi4gTm90ZTogdGhpcyBpcyBwcm9iYWJseVxuICAgICAgICAgICAgICAgIC8vIGEgYmV0dGVyIGRlZmF1bHQgZm9yIGFueSBcIm9iamVjdHNcIiBpbiBhIGRlY2xhcmF0aW9uIHRoYXQgYXJlIHBsYWluIGFuZCBub3Qgc29tZSBjbGFzcyB0eXBlXG4gICAgICAgICAgICAgICAgLy8gd2hpY2ggY2FuJ3QgYmUgY29waWVkXG4gICAgICAgICAgICAgICAgaWYgKGRlY2xhcmF0aW9uKSB7XG4gICAgICAgICAgICAgICAgICBpZiAoT2JqZWN0LmdldFByb3RvdHlwZU9mKHZhbHVlKSA9PT0gcGxhaW5PYmplY3RQcm90b3R5cGUgfHwgIU9iamVjdC5nZXRQcm90b3R5cGVPZih2YWx1ZSkpIHtcbiAgICAgICAgICAgICAgICAgICAgLy8gQSBwbGFpbiBvYmplY3QgY2FuIGJlIGRlZXAtY29waWVkIGJ5IGZpZWxkXG4gICAgICAgICAgICAgICAgICAgIGRlZXBEZWZpbmUoc3JjRGVzYy52YWx1ZSA9IHt9LCB2YWx1ZSk7XG4gICAgICAgICAgICAgICAgICB9IGVsc2UgaWYgKEFycmF5LmlzQXJyYXkodmFsdWUpKSB7XG4gICAgICAgICAgICAgICAgICAgIC8vIEFuIGFycmF5IGNhbiBiZSBkZWVwIGNvcGllZCBieSBpbmRleFxuICAgICAgICAgICAgICAgICAgICBkZWVwRGVmaW5lKHNyY0Rlc2MudmFsdWUgPSBbXSwgdmFsdWUpO1xuICAgICAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICAgICAgLy8gT3RoZXIgb2JqZWN0IGxpa2UgdGhpbmdzIChyZWdleHBzLCBkYXRlcywgY2xhc3NlcywgZXRjKSBjYW4ndCBiZSBkZWVwLWNvcGllZCByZWxpYWJseVxuICAgICAgICAgICAgICAgICAgICBjb25zb2xlLndhcm4oYERlY2xhcmVkIHByb3BldHkgJyR7a30nIGlzIG5vdCBhIHBsYWluIG9iamVjdCBhbmQgbXVzdCBiZSBhc3NpZ25lZCBieSByZWZlcmVuY2UsIHBvc3NpYmx5IHBvbGx1dGluZyBvdGhlciBpbnN0YW5jZXMgb2YgdGhpcyB0YWdgLCBkLCB2YWx1ZSk7XG4gICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIE9iamVjdC5kZWZpbmVQcm9wZXJ0eShkLCBrLCBzcmNEZXNjKTtcbiAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICBpZiAoaXNOb2RlKHZhbHVlKSkge1xuICAgICAgICAgICAgICAgICAgY29uc29sZS5pbmZvKGBIYXZpbmcgRE9NIE5vZGVzIGFzIHByb3BlcnRpZXMgb2Ygb3RoZXIgRE9NIE5vZGVzIGlzIGEgYmFkIGlkZWEgYXMgaXQgbWFrZXMgdGhlIERPTSB0cmVlIGludG8gYSBjeWNsaWMgZ3JhcGguIFlvdSBzaG91bGQgcmVmZXJlbmNlIG5vZGVzIGJ5IElEIG9yIHZpYSBhIGNvbGxlY3Rpb24gc3VjaCBhcyAuY2hpbGROb2Rlcy4gUHJvcGV0eTogJyR7a30nIHZhbHVlOiAke2xvZ05vZGUodmFsdWUpfSBkZXN0aW5hdGlvbjogJHtpc05vZGUoZCkgPyBsb2dOb2RlKGQpIDogZH1gKTtcbiAgICAgICAgICAgICAgICAgIGRba10gPSB2YWx1ZTtcbiAgICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgICAgaWYgKGRba10gIT09IHZhbHVlKSB7XG4gICAgICAgICAgICAgICAgICAgIGlmICghaXNNZXJnZWFibGUodmFsdWUpKSB7XG4gICAgICAgICAgICAgICAgICAgICAgLy8gQSBjbGFzcyBpbnN0YW5jZSAob3Igb3RoZXIgbm9uLXBsYWluIG9iamVjdCkgaXMgZGVmaW5lZCBieSByZWZlcmVuY2UgKCM2OSlcbiAgICAgICAgICAgICAgICAgICAgICBkW2tdID0gdmFsdWU7XG4gICAgICAgICAgICAgICAgICAgIH0gZWxzZSBpZiAoIWNhbk1lcmdlSW50byhkW2tdKSkge1xuICAgICAgICAgICAgICAgICAgICAgIC8vIFRoZXJlJ3Mgbm90aGluZyB0byBtZXJnZSBpbnRvIChlZzogaXQgd2FzIGRlY2xhcmVkIGFzIG51bGwpLCBzbyBkZWZpbmUgYSBjb3B5ICgjNjkpXG4gICAgICAgICAgICAgICAgICAgICAgZGVlcERlZmluZShkW2tdID0gQXJyYXkuaXNBcnJheSh2YWx1ZSkgPyBbXSA6IHt9LCB2YWx1ZSk7XG4gICAgICAgICAgICAgICAgICAgIH0gZWxzZVxuICAgICAgICAgICAgICAgICAgICAvLyBOb3RlIC0gaWYgd2UncmUgY29weWluZyB0byBhbiBhcnJheSBvZiBkaWZmZXJlbnQgbGVuZ3RoXG4gICAgICAgICAgICAgICAgICAgIC8vIHdlJ3JlIGRlY291cGxpbmcgY29tbW9uIG9iamVjdCByZWZlcmVuY2VzLCBzbyB3ZSBuZWVkIGEgY2xlYW4gb2JqZWN0IHRvXG4gICAgICAgICAgICAgICAgICAgIC8vIGFzc2lnbiBpbnRvXG4gICAgICAgICAgICAgICAgICAgIGlmIChBcnJheS5pc0FycmF5KGRba10pICYmIGRba10ubGVuZ3RoICE9PSB2YWx1ZS5sZW5ndGgpIHtcbiAgICAgICAgICAgICAgICAgICAgICBpZiAodmFsdWUuY29uc3RydWN0b3IgPT09IE9iamVjdCB8fCB2YWx1ZS5jb25zdHJ1Y3RvciA9PT0gQXJyYXkpIHtcbiAgICAgICAgICAgICAgICAgICAgICAgIGRlZXBEZWZpbmUoZFtrXSA9IG5ldyAodmFsdWUuY29uc3RydWN0b3IpLCB2YWx1ZSk7XG4gICAgICAgICAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICAgICAgICAgIC8vIFRoaXMgaXMgc29tZSBzb3J0IG9mIGNvbnN0cnVjdGVkIG9iamVjdCwgd2hpY2ggd2UgY2FuJ3QgY2xvbmUsIHNvIHdlIGhhdmUgdG8gY29weSBieSByZWZlcmVuY2VcbiAgICAgICAgICAgICAgICAgICAgICAgIGRba10gPSB2YWx1ZTtcbiAgICAgICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgICAgICAgLy8gVGhpcyBpcyBqdXN0IGEgcmVndWxhciBvYmplY3QsIHNvIHdlIGRlZXBEZWZpbmUgcmVjdXJzaXZlbHlcbiAgICAgICAgICAgICAgICAgICAgICBkZWVwRGVmaW5lKGRba10sIHZhbHVlKTtcbiAgICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgLy8gVGhpcyBpcyBqdXN0IGEgcHJpbWl0aXZlIHZhbHVlLCBvciBhIFByb21pc2VcbiAgICAgICAgICAgICAgaWYgKHNba10gIT09IHVuZGVmaW5lZClcbiAgICAgICAgICAgICAgICBkW2tdID0gc1trXTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gQ29weSB0aGUgZGVmaW5pdGlvbiBvZiB0aGUgZ2V0dGVyL3NldHRlclxuICAgICAgICAgIE9iamVjdC5kZWZpbmVQcm9wZXJ0eShkLCBrLCBzcmNEZXNjKTtcbiAgICAgICAgfVxuICAgICAgfSBjYXRjaCAoZXg6IHVua25vd24pIHtcbiAgICAgICAgY29uc29sZS53YXJuKFwiZGVlcEFzc2lnblwiLCBrLCBzW2tdLCBleCk7XG4gICAgICAgIHRocm93IGV4O1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHVuYm94PFQ+KGE6IFQpOiBUIHtcbiAgICBpZiAoYSA9PT0gbnVsbCkgcmV0dXJuIG51bGwgYXMgVDtcbiAgICBjb25zdCB2ID0gYT8udmFsdWVPZigpO1xuICAgIHJldHVybiAoQXJyYXkuaXNBcnJheSh2KSA/IEFycmF5LnByb3RvdHlwZS5tYXAuY2FsbCh2LCB1bmJveCkgOiB2KSBhcyBUO1xuICB9XG5cbiAgZnVuY3Rpb24gYXNzaWduUHJvcHMoYmFzZTogTm9kZSwgcHJvcHM6IFJlY29yZDxzdHJpbmcsIGFueT4pIHtcbiAgICAvLyBDb3B5IHByb3AgaGllcmFyY2h5IG9udG8gdGhlIGVsZW1lbnQgdmlhIHRoZSBhc3NzaWdubWVudCBvcGVyYXRvciBpbiBvcmRlciB0byBydW4gc2V0dGVyc1xuICAgIGlmICghKGNhbGxTdGFja1N5bWJvbCBpbiBwcm9wcykpIHtcbiAgICAgIChmdW5jdGlvbiBhc3NpZ24oZDogYW55LCBzOiBhbnkpOiB2b2lkIHtcbiAgICAgICAgaWYgKHMgPT09IG51bGwgfHwgcyA9PT0gdW5kZWZpbmVkIHx8IHR5cGVvZiBzICE9PSAnb2JqZWN0JylcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIC8vIHN0YXRpYyBwcm9wcyBiZWZvcmUgZ2V0dGVycy9zZXR0ZXJzXG4gICAgICAgIGNvbnN0IHNvdXJjZUVudHJpZXMgPSBPYmplY3QuZW50cmllcyhPYmplY3QuZ2V0T3duUHJvcGVydHlEZXNjcmlwdG9ycyhzKSk7XG4gICAgICAgIGlmICghQXJyYXkuaXNBcnJheShzKSkge1xuICAgICAgICAgIHNvdXJjZUVudHJpZXMuc29ydChhID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGRlc2MgPSBPYmplY3QuZ2V0T3duUHJvcGVydHlEZXNjcmlwdG9yKGQsIGFbMF0pO1xuICAgICAgICAgICAgaWYgKGRlc2MpIHtcbiAgICAgICAgICAgICAgaWYgKCd2YWx1ZScgaW4gZGVzYykgcmV0dXJuIC0xO1xuICAgICAgICAgICAgICBpZiAoJ3NldCcgaW4gZGVzYykgcmV0dXJuIDE7XG4gICAgICAgICAgICAgIGlmICgnZ2V0JyBpbiBkZXNjKSByZXR1cm4gMTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJldHVybiAwO1xuICAgICAgICAgIH0pO1xuICAgICAgICB9XG5cbiAgICAgICAgY29uc3Qgc2V0ID0gaXNUZXN0RW52IHx8ICFpc0VsZW1lbnQoZCkgfHwgaXNIVE1MRWxlbWVudChkKVxuICAgICAgICAgID8gKGs6IHN0cmluZywgdjogYW55KSA9PiB7IGRba10gPSB2IH1cbiAgICAgICAgICA6IChrOiBzdHJpbmcsIHY6IGFueSkgPT4ge1xuICAgICAgICAgICAgaWYgKCh2ID09PSBudWxsIHx8IHR5cGVvZiB2ID09PSAnbnVtYmVyJyB8fCB0eXBlb2YgdiA9PT0gJ2Jvb2xlYW4nIHx8IHR5cGVvZiB2ID09PSAnc3RyaW5nJylcbiAgICAgICAgICAgICAgJiYgKCEoayBpbiBkKSB8fCB0eXBlb2YgZFtrIGFzIGtleW9mIHR5cGVvZiBkXSAhPT0gJ3N0cmluZycpKVxuICAgICAgICAgICAgICBkLnNldEF0dHJpYnV0ZShrID09PSAnY2xhc3NOYW1lJyA/ICdjbGFzcycgOiBrLCBTdHJpbmcodikpO1xuICAgICAgICAgICAgZWxzZSAvLyBAdHMtaWdub3JlXG4gICAgICAgICAgICAgIGRba10gPSB2O1xuICAgICAgICAgIH1cblxuICAgICAgICAvLyBXaXRoIHRoZSBsYXRlc3RBc3NpZ25tZW50V2lucyBvcHRpb24sIGEgdmFsdWUgYXNzaWduZWQgdG8gZFtrXSAob3RoZXIgdGhhbiBieSB0aGUgc3RyZWFtIGZlZWRpbmcgaXQpIHN0b3BzXG4gICAgICAgIC8vIGFueSBzdHJlYW0gKG9yIHByb21pc2UpIGZlZWRpbmcgaXQgKCM2NClcbiAgICAgICAgY29uc3QgYXNzaWduZWQgPSBsYXRlc3RBc3NpZ25tZW50V2luc1xuICAgICAgICAgID8gKGs6IHN0cmluZykgPT4geyBpZiAoIWlzRmVlZGluZygpKSBzdG9wRmVlZChkLCBrKSB9XG4gICAgICAgICAgOiB1bmRlZmluZWQ7XG5cbiAgICAgICAgZm9yIChjb25zdCBbaywgc3JjRGVzY10gb2Ygc291cmNlRW50cmllcykge1xuICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICBpZiAoJ3ZhbHVlJyBpbiBzcmNEZXNjKSB7XG4gICAgICAgICAgICAgIGNvbnN0IHZhbHVlID0gc3JjRGVzYy52YWx1ZTtcbiAgICAgICAgICAgICAgaWYgKGlzQXN5bmNJdGVyPHVua25vd24+KHZhbHVlKSkge1xuICAgICAgICAgICAgICAgIGFzc2lnbkl0ZXJhYmxlKHZhbHVlLCBrKTtcbiAgICAgICAgICAgICAgfSBlbHNlIGlmIChpc1Byb21pc2VMaWtlKHZhbHVlKSkge1xuICAgICAgICAgICAgICAgIGxldCBmZWVkOiBGZWVkIHwgdW5kZWZpbmVkO1xuICAgICAgICAgICAgICAgIGlmIChsYXRlc3RBc3NpZ25tZW50V2lucyAmJiAhaXNGZWVkaW5nKCkpIHtcbiAgICAgICAgICAgICAgICAgIGZlZWQgPSB7IHNvdXJjZTogdmFsdWUsIHN0b3AoKSB7IGZlZWQgPSB1bmRlZmluZWQgfSB9O1xuICAgICAgICAgICAgICAgICAgc3RhcnRGZWVkKGQsIGssIGZlZWQpO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBjb25zdCBpc1Byb21pc2VkID0gQm9vbGVhbihmZWVkKTtcbiAgICAgICAgICAgICAgICB2YWx1ZS50aGVuKHYgPT4ge1xuICAgICAgICAgICAgICAgICAgaWYgKGlzUHJvbWlzZWQpIHtcbiAgICAgICAgICAgICAgICAgICAgLy8gQW5vdGhlciB2YWx1ZSBoYXMgYmVlbiBhc3NpZ25lZCBzaW5jZSB0aGlzIHByb21pc2Ugd2FzXG4gICAgICAgICAgICAgICAgICAgIGlmICghZmVlZCkgcmV0dXJuO1xuICAgICAgICAgICAgICAgICAgICBlbmRGZWVkKGQsIGssIGZlZWQpO1xuICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgICAgaWYgKCFyZW1vdmVkTm9kZXMuaGFzKGJhc2UpKSB7XG4gICAgICAgICAgICAgICAgICAgIGlmICh2ICYmIHR5cGVvZiB2ID09PSAnb2JqZWN0Jykge1xuICAgICAgICAgICAgICAgICAgICAgIC8vIFNwZWNpYWwgY2FzZTogdGhpcyBwcm9taXNlIHJlc29sdmVkIHRvIGFuIGFzeW5jIGl0ZXJhdG9yXG4gICAgICAgICAgICAgICAgICAgICAgaWYgKGlzQXN5bmNJdGVyPHVua25vd24+KHYpKSB7XG4gICAgICAgICAgICAgICAgICAgICAgICBhc3NpZ25JdGVyYWJsZSh2LCBrKTtcbiAgICAgICAgICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgICAgICAgICAgYXNzaWduT2JqZWN0KHYsIGspO1xuICAgICAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICAgICAgICBpZiAoc1trXSAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAgICAgICAgICAgICAgICAgc2V0KGssIHYpO1xuICAgICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgfSwgZXJyb3IgPT4gcmVwb3J0RHluYW1pY0Vycm9yKGBFeGNlcHRpb24gaW4gcHJvbWlzZWQgYXR0cmlidXRlICcke2t9J2AsIGVycm9yLCBiYXNlKSk7XG4gICAgICAgICAgICAgIH0gZWxzZSBpZiAoIWlzQXN5bmNJdGVyPHVua25vd24+KHZhbHVlKSkge1xuICAgICAgICAgICAgICAgIGFzc2lnbmVkPy4oayk7XG4gICAgICAgICAgICAgICAgLy8gVGhpcyBoYXMgYSByZWFsIHZhbHVlLCB3aGljaCBtaWdodCBiZSBhbiBvYmplY3RcbiAgICAgICAgICAgICAgICBpZiAodmFsdWUgJiYgdHlwZW9mIHZhbHVlID09PSAnb2JqZWN0JyAmJiAhaXNQcm9taXNlTGlrZSh2YWx1ZSkpXG4gICAgICAgICAgICAgICAgICBhc3NpZ25PYmplY3QodmFsdWUsIGspO1xuICAgICAgICAgICAgICAgIGVsc2Uge1xuICAgICAgICAgICAgICAgICAgaWYgKHNba10gIT09IHVuZGVmaW5lZClcbiAgICAgICAgICAgICAgICAgICAgc2V0KGssIHNba10pO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgLy8gQ29weSB0aGUgZGVmaW5pdGlvbiBvZiB0aGUgZ2V0dGVyL3NldHRlclxuICAgICAgICAgICAgICBPYmplY3QuZGVmaW5lUHJvcGVydHkoZCwgaywgc3JjRGVzYyk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSBjYXRjaCAoZXg6IHVua25vd24pIHtcbiAgICAgICAgICAgIGNvbnNvbGUud2FybihcImFzc2lnblByb3BzXCIsIGssIHNba10sIGV4KTtcbiAgICAgICAgICAgIHRocm93IGV4O1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIGZ1bmN0aW9uIGFzc2lnbkl0ZXJhYmxlKGl0ZXI6IEFzeW5jSXRlcmFibGU8dW5rbm93bj4gfCBBc3luY0l0ZXJhdG9yPHVua25vd24sIGFueSwgdW5kZWZpbmVkPiwgazogc3RyaW5nKSB7XG4gICAgICAgICAgbGV0IGZlZWQ6IEZlZWQgfCB1bmRlZmluZWQ7XG4gICAgICAgICAgaWYgKGxhdGVzdEFzc2lnbm1lbnRXaW5zICYmICFpc0ZlZWRpbmcoKSkge1xuICAgICAgICAgICAgLy8gVGhpcyBzdHJlYW0gaXMgYWxyZWFkeSBmZWVkaW5nIGRba10sIHNvIHRoZXJlJ3Mgbm90aGluZyB0byBkb1xuICAgICAgICAgICAgaWYgKGN1cnJlbnRGZWVkKGQsIGspPy5zb3VyY2UgPT09IGl0ZXIpIHJldHVybjtcbiAgICAgICAgICAgIGZlZWQgPSB7IHNvdXJjZTogaXRlciwgc3RvcCgpIHsgc3RvcCgpIH0gfTtcbiAgICAgICAgICAgIHN0YXJ0RmVlZChkLCBrLCBmZWVkKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsZXQgYXA6IEFzeW5jSXRlcmF0b3I8dW5rbm93bj4gfCBudWxsID0gYXN5bmNJdGVyYXRvcihpdGVyKTtcbiAgICAgICAgICAvLyBFYWNoIHN0cmVhbSBoYXMgaXRzIG93biByZW1vdmFsIGhhbmRsZXIsIHNvIGFub3RoZXIgc3RyZWFtIGFzc2lnbmVkIHRvIHRoZSBzYW1lIGtleSBkb2Vzbid0IHJlcGxhY2UgaXRcbiAgICAgICAgICBjb25zdCByZW1vdmFsS2V5ID0ge307XG4gICAgICAgICAgLy8gVGhlIHN0cmVhbSBoYXMgZmluaXNoZWQsIG9yIGJlZW4gc3RvcHBlZFxuICAgICAgICAgIGNvbnN0IGZpbmlzaGVkID0gKCkgPT4ge1xuICAgICAgICAgICAgYXAgPSBudWxsO1xuICAgICAgICAgICAgcmVtb3ZlZE5vZGVzLm9uUmVtb3ZhbChbYmFzZV0sIHJlbW92YWxLZXkpO1xuICAgICAgICAgICAgaWYgKGZlZWQpIGVuZEZlZWQoZCwgaywgZmVlZCk7XG4gICAgICAgICAgfVxuICAgICAgICAgIC8vIFN0b3AgdGhlIHN0cmVhbSwgYXMgYW5vdGhlciB2YWx1ZSBoYXMgYmVlbiBhc3NpZ25lZCB0byBkW2tdICgjNjQpXG4gICAgICAgICAgY29uc3Qgc3RvcCA9ICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGl0ID0gYXA7XG4gICAgICAgICAgICBpZiAoaXQpIHtcbiAgICAgICAgICAgICAgZmluaXNoZWQoKTtcbiAgICAgICAgICAgICAgaXQucmV0dXJuPy4oKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgICAgLy8gREVCVUcgc3VwcG9ydFxuICAgICAgICAgIGxldCBjcmVhdGVkQXQgPSBEYXRlLm5vdygpICsgdGltZU91dFdhcm47XG4gICAgICAgICAgY29uc3QgY3JlYXRlZEJ5ID0gREVCVUcgJiYgbmV3IEVycm9yKFwiQ3JlYXRlZCBieVwiKS5zdGFjaztcblxuICAgICAgICAgIGxldCBtb3VudGVkID0gZmFsc2U7XG4gICAgICAgICAgY29uc3QgdXBkYXRlID0gKGVzOiBJdGVyYXRvclJlc3VsdDx1bmtub3duPikgPT4ge1xuICAgICAgICAgICAgaWYgKCFhcCkgcmV0dXJuOyAvLyBTdG9wcGVkXG4gICAgICAgICAgICBpZiAoZXMuZG9uZSkge1xuICAgICAgICAgICAgICBmaW5pc2hlZCgpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgbW91bnRlZCA9IG1vdW50ZWQgfHwgYmFzZS5pc0Nvbm5lY3RlZDtcbiAgICAgICAgICAgICAgLy8gSWYgd2UgaGF2ZSBiZWVuIG1vdW50ZWQgYmVmb3JlLCBidXQgYXJlbid0IG5vdywgcmVtb3ZlIHRoZSBjb25zdW1lclxuICAgICAgICAgICAgICBpZiAocmVtb3ZlZE5vZGVzLmhhcyhiYXNlKSkge1xuICAgICAgICAgICAgICAgIC8qIFdlIGRvbid0IG5lZWQgdG8gY2xvc2UgdGhlIGl0ZXJhdG9yIGhlcmUgYXMgaXQgbXVzdCBoYXZlIGJlZW4gZG9uZSBpZiBpdCdzIGluIHJlbW92ZWROb2RlcyAqL1xuICAgICAgICAgICAgICAgIC8vIGVycm9yKFwiKG5vZGUgcmVtb3ZlZClcIik7XG4gICAgICAgICAgICAgICAgLy8gYXAucmV0dXJuPy4oKTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICBjb25zdCB2YWx1ZSA9IHVuYm94KGVzLnZhbHVlKTtcbiAgICAgICAgICAgICAgLy8gVGhlc2UgYXNzaWdubWVudHMgYXJlIG1hZGUgYnkgdGhlIHN0cmVhbSwgc28gZG9uJ3Qgc3RvcCBpdCAoIzY0KVxuICAgICAgICAgICAgICBhc0ZlZWQoKCkgPT4ge1xuICAgICAgICAgICAgICBpZiAodHlwZW9mIHZhbHVlID09PSAnb2JqZWN0JyAmJiB2YWx1ZSAhPT0gbnVsbCkge1xuICAgICAgICAgICAgICAgIC8qXG4gICAgICAgICAgICAgIFRISVMgSVMgSlVTVCBBIEhBQ0s6IGBzdHlsZWAgaGFzIHRvIGJlIHNldCBtZW1iZXIgYnkgbWVtYmVyLCBlZzpcbiAgICAgICAgICAgICAgICBlLnN0eWxlLmNvbG9yID0gJ2JsdWUnICAgICAgICAtLS0gd29ya3NcbiAgICAgICAgICAgICAgICBlLnN0eWxlID0geyBjb2xvcjogJ2JsdWUnIH0gICAtLS0gZG9lc24ndCB3b3JrXG4gICAgICAgICAgICAgIHdoZXJlYXMgaW4gZ2VuZXJhbCB3aGVuIGFzc2lnbmluZyB0byBwcm9wZXJ0eSB3ZSBsZXQgdGhlIHJlY2VpdmVyXG4gICAgICAgICAgICAgIGRvIGFueSB3b3JrIG5lY2Vzc2FyeSB0byBwYXJzZSB0aGUgb2JqZWN0LiBUaGlzIG1pZ2h0IGJlIGJldHRlciBoYW5kbGVkXG4gICAgICAgICAgICAgIGJ5IGhhdmluZyBhIHNldHRlciBmb3IgYHN0eWxlYCBpbiB0aGUgUG9FbGVtZW50TWV0aG9kcyB0aGF0IGlzIHNlbnNpdGl2ZVxuICAgICAgICAgICAgICB0byB0aGUgdHlwZSAoc3RyaW5nfG9iamVjdCkgYmVpbmcgcGFzc2VkIHNvIHdlIGNhbiBqdXN0IGRvIGEgc3RyYWlnaHRcbiAgICAgICAgICAgICAgYXNzaWdubWVudCBhbGwgdGhlIHRpbWUsIG9yIG1ha2luZyB0aGUgZGVjc2lvbiBiYXNlZCBvbiB0aGUgbG9jYXRpb24gb2YgdGhlXG4gICAgICAgICAgICAgIHByb3BlcnR5IGluIHRoZSBwcm90b3R5cGUgY2hhaW4gYW5kIGFzc3VtaW5nIGFueXRoaW5nIGJlbG93IFwiUE9cIiBtdXN0IGJlXG4gICAgICAgICAgICAgIGEgcHJpbWl0aXZlXG4gICAgICAgICAgICAgICovXG4gICAgICAgICAgICAgICAgLy8gYXNzaWduT2JqZWN0IG1lcmdlcyBhIHBsYWluIG9iamVjdCBpbnRvIHRoZSBleGlzdGluZyB2YWx1ZSBvZiBkW2tdIChpbmNsdWRpbmcgYHN0eWxlYCksIHVubGVzc1xuICAgICAgICAgICAgICAgIC8vIGRba10gaGFzIGEgc2V0dGVyLCBhbmQgYXNzaWducyBhbnl0aGluZyBlbHNlIChzdWNoIGFzIGEgY2xhc3MgaW5zdGFuY2UpIGJ5IHJlZmVyZW5jZSAoIzY5KVxuICAgICAgICAgICAgICAgIGFzc2lnbk9iamVjdCh2YWx1ZSwgayk7XG4gICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgLy8gU3JjIGlzIG5vdCBhbiBvYmplY3QgKG9yIGlzIG51bGwpIC0ganVzdCBhc3NpZ24gaXQsIHVubGVzcyBpdCdzIHVuZGVmaW5lZFxuICAgICAgICAgICAgICAgIGlmICh2YWx1ZSAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAgICAgICAgICAgc2V0KGssIHZhbHVlKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICB9KTtcblxuICAgICAgICAgICAgICBpZiAoREVCVUcgJiYgIW1vdW50ZWQgJiYgY3JlYXRlZEF0IDwgRGF0ZS5ub3coKSkge1xuICAgICAgICAgICAgICAgIGNyZWF0ZWRBdCA9IE51bWJlci5NQVhfU0FGRV9JTlRFR0VSO1xuICAgICAgICAgICAgICAgIGNvbnNvbGUud2FybihgRWxlbWVudCB3aXRoIGFzeW5jIGF0dHJpYnV0ZSAnJHtrfScgbm90IG1vdW50ZWQgYWZ0ZXIgJHt0aW1lT3V0V2Fybi8xMDAwfSBzZWNvbmRzLiBJZiBpdCBpcyBuZXZlciBtb3VudGVkLCBpdCB3aWxsIGxlYWsuXFxuRWxlbWVudCBjb250YWluczogJHtsb2dOb2RlKGJhc2UpfVxcbiR7Y3JlYXRlZEJ5fWApO1xuICAgICAgICAgICAgICB9XG5cbiAgICAgICAgICAgICAgYXA/Lm5leHQoKS50aGVuKHVwZGF0ZSkuY2F0Y2goZXJyb3IpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgICBjb25zdCBlcnJvciA9IChlcnJvclZhbHVlOiBhbnkpID0+IHtcbiAgICAgICAgICAgIGlmICghYXApIHJldHVybjsgLy8gU3RvcHBlZFxuICAgICAgICAgICAgZmluaXNoZWQoKTtcbiAgICAgICAgICAgIGlmIChlcnJvclZhbHVlKSB7XG4gICAgICAgICAgICAgIHJlcG9ydER5bmFtaWNFcnJvcihgRHluYW1pYyBhdHRyaWJ1dGUgdGVybWluYXRpb24gJyR7a30nYCwgZXJyb3JWYWx1ZSwgYmFzZSwgY3JlYXRlZEJ5IHx8ICcnKTtcbiAgICAgICAgICAgICAgYmFzZS5hcHBlbmRDaGlsZChEeW5hbWljRWxlbWVudEVycm9yKHsgZXJyb3I6IGVycm9yVmFsdWUgfSkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIGNvbnN0IHVuYm94ZWQgPSBpdGVyLnZhbHVlT2YoKTtcbiAgICAgICAgICBpZiAodW5ib3hlZCAhPT0gdW5kZWZpbmVkICYmIHVuYm94ZWQgIT09IGl0ZXIgJiYgIWlzQXN5bmNJdGVyKHVuYm94ZWQpKVxuICAgICAgICAgICAgdXBkYXRlKHsgZG9uZTogZmFsc2UsIHZhbHVlOiB1bmJveGVkIH0pO1xuICAgICAgICAgIGVsc2VcbiAgICAgICAgICAgIGFwLm5leHQoKS50aGVuKHVwZGF0ZSkuY2F0Y2goZXJyb3IpO1xuICAgICAgICAgIGlmIChhcCkgcmVtb3ZlZE5vZGVzLm9uUmVtb3ZhbChbYmFzZV0sIHJlbW92YWxLZXksIHN0b3ApO1xuICAgICAgICB9XG5cbiAgICAgICAgZnVuY3Rpb24gYXNzaWduT2JqZWN0KHZhbHVlOiBhbnksIGs6IHN0cmluZykge1xuICAgICAgICAgIGlmIChpc05vZGUodmFsdWUpKSB7XG4gICAgICAgICAgICBjb25zb2xlLmluZm8oYEhhdmluZyBET00gTm9kZXMgYXMgcHJvcGVydGllcyBvZiBvdGhlciBET00gTm9kZXMgaXMgYSBiYWQgaWRlYSBhcyBpdCBtYWtlcyB0aGUgRE9NIHRyZWUgaW50byBhIGN5Y2xpYyBncmFwaC4gWW91IHNob3VsZCByZWZlcmVuY2Ugbm9kZXMgYnkgSUQgb3IgdmlhIGEgY29sbGVjdGlvbiBzdWNoIGFzIC5jaGlsZE5vZGVzLiBQcm9wZXR5OiAnJHtrfScgdmFsdWU6ICR7bG9nTm9kZSh2YWx1ZSl9IGRlc3RpbmF0aW9uOiAke2lzTm9kZShiYXNlKSA/IGxvZ05vZGUoYmFzZSkgOiBiYXNlfWApO1xuICAgICAgICAgICAgc2V0KGssIHZhbHVlKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgLy8gTm90ZSAtIGlmIHdlJ3JlIGNvcHlpbmcgdG8gb3Vyc2VsZiAob3IgYW4gYXJyYXkgb2YgZGlmZmVyZW50IGxlbmd0aCksXG4gICAgICAgICAgICAvLyB3ZSdyZSBkZWNvdXBsaW5nIGNvbW1vbiBvYmplY3QgcmVmZXJlbmNlcywgc28gd2UgbmVlZCBhIGNsZWFuIG9iamVjdCB0b1xuICAgICAgICAgICAgLy8gYXNzaWduIGludG9cbiAgICAgICAgICAgIGlmICghKGsgaW4gZCkgfHwgZFtrXSA9PT0gdmFsdWUgfHwgIWNhbk1lcmdlSW50byhkW2tdKSB8fCAhaXNNZXJnZWFibGUodmFsdWUpIHx8IChBcnJheS5pc0FycmF5KGRba10pICYmIGRba10ubGVuZ3RoICE9PSB2YWx1ZS5sZW5ndGgpKSB7XG4gICAgICAgICAgICAgIC8vIEEgcGxhaW4gb2JqZWN0IG9yIGFycmF5IGlzIGNvcGllZC4gQSBjbGFzcyBpbnN0YW5jZSAob3Igb3RoZXIgbm9uLXBsYWluIG9iamVjdCkgaXMgYXNzaWduZWQgYnlcbiAgICAgICAgICAgICAgLy8gcmVmZXJlbmNlLCBhcyBpcyBhbnkgb2JqZWN0IGFzc2lnbmVkIG92ZXIgc29tZXRoaW5nIHRoYXQgaXNuJ3QgYW4gb2JqZWN0IChlZzogbnVsbCkgKCM2OSlcbiAgICAgICAgICAgICAgaWYgKGlzTWVyZ2VhYmxlKHZhbHVlKSkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGNvcHkgPSBBcnJheS5pc0FycmF5KHZhbHVlKSA/IFtdIDoge307XG4gICAgICAgICAgICAgICAgYXNzaWduKGNvcHksIHZhbHVlKTtcbiAgICAgICAgICAgICAgICBzZXQoaywgY29weSk7XG4gICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgLy8gVGhpcyBpcyBzb21lIHNvcnQgb2YgY29uc3RydWN0ZWQgb2JqZWN0LCB3aGljaCB3ZSBjYW4ndCBjbG9uZSwgc28gd2UgaGF2ZSB0byBjb3B5IGJ5IHJlZmVyZW5jZVxuICAgICAgICAgICAgICAgIHNldChrLCB2YWx1ZSk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIGlmIChPYmplY3QuZ2V0T3duUHJvcGVydHlEZXNjcmlwdG9yKGQsIGspPy5zZXQpXG4gICAgICAgICAgICAgICAgc2V0KGssIHZhbHVlKTtcbiAgICAgICAgICAgICAgZWxzZVxuICAgICAgICAgICAgICAgIGFzc2lnbihkW2tdLCB2YWx1ZSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9KShiYXNlLCBwcm9wcyk7XG4gICAgfVxuICB9XG5cbiAgLypcbiAgRXh0ZW5kIGEgY29tcG9uZW50IGNsYXNzIHdpdGggY3JlYXRlIGEgbmV3IGNvbXBvbmVudCBjbGFzcyBmYWN0b3J5OlxuICAgICAgY29uc3QgTmV3RGl2ID0gRGl2LmV4dGVuZGVkKHsgb3ZlcnJpZGVzIH0pXG4gICAgICAgICAgLi4ub3IuLi5cbiAgICAgIGNvbnN0IE5ld0RpYyA9IERpdi5leHRlbmRlZCgoaW5zdGFuY2U6eyBhcmJpdHJhcnktdHlwZSB9KSA9PiAoeyBvdmVycmlkZXMgfSkpXG4gICAgICAgICAuLi5sYXRlci4uLlxuICAgICAgY29uc3QgZWx0TmV3RGl2ID0gTmV3RGl2KHthdHRyc30sLi4uY2hpbGRyZW4pXG4gICovXG5cbiAgZnVuY3Rpb24gdGFnSGFzSW5zdGFuY2UodGhpczogRXh0ZW5kVGFnRnVuY3Rpb25JbnN0YW5jZSwgZTogYW55KSB7XG4gICAgZm9yIChsZXQgYyA9IGUuY29uc3RydWN0b3I7IGM7IGMgPSBjLnN1cGVyKSB7XG4gICAgICBpZiAoYyA9PT0gdGhpcylcbiAgICAgICAgcmV0dXJuIHRydWU7XG4gICAgfVxuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGV4dGVuZGVkKHRoaXM6IFRhZ0NyZWF0b3I8RWxlbWVudD4sIF9vdmVycmlkZXM6IE92ZXJyaWRlcyB8ICgoaW5zdGFuY2U/OiBJbnN0YW5jZSkgPT4gT3ZlcnJpZGVzKSkge1xuICAgIGNvbnN0IGluc3RhbmNlRGVmaW5pdGlvbiA9ICh0eXBlb2YgX292ZXJyaWRlcyAhPT0gJ2Z1bmN0aW9uJylcbiAgICAgID8gKGluc3RhbmNlOiBJbnN0YW5jZSkgPT4gT2JqZWN0LmFzc2lnbih7fSwgX292ZXJyaWRlcywgaW5zdGFuY2UpXG4gICAgICA6IF9vdmVycmlkZXNcblxuICAgIGNvbnN0IHVuaXF1ZVRhZ0lEID0gKGlkQ291bnQrKykudG9TdHJpbmcoMzYpICsgTWF0aC5yYW5kb20oKS50b1N0cmluZygzNikuc2xpY2UoMik7XG4gICAgY29uc3Qgc3RhdGljRXh0ZW5zaW9uczogT3ZlcnJpZGVzID0gaW5zdGFuY2VEZWZpbml0aW9uKHsgW1VuaXF1ZUlEXTogdW5pcXVlVGFnSUQgfSk7XG4gICAgLyogXCJTdGF0aWNhbGx5XCIgY3JlYXRlIGFueSBzdHlsZXMgcmVxdWlyZWQgYnkgdGhpcyB3aWRnZXQgKi9cbiAgICBpZiAoc3RhdGljRXh0ZW5zaW9ucy5zdHlsZXMpIHtcbiAgICAgIHRoaXNEb2MuZ2V0RWxlbWVudEJ5SWQoYWl1aUV4dGVuZGVkVGFnU3R5bGVzKT8uYXBwZW5kQ2hpbGQodGhpc0RvYy5jcmVhdGVUZXh0Tm9kZShzdGF0aWNFeHRlbnNpb25zLnN0eWxlcyArICdcXG4nKSk7XG4gICAgfVxuXG4gICAgLy8gXCJ0aGlzXCIgaXMgdGhlIHRhZyB3ZSdyZSBiZWluZyBleHRlbmRlZCBmcm9tLCBhcyBpdCdzIGFsd2F5cyBjYWxsZWQgYXM6IGAodGhpcykuZXh0ZW5kZWRgXG4gICAgLy8gSGVyZSdzIHdoZXJlIHdlIGFjdHVhbGx5IGNyZWF0ZSB0aGUgdGFnLCBieSBhY2N1bXVsYXRpbmcgYWxsIHRoZSBiYXNlIGF0dHJpYnV0ZXMgYW5kXG4gICAgLy8gKGZpbmFsbHkpIGFzc2lnbmluZyB0aG9zZSBzcGVjaWZpZWQgYnkgdGhlIGluc3RhbnRpYXRpb25cbiAgICBjb25zdCBleHRlbmRUYWdGbjogRXh0ZW5kVGFnRnVuY3Rpb24gPSAoYXR0cnMsIC4uLmNoaWxkcmVuKSA9PiB7XG4gICAgICBjb25zdCBub0F0dHJzID0gaXNDaGlsZFRhZyhhdHRycyk7XG4gICAgICBjb25zdCBuZXdDYWxsU3RhY2s6IChDb25zdHJ1Y3RlZCAmIE92ZXJyaWRlcylbXSA9IFtdO1xuICAgICAgY29uc3QgY29tYmluZWRBdHRycyA9IHsgW2NhbGxTdGFja1N5bWJvbF06IChub0F0dHJzID8gbmV3Q2FsbFN0YWNrIDogYXR0cnNbY2FsbFN0YWNrU3ltYm9sXSkgPz8gbmV3Q2FsbFN0YWNrIH1cbiAgICAgIGNvbnN0IGUgPSBub0F0dHJzID8gdGhpcyhjb21iaW5lZEF0dHJzLCBhdHRycywgLi4uY2hpbGRyZW4pIDogdGhpcyhjb21iaW5lZEF0dHJzLCAuLi5jaGlsZHJlbik7XG4gICAgICBlLmNvbnN0cnVjdG9yID0gZXh0ZW5kVGFnO1xuICAgICAgY29uc3QgdGFnRGVmaW5pdGlvbiA9IGluc3RhbmNlRGVmaW5pdGlvbih7IFtVbmlxdWVJRF06IHVuaXF1ZVRhZ0lEIH0pO1xuICAgICAgY29tYmluZWRBdHRyc1tjYWxsU3RhY2tTeW1ib2xdLnB1c2godGFnRGVmaW5pdGlvbik7XG4gICAgICBpZiAoREVCVUcpIHtcbiAgICAgICAgLy8gVmFsaWRhdGUgZGVjbGFyZSBhbmQgb3ZlcnJpZGVcbiAgICAgICAgY29uc3QgaXNBbmNlc3RyYWwgPSAoY3JlYXRvcjogVGFnQ3JlYXRvcjxFbGVtZW50Piwga2V5OiBzdHJpbmcpID0+IHtcbiAgICAgICAgICBmb3IgKGxldCBmID0gY3JlYXRvcjsgZjsgZiA9IGYuc3VwZXIpXG4gICAgICAgICAgICBpZiAoZi5kZWZpbml0aW9uPy5kZWNsYXJlICYmIGtleSBpbiBmLmRlZmluaXRpb24uZGVjbGFyZSkgcmV0dXJuIHRydWU7XG4gICAgICAgICAgcmV0dXJuIGZhbHNlO1xuICAgICAgICB9XG4gICAgICAgIGlmICh0YWdEZWZpbml0aW9uLmRlY2xhcmUpIHtcbiAgICAgICAgICBjb25zdCBjbGFzaCA9IE9iamVjdC5rZXlzKHRhZ0RlZmluaXRpb24uZGVjbGFyZSkuZmlsdGVyKGsgPT4gKGsgaW4gZSkgfHwgaXNBbmNlc3RyYWwodGhpcywgaykpO1xuICAgICAgICAgIGlmIChjbGFzaC5sZW5ndGgpIHtcbiAgICAgICAgICAgIGNvbnNvbGUubG9nKGBEZWNsYXJlZCBrZXlzICcke2NsYXNofScgaW4gJHtleHRlbmRUYWcubmFtZX0gYWxyZWFkeSBleGlzdCBpbiBiYXNlICcke3RoaXMudmFsdWVPZigpfSdgKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHRhZ0RlZmluaXRpb24ub3ZlcnJpZGUpIHtcbiAgICAgICAgICBjb25zdCBjbGFzaCA9IE9iamVjdC5rZXlzKHRhZ0RlZmluaXRpb24ub3ZlcnJpZGUpLmZpbHRlcihrID0+ICEoayBpbiBlKSAmJiAhKGNvbW1vblByb3BlcnRpZXMgJiYgayBpbiBjb21tb25Qcm9wZXJ0aWVzKSAmJiAhaXNBbmNlc3RyYWwodGhpcywgaykpO1xuICAgICAgICAgIGlmIChjbGFzaC5sZW5ndGgpIHtcbiAgICAgICAgICAgIGNvbnNvbGUubG9nKGBPdmVycmlkZGVuIGtleXMgJyR7Y2xhc2h9JyBpbiAke2V4dGVuZFRhZy5uYW1lfSBkbyBub3QgZXhpc3QgaW4gYmFzZSAnJHt0aGlzLnZhbHVlT2YoKX0nYCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgICBkZWVwRGVmaW5lKGUsIHRhZ0RlZmluaXRpb24uZGVjbGFyZSwgdHJ1ZSk7XG4gICAgICBkZWVwRGVmaW5lKGUsIHRhZ0RlZmluaXRpb24ub3ZlcnJpZGUpO1xuICAgICAgY29uc3QgcmVBc3NpZ24gPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgICAgIHRhZ0RlZmluaXRpb24uaXRlcmFibGUgJiYgT2JqZWN0LmtleXModGFnRGVmaW5pdGlvbi5pdGVyYWJsZSkuZm9yRWFjaChrID0+IHtcbiAgICAgICAgaWYgKGsgaW4gZSkge1xuICAgICAgICAgIGNvbnNvbGUubG9nKGBJZ25vcmluZyBhdHRlbXB0IHRvIHJlLWRlZmluZSBpdGVyYWJsZSBwcm9wZXJ0eSBcIiR7a31cIiBhcyBpdCBjb3VsZCBhbHJlYWR5IGhhdmUgY29uc3VtZXJzYCk7XG4gICAgICAgICAgcmVBc3NpZ24uYWRkKGspO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGRlZmluZUl0ZXJhYmxlUHJvcGVydHkoZSwgaywgdGFnRGVmaW5pdGlvbi5pdGVyYWJsZSFbayBhcyBrZXlvZiB0eXBlb2YgdGFnRGVmaW5pdGlvbi5pdGVyYWJsZV0sIG9wdGlvbnM/Lml0ZXJhYmxlQmFja2xvZywgbGF0ZXN0QXNzaWdubWVudFdpbnMpXG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgICAgaWYgKGNvbWJpbmVkQXR0cnNbY2FsbFN0YWNrU3ltYm9sXSA9PT0gbmV3Q2FsbFN0YWNrKSB7XG4gICAgICAgIGlmICghbm9BdHRycylcbiAgICAgICAgICBhc3NpZ25Qcm9wcyhlLCBhdHRycyk7XG4gICAgICAgIGZvciAoY29uc3QgYmFzZSBvZiBuZXdDYWxsU3RhY2spIHtcbiAgICAgICAgICBjb25zdCBjaGlsZHJlbiA9IGJhc2U/LmNvbnN0cnVjdGVkPy5jYWxsKGUpO1xuICAgICAgICAgIGlmIChpc0NoaWxkVGFnKGNoaWxkcmVuKSkgLy8gdGVjaG5pY2FsbHkgbm90IG5lY2Vzc2FyeSwgc2luY2UgXCJ2b2lkXCIgaXMgZ29pbmcgdG8gYmUgdW5kZWZpbmVkIGluIDk5LjklIG9mIGNhc2VzLlxuICAgICAgICAgICAgZS5hcHBlbmQoLi4ubm9kZXMoY2hpbGRyZW4pKTtcbiAgICAgICAgfVxuICAgICAgICAvLyBPbmNlIHRoZSBmdWxsIHRyZWUgb2YgYXVnbWVudGVkIERPTSBlbGVtZW50cyBoYXMgYmVlbiBjb25zdHJ1Y3RlZCwgZmlyZSBhbGwgdGhlIGl0ZXJhYmxlIHByb3BlZXJ0aWVzXG4gICAgICAgIC8vIHNvIHRoZSBmdWxsIGhpZXJhcmNoeSBnZXRzIHRvIGNvbnN1bWUgdGhlIGluaXRpYWwgc3RhdGUsIHVubGVzcyB0aGV5IGhhdmUgYmVlbiBhc3NpZ25lZFxuICAgICAgICAvLyBieSBhc3NpZ25Qcm9wcyBmcm9tIGEgZnV0dXJlXG4gICAgICAgIGNvbnN0IGNvbWJpbmVkSW5pdGlhbEl0ZXJhYmxlVmFsdWVzID0ge307XG4gICAgICAgIGxldCBoYXNJbml0aWFsVmFsdWVzID0gZmFsc2U7XG4gICAgICAgIGZvciAoY29uc3QgYmFzZSBvZiBuZXdDYWxsU3RhY2spIHtcbiAgICAgICAgICBpZiAoYmFzZS5pdGVyYWJsZSkgZm9yIChjb25zdCBrIG9mIE9iamVjdC5rZXlzKGJhc2UuaXRlcmFibGUpKSB7XG4gICAgICAgICAgICAvLyBXZSBkb24ndCBzZWxmLWFzc2lnbiBpdGVyYWJsZXMgdGhhdCB3ZXJlIHBhc3NlZCBhcyBhdHRyaWJ1dGVzIHdoZW4gdGhlIGVsZW1lbnQgd2FzIGNyZWF0ZWQ6IGFzc2lnblByb3BzXG4gICAgICAgICAgICAvLyBoYXMgYWxyZWFkeSBhc3NpZ25lZCB0aGVpciBpbml0aWFsIHZhbHVlIChvciB0aGUgZnV0dXJlIHRoYXQgd2lsbCBzdXBwbHkgaXQpLCB1bmxlc3MgdGhleSB3ZXJlIHJlLWRlZmluZWRcbiAgICAgICAgICAgIGNvbnN0IGF0dHJFeGlzdHMgPSAhbm9BdHRycyAmJiBrIGluIGF0dHJzO1xuICAgICAgICAgICAgaWYgKCFhdHRyRXhpc3RzIHx8IHJlQXNzaWduLmhhcyhrKSkge1xuICAgICAgICAgICAgICBjb25zdCB2YWx1ZSA9IGVbayBhcyBrZXlvZiB0eXBlb2YgZV0/LnZhbHVlT2YoKTtcbiAgICAgICAgICAgICAgaWYgKHZhbHVlICE9PSB1bmRlZmluZWQpIHtcbiAgICAgICAgICAgICAgICAvLyBAdHMtaWdub3JlIC0gc29tZSBwcm9wcyBvZiBlIChIVE1MRWxlbWVudCkgYXJlIHJlYWQtb25seSwgYW5kIHdlIGRvbid0IGtub3cgaWYgayBpcyBvbmUgb2YgdGhlbS5cbiAgICAgICAgICAgICAgICBjb21iaW5lZEluaXRpYWxJdGVyYWJsZVZhbHVlc1trXSA9IHZhbHVlO1xuICAgICAgICAgICAgICAgIGhhc0luaXRpYWxWYWx1ZXMgPSB0cnVlO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIC8vIFRoZXNlIGFyZW4ndCBuZXcgYXNzaWdubWVudHMsIHNvIHRoZXkgZG9uJ3Qgc3RvcCBhIHN0cmVhbSBhc3NpZ25lZCBpbiBjb25zdHJ1Y3RlZCgpICgjNjQpXG4gICAgICAgIGlmIChoYXNJbml0aWFsVmFsdWVzKVxuICAgICAgICAgIGFzRmVlZCgoKSA9PiBPYmplY3QuYXNzaWduKGUsIGNvbWJpbmVkSW5pdGlhbEl0ZXJhYmxlVmFsdWVzKSk7XG4gICAgICB9XG4gICAgICByZXR1cm4gZTtcbiAgICB9XG5cbiAgICBjb25zdCBleHRlbmRUYWc6IEV4dGVuZFRhZ0Z1bmN0aW9uSW5zdGFuY2UgPSBPYmplY3QuYXNzaWduKGV4dGVuZFRhZ0ZuLCB7XG4gICAgICBzdXBlcjogdGhpcyxcbiAgICAgIGRlZmluaXRpb246IE9iamVjdC5hc3NpZ24oc3RhdGljRXh0ZW5zaW9ucywgeyBbVW5pcXVlSURdOiB1bmlxdWVUYWdJRCB9KSxcbiAgICAgIGV4dGVuZGVkLFxuICAgICAgdmFsdWVPZjogKCkgPT4ge1xuICAgICAgICBjb25zdCBrZXlzID0gWy4uLk9iamVjdC5rZXlzKHN0YXRpY0V4dGVuc2lvbnMuZGVjbGFyZSB8fCB7fSksIC4uLk9iamVjdC5rZXlzKHN0YXRpY0V4dGVuc2lvbnMuaXRlcmFibGUgfHwge30pXTtcbiAgICAgICAgcmV0dXJuIGAke2V4dGVuZFRhZy5uYW1lfTogeyR7a2V5cy5qb2luKCcsICcpfX1cXG4gXFx1MjFBQSAke3RoaXMudmFsdWVPZigpfWBcbiAgICAgIH1cbiAgICB9KTtcbiAgICBPYmplY3QuZGVmaW5lUHJvcGVydHkoZXh0ZW5kVGFnLCBTeW1ib2wuaGFzSW5zdGFuY2UsIHtcbiAgICAgIHZhbHVlOiB0YWdIYXNJbnN0YW5jZSxcbiAgICAgIHdyaXRhYmxlOiB0cnVlLFxuICAgICAgY29uZmlndXJhYmxlOiB0cnVlXG4gICAgfSlcblxuICAgIGNvbnN0IGZ1bGxQcm90byA9IHt9O1xuICAgIChmdW5jdGlvbiB3YWxrUHJvdG8oY3JlYXRvcjogVGFnQ3JlYXRvcjxFbGVtZW50Pikge1xuICAgICAgaWYgKGNyZWF0b3I/LnN1cGVyKVxuICAgICAgICB3YWxrUHJvdG8oY3JlYXRvci5zdXBlcik7XG5cbiAgICAgIGNvbnN0IHByb3RvID0gY3JlYXRvci5kZWZpbml0aW9uO1xuICAgICAgaWYgKHByb3RvKSB7XG4gICAgICAgIGRlZXBEZWZpbmUoZnVsbFByb3RvLCBwcm90bz8ub3ZlcnJpZGUpO1xuICAgICAgICBkZWVwRGVmaW5lKGZ1bGxQcm90bywgcHJvdG8/LmRlY2xhcmUpO1xuICAgICAgfVxuICAgIH0pKHRoaXMpO1xuICAgIGRlZXBEZWZpbmUoZnVsbFByb3RvLCBzdGF0aWNFeHRlbnNpb25zLm92ZXJyaWRlKTtcbiAgICBkZWVwRGVmaW5lKGZ1bGxQcm90bywgc3RhdGljRXh0ZW5zaW9ucy5kZWNsYXJlKTtcbiAgICBPYmplY3QuZGVmaW5lUHJvcGVydGllcyhleHRlbmRUYWcsIE9iamVjdC5nZXRPd25Qcm9wZXJ0eURlc2NyaXB0b3JzKGZ1bGxQcm90bykpO1xuXG4gICAgLy8gQXR0ZW1wdCB0byBtYWtlIHVwIGEgbWVhbmluZ2Z1O2wgbmFtZSBmb3IgdGhpcyBleHRlbmRlZCB0YWdcbiAgICBjb25zdCBjcmVhdG9yTmFtZSA9IGZ1bGxQcm90b1xuICAgICAgJiYgJ2NsYXNzTmFtZScgaW4gZnVsbFByb3RvXG4gICAgICAmJiB0eXBlb2YgZnVsbFByb3RvLmNsYXNzTmFtZSA9PT0gJ3N0cmluZydcbiAgICAgID8gZnVsbFByb3RvLmNsYXNzTmFtZVxuICAgICAgOiB1bmlxdWVUYWdJRDtcbiAgICBjb25zdCBjYWxsU2l0ZSA9IERFQlVHID8gKG5ldyBFcnJvcigpLnN0YWNrPy5zcGxpdCgnXFxuJylbMl0gPz8gJycpIDogJyc7XG5cbiAgICBPYmplY3QuZGVmaW5lUHJvcGVydHkoZXh0ZW5kVGFnLCBcIm5hbWVcIiwge1xuICAgICAgdmFsdWU6IFwiPGFpLVwiICsgY3JlYXRvck5hbWUucmVwbGFjZSgvXFxzKy9nLCAnLScpICsgY2FsbFNpdGUgKyBcIj5cIlxuICAgIH0pO1xuXG4gICAgaWYgKERFQlVHKSB7XG4gICAgICBjb25zdCBleHRyYVVua25vd25Qcm9wcyA9IE9iamVjdC5rZXlzKHN0YXRpY0V4dGVuc2lvbnMpLmZpbHRlcihrID0+ICFbJ3N0eWxlcycsICdpZHMnLCAnY29uc3RydWN0ZWQnLCAnZGVjbGFyZScsICdvdmVycmlkZScsICdpdGVyYWJsZSddLmluY2x1ZGVzKGspKTtcbiAgICAgIGlmIChleHRyYVVua25vd25Qcm9wcy5sZW5ndGgpIHtcbiAgICAgICAgY29uc29sZS5sb2coYCR7ZXh0ZW5kVGFnLm5hbWV9IGRlZmluZXMgZXh0cmFuZW91cyBrZXlzICcke2V4dHJhVW5rbm93blByb3BzfScsIHdoaWNoIGFyZSB1bmtub3duYCk7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBleHRlbmRUYWc7XG4gIH1cblxuICAvLyBAdHMtaWdub3JlOiBFeHByZXNzaW9uIHByb2R1Y2VzIGEgdW5pb24gdHlwZSB0aGF0IGlzIHRvbyBjb21wbGV4IHRvIHJlcHJlc2VudC50cygyNTkwKVxuICBjb25zdCBjcmVhdGVFbGVtZW50OiBDcmVhdGVFbGVtZW50WydjcmVhdGVFbGVtZW50J10gPSBmdW5jdGlvbiAodGhpczogdW5rbm93biwgbmFtZSwgYXR0cnMsIC4uLmNoaWxkcmVuKSB7XG4gICAgLy8gVGhlIGRlZmF1bHQgKGNhY2hpbmcpIGJ1aWxkIG9mIGh0bSBjYWxscyB0aGlzIHdpdGggYHRoaXNgIHNldCB0byB0aGUgdGVtcGxhdGUncyBvcGVyYXRpb24gbGlzdCAoYW4gYXJyYXkpLlxuICAgIC8vIFNldHRpbmcgdGhpc1swXSA9IDMgbWFya3MgdGhlIGVsZW1lbnQgYXMgZHluYW1pYywgd2hpY2ggc3RvcHMgaHRtIHJlLXVzaW5nIHRoZSBzYW1lIERPTSBub2RlIGV2ZXJ5IHRpbWUgdGhlXG4gICAgLy8gdGVtcGxhdGUgaXMgZXZhbHVhdGVkIC0gZmluZSBmb3IgYSB2aXJ0dWFsIERPTSwgYnV0IGEgcmVhbCBET00gbm9kZSBjYW4gb25seSBiZSBpbiBvbmUgcGxhY2UgKCM1OCkuXG4gICAgaWYgKEFycmF5LmlzQXJyYXkodGhpcykpIHRoaXNbMF0gPSAzO1xuICAgIGlmIChpc05vZGUobmFtZSkpIHJldHVybiBuYW1lO1xuICAgIGlmIChuYW1lID09PSBiYXNlVGFnQ3JlYXRvcnMuY3JlYXRlRWxlbWVudCkgcmV0dXJuIFsuLi5ub2RlcyguLi5jaGlsZHJlbildO1xuICAgIGNvbnN0IGNyZWF0b3I6ICgoYXR0cnM6IGFueSwgY2hpbGRyZW46IENoaWxkVGFnc1tdKSA9PiBOb2RlKSB8IHVuZGVmaW5lZCA9XG4gICAgICB0eXBlb2YgbmFtZSA9PT0gJ3N0cmluZycgJiYgbmFtZSBpbiBiYXNlVGFnQ3JlYXRvcnMgPyBiYXNlVGFnQ3JlYXRvcnNbbmFtZV0gYXMgYW55XG4gICAgICA6IHR5cGVvZiBuYW1lID09PSAnZnVuY3Rpb24nID8gbmFtZSBhcyBhbnlcbiAgICAgIDogdW5kZWZpbmVkO1xuICAgIGlmICghY3JlYXRvcilcbiAgICAgIHJldHVybiBEeW5hbWljRWxlbWVudEVycm9yKHsgZXJyb3I6IG5ldyBFcnJvcihcIklsbGVnYWwgdHlwZSBpbiBjcmVhdGVFbGVtZW50OlwiICsgbmFtZSkgfSk7XG5cbiAgICAvLyBUcmFuc2xhdGUgYW55IEhUTUwgYXR0cmlidXRlIG5hbWVzICgjNTkpXG4gICAgY29uc3QgW3Byb3BzLCBhdHRyaWJ1dGVzXSA9IGF0dHJzICYmIHR5cGVvZiBhdHRycyA9PT0gJ29iamVjdCcgPyBmcm9tSHRtbEF0dHJpYnV0ZXMoY3JlYXRvciwgYXR0cnMpIDogW2F0dHJzLCB1bmRlZmluZWRdO1xuICAgIGNvbnN0IGUgPSBjcmVhdG9yKHByb3BzLCBjaGlsZHJlbik7XG4gICAgaWYgKGF0dHJpYnV0ZXMgJiYgaXNFbGVtZW50KGUpKSBmb3IgKGNvbnN0IFtrLCB2XSBvZiBhdHRyaWJ1dGVzKSBlLnNldEF0dHJpYnV0ZShrLCB2KTtcbiAgICByZXR1cm4gZTtcbiAgfVxuXG4gIC8vIEB0cy1pZ25vcmVcbiAgY29uc3QgYmFzZVRhZ0NyZWF0b3JzOiBDcmVhdGVFbGVtZW50ICYge1xuICAgIFtLIGluIGtleW9mIEhUTUxFbGVtZW50VGFnTmFtZU1hcF0/OiBUYWdDcmVhdG9yPFEgJiBIVE1MRWxlbWVudFRhZ05hbWVNYXBbS10gJiBQb0VsZW1lbnRNZXRob2RzPlxuICB9ICYge1xuICAgIFtuOiBzdHJpbmddOiBUYWdDcmVhdG9yPFEgJiBFbGVtZW50ICYgUG9FbGVtZW50TWV0aG9kcz5cbiAgfSA9IHtcbiAgICBjcmVhdGVFbGVtZW50XG4gIH1cblxuICBmdW5jdGlvbiBjcmVhdGVUYWc8SyBleHRlbmRzIGtleW9mIEhUTUxFbGVtZW50VGFnTmFtZU1hcD4oazogSyk6IFRhZ0NyZWF0b3I8USAmIEhUTUxFbGVtZW50VGFnTmFtZU1hcFtLXSAmIFBvRWxlbWVudE1ldGhvZHM+O1xuICBmdW5jdGlvbiBjcmVhdGVUYWc8RSBleHRlbmRzIEVsZW1lbnQ+KGs6IHN0cmluZyk6IFRhZ0NyZWF0b3I8USAmIEUgJiBQb0VsZW1lbnRNZXRob2RzPjtcbiAgZnVuY3Rpb24gY3JlYXRlVGFnKGs6IHN0cmluZyk6IFRhZ0NyZWF0b3I8USAmIE5hbWVzcGFjZWRFbGVtZW50QmFzZSAmIFBvRWxlbWVudE1ldGhvZHM+IHtcbiAgICBpZiAoYmFzZVRhZ0NyZWF0b3JzW2tdKVxuICAgICAgLy8gQHRzLWlnbm9yZVxuICAgICAgcmV0dXJuIGJhc2VUYWdDcmVhdG9yc1trXTtcblxuICAgIGNvbnN0IHRhZ0NyZWF0b3IgPSAoYXR0cnM6IFEgJiBQb0VsZW1lbnRNZXRob2RzICYgVGFnQ3JlYXRpb25PcHRpb25zIHwgQ2hpbGRUYWdzLCAuLi5jaGlsZHJlbjogQ2hpbGRUYWdzW10pID0+IHtcbiAgICAgIGlmIChpc0NoaWxkVGFnKGF0dHJzKSkge1xuICAgICAgICBjaGlsZHJlbi51bnNoaWZ0KGF0dHJzKTtcbiAgICAgICAgYXR0cnMgPSB7fSBhcyBhbnk7XG4gICAgICB9XG5cbiAgICAgIC8vIFRoaXMgdGVzdCBpcyBhbHdheXMgdHJ1ZSwgYnV0IG5hcnJvd3MgdGhlIHR5cGUgb2YgYXR0cnMgdG8gYXZvaWQgZnVydGhlciBlcnJvcnNcbiAgICAgIGlmICghaXNDaGlsZFRhZyhhdHRycykpIHtcbiAgICAgICAgaWYgKGF0dHJzLmRlYnVnZ2VyKSB7XG4gICAgICAgICAgZGVidWdnZXI7XG4gICAgICAgICAgZGVsZXRlIGF0dHJzLmRlYnVnZ2VyO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gQ3JlYXRlIGVsZW1lbnRcbiAgICAgICAgY29uc3QgZSA9IG5hbWVTcGFjZVxuICAgICAgICAgID8gdGhpc0RvYy5jcmVhdGVFbGVtZW50TlMobmFtZVNwYWNlIGFzIHN0cmluZywgay50b0xvd2VyQ2FzZSgpKVxuICAgICAgICAgIDogdGhpc0RvYy5jcmVhdGVFbGVtZW50KGspO1xuICAgICAgICBlLmNvbnN0cnVjdG9yID0gdGFnQ3JlYXRvcjtcblxuICAgICAgICBkZWVwRGVmaW5lKGUsIHRhZ1Byb3RvdHlwZXMpO1xuICAgICAgICBhc3NpZ25Qcm9wcyhlLCBhdHRycyk7XG5cbiAgICAgICAgLy8gQXBwZW5kIGFueSBjaGlsZHJlblxuICAgICAgICBpZiAoY2hpbGRyZW4ubGVuZ3RoKVxuICAgICAgICAgIGUuYXBwZW5kKC4uLm5vZGVzKC4uLmNoaWxkcmVuKSk7XG4gICAgICAgIHJldHVybiBlO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IGluY2x1ZGluZ0V4dGVuZGVyID0gPFRhZ0NyZWF0b3I8RWxlbWVudD4+PHVua25vd24+T2JqZWN0LmFzc2lnbih0YWdDcmVhdG9yLCB7XG4gICAgICBzdXBlcjogKCkgPT4geyB0aHJvdyBuZXcgRXJyb3IoXCJDYW4ndCBpbnZva2UgbmF0aXZlIGVsZW1lbmV0IGNvbnN0cnVjdG9ycyBkaXJlY3RseS4gVXNlIGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoKS5cIikgfSxcbiAgICAgIGV4dGVuZGVkLCAvLyBIb3cgdG8gZXh0ZW5kIHRoaXMgKGJhc2UpIHRhZ1xuICAgICAgdmFsdWVPZigpIHsgcmV0dXJuIGBUYWdDcmVhdG9yOiA8JHtuYW1lU3BhY2UgfHwgJyd9JHtuYW1lU3BhY2UgPyAnOjonIDogJyd9JHtrfT5gIH1cbiAgICB9KTtcblxuICAgIE9iamVjdC5kZWZpbmVQcm9wZXJ0eSh0YWdDcmVhdG9yLCBTeW1ib2wuaGFzSW5zdGFuY2UsIHtcbiAgICAgIHZhbHVlOiB0YWdIYXNJbnN0YW5jZSxcbiAgICAgIHdyaXRhYmxlOiB0cnVlLFxuICAgICAgY29uZmlndXJhYmxlOiB0cnVlXG4gICAgfSlcblxuICAgIE9iamVjdC5kZWZpbmVQcm9wZXJ0eSh0YWdDcmVhdG9yLCBcIm5hbWVcIiwgeyB2YWx1ZTogJzwnICsgayArICc+JyB9KTtcblxuICAgIC8vIENyZWF0ZWQgd2hlbiBmaXJzdCBuZWVkZWQgYnkgY3JlYXRlRWxlbWVudFxuICAgIGxldCBzYW1wbGU6IEVsZW1lbnQgfCB1bmRlZmluZWQ7XG4gICAgbGV0IGNhc2VNYXA6IE1hcDxzdHJpbmcsIHN0cmluZz4gfCB1bmRlZmluZWQ7XG4gICAgY29uc3QgYXR0ckluZm86IEh0bWxBdHRyaWJ1dGVJbmZvID0ge1xuICAgICAgbmFtZXNwYWNlZDogQm9vbGVhbihuYW1lU3BhY2UpLFxuICAgICAgc2FtcGxlOiAoKSA9PiBzYW1wbGUgPz89IG5hbWVTcGFjZSA/IHRoaXNEb2MuY3JlYXRlRWxlbWVudE5TKG5hbWVTcGFjZSBhcyBzdHJpbmcsIGsudG9Mb3dlckNhc2UoKSkgOiB0aGlzRG9jLmNyZWF0ZUVsZW1lbnQoayksXG4gICAgICBjYXNlTWFwKCkge1xuICAgICAgICBpZiAoIWNhc2VNYXApIHtcbiAgICAgICAgICBjYXNlTWFwID0gbmV3IE1hcCgpO1xuICAgICAgICAgIGZvciAoY29uc3QgcCBpbiBhdHRySW5mby5zYW1wbGUoKSkge1xuICAgICAgICAgICAgY29uc3QgbCA9IHAudG9Mb3dlckNhc2UoKTtcbiAgICAgICAgICAgIGlmIChsICE9PSBwICYmICFjYXNlTWFwLmhhcyhsKSkgY2FzZU1hcC5zZXQobCwgcCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIHJldHVybiBjYXNlTWFwO1xuICAgICAgfVxuICAgIH07XG4gICAgT2JqZWN0LmRlZmluZVByb3BlcnR5KHRhZ0NyZWF0b3IsIGh0bWxBdHRyaWJ1dGVJbmZvLCB7IHZhbHVlOiBhdHRySW5mbyB9KTtcbiAgICAvLyBAdHMtaWdub3JlXG4gICAgcmV0dXJuIGJhc2VUYWdDcmVhdG9yc1trXSA9IGluY2x1ZGluZ0V4dGVuZGVyO1xuICB9XG5cbiAgdGFncy5mb3JFYWNoKGNyZWF0ZVRhZyk7XG5cbiAgLy8gQHRzLWlnbm9yZVxuICByZXR1cm4gYmFzZVRhZ0NyZWF0b3JzO1xufVxuXG4vKiBBIGR5bmFtaWMgY2hpbGQgKGFuIGFzeW5jIGl0ZXJhYmxlIHVzZWQgYXMgYSBjaGlsZCkgYW5kIHRoZSBub2RlcyBpdCBjdXJyZW50bHkgc2hvd3MuIFdoZW4gdGhlIHZhbHVlIG9mIG9uZSBkeW5hbWljXG4gIGNoaWxkIGNvbnRhaW5zIGFub3RoZXIgKGRpcmVjdGx5LCBvciBvbmNlIGEgcHJvbWlzZSByZXNvbHZlcyksIHRoZSBpbm5lciBvbmUgaXMgbmVzdGVkIGluIHRoZSBvdXRlciBvbmUsIGFuZCB0ZWxscyBpdFxuICB3aGVuIGl0IHJlcGxhY2VzIGl0cyBub2RlcywgYXMgdGhleSBhcmUgYWxzbyBwYXJ0IG9mIHdoYXQgdGhlIG91dGVyIG9uZSBzaG93cyAoIzY1KSAqL1xuaW50ZXJmYWNlIER5bmFtaWNSZWdpb24ge1xuICBub2RlczogQ2hpbGROb2RlW10gfCBudWxsO1xuICByZXBsYWNlZChvbGQ6IENoaWxkTm9kZVtdLCBub3c6IENoaWxkTm9kZVtdKTogdm9pZDtcbn1cbi8qIFRoZSBkeW5hbWljIGNoaWxkIHdob3NlIG5vZGVzIGFyZSBiZWluZyBidWlsdCwgaWYgYW55ICovXG5sZXQgZW5jbG9zaW5nUmVnaW9uOiBEeW5hbWljUmVnaW9uIHwgdW5kZWZpbmVkO1xuXG4vKiBQYXNzZWQgdG8gdGhlIHNvdXJjZSBvZiBkeW5hbWljIGNvbnRlbnQgd2hlbiBpdCBpcyByZW1vdmVkIGZyb20gdGhlIERPTSwgaWYgVGFnRnVuY3Rpb25PcHRpb25zLnNoYXJlZFJlbW92YWxFcnJvciBpcyB0cnVlICh0aGUgZGVmYXVsdCkgKi9cbmNvbnN0IHNoYXJlZFJlbW92YWxFcnJvciA9IE9iamVjdC5mcmVlemUobmV3IEVycm9yKFwiRWxlbWVudChzKSBoYXZlIGJlZW4gcmVtb3ZlZCBmcm9tIHRoZSBkb2N1bWVudFwiKSk7XG5cbi8qIERPTSBub2RlIHJlbW92YWwgbG9naWMgKi9cbi8qIElkZW50aWZpZXMgYSByZW1vdmFsIGhhbmRsZXIgZm9yIGEgbm9kZS4gRWFjaCBkeW5hbWljIGNoaWxkIHVzZXMgYW4gb2JqZWN0IChpdHNlbGYpLCBzbyB0aGF0IGl0IGRvZXNuJ3QgcmVwbGFjZSB0aGVcbiAgaGFuZGxlciBvZiBhbm90aGVyIGR5bmFtaWMgY2hpbGQgc2hvd2luZyB0aGUgc2FtZSBub2RlICovXG50eXBlIFJlbW92YWxLZXkgPSBzeW1ib2wgfCBzdHJpbmcgfCBvYmplY3Q7XG50eXBlIFBpY2tCeVR5cGU8VCwgVmFsdWU+ID0ge1xuICBbUCBpbiBrZXlvZiBUIGFzIFRbUF0gZXh0ZW5kcyBWYWx1ZSB8IHVuZGVmaW5lZCA/IFAgOiBuZXZlcl06IFRbUF1cbn1cblxuLyogT25lIHRyYWNrZXIgcGVyIGRvY3VtZW50LCBzaGFyZWQgYnkgdGhlIHRhZygpIGNhbGxzIHdpdGggVGFnRnVuY3Rpb25PcHRpb25zLnNoYXJlZFJlbW92YWxUcmFja2luZyB0cnVlICh0aGUgZGVmYXVsdCkgKi9cbmNvbnN0IHNoYXJlZE11dGF0aW9uVHJhY2tlcnMgPSBuZXcgV2Vha01hcDxOb2RlLCBSZXR1cm5UeXBlPHR5cGVvZiBtdXRhdGlvblRyYWNrZXI+PigpO1xuZnVuY3Rpb24gc2hhcmVkTXV0YXRpb25UcmFja2VyKHJvb3Q6IE5vZGUpIHtcbiAgbGV0IHRyYWNrZXIgPSBzaGFyZWRNdXRhdGlvblRyYWNrZXJzLmdldChyb290KTtcbiAgaWYgKCF0cmFja2VyKVxuICAgIHNoYXJlZE11dGF0aW9uVHJhY2tlcnMuc2V0KHJvb3QsIHRyYWNrZXIgPSBtdXRhdGlvblRyYWNrZXIocm9vdCkpO1xuICByZXR1cm4gdHJhY2tlcjtcbn1cblxuZnVuY3Rpb24gbXV0YXRpb25UcmFja2VyKHJvb3Q6IE5vZGUpIHtcbiAgY29uc3QgdHJhY2tlZCA9IG5ldyBXZWFrU2V0PE5vZGU+KCk7XG4gIGNvbnN0IHJlbW92YWxzOiBXZWFrTWFwPE5vZGUsIE1hcDxSZW1vdmFsS2V5LCAodGhpczogTm9kZSk9PnZvaWQ+PiA9IG5ldyBXZWFrTWFwKCk7XG4gIGZ1bmN0aW9uIHdhbGsobm9kZXM6IE5vZGVMaXN0KSB7XG4gICAgZm9yIChjb25zdCBub2RlIG9mIG5vZGVzKSB7XG4gICAgICAvLyBJbiBjYXNlIGl0J3MgYmUgcmUtYWRkZWQvbW92ZWRcbiAgICAgIGlmICghbm9kZS5pc0Nvbm5lY3RlZCkge1xuICAgICAgICB0cmFja2VkLmFkZChub2RlKTtcbiAgICAgICAgd2Fsayhub2RlLmNoaWxkTm9kZXMpO1xuICAgICAgICAvLyBNb2Rlcm4gb25SZW1vdmVkRnJvbURPTSBzdXBwb3J0XG4gICAgICAgIGNvbnN0IHJlbW92YWxTZXQgPSByZW1vdmFscy5nZXQobm9kZSk7XG4gICAgICAgIGlmIChyZW1vdmFsU2V0KSB7XG4gICAgICAgICAgcmVtb3ZhbHMuZGVsZXRlKG5vZGUpO1xuICAgICAgICAgIGZvciAoY29uc3QgW25hbWUsIHhdIG9mIHJlbW92YWxTZXQ/LmVudHJpZXMoKSkgdHJ5IHsgeC5jYWxsKG5vZGUpIH0gY2F0Y2ggKGV4KSB7XG4gICAgICAgICAgICBjb25zb2xlLmluZm8oXCJJZ25vcmVkIGV4Y2VwdGlvbiBoYW5kbGluZyBub2RlIHJlbW92YWxcIiwgbmFtZSwgeCwgbG9nTm9kZShub2RlKSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG4gIG5ldyBNdXRhdGlvbk9ic2VydmVyKChtdXRhdGlvbnMpID0+IHtcbiAgICBtdXRhdGlvbnMuZm9yRWFjaChmdW5jdGlvbiAobSkge1xuICAgICAgaWYgKG0udHlwZSA9PT0gJ2NoaWxkTGlzdCcgJiYgbS5yZW1vdmVkTm9kZXMubGVuZ3RoKVxuICAgICAgICB3YWxrKG0ucmVtb3ZlZE5vZGVzKVxuICAgIH0pO1xuICB9KS5vYnNlcnZlKHJvb3QsIHsgc3VidHJlZTogdHJ1ZSwgY2hpbGRMaXN0OiB0cnVlIH0pO1xuXG4gIHJldHVybiB7XG4gICAgaGFzKGU6Tm9kZSkge1xuICAgICAgcmV0dXJuICF0cmFja2VkLmhhcyhlKSA/IGZhbHNlXG4gICAgICA6IGUuaXNDb25uZWN0ZWQgPyAodHJhY2tlZC5kZWxldGUoZSksIGZhbHNlKVxuICAgICAgOiB0cnVlO1xuICAgIH0sXG4gICAgYWRkKGU6Tm9kZSkgeyByZXR1cm4gdHJhY2tlZC5hZGQoZSkgfSxcbiAgICBnZXRSZW1vdmFsSGFuZGxlcihlOiBOb2RlLCBuYW1lOiBSZW1vdmFsS2V5KSB7XG4gICAgICByZXR1cm4gcmVtb3ZhbHMuZ2V0KGUpPy5nZXQobmFtZSk7XG4gICAgfSxcbiAgICBvblJlbW92YWwoZTogTm9kZVtdLCBuYW1lOiBSZW1vdmFsS2V5LCBoYW5kbGVyPzogKHRoaXM6IE5vZGUpPT52b2lkKSB7XG4gICAgICBpZiAoaGFuZGxlcikge1xuICAgICAgICBlLmZvckVhY2goZSA9PiB7XG4gICAgICAgICAgY29uc3QgbWFwID0gcmVtb3ZhbHMuZ2V0KGUpID8/IG5ldyBNYXA8UmVtb3ZhbEtleSwgKCk9PnZvaWQ+KCk7XG4gICAgICAgICAgcmVtb3ZhbHMuc2V0KGUsIG1hcCk7XG4gICAgICAgICAgbWFwLnNldChuYW1lLCBoYW5kbGVyKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgICBlbHNlIHtcbiAgICAgICAgZS5mb3JFYWNoKGUgPT4ge1xuICAgICAgICAgIGNvbnN0IG1hcCA9IHJlbW92YWxzLmdldChlKTtcbiAgICAgICAgICBpZiAobWFwKSB7XG4gICAgICAgICAgICBtYXAuZGVsZXRlKG5hbWUpO1xuICAgICAgICAgICAgaWYgKCFtYXAuc2l6ZSlcbiAgICAgICAgICAgICAgcmVtb3ZhbHMuZGVsZXRlKGUpXG4gICAgICAgICAgfVxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbn1cblxuIiwgIi8vIEB0cy1pZ25vcmVcbmV4cG9ydCBjb25zdCBERUJVRyA9IGdsb2JhbFRoaXMuREVCVUcgPT0gJyonIHx8IGdsb2JhbFRoaXMuREVCVUcgPT0gdHJ1ZSB8fCBCb29sZWFuKGdsb2JhbFRoaXMuREVCVUc/Lm1hdGNoKC8oXnxcXFcpQUktVUkoXFxXfCQpLykpIHx8IGZhbHNlO1xuZXhwb3J0IHsgX2NvbnNvbGUgYXMgY29uc29sZSB9O1xuZXhwb3J0IGNvbnN0IHRpbWVPdXRXYXJuID0gNTAwMDtcblxuY29uc3QgX2NvbnNvbGUgPSB7XG4gIGxvZyguLi5hcmdzOiBhbnkpIHtcbiAgICBpZiAoREVCVUcpIGNvbnNvbGUubG9nKCcoQUktVUkpIExPRzonLCAuLi5hcmdzLCBuZXcgRXJyb3IoKS5zdGFjaz8ucmVwbGFjZSgvRXJyb3JcXG5cXHMqLipcXG4vLCdcXG4nKSlcbiAgfSxcbiAgd2FybiguLi5hcmdzOiBhbnkpIHtcbiAgICBpZiAoREVCVUcpIGNvbnNvbGUud2FybignKEFJLVVJKSBXQVJOOicsIC4uLmFyZ3MsIG5ldyBFcnJvcigpLnN0YWNrPy5yZXBsYWNlKC9FcnJvclxcblxccyouKlxcbi8sJ1xcbicpKVxuICB9LFxuICBpbmZvKC4uLmFyZ3M6IGFueSkge1xuICAgIGlmIChERUJVRykgY29uc29sZS5pbmZvKCcoQUktVUkpIElORk86JywgLi4uYXJncylcbiAgfVxufVxuXG4iLCAiaW1wb3J0IHsgREVCVUcsIGNvbnNvbGUgfSBmcm9tIFwiLi9kZWJ1Zy5qc1wiO1xuXG4vLyBDcmVhdGUgYSBkZWZlcnJlZCBQcm9taXNlLCB3aGljaCBjYW4gYmUgYXN5bmNocm9ub3VzbHkvZXh0ZXJuYWxseSByZXNvbHZlZCBvciByZWplY3RlZC5cbmNvbnN0IGRlYnVnSWQgPSBTeW1ib2woXCJkZWZlcnJlZFByb21pc2VJRFwiKTtcblxuZXhwb3J0IHR5cGUgRGVmZXJyZWRQcm9taXNlPFQ+ID0gUHJvbWlzZTxUPiAmIHtcbiAgcmVzb2x2ZTogKHZhbHVlOiBUIHwgUHJvbWlzZUxpa2U8VD4pID0+IHZvaWQ7XG4gIHJlamVjdDogKHZhbHVlOiBhbnkpID0+IHZvaWQ7XG4gIFtkZWJ1Z0lkXT86IG51bWJlclxufVxuXG4vLyBVc2VkIHRvIHN1cHByZXNzIFRTIGVycm9yIGFib3V0IHVzZSBiZWZvcmUgaW5pdGlhbGlzYXRpb25cbmNvbnN0IG5vdGhpbmcgPSAodjogYW55KT0+e307XG5sZXQgaWQgPSAxO1xuZXhwb3J0IGZ1bmN0aW9uIGRlZmVycmVkPFQ+KCk6IERlZmVycmVkUHJvbWlzZTxUPiB7XG4gIGxldCByZXNvbHZlOiAodmFsdWU6IFQgfCBQcm9taXNlTGlrZTxUPikgPT4gdm9pZCA9IG5vdGhpbmc7XG4gIGxldCByZWplY3Q6ICh2YWx1ZTogYW55KSA9PiB2b2lkID0gbm90aGluZztcbiAgY29uc3QgcHJvbWlzZSA9IG5ldyBQcm9taXNlPFQ+KCguLi5yKSA9PiBbcmVzb2x2ZSwgcmVqZWN0XSA9IHIpIGFzIERlZmVycmVkUHJvbWlzZTxUPjtcbiAgcHJvbWlzZS5yZXNvbHZlID0gcmVzb2x2ZTtcbiAgcHJvbWlzZS5yZWplY3QgPSByZWplY3Q7XG4gIGlmIChERUJVRykge1xuICAgIHByb21pc2VbZGVidWdJZF0gPSBpZCsrO1xuICAgIGNvbnN0IGluaXRMb2NhdGlvbiA9IG5ldyBFcnJvcigpLnN0YWNrO1xuICAgIHByb21pc2UuY2F0Y2goZXggPT4gKGV4IGluc3RhbmNlb2YgRXJyb3IgfHwgZXg/LnZhbHVlIGluc3RhbmNlb2YgRXJyb3IpID8gY29uc29sZS5sb2coXCJEZWZlcnJlZCByZWplY3Rpb25cIiwgZXgsIFwiYWxsb2NhdGVkIGF0IFwiLCBpbml0TG9jYXRpb24pIDogdW5kZWZpbmVkKTtcbiAgfVxuICByZXR1cm4gcHJvbWlzZTtcbn1cblxuLy8gVHJ1ZSBpZiBgZXhwciBpbiB4YCBpcyB2YWxpZFxuZXhwb3J0IGZ1bmN0aW9uIGlzT2JqZWN0TGlrZSh4OiBhbnkpOiB4IGlzIEZ1bmN0aW9uIHwge30ge1xuICByZXR1cm4geCAmJiB0eXBlb2YgeCA9PT0gJ29iamVjdCcgfHwgdHlwZW9mIHggPT09ICdmdW5jdGlvbidcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGlzUHJvbWlzZUxpa2U8VD4oeDogYW55KTogeCBpcyBQcm9taXNlTGlrZTxUPiB7XG4gIHJldHVybiBpc09iamVjdExpa2UoeCkgJiYgKCd0aGVuJyBpbiB4KSAmJiB0eXBlb2YgeC50aGVuID09PSAnZnVuY3Rpb24nO1xufVxuIiwgImltcG9ydCB7IERFQlVHLCBjb25zb2xlIH0gZnJvbSBcIi4vZGVidWcuanNcIlxuaW1wb3J0IHsgRGVmZXJyZWRQcm9taXNlLCBkZWZlcnJlZCwgaXNPYmplY3RMaWtlLCBpc1Byb21pc2VMaWtlIH0gZnJvbSBcIi4vZGVmZXJyZWQuanNcIlxuaW1wb3J0IHsgaXNGZWVkaW5nLCBzdGFydEZlZWQsIHN0b3BGZWVkLCBlbmRGZWVkIH0gZnJvbSBcIi4vZmVlZHMuanNcIlxuXG4vKiBJdGVyYWJsZVByb3BlcnRpZXMgY2FuJ3QgYmUgY29ycmVjdGx5IHR5cGVkIGluIFRTIHJpZ2h0IG5vdywgZWl0aGVyIHRoZSBkZWNsYXJhdGlvblxuICB3b3JrcyBmb3IgcmV0cmlldmFsICh0aGUgZ2V0dGVyKSwgb3IgaXQgd29ya3MgZm9yIGFzc2lnbm1lbnRzICh0aGUgc2V0dGVyKSwgYnV0IHRoZXJlJ3NcbiAgbm8gVFMgc3ludGF4IHRoYXQgcGVybWl0cyBjb3JyZWN0IHR5cGUtY2hlY2tpbmcgYXQgcHJlc2VudC5cblxuICBJZGVhbGx5LCBpdCB3b3VsZCBiZTpcblxuICB0eXBlIEl0ZXJhYmxlUHJvcGVydGllczxJUD4gPSB7XG4gICAgZ2V0IFtLIGluIGtleW9mIElQXSgpOiBBc3luY0V4dHJhSXRlcmFibGU8SVBbS10+ICYgSVBbS11cbiAgICBzZXQgW0sgaW4ga2V5b2YgSVBdKHY6IElQW0tdKVxuICB9XG4gIFNlZSBodHRwczovL2dpdGh1Yi5jb20vbWljcm9zb2Z0L1R5cGVTY3JpcHQvaXNzdWVzLzQzODI2XG5cbiAgV2UgY2hvb3NlIHRoZSBmb2xsb3dpbmcgdHlwZSBkZXNjcmlwdGlvbiB0byBhdm9pZCB0aGUgaXNzdWVzIGFib3ZlLiBCZWNhdXNlIHRoZSBBc3luY0V4dHJhSXRlcmFibGVcbiAgaXMgUGFydGlhbCBpdCBjYW4gYmUgb21pdHRlZCBmcm9tIGFzc2lnbm1lbnRzOlxuICAgIHRoaXMucHJvcCA9IHZhbHVlOyAgLy8gVmFsaWQsIGFzIGxvbmcgYXMgdmFsdXMgaGFzIHRoZSBzYW1lIHR5cGUgYXMgdGhlIHByb3BcbiAgLi4uYW5kIHdoZW4gcmV0cmlldmVkIGl0IHdpbGwgYmUgdGhlIHZhbHVlIHR5cGUsIGFuZCBvcHRpb25hbGx5IHRoZSBhc3luYyBpdGVyYXRvcjpcbiAgICBEaXYodGhpcy5wcm9wKSA7IC8vIHRoZSB2YWx1ZVxuICAgIHRoaXMucHJvcC5tYXAhKC4uLi4pICAvLyB0aGUgaXRlcmF0b3IgKG5vdGUgdGhlIHRyYWlsaW5nICchJyB0byBhc3NlcnQgbm9uLW51bGwgdmFsdWUpXG5cbiAgVGhpcyByZWxpZXMgb24gYSBoYWNrIHRvIGB3cmFwQXN5bmNIZWxwZXJgIGluIGl0ZXJhdG9ycy50cyB3aGljaCAqYWNjZXB0cyogYSBQYXJ0aWFsPEFzeW5jSXRlcmF0b3I+XG4gIGJ1dCBjYXN0cyBpdCB0byBhIEFzeW5jSXRlcmF0b3IgYmVmb3JlIHVzZS5cblxuICBUaGUgaXRlcmFiaWxpdHkgb2YgcHJvcGVydGllcyBvZiBhbiBvYmplY3QgaXMgZGV0ZXJtaW5lZCBieSB0aGUgcHJlc2VuY2UgYW5kIHZhbHVlIG9mIHRoZSBgSXRlcmFiaWxpdHlgIHN5bWJvbC5cbiAgQnkgZGVmYXVsdCwgdGhlIGN1cnJlbnQgaW1wbGVtZW50YXRpb24gZG9lcyBhIGRlZXAgbWFwcGluZywgc28gYW4gaXRlcmFibGUgcHJvcGVydHkgJ29iaicgaXMgaXRzZWxmXG4gIGl0ZXJhYmxlLCBhcyBhcmUgaXQncyBtZW1iZXJzLiBUaGUgb25seSBkZWZpbmVkIHZhbHVlIGF0IHByZXNlbnQgaXMgXCJzaGFsbG93XCIsIGluIHdoaWNoIGNhc2UgJ29iaicgcmVtYWluc1xuICBpdGVyYWJsZSwgYnV0IGl0J3MgbWVtYmV0cnMgYXJlIGp1c3QgUE9KUyB2YWx1ZXMuXG4qL1xuXG4vLyBCYXNlIHR5cGVzIHRoYXQgY2FuIGJlIG1hZGUgZGVmaW5lZCBhcyBpdGVyYWJsZTogYmFzaWNhbGx5IGFueXRoaW5nXG5leHBvcnQgdHlwZSBJdGVyYWJsZVByb3BlcnR5UHJpbWl0aXZlID0gKHN0cmluZyB8IG51bWJlciB8IGJpZ2ludCB8IGJvb2xlYW4gfCB1bmRlZmluZWQgfCBudWxsIHwgb2JqZWN0IHwgRnVuY3Rpb24gfCBzeW1ib2wpXG4vLyBXZSBzaG91bGQgZXhjbHVkZSBBc3luY0l0ZXJhYmxlIGZyb20gdGhlIHR5cGVzIHRoYXQgY2FuIGJlIGFzc2lnbmVkIHRvIGl0ZXJhYmxlcyAoYW5kIHRoZXJlZm9yZSBwYXNzZWQgdG8gZGVmaW5lSXRlcmFibGVQcm9wZXJ0eSlcbmV4cG9ydCB0eXBlIEl0ZXJhYmxlUHJvcGVydHlWYWx1ZSA9IEl0ZXJhYmxlUHJvcGVydHlQcmltaXRpdmUgLy8gRXhjbHVkZTxJdGVyYWJsZVByb3BlcnR5UHJpbWl0aXZlLCBBc3luY0l0ZXJhdG9yPGFueT4gfCBBc3luY0l0ZXJhYmxlPGFueT4+XG5cbmV4cG9ydCBjb25zdCBJdGVyYWJpbGl0eSA9IFN5bWJvbChcIkl0ZXJhYmlsaXR5XCIpO1xuZXhwb3J0IGludGVyZmFjZSBJdGVyYWJpbGl0eTxEZXB0aCBleHRlbmRzICdzaGFsbG93JyA9ICdzaGFsbG93Jz4geyBbSXRlcmFiaWxpdHldOiBEZXB0aCB9XG5cbmRlY2xhcmUgZ2xvYmFsIHtcbiAgLy8gVGhpcyBpcyBwYXRjaCB0byB0aGUgc3RkIGxpYiBkZWZpbml0aW9uIG9mIEFycmF5PFQ+LiBJIGRvbid0IGtub3cgd2h5IGl0J3MgYWJzZW50LFxuICAvLyBhcyB0aGlzIGlzIHRoZSBpbXBsZW1lbnRhdGlvbiBpbiBhbGwgSmF2YVNjcmlwdCBlbmdpbmVzLiBJdCBpcyBwcm9iYWJseSBhIHJlc3VsdFxuICAvLyBvZiBpdHMgYWJzZW5jZSBpbiBodHRwczovL2RldmVsb3Blci5tb3ppbGxhLm9yZy9lbi1VUy9kb2NzL1dlYi9KYXZhU2NyaXB0L1JlZmVyZW5jZS9HbG9iYWxfT2JqZWN0cy9BcnJheS92YWx1ZXMsXG4gIC8vIHdoaWNoIGluaGVyaXRzIGZyb20gdGhlIE9iamVjdC5wcm90b3R5cGUsIHdoaWNoIG1ha2VzIG5vIGNsYWltIGZvciB0aGUgcmV0dXJuIHR5cGVcbiAgLy8gc2luY2UgaXQgY291bGQgYmUgb3ZlcnJpZGRlbS4gSG93ZXZlciwgaW4gdGhhdCBjYXNlLCBhIFRTIGRlZm4gc2hvdWxkIGFsc28gb3ZlcnJpZGUgaXRcbiAgLy8gbGlrZSBOdW1iZXIsIFN0cmluZywgQm9vbGVhbiBldGMgZG8uXG4gIGludGVyZmFjZSBBcnJheTxUPiB7XG4gICAgdmFsdWVPZigpOiBBcnJheTxUPjtcbiAgfVxuICAvLyBBcyBhYm92ZSwgdGhlIHJldHVybiB0eXBlIGNvdWxkIGJlIFQgcmF0aGVyIHRoYW4gT2JqZWN0LCBzaW5jZSB0aGlzIGlzIHRoZSBkZWZhdWx0IGltcGwsXG4gIC8vIGJ1dCBpdCdzIG5vdCwgZm9yIHNvbWUgcmVhc29uLlxuICBpbnRlcmZhY2UgT2JqZWN0IHtcbiAgICB2YWx1ZU9mPFQ+KHRoaXM6IFQpOiBJc0l0ZXJhYmxlUHJvcGVydHk8VCwgT2JqZWN0PlxuICB9XG59XG5cbi8qXG4gICAgICBCZWNhdXNlIFRTIGRvZXNuJ3QgaW1wbGVtZW50IHNlcGFyYXRlIHR5cGVzIGZvciByZWFkL3dyaXRlLCBvciBjb21wdXRlZCBnZXR0ZXIvc2V0dGVyIG5hbWVzICh3aGljaCBETyBhbGxvd1xuICAgICAgZGlmZmVyZW50IHR5cGVzIGZvciBhc3NpZ25tZW50IGFuZCBldmFsdWF0aW9uKSwgaXQgaXMgbm90IHBvc3NpYmxlIHRvIGRlZmluZSB0eXBlIGZvciBhcnJheSBtZW1iZXJzIHRoYXQgcGVybWl0XG4gICAgICBkZXJlZmVyZW5jaW5nIG9mIG5vbi1jbGFzaGluaCBhcnJheSBrZXlzIHN1Y2ggYXMgYGpvaW5gIG9yIGBzb3J0YCBhbmQgQXN5bmNJdGVyYXRvciBtZXRob2RzIHdoaWNoIGFsc28gYWxsb3dzXG4gICAgICBzaW1wbGUgYXNzaWdubWVudCBvZiB0aGUgZm9ybSBgdGhpcy5pdGVyYWJsZUFycmF5TWVtYmVyID0gWy4uLl1gLlxuXG4gICAgICBUaGUgQ09SUkVDVCB0eXBlIGZvciB0aGVzZSBmaWVsZHMgd291bGQgYmUgKGlmIFRTIGhhZCBzeW50YXggZm9yIGl0KTpcbiAgICAgIGdldCBbS10gKCk6IE9taXQ8QXJyYXk8RSAmIEFzeW5jRXh0cmFJdGVyYWJsZTxFPiwgTm9uQWNjZXNzaWJsZUl0ZXJhYmxlQXJyYXlLZXlzPiAmIEFzeW5jRXh0cmFJdGVyYWJsZTxFW10+XG4gICAgICBzZXQgW0tdICgpOiBBcnJheTxFPiB8IEFzeW5jRXh0cmFJdGVyYWJsZTxFW10+XG4qL1xudHlwZSBOb25BY2Nlc3NpYmxlSXRlcmFibGVBcnJheUtleXMgPSBrZXlvZiBBcnJheTxhbnk+ICYga2V5b2YgQXN5bmNJdGVyYWJsZUhlbHBlcnNcblxuZXhwb3J0IHR5cGUgSXRlcmFibGVUeXBlPFQ+ID0gW1RdIGV4dGVuZHMgW2luZmVyIFVdID8gVSAmIFBhcnRpYWw8QXN5bmNFeHRyYUl0ZXJhYmxlPFU+PiA6IG5ldmVyO1xuXG5leHBvcnQgdHlwZSBJdGVyYWJsZVByb3BlcnRpZXM8VD4gPSBbVF0gZXh0ZW5kcyBbaW5mZXIgSVBdID9cbiAgW0lQXSBleHRlbmRzIFtQYXJ0aWFsPEFzeW5jRXh0cmFJdGVyYWJsZTx1bmtub3duPj5dIHwgW0l0ZXJhYmlsaXR5PCdzaGFsbG93Jz5dID8gSVBcbiAgOiBbSVBdIGV4dGVuZHMgW29iamVjdF0gP1xuICAgIElQIGV4dGVuZHMgQXJyYXk8aW5mZXIgRT4gPyBPbWl0PEl0ZXJhYmxlUHJvcGVydGllczxFPltdLCBOb25BY2Nlc3NpYmxlSXRlcmFibGVBcnJheUtleXM+ICYgUGFydGlhbDxBc3luY0V4dHJhSXRlcmFibGU8RVtdPj5cbiAgOiB7IFtLIGluIGtleW9mIElQXTogSXRlcmFibGVQcm9wZXJ0aWVzPElQW0tdPiAmIEl0ZXJhYmxlVHlwZTxJUFtLXT4gfVxuICA6IEl0ZXJhYmxlVHlwZTxJUD5cbiAgOiBuZXZlcjtcblxuZXhwb3J0IHR5cGUgSXNJdGVyYWJsZVByb3BlcnR5PFEsIFIgPSBuZXZlcj4gPSBbUV0gZXh0ZW5kcyBbUGFydGlhbDxBc3luY0V4dHJhSXRlcmFibGU8aW5mZXIgVj4+XSA/IFYgOiBSXG5cbi8qIFRoaW5ncyB0byBzdXBwbGllbWVudCB0aGUgSlMgYmFzZSBBc3luY0l0ZXJhYmxlICovXG5leHBvcnQgaW50ZXJmYWNlIFF1ZXVlSXRlcmF0YWJsZUl0ZXJhdG9yPFQ+IGV4dGVuZHMgQXN5bmNJdGVyYWJsZUl0ZXJhdG9yPFQ+LCBBc3luY0l0ZXJhYmxlSGVscGVycyB7XG4gIHB1c2godmFsdWU6IFQpOiBib29sZWFuO1xuICByZWFkb25seSBsZW5ndGg6IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBBc3luY0V4dHJhSXRlcmFibGU8VD4gZXh0ZW5kcyBBc3luY0l0ZXJhYmxlPFQ+LCBBc3luY0l0ZXJhYmxlSGVscGVycyB7IH1cblxuLy8gTkI6IFRoaXMgYWxzbyAoaW5jb3JyZWN0bHkpIHBhc3NlcyBzeW5jIGl0ZXJhdG9ycywgYXMgdGhlIHByb3RvY29sIG5hbWVzIGFyZSB0aGUgc2FtZVxuZnVuY3Rpb24gaXNBc3luY0l0ZXJhdG9yPFQgPSB1bmtub3duPihvOiBhbnkgfCBBc3luY0l0ZXJhdG9yPFQ+KTogbyBpcyBBc3luY0l0ZXJhdG9yPFQ+IHtcbiAgcmV0dXJuIGlzT2JqZWN0TGlrZShvKSAmJiAnbmV4dCcgaW4gbyAmJiB0eXBlb2Ygbz8ubmV4dCA9PT0gJ2Z1bmN0aW9uJ1xufVxuZnVuY3Rpb24gaXNBc3luY0l0ZXJhYmxlPFQgPSB1bmtub3duPihvOiBhbnkgfCBBc3luY0l0ZXJhYmxlPFQ+KTogbyBpcyBBc3luY0l0ZXJhYmxlPFQ+IHtcbiAgcmV0dXJuIGlzT2JqZWN0TGlrZShvKSAmJiAoU3ltYm9sLmFzeW5jSXRlcmF0b3IgaW4gbykgJiYgdHlwZW9mIG9bU3ltYm9sLmFzeW5jSXRlcmF0b3JdID09PSAnZnVuY3Rpb24nXG59XG5leHBvcnQgZnVuY3Rpb24gaXNBc3luY0l0ZXI8VCA9IHVua25vd24+KG86IGFueSB8IEFzeW5jSXRlcmFibGU8VD4gfCBBc3luY0l0ZXJhdG9yPFQ+KTogbyBpcyBBc3luY0l0ZXJhYmxlPFQ+IHwgQXN5bmNJdGVyYXRvcjxUPiB7XG4gIHJldHVybiBpc0FzeW5jSXRlcmFibGUobykgfHwgaXNBc3luY0l0ZXJhdG9yKG8pXG59XG5cbmV4cG9ydCB0eXBlIEFzeW5jUHJvdmlkZXI8VD4gPSBBc3luY0l0ZXJhdG9yPFQ+IHwgQXN5bmNJdGVyYWJsZTxUPiB8IEFzeW5jSXRlcmFibGVJdGVyYXRvcjxUPlxuXG5leHBvcnQgZnVuY3Rpb24gYXN5bmNJdGVyYXRvcjxUPihvOiBBc3luY1Byb3ZpZGVyPFQ+KSB7XG4gIGlmIChpc0FzeW5jSXRlcmFibGUobykpIHJldHVybiBvW1N5bWJvbC5hc3luY0l0ZXJhdG9yXSgpO1xuICBpZiAoaXNBc3luY0l0ZXJhdG9yKG8pKSByZXR1cm4gbztcbiAgdGhyb3cgbmV3IEVycm9yKFwiTm90IGFuIGFzeW5jIHByb3ZpZGVyXCIpO1xufVxuXG50eXBlIEFzeW5jSXRlcmFibGVIZWxwZXJzID0gdHlwZW9mIGFzeW5jRXh0cmFzO1xuZXhwb3J0IGNvbnN0IGFzeW5jRXh0cmFzID0ge1xuICBmaWx0ZXJNYXA8VSBleHRlbmRzIFBhcnRpYWxJdGVyYWJsZSwgUj4odGhpczogVSxcbiAgICBmbjogTWFwcGVyPEhlbHBlckFzeW5jSXRlcmFibGU8VT4sIFI+LFxuICAgIGluaXRpYWxWYWx1ZTogTm9JbmZlcjxSPiB8IHR5cGVvZiBJZ25vcmUgPSBJZ25vcmVcbiAgKSB7XG4gICAgcmV0dXJuIGZpbHRlck1hcCh0aGlzLCBmbiwgaW5pdGlhbFZhbHVlKVxuICB9LFxuICBtYXAsXG4gIGZpbHRlcixcbiAgdW5pcXVlLFxuICB3YWl0Rm9yLFxuICBtdWx0aSxcbiAgaW5pdGlhbGx5LFxuICBjb25zdW1lLFxuICBtZXJnZTxULCBBIGV4dGVuZHMgUGFydGlhbDxBc3luY0l0ZXJhYmxlPGFueT4+W10+KHRoaXM6IFBhcnRpYWxJdGVyYWJsZTxUPiwgLi4ubTogQSkge1xuICAgIHJldHVybiBtZXJnZSh0aGlzLCAuLi5tKTtcbiAgfSxcbiAgY29tYmluZTxUIGV4dGVuZHMgUGFydGlhbDxBc3luY0l0ZXJhYmxlPFQ+PiwgUyBleHRlbmRzIENvbWJpbmVkSXRlcmFibGUsIE8gZXh0ZW5kcyBDb21iaW5lT3B0aW9uczxTICYgeyBfdGhpczogVCB9Pj4odGhpczogUGFydGlhbEl0ZXJhYmxlPFQ+LCBvdGhlcnM6IFMsIG9wdHM6IE8gPSB7fSBhcyBPKSB7XG4gICAgY29uc3Qgc291cmNlcyA9IE9iamVjdC5hc3NpZ24oeyAnX3RoaXMnOiB0aGlzIH0sIG90aGVycyk7XG4gICAgcmV0dXJuIGNvbWJpbmUoc291cmNlcywgb3B0cyk7XG4gIH1cbn07XG5cbmNvbnN0IGV4dHJhS2V5cyA9IFsuLi5PYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKGFzeW5jRXh0cmFzKSwgLi4uT2JqZWN0LmtleXMoYXN5bmNFeHRyYXMpXSBhcyAoa2V5b2YgdHlwZW9mIGFzeW5jRXh0cmFzKVtdO1xuXG4vLyBMaWtlIE9iamVjdC5hc3NpZ24sIGJ1dCB0aGUgYXNzaWduZWQgcHJvcGVydGllcyBhcmUgbm90IGVudW1lcmFibGVcbmNvbnN0IGl0ZXJhdG9yQ2FsbFNpdGUgPSBTeW1ib2woXCJJdGVyYXRvckNhbGxTaXRlXCIpO1xuZnVuY3Rpb24gYXNzaWduSGlkZGVuPEQgZXh0ZW5kcyBvYmplY3QsIFMgZXh0ZW5kcyBvYmplY3Q+KGQ6IEQsIHM6IFMpIHtcbiAgY29uc3Qga2V5cyA9IFsuLi5PYmplY3QuZ2V0T3duUHJvcGVydHlOYW1lcyhzKSwgLi4uT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhzKV07XG4gIGZvciAoY29uc3QgayBvZiBrZXlzKSB7XG4gICAgT2JqZWN0LmRlZmluZVByb3BlcnR5KGQsIGssIHsgLi4uT2JqZWN0LmdldE93blByb3BlcnR5RGVzY3JpcHRvcihzLCBrKSwgZW51bWVyYWJsZTogZmFsc2UgfSk7XG4gIH1cbiAgaWYgKERFQlVHKSB7XG4gICAgaWYgKCEoaXRlcmF0b3JDYWxsU2l0ZSBpbiBkKSkgT2JqZWN0LmRlZmluZVByb3BlcnR5KGQsIGl0ZXJhdG9yQ2FsbFNpdGUsIHsgdmFsdWU6IG5ldyBFcnJvcigpLnN0YWNrIH0pXG4gIH1cbiAgcmV0dXJuIGQgYXMgRCAmIFM7XG59XG5cbmNvbnN0IF9wZW5kaW5nID0gU3ltYm9sKCdwZW5kaW5nJyk7XG5jb25zdCBfaXRlbXMgPSBTeW1ib2woJ2l0ZW1zJyk7XG5mdW5jdGlvbiBpbnRlcm5hbFF1ZXVlSXRlcmF0YWJsZUl0ZXJhdG9yPFQ+KHN0b3AgPSAoKSA9PiB7IH0pIHtcbiAgY29uc3QgcSA9IHtcbiAgICBbX3BlbmRpbmddOiBbXSBhcyBEZWZlcnJlZFByb21pc2U8SXRlcmF0b3JSZXN1bHQ8VD4+W10gfCBudWxsLFxuICAgIFtfaXRlbXNdOiBbXSBhcyBJdGVyYXRvclJlc3VsdDxUPltdIHwgbnVsbCxcblxuICAgIFtTeW1ib2wuYXN5bmNJdGVyYXRvcl0oKSB7XG4gICAgICByZXR1cm4gcSBhcyBBc3luY0l0ZXJhYmxlSXRlcmF0b3I8VD47XG4gICAgfSxcblxuICAgIG5leHQoKSB7XG4gICAgICBpZiAocVtfaXRlbXNdPy5sZW5ndGgpIHtcbiAgICAgICAgcmV0dXJuIFByb21pc2UucmVzb2x2ZShxW19pdGVtc10uc2hpZnQoKSEpO1xuICAgICAgfVxuXG4gICAgICBpZiAoIXFbX3BlbmRpbmddKVxuICAgICAgICByZXR1cm4gUHJvbWlzZS5yZXNvbHZlKHsgZG9uZTogdHJ1ZSBhcyBjb25zdCwgdmFsdWU6IHVuZGVmaW5lZCB9KTtcblxuICAgICAgY29uc3QgdmFsdWUgPSBkZWZlcnJlZDxJdGVyYXRvclJlc3VsdDxUPj4oKTtcbiAgICAgIC8vIFdlIGluc3RhbGwgYSBjYXRjaCBoYW5kbGVyIGFzIHRoZSBwcm9taXNlIG1pZ2h0IGxlZ2l0aW1hdGVseSByZWplY3QgYmVmb3JlIGFueXRoaW5nIHdhaXRzIGZvciBpdCxcbiAgICAgIC8vIGFuZCB0aGlzIHN1cHByZXNzZXMgdGhlIHVuY2F1Z2h0IGV4Y2VwdGlvbiB3YXJuaW5nLlxuICAgICAgdmFsdWUuY2F0Y2goZXggPT4geyB9KTtcbiAgICAgIHFbX3BlbmRpbmddLnVuc2hpZnQodmFsdWUpO1xuICAgICAgcmV0dXJuIHZhbHVlO1xuICAgIH0sXG5cbiAgICByZXR1cm4odj86IHVua25vd24pIHtcbiAgICAgIGNvbnN0IHZhbHVlID0geyBkb25lOiB0cnVlIGFzIGNvbnN0LCB2YWx1ZTogdW5kZWZpbmVkIH07XG4gICAgICBpZiAocVtfcGVuZGluZ10pIHtcbiAgICAgICAgdHJ5IHsgc3RvcCgpIH0gY2F0Y2ggKGV4KSB7IH1cbiAgICAgICAgd2hpbGUgKHFbX3BlbmRpbmddLmxlbmd0aClcbiAgICAgICAgICBxW19wZW5kaW5nXS5wb3AoKSEucmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgIHFbX2l0ZW1zXSA9IHFbX3BlbmRpbmddID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIHJldHVybiBQcm9taXNlLnJlc29sdmUodmFsdWUpO1xuICAgIH0sXG5cbiAgICB0aHJvdyguLi5hcmdzOiBhbnlbXSkge1xuICAgICAgY29uc3QgdmFsdWUgPSB7IGRvbmU6IHRydWUgYXMgY29uc3QsIHZhbHVlOiBhcmdzWzBdIH07XG4gICAgICBpZiAocVtfcGVuZGluZ10pIHtcbiAgICAgICAgdHJ5IHsgc3RvcCgpIH0gY2F0Y2ggKGV4KSB7IH1cbiAgICAgICAgd2hpbGUgKHFbX3BlbmRpbmddLmxlbmd0aClcbiAgICAgICAgICBxW19wZW5kaW5nXS5wb3AoKSEucmVqZWN0KHZhbHVlLnZhbHVlKTtcbiAgICAgICAgcVtfaXRlbXNdID0gcVtfcGVuZGluZ10gPSBudWxsO1xuICAgICAgfVxuICAgICAgcmV0dXJuIFByb21pc2UucmVzb2x2ZSh2YWx1ZSk7XG4gICAgfSxcblxuICAgIGdldCBsZW5ndGgoKSB7XG4gICAgICBpZiAoIXFbX2l0ZW1zXSkgcmV0dXJuIC0xOyAvLyBUaGUgcXVldWUgaGFzIG5vIGNvbnN1bWVycyBhbmQgaGFzIHRlcm1pbmF0ZWQuXG4gICAgICByZXR1cm4gcVtfaXRlbXNdLmxlbmd0aDtcbiAgICB9LFxuXG4gICAgcHVzaCh2YWx1ZTogVCkge1xuICAgICAgaWYgKCFxW19wZW5kaW5nXSlcbiAgICAgICAgcmV0dXJuIGZhbHNlO1xuXG4gICAgICBpZiAocVtfcGVuZGluZ10ubGVuZ3RoKSB7XG4gICAgICAgIHFbX3BlbmRpbmddLnBvcCgpIS5yZXNvbHZlKHsgZG9uZTogZmFsc2UsIHZhbHVlIH0pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgaWYgKCFxW19pdGVtc10pIHtcbiAgICAgICAgICBjb25zb2xlLmxvZygnRGlzY2FyZGluZyBxdWV1ZSBwdXNoIGFzIHRoZXJlIGFyZSBubyBjb25zdW1lcnMnKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBxW19pdGVtc10ucHVzaCh7IGRvbmU6IGZhbHNlLCB2YWx1ZSB9KVxuICAgICAgICB9XG4gICAgICB9XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG4gIH07XG4gIHJldHVybiB3aXRoSGVscGVycyhxKTtcbn1cblxuLyogSG93IHZhbHVlcyBwdXNoZWQgdG8gYSBkZWJvdW5jZWQgcXVldWUgYXJlIGhlbGQgd2hpbGUgbm8gY29uc3VtZXIgaXMgd2FpdGluZyBmb3IgdGhlbTpcbiAgICAnZGlzdGluY3QnIChkZWZhdWx0KTogZXZlcnkgdmFsdWUgbm90IGFscmVhZHkgaGVsZCBpcyBxdWV1ZWQsIHNvIGEgbGF0ZSBjb25zdW1lciByZWNlaXZlcyBlYWNoIG9mIHRoZW0gaW4gdHVyblxuICAgICdsYXRlc3QnOiBvbmx5IHRoZSBtb3N0IHJlY2VudGx5IHB1c2hlZCB2YWx1ZSBpcyBoZWxkLCBzbyBhIGxhdGUgY29uc3VtZXIgcmVjZWl2ZXMganVzdCB0aGUgY3VycmVudCB2YWx1ZVxuKi9cbmV4cG9ydCB0eXBlIEl0ZXJhYmxlQmFja2xvZyA9ICdkaXN0aW5jdCcgfCAnbGF0ZXN0JztcblxuY29uc3QgX2luZmxpZ2h0ID0gU3ltYm9sKCdpbmZsaWdodCcpO1xuY29uc3QgX3F1ZXVlZCA9IFN5bWJvbCgncXVldWVkJyk7XG5mdW5jdGlvbiBpbnRlcm5hbERlYm91bmNlUXVldWVJdGVyYXRhYmxlSXRlcmF0b3I8VD4oc3RvcCA9ICgpID0+IHsgfSwgYmFja2xvZzogSXRlcmFibGVCYWNrbG9nID0gJ2Rpc3RpbmN0Jykge1xuICBjb25zdCBxID0gaW50ZXJuYWxRdWV1ZUl0ZXJhdGFibGVJdGVyYXRvcjxUPihzdG9wKSBhcyBSZXR1cm5UeXBlPHR5cGVvZiBpbnRlcm5hbFF1ZXVlSXRlcmF0YWJsZUl0ZXJhdG9yPFQ+PiAmIHsgW19pbmZsaWdodF06IFNldDxUPiwgW19xdWV1ZWRdOiBTZXQ8VD4gfTtcbiAgcVtfaW5mbGlnaHRdID0gbmV3IFNldDxUPigpO1xuICAvLyBBbiBpbmRleCBvZiB0aGUgdmFsdWVzIGluIHFbX2l0ZW1zXSwgc28gZGUtZHVwbGljYXRpb24gZG9lc24ndCBuZWVkIHRvIHNjYW4gdGhlIHF1ZXVlLlxuICAvLyBOYU4gaXMgbmV2ZXIgYWRkZWQsIGFzIGBOYU4gIT09IE5hTmAsIHNvIE5hTnMgYXJlIG5ldmVyIGRlLWR1cGxpY2F0ZWQgKGFzIHdpdGggdGhlIG9yaWdpbmFsIGA9PT1gIHNjYW4pXG4gIHFbX3F1ZXVlZF0gPSBuZXcgU2V0PFQ+KCk7XG5cbiAgY29uc3QgbmV4dCA9IHEubmV4dDtcbiAgcS5uZXh0ID0gZnVuY3Rpb24gKCkge1xuICAgIGlmIChxW19pdGVtc10/Lmxlbmd0aClcbiAgICAgIHFbX3F1ZXVlZF0uZGVsZXRlKHFbX2l0ZW1zXVswXS52YWx1ZSk7XG4gICAgcmV0dXJuIG5leHQoKTtcbiAgfVxuXG4gIHEucHVzaCA9IGZ1bmN0aW9uICh2YWx1ZTogVCkge1xuICAgIGlmICghcVtfcGVuZGluZ10pXG4gICAgICByZXR1cm4gZmFsc2U7XG5cbiAgICAvLyBEZWJvdW5jZVxuICAgIGlmIChxW19pbmZsaWdodF0uaGFzKHZhbHVlKSlcbiAgICAgIHJldHVybiB0cnVlO1xuXG4gICAgaWYgKHFbX3BlbmRpbmddLmxlbmd0aCkge1xuICAgICAgcVtfaW5mbGlnaHRdLmFkZCh2YWx1ZSk7XG4gICAgICBjb25zdCBwID0gcVtfcGVuZGluZ10ucG9wKCkhO1xuICAgICAgcC5maW5hbGx5KCgpID0+IHFbX2luZmxpZ2h0XS5kZWxldGUodmFsdWUpKTtcbiAgICAgIHAucmVzb2x2ZSh7IGRvbmU6IGZhbHNlLCB2YWx1ZSB9KTtcbiAgICB9IGVsc2Uge1xuICAgICAgaWYgKCFxW19pdGVtc10pIHtcbiAgICAgICAgY29uc29sZS5sb2coJ0Rpc2NhcmRpbmcgcXVldWUgcHVzaCBhcyB0aGVyZSBhcmUgbm8gY29uc3VtZXJzJyk7XG4gICAgICB9IGVsc2UgaWYgKGJhY2tsb2cgPT09ICdsYXRlc3QnKSB7XG4gICAgICAgIHFbX2l0ZW1zXS5sZW5ndGggPSAwO1xuICAgICAgICBxW19xdWV1ZWRdLmNsZWFyKCk7XG4gICAgICAgIHFbX2l0ZW1zXS5wdXNoKHsgZG9uZTogZmFsc2UsIHZhbHVlIH0pO1xuICAgICAgICBpZiAodmFsdWUgPT09IHZhbHVlKSBxW19xdWV1ZWRdLmFkZCh2YWx1ZSk7XG4gICAgICB9IGVsc2UgaWYgKHZhbHVlICE9PSB2YWx1ZSB8fCAhcVtfcXVldWVkXS5oYXModmFsdWUpKSB7XG4gICAgICAgIHFbX2l0ZW1zXS5wdXNoKHsgZG9uZTogZmFsc2UsIHZhbHVlIH0pO1xuICAgICAgICBpZiAodmFsdWUgPT09IHZhbHVlKSBxW19xdWV1ZWRdLmFkZCh2YWx1ZSk7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiB0cnVlO1xuICB9XG4gIHJldHVybiBxO1xufVxuXG4vLyBSZS1leHBvcnQgdG8gaGlkZSB0aGUgaW50ZXJuYWxzXG5leHBvcnQgY29uc3QgcXVldWVJdGVyYXRhYmxlSXRlcmF0b3I6IDxUPihzdG9wPzogKCkgPT4gdm9pZCkgPT4gUXVldWVJdGVyYXRhYmxlSXRlcmF0b3I8VD4gPSBpbnRlcm5hbFF1ZXVlSXRlcmF0YWJsZUl0ZXJhdG9yO1xuZXhwb3J0IGNvbnN0IGRlYm91bmNlUXVldWVJdGVyYXRhYmxlSXRlcmF0b3I6IDxUPihzdG9wPzogKCkgPT4gdm9pZCwgYmFja2xvZz86IEl0ZXJhYmxlQmFja2xvZykgPT4gUXVldWVJdGVyYXRhYmxlSXRlcmF0b3I8VD4gPSBpbnRlcm5hbERlYm91bmNlUXVldWVJdGVyYXRhYmxlSXRlcmF0b3I7XG5cbmRlY2xhcmUgZ2xvYmFsIHtcbiAgaW50ZXJmYWNlIE9iamVjdENvbnN0cnVjdG9yIHtcbiAgICBkZWZpbmVQcm9wZXJ0aWVzPFQsIE0gZXh0ZW5kcyB7IFtLOiBzdHJpbmcgfCBzeW1ib2xdOiBUeXBlZFByb3BlcnR5RGVzY3JpcHRvcjxhbnk+IH0+KG86IFQsIHByb3BlcnRpZXM6IE0gJiBUaGlzVHlwZTxhbnk+KTogVCAmIHtcbiAgICAgIFtLIGluIGtleW9mIE1dOiBNW0tdIGV4dGVuZHMgVHlwZWRQcm9wZXJ0eURlc2NyaXB0b3I8aW5mZXIgVD4gPyBUIDogbmV2ZXJcbiAgICB9O1xuICB9XG59XG5cbi8qIERlZmluZSBhIFwiaXRlcmFibGUgcHJvcGVydHlcIiBvbiBgb2JqYC5cbiAgIFRoaXMgaXMgYSBwcm9wZXJ0eSB0aGF0IGhvbGRzIGEgYm94ZWQgKHdpdGhpbiBhbiBPYmplY3QoKSBjYWxsKSB2YWx1ZSwgYW5kIGlzIGFsc28gYW4gQXN5bmNJdGVyYWJsZUl0ZXJhdG9yLiB3aGljaFxuICAgeWllbGRzIHdoZW4gdGhlIHByb3BlcnR5IGlzIHNldC5cbiAgIFRoaXMgcm91dGluZSBjcmVhdGVzIHRoZSBnZXR0ZXIvc2V0dGVyIGZvciB0aGUgc3BlY2lmaWVkIHByb3BlcnR5LCBhbmQgbWFuYWdlcyB0aGUgYWFzc29jaWF0ZWQgYXN5bmMgaXRlcmF0b3IuXG4qL1xuXG5jb25zdCBfcHJveGllZEFzeW5jSXRlcmF0b3IgPSBTeW1ib2woJ19wcm94aWVkQXN5bmNJdGVyYXRvcicpO1xuZXhwb3J0IGZ1bmN0aW9uIGRlZmluZUl0ZXJhYmxlUHJvcGVydHk8VCBleHRlbmRzIG9iamVjdCwgY29uc3QgTiBleHRlbmRzIHN0cmluZyB8IHN5bWJvbCwgViBleHRlbmRzIEl0ZXJhYmxlUHJvcGVydHlWYWx1ZT4ob2JqOiBULCBuYW1lOiBOLCB2OiBWLCBiYWNrbG9nOiBJdGVyYWJsZUJhY2tsb2cgPSAnZGlzdGluY3QnLCBsYXRlc3RBc3NpZ25tZW50V2lucyA9IGZhbHNlKTogVCAmIEl0ZXJhYmxlUHJvcGVydGllczx7IFtrIGluIE5dOiBWIH0+IHtcbiAgLy8gVGhlIHF1ZXVlIG9mIGFzc2lnbmVkIHZhbHVlcywgYW5kIHRoZSBtdWx0aS1jb25zdW1lciBpdGVyYWJsZSB0aGF0IHJlYWRzIGl0LiBXZSBkb24ndCBjcmVhdGUgdGhlc2UgdW50aWxcbiAgLy8gYSB2YWx1ZSBpcyBhc3NpZ25lZCBvciBhIGNvbnN1bWVyIHN0YXJ0cyBpdGVyYXRpbmcuIFdoZW4gdGhlIGxhc3QgY29uc3VtZXIgbGVhdmVzLCBgbXVsdGlgIGNsb3NlcyB0aGUgcXVldWVcbiAgLy8gdG8gcmVsZWFzZSBpdCwgc28gd2UgY3JlYXRlIGEgbmV3IHBhaXIgZm9yIHRoZSBuZXh0IGFzc2lnbm1lbnQgb3IgY29uc3VtZXIuXG4gIGxldCBxdWV1ZTogUXVldWVJdGVyYXRhYmxlSXRlcmF0b3I8Vj4gfCB1bmRlZmluZWQ7XG4gIGxldCBjb25zdW1lcnM6IEFzeW5jRXh0cmFJdGVyYWJsZTxWPiB8IHVuZGVmaW5lZDtcbiAgZnVuY3Rpb24gc291cmNlKCkge1xuICAgIGlmICghcXVldWUgfHwgcXVldWUubGVuZ3RoIDwgMCAvKiBjbG9zZWQgKi8pIHtcbiAgICAgIHF1ZXVlID0gZGVib3VuY2VRdWV1ZUl0ZXJhdGFibGVJdGVyYXRvcjxWPih1bmRlZmluZWQsIGJhY2tsb2cpO1xuICAgICAgY29uc3VtZXJzID0gcXVldWUubXVsdGkoKTtcbiAgICB9XG4gICAgcmV0dXJuIGNvbnN1bWVycyE7XG4gIH1cbiAgY29uc3QgcHVzaCA9ICh2OiBWKSA9PiAoc291cmNlKCksIHF1ZXVlIS5wdXNoKHYpKTtcblxuICAvLyBUaGUgaGVscGVycyAobWFwLCBmaWx0ZXIuLi4pIG9ubHkgaW52b2tlIFtTeW1ib2wuYXN5bmNJdGVyYXRvcl0gd2hlbiB0aGV5IGFyZSB0aGVtc2VsdmVzIGl0ZXJhdGVkLFxuICAvLyBzbyBub3RoaW5nIGlzIGNyZWF0ZWQgYnkgYSBwcm9wZXJ0eSB0aGF0IGlzIG5ldmVyIGNvbnN1bWVkXG4gIGNvbnN0IGV4dHJhcyA9IHsgW1N5bWJvbC5hc3luY0l0ZXJhdG9yXSgpIHsgcmV0dXJuIHNvdXJjZSgpW1N5bWJvbC5hc3luY0l0ZXJhdG9yXSgpIH0gfSBhcyBBc3luY0V4dHJhSXRlcmFibGU8Vj4gJiB7IFtJdGVyYWJpbGl0eV0/OiAnc2hhbGxvdycgfTtcbiAgZXh0cmFLZXlzLmZvckVhY2goKGspID0+IC8vIEB0cy1pZ25vcmVcbiAgICBleHRyYXNba10gPSBhc3luY0V4dHJhc1trXSlcbiAgaWYgKHR5cGVvZiB2ID09PSAnb2JqZWN0JyAmJiB2ICYmIEl0ZXJhYmlsaXR5IGluIHYgJiYgdltJdGVyYWJpbGl0eV0gPT09ICdzaGFsbG93Jykge1xuICAgIGV4dHJhc1tJdGVyYWJpbGl0eV0gPSB2W0l0ZXJhYmlsaXR5XTtcbiAgfVxuXG4gIGxldCBhID0gYm94KHYsIGV4dHJhcyk7XG4gIGxldCBwaXBlZDogQXN5bmNJdGVyYWJsZTxWPiB8IHVuZGVmaW5lZCA9IHVuZGVmaW5lZDtcblxuICBPYmplY3QuZGVmaW5lUHJvcGVydHkob2JqLCBuYW1lLCB7XG4gICAgZ2V0KCk6IFYgeyByZXR1cm4gYSB9LFxuICAgIHNldCh2OiBWIHwgQXN5bmNFeHRyYUl0ZXJhYmxlPFY+KSB7XG4gICAgICBpZiAodiAhPT0gYSkge1xuICAgICAgICBpZiAoaXNBc3luY0l0ZXJhYmxlKHYpKSB7XG4gICAgICAgICAgLy8gQXNzaWduaW5nIG11bHRpcGxlIGFzeW5jIGl0ZXJhdG9ycyB0byBhIHNpbmdsZSBpdGVyYWJsZSBpcyBwcm9iYWJseSBhXG4gICAgICAgICAgLy8gYmFkIGlkZWEgZnJvbSBhIHJlYXNvbmluZyBwb2ludCBvZiB2aWV3LCBhbmQgbXVsdGlwbGUgaW1wbGVtZW50YXRpb25zXG4gICAgICAgICAgLy8gYXJlIHBvc3NpYmxlOlxuICAgICAgICAgIC8vICAqIG1lcmdlP1xuICAgICAgICAgIC8vICAqIGlnbm9yZSBzdWJzZXF1ZW50IGFzc2lnbm1lbnRzP1xuICAgICAgICAgIC8vICAqIHRlcm1pbmF0ZSB0aGUgZmlyc3QgdGhlbiBjb25zdW1lIHRoZSBzZWNvbmQ/XG4gICAgICAgICAgLy8gVGhlIHNvbHV0aW9uIGhlcmUgKG9uZSBvZiBtYW55IHBvc3NpYmlsaXRpZXMpIGlzIHRoZSBsZXR0ZXI6IG9ubHkgdG8gYWxsb3dcbiAgICAgICAgICAvLyBtb3N0IHJlY2VudCBhc3NpZ25tZW50IHRvIHdvcmssIHRlcm1pbmF0aW5nIGFueSBwcmVjZWVkaW5nIGl0ZXJhdG9yIHdoZW4gaXQgbmV4dFxuICAgICAgICAgIC8vIHlpZWxkcyBhbmQgZmluZHMgdGhpcyBjb25zdW1lciBoYXMgYmVlbiByZS1hc3NpZ25lZC5cblxuICAgICAgICAgIC8vIElmIHRoZSBpdGVyYXRvciBoYXMgYmVlbiByZWFzc2lnbmVkIHdpdGggbm8gY2hhbmdlLCBqdXN0IGlnbm9yZSBpdCwgYXMgd2UncmUgYWxyZWFkeSBjb25zdW1pbmcgaXRcbiAgICAgICAgICBpZiAocGlwZWQgPT09IHYpXG4gICAgICAgICAgICByZXR1cm47XG5cbiAgICAgICAgICBwaXBlZCA9IHYgYXMgQXN5bmNJdGVyYWJsZTxWPjtcbiAgICAgICAgICAvLyBXaXRoIGxhdGVzdEFzc2lnbm1lbnRXaW5zICgjNjQpLCB0aGlzIGFsc28gc3RvcHMgYSBzdHJlYW0gYXNzaWduZWQgdG8gdGhpcyBwcm9wZXJ0eSBhcyBhbiBhdHRyaWJ1dGVcbiAgICAgICAgICAvLyAodW5sZXNzIGl0J3MgYSB2YWx1ZSBmcm9tIHRoYXQgc3RyZWFtKVxuICAgICAgICAgIGNvbnN0IGZlZWQgPSBsYXRlc3RBc3NpZ25tZW50V2lucyAmJiAhaXNGZWVkaW5nKCkgPyB7IHNvdXJjZTogdiwgc3RvcCgpIHsgaWYgKHBpcGVkID09PSB2KSBwaXBlZCA9IHVuZGVmaW5lZCB9IH0gOiB1bmRlZmluZWQ7XG4gICAgICAgICAgaWYgKGZlZWQpIHN0YXJ0RmVlZChvYmosIG5hbWUsIGZlZWQpO1xuICAgICAgICAgIGxldCBzdGFjayA9IERFQlVHID8gbmV3IEVycm9yKCkgOiB1bmRlZmluZWQ7XG4gICAgICAgICAgaWYgKERFQlVHKVxuICAgICAgICAgICAgY29uc29sZS5pbmZvKG5ldyBFcnJvcihgSXRlcmFibGUgXCIke25hbWUudG9TdHJpbmcoKX1cIiBoYXMgYmVlbiBhc3NpZ25lZCB0byBjb25zdW1lIGFub3RoZXIgaXRlcmF0b3IuIERpZCB5b3UgbWVhbiB0byBkZWNsYXJlIGl0P2ApKTtcbiAgICAgICAgICBjb25zdW1lLmNhbGwodiBhcyBBc3luY0l0ZXJhYmxlPFY+LCB5ID0+IHtcbiAgICAgICAgICAgIGlmICh2ICE9PSBwaXBlZCkge1xuICAgICAgICAgICAgICAvLyBXZSdyZSBiZWluZyBwaXBlZCBmcm9tIHNvbWV0aGluZyBlbHNlLiBXZSB3YW50IHRvIHN0b3AgdGhhdCBvbmUgYW5kIGdldCBwaXBlZCBmcm9tIHRoaXMgb25lXG4gICAgICAgICAgICAgIHRocm93IG5ldyBFcnJvcihgUGlwZWQgaXRlcmFibGUgXCIke25hbWUudG9TdHJpbmcoKX1cIiBoYXMgYmVlbiByZXBsYWNlZCBieSBhbm90aGVyIGl0ZXJhdG9yYCwgeyBjYXVzZTogc3RhY2sgfSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBwdXNoKHk/LnZhbHVlT2YoKSBhcyBWKVxuICAgICAgICAgIH0pLmNhdGNoKGV4ID0+IGNvbnNvbGUuaW5mbyhleCkpXG4gICAgICAgICAgICAuZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICAgIGlmICh2ID09PSBwaXBlZCkgcGlwZWQgPSB1bmRlZmluZWQ7XG4gICAgICAgICAgICAgIGlmIChmZWVkKSBlbmRGZWVkKG9iaiwgbmFtZSwgZmVlZCk7XG4gICAgICAgICAgICB9KTtcblxuICAgICAgICAgIC8vIEVhcmx5IHJldHVybiBhcyB3ZSdyZSBnb2luZyB0byBwaXBlIHZhbHVlcyBpbiBsYXRlclxuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBpZiAobGF0ZXN0QXNzaWdubWVudFdpbnMpIHtcbiAgICAgICAgICAgIC8vIFN0b3AgYW55IHN0cmVhbSBmZWVkaW5nIHRoaXMgcHJvcGVydHksIHVubGVzcyB0aGlzIHZhbHVlIGlzIGZyb20gdGhhdCBzdHJlYW0gKCM2NClcbiAgICAgICAgICAgIGlmICghaXNGZWVkaW5nKCkpIHN0b3BGZWVkKG9iaiwgbmFtZSk7XG4gICAgICAgICAgfSBlbHNlIGlmIChwaXBlZCAmJiBERUJVRykge1xuICAgICAgICAgICAgY29uc29sZS5sb2coYEl0ZXJhYmxlIFwiJHtuYW1lLnRvU3RyaW5nKCl9XCIgaXMgYWxyZWFkeSBwaXBlZCBmcm9tIGFub3RoZXIgaXRlcmF0b3IsIGFuZCBtaWdodCBiZSBvdmVycndpdHRlbiBsYXRlcmApO1xuICAgICAgICAgIH1cbiAgICAgICAgICBhID0gYm94KHYsIGV4dHJhcyk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHB1c2godj8udmFsdWVPZigpIGFzIFYpO1xuICAgIH0sXG4gICAgZW51bWVyYWJsZTogdHJ1ZVxuICB9KTtcbiAgcmV0dXJuIG9iaiBhcyBhbnk7XG5cbiAgZnVuY3Rpb24gYm94PFY+KGE6IFYsIHBkczogQXN5bmNFeHRyYUl0ZXJhYmxlPFY+KTogViAmIEFzeW5jRXh0cmFJdGVyYWJsZTxWPiB7XG4gICAgaWYgKGEgPT09IG51bGwgfHwgYSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICByZXR1cm4gYXNzaWduSGlkZGVuKE9iamVjdC5jcmVhdGUobnVsbCwge1xuICAgICAgICB2YWx1ZU9mOiB7IHZhbHVlKCkgeyByZXR1cm4gYSB9LCB3cml0YWJsZTogdHJ1ZSwgY29uZmlndXJhYmxlOiB0cnVlIH0sXG4gICAgICAgIHRvSlNPTjogeyB2YWx1ZSgpIHsgcmV0dXJuIGEgfSwgd3JpdGFibGU6IHRydWUsIGNvbmZpZ3VyYWJsZTogdHJ1ZSB9XG4gICAgICB9KSwgcGRzKTtcbiAgICB9XG4gICAgc3dpdGNoICh0eXBlb2YgYSkge1xuICAgICAgY2FzZSAnYmlnaW50JzpcbiAgICAgIGNhc2UgJ2Jvb2xlYW4nOlxuICAgICAgY2FzZSAnbnVtYmVyJzpcbiAgICAgIGNhc2UgJ3N0cmluZyc6XG4gICAgICAgIC8vIEJveGVzIHR5cGVzLCBpbmNsdWRpbmcgQmlnSW50XG4gICAgICAgIHJldHVybiBhc3NpZ25IaWRkZW4oT2JqZWN0KGEpLCBPYmplY3QuYXNzaWduKHBkcywge1xuICAgICAgICAgIHRvSlNPTigpIHsgcmV0dXJuIGEudmFsdWVPZigpIH1cbiAgICAgICAgfSkpO1xuICAgICAgY2FzZSAnZnVuY3Rpb24nOlxuICAgICAgY2FzZSAnb2JqZWN0JzpcbiAgICAgICAgLy8gV2UgYm94IG9iamVjdHMgYnkgY3JlYXRpbmcgYSBQcm94eSBmb3IgdGhlIG9iamVjdCB0aGF0IHB1c2hlcyBvbiBnZXQvc2V0L2RlbGV0ZSwgYW5kIG1hcHMgdGhlIHN1cHBsaWVkIGFzeW5jIGl0ZXJhdG9yIHRvIHB1c2ggdGhlIHNwZWNpZmllZCBrZXlcbiAgICAgICAgLy8gVGhlIHByb3hpZXMgYXJlIHJlY3Vyc2l2ZSwgc28gdGhhdCBpZiBhbiBvYmplY3QgY29udGFpbnMgb2JqZWN0cywgdGhleSB0b28gYXJlIHByb3hpZWQuIE9iamVjdHMgY29udGFpbmluZyBwcmltaXRpdmVzIHJlbWFpbiBwcm94aWVkIHRvXG4gICAgICAgIC8vIGhhbmRsZSB0aGUgZ2V0L3NldC9zZWxldGUgaW4gcGxhY2Ugb2YgdGhlIHVzdWFsIHByaW1pdGl2ZSBib3hpbmcgdmlhIE9iamVjdChwcmltaXRpdmVWYWx1ZSlcbiAgICAgICAgLy8gQHRzLWlnbm9yZVxuICAgICAgICByZXR1cm4gYm94T2JqZWN0KGEsIHBkcyk7XG5cbiAgICB9XG4gICAgdGhyb3cgbmV3IFR5cGVFcnJvcignSXRlcmFibGUgcHJvcGVydGllcyBjYW5ub3QgYmUgb2YgdHlwZSBcIicgKyB0eXBlb2YgYSArICdcIicpO1xuICB9XG5cbiAgdHlwZSBXaXRoUGF0aCA9IHsgW19wcm94aWVkQXN5bmNJdGVyYXRvcl06IHsgYTogViwgcGF0aDogc3RyaW5nIHwgbnVsbCB9IH07XG4gIHR5cGUgUG9zc2libHlXaXRoUGF0aCA9IFYgfCBXaXRoUGF0aDtcbiAgZnVuY3Rpb24gaXNQcm94aWVkQXN5bmNJdGVyYXRvcihvOiBQb3NzaWJseVdpdGhQYXRoKTogbyBpcyBXaXRoUGF0aCB7XG4gICAgcmV0dXJuIGlzT2JqZWN0TGlrZShvKSAmJiBfcHJveGllZEFzeW5jSXRlcmF0b3IgaW4gbztcbiAgfVxuICBmdW5jdGlvbiBkZXN0cnVjdHVyZShvOiBhbnksIHBhdGg6IHN0cmluZykge1xuICAgIGNvbnN0IGZpZWxkcyA9IHBhdGguc3BsaXQoJy4nKS5zbGljZSgxKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGZpZWxkcy5sZW5ndGggJiYgKChvID0gbz8uW2ZpZWxkc1tpXV0pICE9PSB1bmRlZmluZWQpOyBpKyspO1xuICAgIHJldHVybiBvO1xuICB9XG4gIGZ1bmN0aW9uIGJveE9iamVjdChhOiBWLCBwZHM6IEFzeW5jRXh0cmFJdGVyYWJsZTxQb3NzaWJseVdpdGhQYXRoPikge1xuICAgIGxldCB3aXRoUGF0aDogQXN5bmNFeHRyYUl0ZXJhYmxlPFdpdGhQYXRoW3R5cGVvZiBfcHJveGllZEFzeW5jSXRlcmF0b3JdPjtcbiAgICBsZXQgd2l0aG91dFBhdGg6IEFzeW5jRXh0cmFJdGVyYWJsZTxWPjtcbiAgICByZXR1cm4gbmV3IFByb3h5KGEgYXMgb2JqZWN0LCBoYW5kbGVyKCkpIGFzIFYgJiBBc3luY0V4dHJhSXRlcmFibGU8Vj47XG5cbiAgICBmdW5jdGlvbiBoYW5kbGVyKHBhdGggPSAnJyk6IFByb3h5SGFuZGxlcjxvYmplY3Q+IHtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIC8vIEEgYm94ZWQgb2JqZWN0IGhhcyBpdHMgb3duIGtleXMsIGFuZCB0aGUga2V5cyBvZiBhbiBBc3luY0V4dHJhSXRlcmFibGVcbiAgICAgICAgaGFzKHRhcmdldCwga2V5KSB7XG4gICAgICAgICAgcmV0dXJuIGtleSA9PT0gX3Byb3hpZWRBc3luY0l0ZXJhdG9yIHx8IGtleSA9PT0gU3ltYm9sLnRvUHJpbWl0aXZlIHx8IGtleSBpbiB0YXJnZXQgfHwga2V5IGluIHBkcztcbiAgICAgICAgfSxcbiAgICAgICAgLy8gV2hlbiBhIGtleSBpcyBzZXQgaW4gdGhlIHRhcmdldCwgcHVzaCB0aGUgY2hhbmdlXG4gICAgICAgIHNldCh0YXJnZXQsIGtleSwgdmFsdWUsIHJlY2VpdmVyKSB7XG4gICAgICAgICAgaWYgKE9iamVjdC5oYXNPd24ocGRzLCBrZXkpKSB7XG4gICAgICAgICAgICB0aHJvdyBuZXcgRXJyb3IoYENhbm5vdCBzZXQgJHtuYW1lLnRvU3RyaW5nKCl9JHtwYXRofS4ke2tleS50b1N0cmluZygpfSBhcyBpdCBpcyBwYXJ0IG9mIGFzeW5jSXRlcmF0b3JgKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgaWYgKFJlZmxlY3QuZ2V0KHRhcmdldCwga2V5LCByZWNlaXZlcikgIT09IHZhbHVlKSB7XG4gICAgICAgICAgICBwdXNoKHsgW19wcm94aWVkQXN5bmNJdGVyYXRvcl06IHsgYSwgcGF0aCB9IH0gYXMgYW55KTtcbiAgICAgICAgICB9XG4gICAgICAgICAgcmV0dXJuIFJlZmxlY3Quc2V0KHRhcmdldCwga2V5LCB2YWx1ZSwgcmVjZWl2ZXIpO1xuICAgICAgICB9LFxuICAgICAgICBkZWxldGVQcm9wZXJ0eSh0YXJnZXQsIGtleSkge1xuICAgICAgICAgIGlmIChSZWZsZWN0LmRlbGV0ZVByb3BlcnR5KHRhcmdldCwga2V5KSkge1xuICAgICAgICAgICAgcHVzaCh7IFtfcHJveGllZEFzeW5jSXRlcmF0b3JdOiB7IGEsIHBhdGggfSB9IGFzIGFueSk7XG4gICAgICAgICAgICByZXR1cm4gdHJ1ZTtcbiAgICAgICAgICB9XG4gICAgICAgICAgcmV0dXJuIGZhbHNlO1xuICAgICAgICB9LFxuICAgICAgICAvLyBXaGVuIGdldHRpbmcgdGhlIHZhbHVlIG9mIGEgYm94ZWQgb2JqZWN0IG1lbWJlciwgcHJlZmVyIGFzeW5jRXh0cmFJdGVyYWJsZSBvdmVyIHRhcmdldCBrZXlzXG4gICAgICAgIGdldCh0YXJnZXQsIGtleSwgcmVjZWl2ZXIpIHtcbiAgICAgICAgICAvLyBJZiB0aGUga2V5IGlzIGFuIGFzeW5jRXh0cmFJdGVyYWJsZSBtZW1iZXIsIGNyZWF0ZSB0aGUgbWFwcGVkIHF1ZXVlIHRvIGdlbmVyYXRlIGl0XG4gICAgICAgICAgaWYgKE9iamVjdC5oYXNPd24ocGRzLCBrZXkpKSB7XG4gICAgICAgICAgICBpZiAoIXBhdGgubGVuZ3RoKSB7XG4gICAgICAgICAgICAgIHdpdGhvdXRQYXRoID8/PSBmaWx0ZXJNYXAocGRzLCBvID0+IGlzUHJveGllZEFzeW5jSXRlcmF0b3IobykgPyBvW19wcm94aWVkQXN5bmNJdGVyYXRvcl0uYSA6IG8pO1xuICAgICAgICAgICAgICByZXR1cm4gd2l0aG91dFBhdGhba2V5IGFzIGtleW9mIHR5cGVvZiBwZHNdO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgd2l0aFBhdGggPz89IGZpbHRlck1hcChwZHMsIG8gPT4gaXNQcm94aWVkQXN5bmNJdGVyYXRvcihvKSA/IG9bX3Byb3hpZWRBc3luY0l0ZXJhdG9yXSA6IHsgYTogbywgcGF0aDogbnVsbCB9KTtcblxuICAgICAgICAgICAgICBsZXQgYWkgPSBmaWx0ZXJNYXAod2l0aFBhdGgsIChvLCBwKSA9PiB7XG4gICAgICAgICAgICAgICAgY29uc3QgdiA9IGRlc3RydWN0dXJlKG8uYSwgcGF0aCk7XG4gICAgICAgICAgICAgICAgcmV0dXJuIHAgIT09IHYgfHwgby5wYXRoID09PSBudWxsIHx8IG8ucGF0aC5zdGFydHNXaXRoKHBhdGgpID8gdiA6IElnbm9yZTtcbiAgICAgICAgICAgICAgfSwgSWdub3JlLCBkZXN0cnVjdHVyZShhLCBwYXRoKSk7XG4gICAgICAgICAgICAgIHJldHVybiBhaVtrZXkgYXMga2V5b2YgdHlwZW9mIGFpXTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBJZiB0aGUga2V5IGlzIGEgdGFyZ2V0IHByb3BlcnR5LCBjcmVhdGUgdGhlIHByb3h5IHRvIGhhbmRsZSBpdFxuICAgICAgICAgIGlmIChrZXkgPT09ICd2YWx1ZU9mJyB8fCAoa2V5ID09PSAndG9KU09OJyAmJiAhKCd0b0pTT04nIGluIHRhcmdldCkpKVxuICAgICAgICAgICAgcmV0dXJuICgpID0+IGRlc3RydWN0dXJlKGEsIHBhdGgpO1xuICAgICAgICAgIGlmIChrZXkgPT09IFN5bWJvbC50b1ByaW1pdGl2ZSkge1xuICAgICAgICAgICAgLy8gU3BlY2lhbCBjYXNlLCBzaW5jZSBTeW1ib2wudG9QcmltaXRpdmUgaXMgaW4gaGEoKSwgd2UgbmVlZCB0byBpbXBsZW1lbnQgaXRcbiAgICAgICAgICAgIHJldHVybiBmdW5jdGlvbiAoaGludD86ICdzdHJpbmcnIHwgJ251bWJlcicgfCAnZGVmYXVsdCcpIHtcbiAgICAgICAgICAgICAgaWYgKFJlZmxlY3QuaGFzKHRhcmdldCwga2V5KSlcbiAgICAgICAgICAgICAgICByZXR1cm4gUmVmbGVjdC5nZXQodGFyZ2V0LCBrZXksIHRhcmdldCkuY2FsbCh0YXJnZXQsIGhpbnQpO1xuICAgICAgICAgICAgICBpZiAoaGludCA9PT0gJ3N0cmluZycpIHJldHVybiB0YXJnZXQudG9TdHJpbmcoKTtcbiAgICAgICAgICAgICAgaWYgKGhpbnQgPT09ICdudW1iZXInKSByZXR1cm4gTnVtYmVyKHRhcmdldCk7XG4gICAgICAgICAgICAgIHJldHVybiB0YXJnZXQudmFsdWVPZigpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgICBpZiAodHlwZW9mIGtleSA9PT0gJ3N0cmluZycpIHtcbiAgICAgICAgICAgIGlmICgoIShrZXkgaW4gdGFyZ2V0KSB8fCBPYmplY3QuaGFzT3duKHRhcmdldCwga2V5KSkgJiYgIShJdGVyYWJpbGl0eSBpbiB0YXJnZXQgJiYgdGFyZ2V0W0l0ZXJhYmlsaXR5XSA9PT0gJ3NoYWxsb3cnKSkge1xuICAgICAgICAgICAgICBjb25zdCBmaWVsZCA9IFJlZmxlY3QuZ2V0KHRhcmdldCwga2V5LCByZWNlaXZlcik7XG4gICAgICAgICAgICAgIHJldHVybiAodHlwZW9mIGZpZWxkID09PSAnZnVuY3Rpb24nKSB8fCBpc0FzeW5jSXRlcihmaWVsZClcbiAgICAgICAgICAgICAgICA/IGZpZWxkXG4gICAgICAgICAgICAgICAgOiBuZXcgUHJveHkoT2JqZWN0KGZpZWxkKSwgaGFuZGxlcihwYXRoICsgJy4nICsga2V5KSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICAgIC8vIFRoaXMgaXMgYSBzeW1ib2xpYyBlbnRyeSwgb3IgYSBwcm90b3R5cGljYWwgdmFsdWUgKHNpbmNlIGl0J3MgaW4gdGhlIHRhcmdldCwgYnV0IG5vdCBhIHRhcmdldCBwcm9wZXJ0eSlcbiAgICAgICAgICByZXR1cm4gUmVmbGVjdC5nZXQodGFyZ2V0LCBrZXksIHJlY2VpdmVyKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxufVxuXG4vKlxuICBFeHRlbnNpb25zIHRvIHRoZSBBc3luY0l0ZXJhYmxlOlxuKi9cbi8vY29uc3QgZm9yZXZlciA9IG5ldyBQcm9taXNlPGFueT4oKCkgPT4geyB9KTtcblxuLyogTWVyZ2UgYXN5bmNJdGVyYWJsZXMgaW50byBhIHNpbmdsZSBhc3luY0l0ZXJhYmxlICovXG5cbi8qIFRTIGhhY2sgdG8gZXhwb3NlIHRoZSByZXR1cm4gQXN5bmNHZW5lcmF0b3IgYSBnZW5lcmF0b3Igb2YgdGhlIHVuaW9uIG9mIHRoZSBtZXJnZWQgdHlwZXMgKi9cbnR5cGUgQ29sbGFwc2VJdGVyYWJsZVR5cGU8VD4gPSBUW10gZXh0ZW5kcyBQYXJ0aWFsPEFzeW5jSXRlcmFibGU8aW5mZXIgVT4+W10gPyBVIDogbmV2ZXI7XG50eXBlIENvbGxhcHNlSXRlcmFibGVUeXBlczxUPiA9IEFzeW5jSXRlcmFibGU8Q29sbGFwc2VJdGVyYWJsZVR5cGU8VD4+O1xuXG4vKiBBIGtleWVkIHNldCBvZiBwcm9taXNlcywgZnJvbSB3aGljaCB0aGUgbmV4dCBzZXR0bGVkIGVudHJ5IGNhbiBiZSB0YWtlbi4gSXQgcmVwbGFjZXMgcmVwZWF0ZWRseSBjYWxsaW5nXG4gIGBQcm9taXNlLnJhY2UobWFwLnZhbHVlcygpKWAsIHdoaWNoIGF0dGFjaGVzIGEgbmV3IHJlYWN0aW9uIHRvIGV2ZXJ5IHBlbmRpbmcgcHJvbWlzZSBvbiBldmVyeSBjYWxsLCBzb1xuICBhIHByb21pc2UgdGhhdCBzdGF5cyBwZW5kaW5nIHdoaWxlIG90aGVycyBzZXR0bGUgYWNjdW11bGF0ZXMgcmVhY3Rpb25zIChhbmQgbWVtb3J5KSB3aXRob3V0IGxpbWl0LlxuICBIZXJlIGVhY2ggcHJvbWlzZSBoYXMgZXhhY3RseSBvbmUgcmVhY3Rpb24uIEVudHJpZXMgc2V0dGxlIGluIHRoZSBvcmRlciB0aGV5IHNldHRsZWQsIGFuZCBhbiBlbnRyeVxuICB0aGF0IGlzIGRlbGV0ZWQgb3IgcmVwbGFjZWQgYmVmb3JlIGl0IGlzIHRha2VuIGlzIG5ldmVyIHJldHVybmVkLlxuKi9cbmZ1bmN0aW9uIHNldHRsZWRRdWV1ZTxLLCBUPigpIHtcbiAgY29uc3QgcGVuZGluZyA9IG5ldyBNYXA8SywgUHJvbWlzZUxpa2U8VD4+KCk7XG4gIGNvbnN0IHNldHRsZWQ6IHsga2V5OiBLLCBwcm9taXNlOiBQcm9taXNlTGlrZTxUPiwgb2s6IGJvb2xlYW4sIHZhbHVlOiBhbnkgfVtdID0gW107XG4gIGxldCB3YWtlOiBEZWZlcnJlZFByb21pc2U8dm9pZD4gfCB1bmRlZmluZWQ7XG5cbiAgZnVuY3Rpb24gc2V0dGxlKGtleTogSywgcHJvbWlzZTogUHJvbWlzZUxpa2U8VD4sIG9rOiBib29sZWFuLCB2YWx1ZTogYW55KSB7XG4gICAgaWYgKHBlbmRpbmcuZ2V0KGtleSkgPT09IHByb21pc2UpIHtcbiAgICAgIHNldHRsZWQucHVzaCh7IGtleSwgcHJvbWlzZSwgb2ssIHZhbHVlIH0pO1xuICAgICAgY29uc3QgdyA9IHdha2U7XG4gICAgICB3YWtlID0gdW5kZWZpbmVkO1xuICAgICAgdz8ucmVzb2x2ZSgpO1xuICAgIH1cbiAgfVxuXG4gIC8vIFJlc29sdmUgd2l0aCB0aGUgbmV4dCBlbnRyeSB0byBzZXR0bGUsIG9yIHJlamVjdCBpZiBpdCByZWplY3RlZCwgYXMgUHJvbWlzZS5yYWNlKCkgd291bGRcbiAgZnVuY3Rpb24gbmV4dCgpOiBQcm9taXNlPHsga2V5OiBLLCB2YWx1ZTogVCB9PiB7XG4gICAgd2hpbGUgKHNldHRsZWQubGVuZ3RoKSB7XG4gICAgICBjb25zdCBzID0gc2V0dGxlZC5zaGlmdCgpITtcbiAgICAgIGlmIChwZW5kaW5nLmdldChzLmtleSkgPT09IHMucHJvbWlzZSlcbiAgICAgICAgcmV0dXJuIHMub2sgPyBQcm9taXNlLnJlc29sdmUoeyBrZXk6IHMua2V5LCB2YWx1ZTogcy52YWx1ZSB9KSA6IFByb21pc2UucmVqZWN0KHMudmFsdWUpO1xuICAgIH1cbiAgICB3YWtlID8/PSBkZWZlcnJlZDx2b2lkPigpO1xuICAgIHJldHVybiB3YWtlLnRoZW4obmV4dCk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIG5leHQsXG4gICAgZ2V0IHNpemUoKSB7IHJldHVybiBwZW5kaW5nLnNpemUgfSxcbiAgICBoYXMoa2V5OiBLKSB7IHJldHVybiBwZW5kaW5nLmhhcyhrZXkpIH0sXG4gICAgZGVsZXRlKGtleTogSykgeyByZXR1cm4gcGVuZGluZy5kZWxldGUoa2V5KSB9LFxuICAgIHNldChrZXk6IEssIHByb21pc2U6IFByb21pc2VMaWtlPFQ+KSB7XG4gICAgICBwZW5kaW5nLnNldChrZXksIHByb21pc2UpO1xuICAgICAgcHJvbWlzZS50aGVuKHYgPT4gc2V0dGxlKGtleSwgcHJvbWlzZSwgdHJ1ZSwgdiksIHggPT4gc2V0dGxlKGtleSwgcHJvbWlzZSwgZmFsc2UsIHgpKTtcbiAgICB9XG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IG1lcmdlID0gPEEgZXh0ZW5kcyBQYXJ0aWFsPEFzeW5jSXRlcmFibGU8VFlpZWxkPiB8IEFzeW5jSXRlcmF0b3I8VFlpZWxkLCBUUmV0dXJuLCBUTmV4dD4+W10sIFRZaWVsZCwgVFJldHVybiwgVE5leHQ+KC4uLmFpOiBBKSA9PiB7XG4gIGNvbnN0IGl0ID0gbmV3IE1hcDxudW1iZXIsICh1bmRlZmluZWQgfCBBc3luY0l0ZXJhdG9yPGFueT4pPigpO1xuICBjb25zdCBwcm9taXNlcyA9IHNldHRsZWRRdWV1ZTxudW1iZXIsIEl0ZXJhdG9yUmVzdWx0PGFueT4+KCk7XG5cbiAgbGV0IGluaXQgPSAoKSA9PiB7XG4gICAgaW5pdCA9ICgpID0+IHsgfVxuICAgIGZvciAobGV0IG4gPSAwOyBuIDwgYWkubGVuZ3RoOyBuKyspIHtcbiAgICAgIGNvbnN0IGEgPSBhaVtuXSBhcyBBc3luY0l0ZXJhYmxlPFRZaWVsZD4gfCBBc3luY0l0ZXJhdG9yPFRZaWVsZCwgVFJldHVybiwgVE5leHQ+O1xuICAgICAgY29uc3QgaXRlciA9IFN5bWJvbC5hc3luY0l0ZXJhdG9yIGluIGEgPyBhW1N5bWJvbC5hc3luY0l0ZXJhdG9yXSgpIDogYSBhcyBBc3luY0l0ZXJhdG9yPGFueT47XG4gICAgICBpdC5zZXQobiwgaXRlcik7XG4gICAgICBwcm9taXNlcy5zZXQobiwgaXRlci5uZXh0KCkpO1xuICAgIH1cbiAgfVxuXG4gIGNvbnN0IHJlc3VsdHM6IChUWWllbGQgfCBUUmV0dXJuKVtdID0gbmV3IEFycmF5KGFpLmxlbmd0aCk7XG5cbiAgY29uc3QgbWVyZ2VkOiBBc3luY0l0ZXJhYmxlPEFbbnVtYmVyXT4gPSB7XG4gICAgW1N5bWJvbC5hc3luY0l0ZXJhdG9yXSgpIHtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIF9fcHJvdG9fXzogbWVyZ2VkLFxuICAgICAgICBuZXh0KCkge1xuICAgICAgICAgIGluaXQoKTtcbiAgICAgICAgICByZXR1cm4gcHJvbWlzZXMuc2l6ZVxuICAgICAgICAgICAgPyBwcm9taXNlcy5uZXh0KCkudGhlbigoeyBrZXksIHZhbHVlOiByZXN1bHQgfSkgPT4ge1xuICAgICAgICAgICAgICBpZiAocmVzdWx0LmRvbmUpIHtcbiAgICAgICAgICAgICAgICBwcm9taXNlcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgICAgICBpdC5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgICAgICByZXN1bHRzW2tleV0gPSByZXN1bHQudmFsdWU7XG4gICAgICAgICAgICAgICAgcmV0dXJuIHRoaXMubmV4dCgpO1xuICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgIHByb21pc2VzLnNldChrZXksXG4gICAgICAgICAgICAgICAgICBpdC5oYXMoa2V5KVxuICAgICAgICAgICAgICAgICAgICA/IFByb21pc2UucmVzb2x2ZShpdC5nZXQoa2V5KSEubmV4dCgpKS5jYXRjaChleCA9PiAoeyBkb25lOiB0cnVlLCB2YWx1ZTogZXggfSkpXG4gICAgICAgICAgICAgICAgICAgIDogUHJvbWlzZS5yZXNvbHZlKHsgZG9uZTogdHJ1ZSwgdmFsdWU6IHVuZGVmaW5lZCB9KSlcbiAgICAgICAgICAgICAgICByZXR1cm4gcmVzdWx0O1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9KS5jYXRjaChleCA9PiB7XG4gICAgICAgICAgICAgIC8vIGBleGAgaXMgdGhlIHVuZGVybHlpbmcgYXN5bmMgaXRlcmF0aW9uIGV4Y2VwdGlvblxuICAgICAgICAgICAgICByZXR1cm4gdGhpcy50aHJvdyEoZXgpIC8vID8/IFByb21pc2UucmVqZWN0KHsgZG9uZTogdHJ1ZSBhcyBjb25zdCwgdmFsdWU6IG5ldyBFcnJvcihcIkl0ZXJhdG9yIG1lcmdlIGV4Y2VwdGlvblwiKSB9KTtcbiAgICAgICAgICAgIH0pXG4gICAgICAgICAgICA6IFByb21pc2UucmVzb2x2ZSh7IGRvbmU6IHRydWUgYXMgY29uc3QsIHZhbHVlOiByZXN1bHRzIH0pO1xuICAgICAgICB9LFxuICAgICAgICBhc3luYyByZXR1cm4ocikge1xuICAgICAgICAgIGZvciAoY29uc3Qga2V5IG9mIGl0LmtleXMoKSkge1xuICAgICAgICAgICAgaWYgKHByb21pc2VzLmhhcyhrZXkpKSB7XG4gICAgICAgICAgICAgIHByb21pc2VzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgICByZXN1bHRzW2tleV0gPSBhd2FpdCBpdC5nZXQoa2V5KT8ucmV0dXJuPy4oeyBkb25lOiB0cnVlLCB2YWx1ZTogciB9KS50aGVuKHYgPT4gdi52YWx1ZSwgZXggPT4gZXgpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgICByZXR1cm4geyBkb25lOiB0cnVlLCB2YWx1ZTogcmVzdWx0cyB9O1xuICAgICAgICB9LFxuICAgICAgICBhc3luYyB0aHJvdyhleDogYW55KSB7XG4gICAgICAgICAgZm9yIChjb25zdCBrZXkgb2YgaXQua2V5cygpKSB7XG4gICAgICAgICAgICBpZiAocHJvbWlzZXMuaGFzKGtleSkpIHtcbiAgICAgICAgICAgICAgcHJvbWlzZXMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICAgIHJlc3VsdHNba2V5XSA9IGF3YWl0IGl0LmdldChrZXkpPy50aHJvdz8uKGV4KS50aGVuKHYgPT4gdi52YWx1ZSwgZXggPT4gZXgpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgICAvLyBCZWNhdXNlIHdlJ3ZlIHBhc3NlZCB0aGUgZXhjZXB0aW9uIG9uIHRvIGFsbCB0aGUgc291cmNlcywgd2UncmUgbm93IGRvbmVcbiAgICAgICAgICByZXR1cm4geyBkb25lOiB0cnVlLCB2YWx1ZTogcmVzdWx0cyB9O1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9O1xuICByZXR1cm4gd2l0aEhlbHBlcnMobWVyZ2VkIGFzIHVua25vd24gYXMgQ29sbGFwc2VJdGVyYWJsZVR5cGVzPEFbbnVtYmVyXT4pO1xufVxuXG50eXBlIENvbWJpbmVkSXRlcmFibGUgPSB7IFtrOiBzdHJpbmcgfCBudW1iZXIgfCBzeW1ib2xdOiBQYXJ0aWFsSXRlcmFibGUgfTtcbnR5cGUgQ29tYmluZWRJdGVyYWJsZVR5cGU8UyBleHRlbmRzIENvbWJpbmVkSXRlcmFibGU+ID0ge1xuICBbSyBpbiBrZXlvZiBTXT86IFNbS10gZXh0ZW5kcyBQYXJ0aWFsSXRlcmFibGU8aW5mZXIgVD4gPyBUIDogbmV2ZXJcbn07XG50eXBlIFJlcXVpcmVkQ29tYmluZWRJdGVyYWJsZVJlc3VsdDxTIGV4dGVuZHMgQ29tYmluZWRJdGVyYWJsZT4gPSBBc3luY0V4dHJhSXRlcmFibGU8e1xuICBbSyBpbiBrZXlvZiBTXTogU1tLXSBleHRlbmRzIFBhcnRpYWxJdGVyYWJsZTxpbmZlciBUPiA/IFQgOiBuZXZlclxufT47XG50eXBlIFBhcnRpYWxDb21iaW5lZEl0ZXJhYmxlUmVzdWx0PFMgZXh0ZW5kcyBDb21iaW5lZEl0ZXJhYmxlPiA9IEFzeW5jRXh0cmFJdGVyYWJsZTx7XG4gIFtLIGluIGtleW9mIFNdPzogU1tLXSBleHRlbmRzIFBhcnRpYWxJdGVyYWJsZTxpbmZlciBUPiA/IFQgOiBuZXZlclxufT47XG5leHBvcnQgaW50ZXJmYWNlIENvbWJpbmVPcHRpb25zPFMgZXh0ZW5kcyBDb21iaW5lZEl0ZXJhYmxlPiB7XG4gIGlnbm9yZVBhcnRpYWw/OiBib29sZWFuOyAvLyBTZXQgdG8gYXZvaWQgeWllbGRpbmcgaWYgc29tZSBzb3VyY2VzIGFyZSBhYnNlbnRcbiAgaW5pdGlhbGx5PzogQ29tYmluZWRJdGVyYWJsZVR5cGU8Uz47IC8vIG9wdGlvbmFsIGluaXRpYWwgdmFsdWVzIGZvciBpbmRpdmlkdWFsIGZpZWxkc1xufVxudHlwZSBDb21iaW5lZEl0ZXJhYmxlUmVzdWx0PFMgZXh0ZW5kcyBDb21iaW5lZEl0ZXJhYmxlLCBPIGV4dGVuZHMgQ29tYmluZU9wdGlvbnM8Uz4+ID0gdHJ1ZSBleHRlbmRzIE9bJ2lnbm9yZVBhcnRpYWwnXSA/IFJlcXVpcmVkQ29tYmluZWRJdGVyYWJsZVJlc3VsdDxTPiA6IFBhcnRpYWxDb21iaW5lZEl0ZXJhYmxlUmVzdWx0PFM+XG5cbmV4cG9ydCBjb25zdCBjb21iaW5lID0gPFMgZXh0ZW5kcyBDb21iaW5lZEl0ZXJhYmxlLCBPIGV4dGVuZHMgQ29tYmluZU9wdGlvbnM8Uz4+KHNyYzogUywgb3B0cyA9IHt9IGFzIE8pOiBDb21iaW5lZEl0ZXJhYmxlUmVzdWx0PFMsTz4gPT4ge1xuICBjb25zdCBhY2N1bXVsYXRlZDogQ29tYmluZWRJdGVyYWJsZVR5cGU8Uz4gPSBvcHRzLmluaXRpYWxseSA/IG9wdHMuaW5pdGlhbGx5IDoge307XG4gIGNvbnN0IHNpID0gbmV3IE1hcDxzdHJpbmcgfCBudW1iZXIgfCBzeW1ib2wsIEFzeW5jSXRlcmF0b3I8YW55Pj4oKTtcbiAgbGV0IHBjOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXR0bGVkUXVldWU8c3RyaW5nIHwgbnVtYmVyIHwgc3ltYm9sLCBJdGVyYXRvclJlc3VsdDxhbnk+Pj47IC8vIEluaXRpYWxpemVkIGxhemlseVxuICBjb25zdCBjaSA9IHtcbiAgICBbU3ltYm9sLmFzeW5jSXRlcmF0b3JdKCkge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgX19wcm90b19fOiBjaSxcbiAgICAgICAgbmV4dCgpOiBQcm9taXNlPEl0ZXJhdG9yUmVzdWx0PENvbWJpbmVkSXRlcmFibGVUeXBlPFM+Pj4ge1xuICAgICAgICAgIGlmIChwYyA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICAgICAgICBwYyA9IHNldHRsZWRRdWV1ZSgpO1xuICAgICAgICAgICAgZm9yIChjb25zdCBbaywgc2l0XSBvZiBPYmplY3QuZW50cmllcyhzcmMpKSB7XG4gICAgICAgICAgICAgIGNvbnN0IHNvdXJjZSA9IHNpdFtTeW1ib2wuYXN5bmNJdGVyYXRvcl0hKCk7XG4gICAgICAgICAgICAgIHNpLnNldChrLCBzb3VyY2UpO1xuICAgICAgICAgICAgICBwYy5zZXQoaywgc291cmNlLm5leHQoKSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgcmV0dXJuIChmdW5jdGlvbiBzdGVwKCk6IFByb21pc2U8SXRlcmF0b3JSZXN1bHQ8Q29tYmluZWRJdGVyYWJsZVR5cGU8Uz4+PiB7XG4gICAgICAgICAgICByZXR1cm4gcGMubmV4dCgpLnRoZW4oKHsga2V5OiBrLCB2YWx1ZTogaXIgfSkgPT4ge1xuICAgICAgICAgICAgICBpZiAoaXIuZG9uZSkge1xuICAgICAgICAgICAgICAgIHBjLmRlbGV0ZShrKTtcbiAgICAgICAgICAgICAgICBzaS5kZWxldGUoayk7XG4gICAgICAgICAgICAgICAgaWYgKCFwYy5zaXplKVxuICAgICAgICAgICAgICAgICAgcmV0dXJuIHsgZG9uZTogdHJ1ZSwgdmFsdWU6IHVuZGVmaW5lZCB9O1xuICAgICAgICAgICAgICAgIHJldHVybiBzdGVwKCk7XG4gICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgYWNjdW11bGF0ZWRbayBhcyBrZXlvZiB0eXBlb2YgYWNjdW11bGF0ZWRdID0gaXIudmFsdWU7XG4gICAgICAgICAgICAgICAgcGMuc2V0KGssIHNpLmdldChrKSEubmV4dCgpKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICBpZiAob3B0cy5pZ25vcmVQYXJ0aWFsKSB7XG4gICAgICAgICAgICAgICAgaWYgKE9iamVjdC5rZXlzKGFjY3VtdWxhdGVkKS5sZW5ndGggPCBPYmplY3Qua2V5cyhzcmMpLmxlbmd0aClcbiAgICAgICAgICAgICAgICAgIHJldHVybiBzdGVwKCk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgcmV0dXJuIHsgZG9uZTogZmFsc2UsIHZhbHVlOiBhY2N1bXVsYXRlZCB9O1xuICAgICAgICAgICAgfSlcbiAgICAgICAgICB9KSgpO1xuICAgICAgICB9LFxuICAgICAgICByZXR1cm4odj86IGFueSkge1xuICAgICAgICAgIGZvciAoY29uc3QgYWkgb2Ygc2kudmFsdWVzKCkpIHtcbiAgICAgICAgICAgIGFpLnJldHVybj8uKHYpXG4gICAgICAgICAgfTtcbiAgICAgICAgICByZXR1cm4gUHJvbWlzZS5yZXNvbHZlKHsgZG9uZTogdHJ1ZSwgdmFsdWU6IHYgfSk7XG4gICAgICAgIH0sXG4gICAgICAgIHRocm93KGV4OiBhbnkpIHtcbiAgICAgICAgICBmb3IgKGNvbnN0IGFpIG9mIHNpLnZhbHVlcygpKVxuICAgICAgICAgICAgYWkudGhyb3c/LihleClcbiAgICAgICAgICByZXR1cm4gUHJvbWlzZS5yZXNvbHZlKHsgZG9uZTogdHJ1ZSwgdmFsdWU6IGV4IH0pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9O1xuICByZXR1cm4gd2l0aEhlbHBlcnMoY2kpO1xufVxuXG5cbi8qIEJ5IGRlZmF1bHQsIHRoZSBoZWxwZXJzIGFyZSBhZGRlZCB0byBlYWNoIGFzeW5jIGl0ZXJhYmxlIHRoZSBsaWJyYXJ5IGNyZWF0ZXMgYXMgb3duLCBub24tZW51bWVyYWJsZVxuICBwcm9wZXJ0aWVzLCBleGFjdGx5IGFzIGBpdGVyYWJsZUhlbHBlcnMoKWAgZG9lcyBmb3IgYW55IG90aGVyIG9iamVjdC4gQ2FsbGluZyBgaW5oZXJpdEhlbHBlcnModHJ1ZSlgIG1ha2VzXG4gIHRoZSBpdGVyYWJsZXMgc3Vic2VxdWVudGx5IGNyZWF0ZWQgYnkgdGhlIGxpYnJhcnkgKGJ5IHRoZSBoZWxwZXJzLCBtZXJnZSwgY29tYmluZSBhbmQgdGhlIHF1ZXVlcykgaW5oZXJpdFxuICB0aGUgaGVscGVycyBmcm9tIGEgc2hhcmVkIHByb3RvdHlwZSBpbnN0ZWFkLiBUaGlzIGlzIHF1aWNrZXIgdG8gY3JlYXRlLCBidXQgaXMgdmlzaWJsZSB0byBjb2RlIHRoYXQgaW5zcGVjdHNcbiAgb2JqZWN0cyAoZWcuIGBPYmplY3QuZ2V0T3duUHJvcGVydHlOYW1lcygpYCwgYE9iamVjdC5oYXNPd24oKWAsIGBPYmplY3QuZ2V0UHJvdG90eXBlT2YoKWApLlxuICBgaXRlcmFibGVIZWxwZXJzKClgIGFsd2F5cyBhZGRzIG93biBwcm9wZXJ0aWVzLCBzbyBpdCBjYW4gc3RpbGwgYXVnbWVudCBhbnkgb2JqZWN0IHRoYXQgaW1wbGVtZW50cyB0aGVcbiAgQXN5bmNJdGVyYWJsZSBpbnRlcmZhY2UuIEJveGVkIHZhbHVlcyBvZiBpdGVyYWJsZSBwcm9wZXJ0aWVzIGFyZSB1bmFmZmVjdGVkOiBnaXZpbmcgZWFjaCBwcm9wZXJ0eSBpdHMgb3duXG4gIHByb3RvdHlwZSBtYWRlIHJlYWRpbmcgdGhlbSAodGhlIG1vc3QgZnJlcXVlbnQgb3BlcmF0aW9uKSB1cCB0byAyLjd4IHNsb3dlciBpbiBWOC5cbiovXG5sZXQgaGVscGVyc0luaGVyaXRlZCA9IGZhbHNlO1xubGV0IGhlbHBlcnNQcm90b3R5cGU6IEFzeW5jSXRlcmFibGVIZWxwZXJzIHwgdW5kZWZpbmVkO1xuZXhwb3J0IGZ1bmN0aW9uIGluaGVyaXRIZWxwZXJzKGluaGVyaXQ6IGJvb2xlYW4pIHtcbiAgaGVscGVyc0luaGVyaXRlZCA9IGluaGVyaXQ7XG59XG5cbi8vIEF0dGFjaCB0aGUgaGVscGVycyB0byBhbiBBc3luY0l0ZXJhYmxlIGNyZWF0ZWQgYnkgdGhpcyBsaWJyYXJ5XG5mdW5jdGlvbiB3aXRoSGVscGVyczxBIGV4dGVuZHMgQXN5bmNJdGVyYWJsZTxhbnk+PihhaTogQSk6IEEgJiBBc3luY0V4dHJhSXRlcmFibGU8QSBleHRlbmRzIEFzeW5jSXRlcmFibGU8aW5mZXIgVD4gPyBUIDogdW5rbm93bj4ge1xuICBpZiAoIWhlbHBlcnNJbmhlcml0ZWQpXG4gICAgcmV0dXJuIGl0ZXJhYmxlSGVscGVycyhhaSk7XG5cbiAgY29uc3QgcHJvdG8gPSBoZWxwZXJzUHJvdG90eXBlID8/PSBhc3NpZ25IaWRkZW4oT2JqZWN0LmNyZWF0ZShPYmplY3QucHJvdG90eXBlKSwgYXN5bmNFeHRyYXMpO1xuICBPYmplY3Quc2V0UHJvdG90eXBlT2YoYWksIHByb3RvKTtcbiAgaWYgKERFQlVHICYmICEoaXRlcmF0b3JDYWxsU2l0ZSBpbiBhaSkpIE9iamVjdC5kZWZpbmVQcm9wZXJ0eShhaSwgaXRlcmF0b3JDYWxsU2l0ZSwgeyB2YWx1ZTogbmV3IEVycm9yKCkuc3RhY2sgfSk7XG4gIHJldHVybiBhaSBhcyBBIGV4dGVuZHMgQXN5bmNJdGVyYWJsZTxpbmZlciBUPiA/IEFzeW5jRXh0cmFJdGVyYWJsZTxUPiAmIEEgOiBuZXZlcjtcbn1cblxuZnVuY3Rpb24gaXNFeHRyYUl0ZXJhYmxlPFQ+KGk6IGFueSk6IGkgaXMgQXN5bmNFeHRyYUl0ZXJhYmxlPFQ+IHtcbiAgcmV0dXJuIGlzQXN5bmNJdGVyYWJsZShpKVxuICAgICYmIGV4dHJhS2V5cy5ldmVyeShrID0+IChrIGluIGkpICYmIChpIGFzIGFueSlba10gPT09IGFzeW5jRXh0cmFzW2tdKTtcbn1cblxuLy8gQXR0YWNoIHRoZSBwcmUtZGVmaW5lZCBoZWxwZXJzIG9udG8gYW4gQXN5bmNJdGVyYWJsZSBhbmQgcmV0dXJuIHRoZSBtb2RpZmllZCBvYmplY3QgY29ycmVjdGx5IHR5cGVkXG5leHBvcnQgZnVuY3Rpb24gaXRlcmFibGVIZWxwZXJzPEEgZXh0ZW5kcyBBc3luY0l0ZXJhYmxlPGFueT4+KGFpOiBBKTogQSAmIEFzeW5jRXh0cmFJdGVyYWJsZTxBIGV4dGVuZHMgQXN5bmNJdGVyYWJsZTxpbmZlciBUPiA/IFQgOiB1bmtub3duPiB7XG4gIGlmICghaXNFeHRyYUl0ZXJhYmxlKGFpKSkge1xuICAgIGFzc2lnbkhpZGRlbihhaSwgYXN5bmNFeHRyYXMpO1xuICB9XG4gIHJldHVybiBhaSBhcyBBIGV4dGVuZHMgQXN5bmNJdGVyYWJsZTxpbmZlciBUPiA/IEFzeW5jRXh0cmFJdGVyYWJsZTxUPiAmIEEgOiBuZXZlclxufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2VuZXJhdG9ySGVscGVyczxHIGV4dGVuZHMgKC4uLmFyZ3M6IGFueVtdKSA9PiBSLCBSIGV4dGVuZHMgQXN5bmNHZW5lcmF0b3I+KGc6IEcpIHtcbiAgcmV0dXJuIGZ1bmN0aW9uICguLi5hcmdzOiBQYXJhbWV0ZXJzPEc+KTogUmV0dXJuVHlwZTxHPiB7XG4gICAgY29uc3QgYWkgPSBnKC4uLmFyZ3MpO1xuICAgIHJldHVybiBpdGVyYWJsZUhlbHBlcnMoYWkpIGFzIFJldHVyblR5cGU8Rz47XG4gIH0gYXMgKC4uLmFyZ3M6IFBhcmFtZXRlcnM8Rz4pID0+IFJldHVyblR5cGU8Rz4gJiBBc3luY0V4dHJhSXRlcmFibGU8UmV0dXJuVHlwZTxHPiBleHRlbmRzIEFzeW5jR2VuZXJhdG9yPGluZmVyIFQ+ID8gVCA6IHVua25vd24+XG59XG5cbi8qIEFzeW5jSXRlcmFibGUgaGVscGVycywgd2hpY2ggY2FuIGJlIGF0dGFjaGVkIHRvIGFuIEFzeW5jSXRlcmF0b3Igd2l0aCBgaXRlcmFibGVIZWxwZXJzKGFpKWAsIGFuZCBpbnZva2VkIGRpcmVjdGx5IGZvciBmb3JlaWduIGFzeW5jSXRlcmF0b3JzICovXG5cbi8qIHR5cGVzIHRoYXQgYWNjZXB0IFBhcnRpYWxzIGFzIHBvdGVudGlhbGx1IGFzeW5jIGl0ZXJhdG9ycywgc2luY2Ugd2UgcGVybWl0IHRoaXMgSU4gVFlQSU5HIHNvXG4gIGl0ZXJhYmxlIHByb3BlcnRpZXMgZG9uJ3QgY29tcGxhaW4gb24gZXZlcnkgYWNjZXNzIGFzIHRoZXkgYXJlIGRlY2xhcmVkIGFzIFYgJiBQYXJ0aWFsPEFzeW5jSXRlcmFibGU8Vj4+XG4gIGR1ZSB0byB0aGUgc2V0dGVycyBhbmQgZ2V0dGVycyBoYXZpbmcgZGlmZmVyZW50IHR5cGVzLCBidXQgdW5kZWNsYXJhYmxlIGluIFRTIGR1ZSB0byBzeW50YXggbGltaXRhdGlvbnMgKi9cbnR5cGUgSGVscGVyQXN5bmNJdGVyYWJsZTxRIGV4dGVuZHMgUGFydGlhbDxBc3luY0l0ZXJhYmxlPGFueT4+PiA9IEhlbHBlckFzeW5jSXRlcmF0b3I8UmVxdWlyZWQ8UT5bdHlwZW9mIFN5bWJvbC5hc3luY0l0ZXJhdG9yXT47XG50eXBlIEhlbHBlckFzeW5jSXRlcmF0b3I8Rj4gPVxuICBGIGV4dGVuZHMgKCkgPT4gQXN5bmNJdGVyYXRvcjxpbmZlciBUPlxuICA/IFQgOiBuZXZlcjtcblxuYXN5bmMgZnVuY3Rpb24gY29uc3VtZTxVIGV4dGVuZHMgUGFydGlhbDxBc3luY0l0ZXJhYmxlPGFueT4+Pih0aGlzOiBVLCBmPzogKHU6IEhlbHBlckFzeW5jSXRlcmFibGU8VT4pID0+IHZvaWQgfCBQcm9taXNlTGlrZTx2b2lkPik6IFByb21pc2U8dm9pZD4ge1xuICBsZXQgbGFzdDogdW5kZWZpbmVkIHwgdm9pZCB8IFByb21pc2VMaWtlPHZvaWQ+ID0gdW5kZWZpbmVkO1xuICBmb3IgYXdhaXQgKGNvbnN0IHUgb2YgdGhpcyBhcyBBc3luY0l0ZXJhYmxlPEhlbHBlckFzeW5jSXRlcmFibGU8VT4+KSB7XG4gICAgbGFzdCA9IGY/Lih1KTtcbiAgfVxuICBhd2FpdCBsYXN0O1xufVxuXG4vKiBBIGdlbmVyYWwgZmlsdGVyICYgbWFwcGVyIHRoYXQgY2FuIGhhbmRsZSBleGNlcHRpb25zICYgcmV0dXJucyAqL1xuZXhwb3J0IGNvbnN0IElnbm9yZSA9IFN5bWJvbChcIklnbm9yZVwiKTtcbmV4cG9ydCB0eXBlIE1hcHBlcjxVLCBSPiA9IChvOiBVLCBwcmV2OiBOb0luZmVyPFI+IHwgdHlwZW9mIElnbm9yZSkgPT4gUHJvbWlzZUxpa2U8UiB8IHR5cGVvZiBJZ25vcmU+IHwgUiB8IHR5cGVvZiBJZ25vcmU7XG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gKm9uY2U8VD4odjpUKSB7XG4gIHlpZWxkIHY7XG59XG5cbnR5cGUgUGFydGlhbEl0ZXJhYmxlPFQgPSBhbnk+ID0gUGFydGlhbDxBc3luY0l0ZXJhYmxlPFQ+PjtcblxudHlwZSBNYXliZVByb21pc2VkPFQ+ID0gUHJvbWlzZUxpa2U8VD4gfCBUO1xuZnVuY3Rpb24gcmVzb2x2ZVN5bmM8WiwgUj4odjogTWF5YmVQcm9taXNlZDxaPiwgdGhlbjogKHY6IFopID0+IFIsIGV4Y2VwdDogKHg6IGFueSkgPT4gYW55KTogTWF5YmVQcm9taXNlZDxSPiB7XG4gIGlmIChpc1Byb21pc2VMaWtlKHYpKVxuICAgIHJldHVybiB2LnRoZW4odGhlbiwgZXhjZXB0KTtcbiAgdHJ5IHtcbiAgICByZXR1cm4gdGhlbih2KVxuICB9IGNhdGNoIChleCkge1xuICAgIHJldHVybiBleGNlcHQoZXgpXG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGZpbHRlck1hcDxVIGV4dGVuZHMgUGFydGlhbEl0ZXJhYmxlLCBSPihzb3VyY2U6IFUsXG4gIGZuOiBNYXBwZXI8SGVscGVyQXN5bmNJdGVyYWJsZTxVPiwgUj4sXG4gIGluaXRpYWxWYWx1ZTogTm9JbmZlcjxSPiB8IFByb21pc2U8Tm9JbmZlcjxSPj4gfCB0eXBlb2YgSWdub3JlID0gSWdub3JlLFxuICBpbml0aWFsUHJldjogTm9JbmZlcjxSPiB8IHR5cGVvZiBJZ25vcmUgPSBJZ25vcmVcbik6IEFzeW5jRXh0cmFJdGVyYWJsZTxSPiB7XG4gIGxldCBmYWk6IEFzeW5jSXRlcmFibGU8Uj4gPSB7XG4gICAgW1N5bWJvbC5hc3luY0l0ZXJhdG9yXSgpIHtcbiAgICAgIC8vIEVhY2ggaXRlcmF0b3IgaGFzIGl0cyBvd24gc291cmNlIGl0ZXJhdG9yIGFuZCBwcmV2aW91cyB2YWx1ZSwgc28gKGZvciBleGFtcGxlKSB0d28gY29uc3VtZXJzIG9mXG4gICAgICAvLyBgeC5tYXAoZilgLCB3aGVyZSBgeGAgaXMgYSBtdWx0aSgpLCBlYWNoIHJlY2VpdmUgZXZlcnkgdmFsdWUsIGFuZCBgcHJldmAgaXMgdGhhdCBvZiB0aGUgY29uc3VtZXIgKCM1NilcbiAgICAgIGxldCBhaTogQXN5bmNJdGVyYXRvcjxIZWxwZXJBc3luY0l0ZXJhYmxlPFU+PjtcbiAgICAgIGxldCBwcmV2ID0gaW5pdGlhbFByZXY7XG4gICAgICBmdW5jdGlvbiBkb25lKHY6IEl0ZXJhdG9yUmVzdWx0PEhlbHBlckFzeW5jSXRlcmF0b3I8UmVxdWlyZWQ8VT5bdHlwZW9mIFN5bWJvbC5hc3luY0l0ZXJhdG9yXT4sIGFueT4gfCB1bmRlZmluZWQpe1xuICAgICAgICBhaSA9IG51bGwhO1xuICAgICAgICBwcmV2ID0gSWdub3JlO1xuICAgICAgICByZXR1cm4geyBkb25lOiB0cnVlLCB2YWx1ZTogdj8udmFsdWUgfVxuICAgICAgfVxuICAgICAgcmV0dXJuIHtcbiAgICAgICAgX19wcm90b19fOiBmYWksXG5cbiAgICAgICAgbmV4dCguLi5hcmdzOiBbXSB8IFt1bmRlZmluZWRdKSB7XG4gICAgICAgICAgaWYgKGluaXRpYWxWYWx1ZSAhPT0gSWdub3JlKSB7XG4gICAgICAgICAgICBpZiAoaXNQcm9taXNlTGlrZShpbml0aWFsVmFsdWUpKSB7XG4gICAgICAgICAgICAgIGNvbnN0IGluaXQgPSBpbml0aWFsVmFsdWUudGhlbih2YWx1ZSA9PiAoeyBkb25lOiBmYWxzZSwgdmFsdWUgfSkpO1xuICAgICAgICAgICAgICBpbml0aWFsVmFsdWUgPSBJZ25vcmU7XG4gICAgICAgICAgICAgIHJldHVybiBpbml0O1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgY29uc3QgaW5pdCA9IFByb21pc2UucmVzb2x2ZSh7IGRvbmU6IGZhbHNlLCB2YWx1ZTogaW5pdGlhbFZhbHVlIH0pO1xuICAgICAgICAgICAgICBpbml0aWFsVmFsdWUgPSBJZ25vcmU7XG4gICAgICAgICAgICAgIHJldHVybiBpbml0O1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIHJldHVybiBuZXcgUHJvbWlzZTxJdGVyYXRvclJlc3VsdDxSPj4oZnVuY3Rpb24gc3RlcChyZXNvbHZlLCByZWplY3QpIHtcbiAgICAgICAgICAgIGlmICghYWkpXG4gICAgICAgICAgICAgIGFpID0gc291cmNlW1N5bWJvbC5hc3luY0l0ZXJhdG9yXSEoKTtcbiAgICAgICAgICAgIGFpLm5leHQoLi4uYXJncykudGhlbihcbiAgICAgICAgICAgICAgcCA9PiBwLmRvbmVcbiAgICAgICAgICAgICAgICA/IChwcmV2ID0gSWdub3JlLCByZXNvbHZlKHApKVxuICAgICAgICAgICAgICAgIDogcmVzb2x2ZVN5bmMoZm4ocC52YWx1ZSwgcHJldiksXG4gICAgICAgICAgICAgICAgICBmID0+IGYgPT09IElnbm9yZVxuICAgICAgICAgICAgICAgICAgICA/IHN0ZXAocmVzb2x2ZSwgcmVqZWN0KVxuICAgICAgICAgICAgICAgICAgICA6IHJlc29sdmUoeyBkb25lOiBmYWxzZSwgdmFsdWU6IHByZXYgPSBmIH0pLFxuICAgICAgICAgICAgICAgICAgZXggPT4ge1xuICAgICAgICAgICAgICAgICAgICBwcmV2ID0gSWdub3JlOyAvLyBSZW1vdmUgcmVmZXJlbmNlIGZvciBHQ1xuICAgICAgICAgICAgICAgICAgICAvLyBUaGUgZmlsdGVyIGZ1bmN0aW9uIGZhaWxlZC4gV2UgY2hlY2sgYWkgaGVyZSBhcyBpdCBtaWdodCBoYXZlIGJlZW4gdGVybWluYXRlZCBhbHJlYWR5XG4gICAgICAgICAgICAgICAgICAgIGNvbnN0IHNvdXJjZVJlc3BvbnNlID0gYWk/LnRocm93Py4oZXgpID8/IGFpPy5yZXR1cm4/LihleCk7XG4gICAgICAgICAgICAgICAgICAgIC8vIFRlcm1pbmF0ZSB0aGUgc291cmNlIChhaSkgYW5kIGNvbnN1bWVyIChyZWplY3QpXG4gICAgICAgICAgICAgICAgICAgIGlmIChpc1Byb21pc2VMaWtlKHNvdXJjZVJlc3BvbnNlKSkgc291cmNlUmVzcG9uc2UudGhlbihyZWplY3QsIHJlamVjdCk7XG4gICAgICAgICAgICAgICAgICAgIGVsc2UgcmVqZWN0KHsgZG9uZTogdHJ1ZSwgdmFsdWU6IGV4IH0pXG4gICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgKSxcbiAgICAgICAgICAgICAgZXggPT4ge1xuICAgICAgICAgICAgICAgIC8vIFRoZSBzb3VyY2UgdGhyZXcuIFRlbGwgdGhlIGNvbnN1bWVyXG4gICAgICAgICAgICAgICAgcHJldiA9IElnbm9yZTsgLy8gUmVtb3ZlIHJlZmVyZW5jZSBmb3IgR0NcbiAgICAgICAgICAgICAgICByZWplY3QoeyBkb25lOiB0cnVlLCB2YWx1ZTogZXggfSlcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgKS5jYXRjaChleCA9PiB7XG4gICAgICAgICAgICAgIC8vIFRoZSBjYWxsYmFjayB0aHJld1xuICAgICAgICAgICAgICBwcmV2ID0gSWdub3JlOyAvLyBSZW1vdmUgcmVmZXJlbmNlIGZvciBHQ1xuICAgICAgICAgICAgICBjb25zdCBzb3VyY2VSZXNwb25zZSA9IGFpPy50aHJvdz8uKGV4KSA/PyBhaT8ucmV0dXJuPy4oZXgpO1xuICAgICAgICAgICAgICAvLyBUZXJtaW5hdGUgdGhlIHNvdXJjZSAoYWkpIGFuZCBjb25zdW1lciAocmVqZWN0KVxuICAgICAgICAgICAgICBpZiAoaXNQcm9taXNlTGlrZShzb3VyY2VSZXNwb25zZSkpIHNvdXJjZVJlc3BvbnNlLnRoZW4ocmVqZWN0LCByZWplY3QpO1xuICAgICAgICAgICAgICBlbHNlIHJlamVjdCh7IGRvbmU6IHRydWUsIHZhbHVlOiBzb3VyY2VSZXNwb25zZSB9KVxuICAgICAgICAgICAgfSlcbiAgICAgICAgICB9KVxuICAgICAgICB9LFxuXG4gICAgICAgIHRocm93KGV4OiBhbnkpIHtcbiAgICAgICAgICAvLyBUaGUgY29uc3VtZXIgd2FudHMgdXMgdG8gZXhpdCB3aXRoIGFuIGV4Y2VwdGlvbi4gVGVsbCB0aGUgc291cmNlXG4gICAgICAgICAgcmV0dXJuIFByb21pc2UucmVzb2x2ZShhaT8udGhyb3c/LihleCkgPz8gYWk/LnJldHVybj8uKGV4KSkudGhlbihkb25lLCBkb25lKVxuICAgICAgICB9LFxuXG4gICAgICAgIHJldHVybih2PzogYW55KSB7XG4gICAgICAgICAgLy8gVGhlIGNvbnN1bWVyIHRvbGQgdXMgdG8gcmV0dXJuLCBzbyB3ZSBuZWVkIHRvIHRlcm1pbmF0ZSB0aGUgc291cmNlXG4gICAgICAgICAgcmV0dXJuIFByb21pc2UucmVzb2x2ZShhaT8ucmV0dXJuPy4odikpLnRoZW4oZG9uZSwgZG9uZSlcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfTtcbiAgcmV0dXJuIHdpdGhIZWxwZXJzKGZhaSlcbn1cblxuZnVuY3Rpb24gbWFwPFUgZXh0ZW5kcyBQYXJ0aWFsSXRlcmFibGUsIFI+KHRoaXM6IFUsIG1hcHBlcjogTWFwcGVyPEhlbHBlckFzeW5jSXRlcmFibGU8VT4sIFI+KTogQXN5bmNFeHRyYUl0ZXJhYmxlPFI+IHtcbiAgcmV0dXJuIGZpbHRlck1hcCh0aGlzLCBtYXBwZXIpO1xufVxuXG5mdW5jdGlvbiBmaWx0ZXI8VSBleHRlbmRzIFBhcnRpYWxJdGVyYWJsZT4odGhpczogVSwgZm46IChvOiBIZWxwZXJBc3luY0l0ZXJhYmxlPFU+KSA9PiBib29sZWFuIHwgUHJvbWlzZUxpa2U8Ym9vbGVhbj4pOiBBc3luY0V4dHJhSXRlcmFibGU8SGVscGVyQXN5bmNJdGVyYWJsZTxVPj4ge1xuICByZXR1cm4gZmlsdGVyTWFwKHRoaXMsIGFzeW5jIG8gPT4gKGF3YWl0IGZuKG8pID8gbyA6IElnbm9yZSkpO1xufVxuXG4vKiBgaXNEaWZmZXJlbnQobmV4dCwgcHJldilgIHJldHVybnMgdHJ1ZSBpZiBgbmV4dGAgc2hvdWxkIGJlIHlpZWxkZWQsIGllLiBpdCBpcyBkaWZmZXJlbnQgZnJvbSBgcHJldmAgKCM2MCkuXG4gIFRoZSBkZWZhdWx0IGRyb3BzIHZhbHVlcyB0aGF0IGFyZSBgPT09YCB0byB0aGUgcHJldmlvdXMgdmFsdWUuICovXG5mdW5jdGlvbiB1bmlxdWU8VSBleHRlbmRzIFBhcnRpYWxJdGVyYWJsZT4odGhpczogVSwgaXNEaWZmZXJlbnQ/OiAobmV4dDogSGVscGVyQXN5bmNJdGVyYWJsZTxVPiwgcHJldjogSGVscGVyQXN5bmNJdGVyYWJsZTxVPikgPT4gYm9vbGVhbiB8IFByb21pc2VMaWtlPGJvb2xlYW4+KTogQXN5bmNFeHRyYUl0ZXJhYmxlPEhlbHBlckFzeW5jSXRlcmFibGU8VT4+IHtcbiAgcmV0dXJuIGlzRGlmZmVyZW50XG4gICAgPyBmaWx0ZXJNYXAodGhpcywgKG8sIHApID0+IHtcbiAgICAgIGlmIChwID09PSBJZ25vcmUpIHJldHVybiBvO1xuICAgICAgLy8gT25seSB3YWl0IGlmIHRoZSBmdW5jdGlvbiBpcyBhc3luYywgc28gYSBzeW5jaHJvbm91cyB0ZXN0IGRvZXNuJ3QgYWRkIGEgbWljcm90YXNrIHBlciB2YWx1ZVxuICAgICAgY29uc3QgZCA9IGlzRGlmZmVyZW50KG8sIHApO1xuICAgICAgcmV0dXJuIGlzUHJvbWlzZUxpa2UoZCkgPyBkLnRoZW4oZCA9PiBkID8gbyA6IElnbm9yZSkgOiBkID8gbyA6IElnbm9yZTtcbiAgICB9KVxuICAgIDogZmlsdGVyTWFwKHRoaXMsIChvLCBwKSA9PiBvID09PSBwID8gSWdub3JlIDogbyk7XG59XG5cbmZ1bmN0aW9uIGluaXRpYWxseTxVIGV4dGVuZHMgUGFydGlhbEl0ZXJhYmxlLCBJID0gSGVscGVyQXN5bmNJdGVyYWJsZTxVPj4odGhpczogVSwgaW5pdFZhbHVlOiBJKTogQXN5bmNFeHRyYUl0ZXJhYmxlPEhlbHBlckFzeW5jSXRlcmFibGU8VT4gfCBJPiB7XG4gIHJldHVybiBmaWx0ZXJNYXA8VSwgSGVscGVyQXN5bmNJdGVyYWJsZTxVPiB8IEk+KHRoaXMsIG8gPT4gbywgaW5pdFZhbHVlKTtcbn1cblxuZnVuY3Rpb24gd2FpdEZvcjxVIGV4dGVuZHMgUGFydGlhbEl0ZXJhYmxlPih0aGlzOiBVLCBjYjogKGRvbmU6ICh2YWx1ZTogdm9pZCB8IFByb21pc2VMaWtlPHZvaWQ+KSA9PiB2b2lkKSA9PiB2b2lkKTogQXN5bmNFeHRyYUl0ZXJhYmxlPEhlbHBlckFzeW5jSXRlcmFibGU8VT4+IHtcbiAgcmV0dXJuIGZpbHRlck1hcCh0aGlzLCBvID0+IG5ldyBQcm9taXNlPEhlbHBlckFzeW5jSXRlcmFibGU8VT4+KHJlc29sdmUgPT4geyBjYigoKSA9PiByZXNvbHZlKG8pKTsgcmV0dXJuIG8gfSkpO1xufVxuXG5mdW5jdGlvbiBtdWx0aTxVIGV4dGVuZHMgUGFydGlhbEl0ZXJhYmxlPih0aGlzOiBVKTogQXN5bmNFeHRyYUl0ZXJhYmxlPEhlbHBlckFzeW5jSXRlcmFibGU8VT4+IHtcbiAgdHlwZSBUID0gSGVscGVyQXN5bmNJdGVyYWJsZTxVPjtcbiAgY29uc3Qgc291cmNlID0gdGhpcztcbiAgY29uc3QgY29uc3VtZXJzID0gbmV3IFNldDxBc3luY0l0ZXJhdG9yPFQ+PigpO1xuICBsZXQgY3VycmVudDogRGVmZXJyZWRQcm9taXNlPEl0ZXJhdG9yUmVzdWx0PFQsIGFueT4+O1xuICBsZXQgYWk6IEFzeW5jSXRlcmF0b3I8VCwgYW55LCB1bmRlZmluZWQ+IHwgdW5kZWZpbmVkID0gdW5kZWZpbmVkO1xuICAvLyBUaGUgbW9zdCByZWNlbnQgdmFsdWUgKG5vdCBkb25lKSB0aGUgc291cmNlIHByb2R1Y2VkLCBhbmQgaG93IG1hbnkgdmFsdWVzIGl0IGhhcyBwcm9kdWNlZC4gQSBjb25zdW1lciB0aGF0XG4gIC8vIGNhbGxzIG5leHQoKSBhZnRlciBtaXNzaW5nIHNvbWUgdmFsdWVzIGlzIGdpdmVuIHRoZSBtb3N0IHJlY2VudCBvZiB0aGVtIHN0cmFpZ2h0IGF3YXksIHJhdGhlciB0aGFuIHdhaXRpbmcgZm9yXG4gIC8vIHRoZSBuZXh0IG9uZSwgc28gaXQgYWx3YXlzIGNhdGNoZXMgdXAgd2l0aCB0aGUgZmluYWwgdmFsdWUgb2YgYSBidXJzdCAoIzU2KVxuICBsZXQgbGF0ZXN0OiBJdGVyYXRvclJlc3VsdDxULCBhbnk+IHwgdW5kZWZpbmVkO1xuICBsZXQgcHJvZHVjZWQgPSAwO1xuXG4gIC8vIFRoZSBzb3VyY2UgaGFzIHByb2R1Y2VkIGEgbmV3IHJlc3VsdC4gV2hlbiB0aGUgc291cmNlIGhhcyBmaW5pc2hlZCAob3IgZmFpbGVkKSwgYGN1cnJlbnRgIGtlZXBzXG4gIC8vIHRoZSBmaW5hbCAocmVzb2x2ZWQgb3IgcmVqZWN0ZWQpIHByb21pc2UsIHNvIGNvbnN1bWVycyB0aGF0IGNhbGwgYG5leHQoKWAgbGF0ZXIgZ2V0IHRoZSBzYW1lIHJlc3VsdCAoIzU1KVxuICBmdW5jdGlvbiBzdGVwKGl0PzogSXRlcmF0b3JSZXN1bHQ8VCwgYW55Pikge1xuICAgIGlmIChpdCkge1xuICAgICAgaWYgKCFpdC5kb25lKSB7XG4gICAgICAgIGxhdGVzdCA9IGl0O1xuICAgICAgICBwcm9kdWNlZCArPSAxO1xuICAgICAgfVxuICAgICAgY3VycmVudD8ucmVzb2x2ZShpdCk7XG4gICAgfVxuICAgIGlmICghaXQ/LmRvbmUpIHtcbiAgICAgIGN1cnJlbnQgPSBkZWZlcnJlZDxJdGVyYXRvclJlc3VsdDxUPj4oKTtcbiAgICAgIGlmIChhaSkge1xuICAgICAgICBjb25zdCBjID0gY3VycmVudDtcbiAgICAgICAgYWkubmV4dCgpXG4gICAgICAgICAgLnRoZW4oc3RlcClcbiAgICAgICAgICAuY2F0Y2goZXJyb3IgPT4ge1xuICAgICAgICAgICAgLy8gU3VwcHJlc3MgdGhlIHVuaGFuZGxlZCByZWplY3Rpb24gd2FybmluZyBpZiBubyBjb25zdW1lciBpcyB3YWl0aW5nXG4gICAgICAgICAgICBjLmNhdGNoKCgpID0+IHsgfSk7XG4gICAgICAgICAgICBjLnJlamVjdCh7IGRvbmU6IHRydWUsIHZhbHVlOiBlcnJvciB9KTtcbiAgICAgICAgICB9KTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBjdXJyZW50LnJlc29sdmUoeyBkb25lOiB0cnVlLCB2YWx1ZTogdW5kZWZpbmVkIH0pO1xuICAgICAgICB9XG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gZG9uZSh2OiBJdGVyYXRvclJlc3VsdDxIZWxwZXJBc3luY0l0ZXJhdG9yPFJlcXVpcmVkPFU+W3R5cGVvZiBTeW1ib2wuYXN5bmNJdGVyYXRvcl0+LCBhbnk+IHwgdW5kZWZpbmVkKSB7XG4gICAgY29uc3QgcmVzdWx0ID0geyBkb25lOiB0cnVlLCB2YWx1ZTogdj8udmFsdWUgfTtcbiAgICAvLyBUaGUgZmluYWwgY29uc3VtZXIgbWF5IGhhdmUgYSBuZXh0KCkgd2FpdGluZywgd2hpY2ggdGhlIHNvdXJjZSB3b24ndCBub3cgc2V0dGxlLCBzbyBlbmQgaXQgaGVyZS4gVGhpcyBoYXMgbm9cbiAgICAvLyBlZmZlY3QgaWYgYGN1cnJlbnRgIGhhcyBhbHJlYWR5IHNldHRsZWRcbiAgICBjdXJyZW50Py5yZXNvbHZlKHJlc3VsdCBhcyBJdGVyYXRvclJlc3VsdDxUPik7XG4gICAgYWkgPSBtYWkgPSBjdXJyZW50ID0gbnVsbCE7XG4gICAgbGF0ZXN0ID0gdW5kZWZpbmVkO1xuICAgIHJldHVybiByZXN1bHQ7XG4gIH1cblxuICBsZXQgbWFpOiBBc3luY0l0ZXJhYmxlPFQ+ID0ge1xuICAgIFtTeW1ib2wuYXN5bmNJdGVyYXRvcl0oKSB7XG4gICAgICAvLyBUaGUgbnVtYmVyIG9mIHNvdXJjZSB2YWx1ZXMgdGhpcyBjb25zdW1lciBoYXMgYmVlbiBnaXZlbiAob3IgaXMgd2FpdGluZyBmb3IpLiBVbmRlZmluZWQgdW50aWwgaXRzIGZpcnN0XG4gICAgICAvLyBuZXh0KCksIGFzIGEgbmV3IGNvbnN1bWVyIHN0YXJ0cyB3aXRoIHRoZSBuZXh0IHZhbHVlLCBub3QgdGhlIGxhdGVzdCBvbmVcbiAgICAgIGxldCBzZWVuOiBudW1iZXIgfCB1bmRlZmluZWQ7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBfX3Byb3RvX186IG1haSxcbiAgICAgICAgbmV4dCgpIHtcbiAgICAgICAgICBpZiAoIWFpKSB7XG4gICAgICAgICAgICBhaSA9IHNvdXJjZVtTeW1ib2wuYXN5bmNJdGVyYXRvcl0hKCk7XG4gICAgICAgICAgICBzdGVwKCk7XG4gICAgICAgICAgfVxuICAgICAgICAgIGNvbnN1bWVycy5hZGQodGhpcyk7XG4gICAgICAgICAgaWYgKHNlZW4gIT09IHVuZGVmaW5lZCAmJiBzZWVuIDwgcHJvZHVjZWQgJiYgbGF0ZXN0KSB7XG4gICAgICAgICAgICAvLyBUaGlzIGNvbnN1bWVyIGhhcyBtaXNzZWQgb25lIG9yIG1vcmUgdmFsdWVzLiBHaXZlIGl0IHRoZSBtb3N0IHJlY2VudCBvbmVcbiAgICAgICAgICAgIHNlZW4gPSBwcm9kdWNlZDtcbiAgICAgICAgICAgIHJldHVybiBQcm9taXNlLnJlc29sdmUobGF0ZXN0KTtcbiAgICAgICAgICB9XG4gICAgICAgICAgLy8gV2FpdCBmb3IgdGhlIG5leHQgdmFsdWUgKG9yIHRoZSBmaW5hbCByZXN1bHQgaWYgdGhlIHNvdXJjZSBoYXMgZmluaXNoZWQpXG4gICAgICAgICAgc2VlbiA9IHByb2R1Y2VkICsgMTtcbiAgICAgICAgICByZXR1cm4gY3VycmVudDtcbiAgICAgICAgfSxcblxuICAgICAgICB0aHJvdyhleDogYW55KSB7XG4gICAgICAgICAgLy8gVGhlIGNvbnN1bWVyIHdhbnRzIHVzIHRvIGV4aXQgd2l0aCBhbiBleGNlcHRpb24uIFRlbGwgdGhlIHNvdXJjZSBpZiB3ZSdyZSB0aGUgZmluYWwgb25lXG4gICAgICAgICAgaWYgKCFjb25zdW1lcnMuaGFzKHRoaXMpKVxuICAgICAgICAgICAgdGhyb3cgbmV3IEVycm9yKFwiQXN5bmNJdGVyYXRvciBwcm90b2NvbCBlcnJvclwiKTtcbiAgICAgICAgICBjb25zdW1lcnMuZGVsZXRlKHRoaXMpO1xuICAgICAgICAgIGlmIChjb25zdW1lcnMuc2l6ZSlcbiAgICAgICAgICAgIHJldHVybiBQcm9taXNlLnJlc29sdmUoeyBkb25lOiB0cnVlLCB2YWx1ZTogZXggfSk7XG4gICAgICAgICAgcmV0dXJuIHN0b3BTb3VyY2UoKCkgPT4gYWk/LnRocm93Py4oZXgpID8/IGFpPy5yZXR1cm4/LihleCksIGV4KTtcbiAgICAgICAgfSxcblxuICAgICAgICByZXR1cm4odj86IGFueSkge1xuICAgICAgICAgIC8vIFRoZSBjb25zdW1lciB0b2xkIHVzIHRvIHJldHVybiwgc28gd2UgbmVlZCB0byB0ZXJtaW5hdGUgdGhlIHNvdXJjZSBpZiB3ZSdyZSB0aGUgb25seSBvbmVcbiAgICAgICAgICBpZiAoIWNvbnN1bWVycy5oYXModGhpcykpXG4gICAgICAgICAgICB0aHJvdyBuZXcgRXJyb3IoXCJBc3luY0l0ZXJhdG9yIHByb3RvY29sIGVycm9yXCIpO1xuICAgICAgICAgIGNvbnN1bWVycy5kZWxldGUodGhpcyk7XG4gICAgICAgICAgaWYgKGNvbnN1bWVycy5zaXplKVxuICAgICAgICAgICAgcmV0dXJuIFByb21pc2UucmVzb2x2ZSh7IGRvbmU6IHRydWUsIHZhbHVlOiB2IH0pO1xuICAgICAgICAgIHJldHVybiBzdG9wU291cmNlKCgpID0+IGFpPy5yZXR1cm4/Lih2KSwgdik7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgfVxuICB9O1xuXG4gIC8qIFRoZSBmaW5hbCBjb25zdW1lciBoYXMgc3RvcHBlZCwgc28gc3RvcCB0aGUgc291cmNlLCBidXQgZG9uJ3Qgd2FpdCBmb3IgaXQuIEFuIGFzeW5jIGdlbmVyYXRvciBvbmx5IHNldHRsZXNcbiAgICByZXR1cm4oKSAoYW5kIGEgcGVuZGluZyBuZXh0KCkpIG9uY2Ugd2hhdGV2ZXIgaXQncyBhd2FpdGluZyBoYXMgcmVzb2x2ZWQsIHdoaWNoIG1heSBiZSBuZXZlci4gQmVmb3JlLCB0aGUgZmluYWxcbiAgICBjb25zdW1lcidzIHJldHVybigpLCBhbmQgYW55IG5leHQoKSBpdCBoYWQgd2FpdGluZywgd2FpdGVkIGZvciB0aGUgc291cmNlLCBzbyBhIGBmb3IgYXdhaXRgIG92ZXIgYSBtdWx0aSgpIG9mIGFcbiAgICBzdGFsbGVkIGdlbmVyYXRvciBjb3VsZCBoYW5nIGF0IGl0cyBgYnJlYWtgICgjNzYpICovXG4gIGZ1bmN0aW9uIHN0b3BTb3VyY2Uoc3RvcDogKCkgPT4gdW5rbm93biwgdjogYW55KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHN0b3BwaW5nID0gc3RvcCgpO1xuICAgICAgaWYgKGlzUHJvbWlzZUxpa2Uoc3RvcHBpbmcpKSBzdG9wcGluZy50aGVuKHVuZGVmaW5lZCwgKCkgPT4geyB9KTtcbiAgICB9IGNhdGNoIChleCkge1xuICAgICAgLy8gQXMgYmVmb3JlLCBhbiBleGNlcHRpb24gc3RvcHBpbmcgdGhlIHNvdXJjZSBpc24ndCBwYXNzZWQgdG8gdGhlIGNvbnN1bWVyXG4gICAgfVxuICAgIHJldHVybiBQcm9taXNlLnJlc29sdmUoZG9uZSh7IGRvbmU6IHRydWUsIHZhbHVlOiB2IH0pKTtcbiAgfVxuICByZXR1cm4gd2l0aEhlbHBlcnMobWFpKTtcbn1cblxuLyogVGhlIGhlbHBlcnMgYXMgcGxhaW4gZnVuY3Rpb25zIHRoYXQgdGFrZSB0aGUgc291cmNlIGFzIHRoZWlyIGZpcnN0IHBhcmFtZXRlciwgc28gdGhleSBjYW4gYmUgdXNlZCB3aXRoIGFueSBhc3luY1xuICBpdGVyYWJsZSwgd2hldGhlciBvciBub3QgaXQgaGFzIGhhZCB0aGUgaGVscGVycyBhdHRhY2hlZC4gVGhpcyBpcyBwYXJ0aWN1bGFybHkgdXNlZnVsIGZvciBpdGVyYWJsZSBwcm9wZXJ0aWVzLFxuICB3aG9zZSBoZWxwZXJzIGFyZSB0eXBlZCBhcyBvcHRpb25hbCwgc28gYEl0ZXJhdG9ycy5tYXAodGhpcy5jb3VudCwgZm4pYCBjYW4gYmUgdXNlZCBpbiBwbGFjZSBvZiBgdGhpcy5jb3VudC5tYXAhKGZuKWAuXG4gIGBmaWx0ZXJNYXBgLCBgbWVyZ2VgIGFuZCBgY29tYmluZWAgYXJlIGFscmVhZHkgZXhwb3J0ZWQgaW4gdGhpcyBmb3JtLiBOb3RlIHRoYXQgYGNvbWJpbmVgICh1bmxpa2UgdGhlIGhlbHBlciBtZW1iZXIpXG4gIGhhcyBubyBpbXBsaWNpdCBgX3RoaXNgIHNvdXJjZS4gVGhlIG1ldGhvZCBpbXBsZW1lbnRhdGlvbnMgYXJlIHVuY2hhbmdlZCAoYW5kIGtlZXAgdGhlaXIgYG5hbWVgKS5cbiovXG5mdW5jdGlvbiBtYXBPZjxVIGV4dGVuZHMgUGFydGlhbEl0ZXJhYmxlLCBSPihzb3VyY2U6IFUsIG1hcHBlcjogTWFwcGVyPEhlbHBlckFzeW5jSXRlcmFibGU8VT4sIFI+KTogQXN5bmNFeHRyYUl0ZXJhYmxlPFI+IHtcbiAgcmV0dXJuIGZpbHRlck1hcChzb3VyY2UsIG1hcHBlcik7XG59XG5mdW5jdGlvbiBmaWx0ZXJPZjxVIGV4dGVuZHMgUGFydGlhbEl0ZXJhYmxlPihzb3VyY2U6IFUsIGZuOiAobzogSGVscGVyQXN5bmNJdGVyYWJsZTxVPikgPT4gYm9vbGVhbiB8IFByb21pc2VMaWtlPGJvb2xlYW4+KTogQXN5bmNFeHRyYUl0ZXJhYmxlPEhlbHBlckFzeW5jSXRlcmFibGU8VT4+IHtcbiAgcmV0dXJuIGZpbHRlci5jYWxsKHNvdXJjZSwgZm4pIGFzIEFzeW5jRXh0cmFJdGVyYWJsZTxIZWxwZXJBc3luY0l0ZXJhYmxlPFU+Pjtcbn1cbmZ1bmN0aW9uIHVuaXF1ZU9mPFUgZXh0ZW5kcyBQYXJ0aWFsSXRlcmFibGU+KHNvdXJjZTogVSwgaXNEaWZmZXJlbnQ/OiAobmV4dDogSGVscGVyQXN5bmNJdGVyYWJsZTxVPiwgcHJldjogSGVscGVyQXN5bmNJdGVyYWJsZTxVPikgPT4gYm9vbGVhbiB8IFByb21pc2VMaWtlPGJvb2xlYW4+KTogQXN5bmNFeHRyYUl0ZXJhYmxlPEhlbHBlckFzeW5jSXRlcmFibGU8VT4+IHtcbiAgcmV0dXJuIHVuaXF1ZS5jYWxsKHNvdXJjZSwgaXNEaWZmZXJlbnQpIGFzIEFzeW5jRXh0cmFJdGVyYWJsZTxIZWxwZXJBc3luY0l0ZXJhYmxlPFU+Pjtcbn1cbmZ1bmN0aW9uIGluaXRpYWxseU9mPFUgZXh0ZW5kcyBQYXJ0aWFsSXRlcmFibGUsIEkgPSBIZWxwZXJBc3luY0l0ZXJhYmxlPFU+Pihzb3VyY2U6IFUsIGluaXRWYWx1ZTogSSk6IEFzeW5jRXh0cmFJdGVyYWJsZTxIZWxwZXJBc3luY0l0ZXJhYmxlPFU+IHwgST4ge1xuICByZXR1cm4gaW5pdGlhbGx5LmNhbGwoc291cmNlLCBpbml0VmFsdWUpIGFzIEFzeW5jRXh0cmFJdGVyYWJsZTxIZWxwZXJBc3luY0l0ZXJhYmxlPFU+IHwgST47XG59XG5mdW5jdGlvbiB3YWl0Rm9yT2Y8VSBleHRlbmRzIFBhcnRpYWxJdGVyYWJsZT4oc291cmNlOiBVLCBjYjogKGRvbmU6ICh2YWx1ZTogdm9pZCB8IFByb21pc2VMaWtlPHZvaWQ+KSA9PiB2b2lkKSA9PiB2b2lkKTogQXN5bmNFeHRyYUl0ZXJhYmxlPEhlbHBlckFzeW5jSXRlcmFibGU8VT4+IHtcbiAgcmV0dXJuIHdhaXRGb3IuY2FsbChzb3VyY2UsIGNiKSBhcyBBc3luY0V4dHJhSXRlcmFibGU8SGVscGVyQXN5bmNJdGVyYWJsZTxVPj47XG59XG5mdW5jdGlvbiBtdWx0aU9mPFUgZXh0ZW5kcyBQYXJ0aWFsSXRlcmFibGU+KHNvdXJjZTogVSk6IEFzeW5jRXh0cmFJdGVyYWJsZTxIZWxwZXJBc3luY0l0ZXJhYmxlPFU+PiB7XG4gIHJldHVybiBtdWx0aS5jYWxsKHNvdXJjZSkgYXMgQXN5bmNFeHRyYUl0ZXJhYmxlPEhlbHBlckFzeW5jSXRlcmFibGU8VT4+O1xufVxuZnVuY3Rpb24gY29uc3VtZU9mPFUgZXh0ZW5kcyBQYXJ0aWFsSXRlcmFibGU+KHNvdXJjZTogVSwgZj86ICh1OiBIZWxwZXJBc3luY0l0ZXJhYmxlPFU+KSA9PiB2b2lkIHwgUHJvbWlzZUxpa2U8dm9pZD4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgcmV0dXJuIGNvbnN1bWUuY2FsbChzb3VyY2UsIGYpO1xufVxuZXhwb3J0IHtcbiAgbWFwT2YgYXMgbWFwLFxuICBmaWx0ZXJPZiBhcyBmaWx0ZXIsXG4gIHVuaXF1ZU9mIGFzIHVuaXF1ZSxcbiAgaW5pdGlhbGx5T2YgYXMgaW5pdGlhbGx5LFxuICB3YWl0Rm9yT2YgYXMgd2FpdEZvcixcbiAgbXVsdGlPZiBhcyBtdWx0aSxcbiAgY29uc3VtZU9mIGFzIGNvbnN1bWVcbn07XG5cbmV4cG9ydCBmdW5jdGlvbiBhdWdtZW50R2xvYmFsQXN5bmNHZW5lcmF0b3JzKCkge1xuICBsZXQgZyA9IChhc3luYyBmdW5jdGlvbiogKCkgeyB9KSgpO1xuICB3aGlsZSAoZykge1xuICAgIGNvbnN0IGRlc2MgPSBPYmplY3QuZ2V0T3duUHJvcGVydHlEZXNjcmlwdG9yKGcsIFN5bWJvbC5hc3luY0l0ZXJhdG9yKTtcbiAgICBpZiAoZGVzYykge1xuICAgICAgaXRlcmFibGVIZWxwZXJzKGcpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuICAgIGcgPSBPYmplY3QuZ2V0UHJvdG90eXBlT2YoZyk7XG4gIH1cbiAgaWYgKCFnKSB7XG4gICAgY29uc29sZS53YXJuKFwiRmFpbGVkIHRvIGF1Z21lbnQgdGhlIHByb3RvdHlwZSBvZiBgKGFzeW5jIGZ1bmN0aW9uKigpKSgpYFwiKTtcbiAgfVxufVxuXG4iLCAiLyogSW50ZXJuYWwgKG5vdCBleHBvcnRlZCBieSBhaS11aS50cyk6IHRoZSBzb3VyY2UgY3VycmVudGx5IFwiZmVlZGluZ1wiIGEgcHJvcGVydHkgb2YgYW4gb2JqZWN0LCB0aGF0IGlzLCBhc3NpZ25pbmdcbiAgdmFsdWVzIHRvIGl0IG92ZXIgdGltZS4gQSBzb3VyY2UgaXMgYW4gYXN5bmMgaXRlcmFibGUgb3IgYSBwcm9taXNlIGFzc2lnbmVkIGFzIGFuIGF0dHJpYnV0ZSwgb3IgYW4gYXN5bmMgaXRlcmFibGVcbiAgcGlwZWQgaW50byBhbiBpdGVyYWJsZSBwcm9wZXJ0eS5cblxuICBPbmx5IHVzZWQgd2hlbiB0aGUgYGxhdGVzdEFzc2lnbm1lbnRXaW5zYCBvcHRpb24gaXMgc2V0ICgjNjQpLiBUaGVuLCBhc3NpZ25pbmcgYW55dGhpbmcgdG8gYSBwcm9wZXJ0eSBzdG9wcyB0aGUgc291cmNlXG4gIGN1cnJlbnRseSBmZWVkaW5nIGl0LCBzbyB0aGUgbW9zdCByZWNlbnQgYXNzaWdubWVudCB3aW5zLiBBc3NpZ25tZW50cyBtYWRlIGJ5IGEgc291cmNlIGl0c2VsZiAoYW5kIEFJLVVJJ3Mgb3duXG4gIGludGVybmFsIGFzc2lnbm1lbnRzKSBhcmUgbWFkZSB3aXRoaW4gYGFzRmVlZCgpYCwgYW5kIGRvbid0IHN0b3AgYW55dGhpbmcuXG4qL1xuXG5leHBvcnQgaW50ZXJmYWNlIEZlZWQge1xuICBzb3VyY2U6IHVua25vd247ICAvLyBUaGUgYXN5bmMgaXRlcmFibGUgb3IgcHJvbWlzZVxuICBzdG9wKCk6IHZvaWQ7ICAgICAvLyBTdG9wIGl0IGFzc2lnbmluZyB2YWx1ZXNcbn1cblxuY29uc3QgZmVlZHMgPSBuZXcgV2Vha01hcDxvYmplY3QsIE1hcDxQcm9wZXJ0eUtleSwgRmVlZD4+KCk7XG5sZXQgZmVlZGluZyA9IDA7XG5cbi8qIFRydWUgaWYgYW4gYXNzaWdubWVudCBpcyBiZWluZyBtYWRlIGJ5IGEgc291cmNlIChvciBieSBBSS1VSSBpdHNlbGYpLCByYXRoZXIgdGhhbiBieSB0aGUgdXNlciAqL1xuZXhwb3J0IGZ1bmN0aW9uIGlzRmVlZGluZygpIHtcbiAgcmV0dXJuIGZlZWRpbmcgPiAwO1xufVxuXG4vKiBNYWtlIGFzc2lnbm1lbnRzIGFzIGEgc291cmNlIChvciBpbnRlcm5hbGx5KSwgc28gdGhleSBkb24ndCBzdG9wIHRoZSBzb3VyY2UgZmVlZGluZyB0aGUgcHJvcGVydHkgKi9cbmV4cG9ydCBmdW5jdGlvbiBhc0ZlZWQoZm46ICgpID0+IHZvaWQpIHtcbiAgZmVlZGluZyArPSAxO1xuICB0cnkge1xuICAgIGZuKCk7XG4gIH0gZmluYWxseSB7XG4gICAgZmVlZGluZyAtPSAxO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjdXJyZW50RmVlZChvYmo6IG9iamVjdCwgazogUHJvcGVydHlLZXkpIHtcbiAgcmV0dXJuIGZlZWRzLmdldChvYmopPy5nZXQoayk7XG59XG5cbi8qIFN0b3AgdGhlIHNvdXJjZSBjdXJyZW50bHkgZmVlZGluZyBvYmpba10sIGlmIGFueSAqL1xuZXhwb3J0IGZ1bmN0aW9uIHN0b3BGZWVkKG9iajogb2JqZWN0LCBrOiBQcm9wZXJ0eUtleSkge1xuICBjb25zdCBtYXAgPSBmZWVkcy5nZXQob2JqKTtcbiAgY29uc3QgZmVlZCA9IG1hcD8uZ2V0KGspO1xuICBpZiAoZmVlZCkge1xuICAgIG1hcCEuZGVsZXRlKGspO1xuICAgIGZlZWQuc3RvcCgpO1xuICB9XG59XG5cbi8qIGBmZWVkYCBpcyBub3cgdGhlIHNvdXJjZSBmZWVkaW5nIG9ialtrXS4gQW55IG90aGVyIHNvdXJjZSBpcyBzdG9wcGVkICovXG5leHBvcnQgZnVuY3Rpb24gc3RhcnRGZWVkKG9iajogb2JqZWN0LCBrOiBQcm9wZXJ0eUtleSwgZmVlZDogRmVlZCkge1xuICBzdG9wRmVlZChvYmosIGspO1xuICBsZXQgbWFwID0gZmVlZHMuZ2V0KG9iaik7XG4gIGlmICghbWFwKSBmZWVkcy5zZXQob2JqLCBtYXAgPSBuZXcgTWFwKCkpO1xuICBtYXAuc2V0KGssIGZlZWQpO1xufVxuXG4vKiBgZmVlZGAgaGFzIGZpbmlzaGVkLCBzbyBmb3JnZXQgaXQgKHVubGVzcyBhbm90aGVyIHNvdXJjZSBoYXMgYWxyZWFkeSByZXBsYWNlZCBpdCkgKi9cbmV4cG9ydCBmdW5jdGlvbiBlbmRGZWVkKG9iajogb2JqZWN0LCBrOiBQcm9wZXJ0eUtleSwgZmVlZDogRmVlZCkge1xuICBjb25zdCBtYXAgPSBmZWVkcy5nZXQob2JqKTtcbiAgaWYgKG1hcD8uZ2V0KGspID09PSBmZWVkKVxuICAgIG1hcC5kZWxldGUoayk7XG59XG4iLCAiLyogVGVzdHMgZm9yIERPTSBub2RlcyB0aGF0IGRvbid0IGRlcGVuZCBvbiB0aGUgZ2xvYmFsIGBOb2RlYCBvciBgRWxlbWVudGAgY29uc3RydWN0b3JzLCBzbyB0aGF0IG5vZGVzXG4gIGNyZWF0ZWQgYnkgYW5vdGhlciB3aW5kb3cgKHN1Y2ggYXMgYW4gaWZyYW1lLCBvciBhbm90aGVyIGpzZG9tIGluc3RhbmNlKSBhcmUgcmVjb2duaXNlZCwgYXMgYXJlXG4gIG5vZGVzIGluIGVudmlyb25tZW50cyB3aGVyZSB0aG9zZSBnbG9iYWxzIGRvbid0IGV4aXN0LiAqL1xuXG5leHBvcnQgY29uc3QgWEhUTUxfTlMgPSAnaHR0cDovL3d3dy53My5vcmcvMTk5OS94aHRtbCc7XG5cbmV4cG9ydCBmdW5jdGlvbiBpc05vZGUoeDogYW55KTogeCBpcyBOb2RlIHtcbiAgcmV0dXJuIHggIT09IG51bGwgJiYgdHlwZW9mIHggPT09ICdvYmplY3QnXG4gICAgJiYgdHlwZW9mIHgubm9kZVR5cGUgPT09ICdudW1iZXInICYmIHR5cGVvZiB4Lm5vZGVOYW1lID09PSAnc3RyaW5nJyAmJiB0eXBlb2YgeC5jbG9uZU5vZGUgPT09ICdmdW5jdGlvbic7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc0VsZW1lbnQoeDogYW55KTogeCBpcyBFbGVtZW50IHtcbiAgcmV0dXJuIGlzTm9kZSh4KSAmJiB4Lm5vZGVUeXBlID09PSAxIC8qIE5vZGUuRUxFTUVOVF9OT0RFICovO1xufVxuXG4vKiBFcXVpdmFsZW50IHRvIGB4IGluc3RhbmNlb2YgSFRNTEVsZW1lbnRgIGluIHRoZSBlbGVtZW50J3Mgb3duIHdpbmRvdyAqL1xuZXhwb3J0IGZ1bmN0aW9uIGlzSFRNTEVsZW1lbnQoeDogYW55KTogeCBpcyBIVE1MRWxlbWVudCB7XG4gIHJldHVybiBpc0VsZW1lbnQoeCkgJiYgeC5uYW1lc3BhY2VVUkkgPT09IFhIVE1MX05TO1xufVxuIiwgImltcG9ydCB7IERFQlVHLCBjb25zb2xlLCB0aW1lT3V0V2FybiB9IGZyb20gJy4vZGVidWcuanMnO1xuaW1wb3J0IHsgaXNQcm9taXNlTGlrZSB9IGZyb20gJy4vZGVmZXJyZWQuanMnO1xuaW1wb3J0IHsgaXNOb2RlLCBpc0VsZW1lbnQgfSBmcm9tICcuL2RvbS5qcyc7XG5pbXBvcnQgeyBpdGVyYWJsZUhlbHBlcnMsIG1lcmdlLCBBc3luY0V4dHJhSXRlcmFibGUsIHF1ZXVlSXRlcmF0YWJsZUl0ZXJhdG9yIH0gZnJvbSBcIi4vaXRlcmF0b3JzLmpzXCI7XG5cbi8qXG4gIGB3aGVuKC4uLi4pYCBpcyBib3RoIGFuIEFzeW5jSXRlcmFibGUgb2YgdGhlIGV2ZW50cyBpdCBjYW4gZ2VuZXJhdGUgYnkgb2JzZXJ2YXRpb24sXG4gIGFuZCBhIGZ1bmN0aW9uIHRoYXQgY2FuIG1hcCB0aG9zZSBldmVudHMgdG8gYSBzcGVjaWZpZWQgdHlwZSwgZWc6XG5cbiAgdGhpcy53aGVuKCdrZXl1cDojZWxlbWV0JykgPT4gQXN5bmNJdGVyYWJsZTxLZXlib2FyZEV2ZW50PlxuICB0aGlzLndoZW4oJyNlbGVtZXQnKShlID0+IGUudGFyZ2V0KSA9PiBBc3luY0l0ZXJhYmxlPEV2ZW50VGFyZ2V0PlxuKi9cbi8vIFZhcmFyZ3MgdHlwZSBwYXNzZWQgdG8gXCJ3aGVuXCJcbnR5cGUgV2hlblBhcmFtZXRlcjxJRFMgZXh0ZW5kcyBzdHJpbmcgPSBzdHJpbmc+ID0gVmFsaWRXaGVuU2VsZWN0b3I8SURTPlxuICB8IEVsZW1lbnQgLyogSW1wbGllcyBcImNoYW5nZVwiIGV2ZW50ICovXG4gIHwgUHJvbWlzZTxhbnk+IC8qIEp1c3QgZ2V0cyB3cmFwcGVkIGluIGEgc2luZ2xlIGB5aWVsZGAgKi9cbiAgfCBBc3luY0l0ZXJhYmxlPGFueT5cbiAgfCBQYXJ0aWFsPEFzeW5jRXh0cmFJdGVyYWJsZTxhbnk+PiAvKiBBbiBpdGVyYWJsZSBwcm9wZXJ0eSwgd2hvc2UgdHlwZSBtYXJrcyBpdHMgYXN5bmMgaXRlcmF0b3IgYXMgb3B0aW9uYWwgKCM3NCkgKi9cblxuZXhwb3J0IHR5cGUgV2hlblBhcmFtZXRlcnM8SURTIGV4dGVuZHMgc3RyaW5nID0gc3RyaW5nPiA9IFJlYWRvbmx5QXJyYXk8V2hlblBhcmFtZXRlcjxJRFM+PlxuXG4vLyBUaGUgSXRlcmF0ZWQgdHlwZSBnZW5lcmF0ZWQgYnkgXCJ3aGVuXCIsIGJhc2VkIG9uIHRoZSBwYXJhbWV0ZXJzXG4vLyBUaGUgdmFsdWUgdHlwZSBvZiBhbiBpdGVyYWJsZSBwcm9wZXJ0eSAoc2VlIEl0ZXJhYmxlVHlwZSBpbiBpdGVyYXRvcnMudHMpLCB3aGljaCBpc24ndCBhbiBBc3luY0l0ZXJhYmxlIHRvIFRTXG50eXBlIEl0ZXJhYmxlUHJvcGVydHlUeXBlPFE+ID0gUSBleHRlbmRzIEFzeW5jSXRlcmFibGU8YW55PiB8IHN0cmluZyB8IEVsZW1lbnQgfCBQcm9taXNlTGlrZTxhbnk+ID8gbmV2ZXJcbiAgOiBRIGV4dGVuZHMgUGFydGlhbDxBc3luY0V4dHJhSXRlcmFibGU8aW5mZXIgVj4+ID8gdW5rbm93biBleHRlbmRzIFYgPyBuZXZlciA6IFZcbiAgOiBuZXZlclxuXG50eXBlIFdoZW5JdGVyYXRlZFR5cGU8UyBleHRlbmRzIFdoZW5QYXJhbWV0ZXJzPiA9XG4gIChFeHRyYWN0PFNbbnVtYmVyXSwgQXN5bmNJdGVyYWJsZTxhbnk+PiBleHRlbmRzIEFzeW5jSXRlcmFibGU8aW5mZXIgST4gPyB1bmtub3duIGV4dGVuZHMgSSA/IG5ldmVyIDogSSA6IG5ldmVyKVxuICB8IEl0ZXJhYmxlUHJvcGVydHlUeXBlPFNbbnVtYmVyXT5cbiAgfCBFeHRyYWN0RXZlbnRzPEV4dHJhY3Q8U1tudW1iZXJdLCBzdHJpbmc+PlxuICB8IChFeHRyYWN0PFNbbnVtYmVyXSwgRWxlbWVudD4gZXh0ZW5kcyBuZXZlciA/IG5ldmVyIDogRXZlbnQpXG5cbnR5cGUgTWFwcGFibGVJdGVyYWJsZTxBIGV4dGVuZHMgQXN5bmNJdGVyYWJsZTxhbnk+PiA9XG4gIEEgZXh0ZW5kcyBBc3luY0l0ZXJhYmxlPGluZmVyIFQ+ID9cbiAgQSAmIEFzeW5jRXh0cmFJdGVyYWJsZTxUPiAmXG4gICg8Uj4obWFwcGVyOiAodmFsdWU6IEEgZXh0ZW5kcyBBc3luY0l0ZXJhYmxlPGluZmVyIFQ+ID8gVCA6IG5ldmVyKSA9PiBSKSA9PiAoQXN5bmNFeHRyYUl0ZXJhYmxlPEF3YWl0ZWQ8Uj4+KSlcbiAgOiBuZXZlclxuXG4vLyBUaGUgZXh0ZW5kZWQgaXRlcmF0b3IgdGhhdCBzdXBwb3J0cyBhc3luYyBpdGVyYXRvciBtYXBwaW5nLCBjaGFpbmluZywgZXRjXG5leHBvcnQgdHlwZSBXaGVuUmV0dXJuPFMgZXh0ZW5kcyBXaGVuUGFyYW1ldGVycz4gPVxuICBNYXBwYWJsZUl0ZXJhYmxlPFxuICAgIEFzeW5jRXh0cmFJdGVyYWJsZTxcbiAgICAgIFdoZW5JdGVyYXRlZFR5cGU8Uz4+PlxuXG50eXBlIEVtcHR5T2JqZWN0ID0gUmVjb3JkPHN0cmluZyB8IHN5bWJvbCB8IG51bWJlciwgbmV2ZXI+XG5cbmludGVyZmFjZSBTcGVjaWFsV2hlbkV2ZW50cyB7XG4gIFwiQHN0YXJ0XCI6IEVtcHR5T2JqZWN0LCAgLy8gQWx3YXlzIGZpcmVzIHdoZW4gcmVmZXJlbmNlZFxuICBcIkByZWFkeVwiOiBFbXB0eU9iamVjdCAgIC8vIEZpcmVzIHdoZW4gYWxsIEVsZW1lbnQgc3BlY2lmaWVkIHNvdXJjZXMgYXJlIG1vdW50ZWQgaW4gdGhlIERPTVxufVxuXG5leHBvcnQgY29uc3QgUmVhZHkgPSBPYmplY3QuZnJlZXplKHt9KTtcblxuaW50ZXJmYWNlIFdoZW5FdmVudHMgZXh0ZW5kcyBHbG9iYWxFdmVudEhhbmRsZXJzRXZlbnRNYXAsIFNwZWNpYWxXaGVuRXZlbnRzIHsgfVxudHlwZSBFdmVudE5hbWVMaXN0PFQgZXh0ZW5kcyBzdHJpbmc+ID0gVCBleHRlbmRzIGtleW9mIFdoZW5FdmVudHNcbiAgPyBUXG4gIDogVCBleHRlbmRzIGAke2luZmVyIFMgZXh0ZW5kcyBrZXlvZiBXaGVuRXZlbnRzfSwke2luZmVyIFJ9YFxuICA/IEV2ZW50TmFtZUxpc3Q8Uj4gZXh0ZW5kcyBuZXZlciA/IG5ldmVyIDogYCR7U30sJHtFdmVudE5hbWVMaXN0PFI+fWBcbiAgOiBuZXZlclxuXG50eXBlIEV2ZW50TmFtZVVuaW9uPFQgZXh0ZW5kcyBzdHJpbmc+ID0gVCBleHRlbmRzIGtleW9mIFdoZW5FdmVudHNcbiAgPyBUXG4gIDogVCBleHRlbmRzIGAke2luZmVyIFMgZXh0ZW5kcyBrZXlvZiBXaGVuRXZlbnRzfSwke2luZmVyIFJ9YFxuICA/IEV2ZW50TmFtZUxpc3Q8Uj4gZXh0ZW5kcyBuZXZlciA/IG5ldmVyIDogUyB8IEV2ZW50TmFtZUxpc3Q8Uj5cbiAgOiBuZXZlclxuXG5cbnR5cGUgRXZlbnRBdHRyaWJ1dGUgPSBgJHtrZXlvZiBHbG9iYWxFdmVudEhhbmRsZXJzRXZlbnRNYXB9YFxuLy8gTm90ZTogdGhpcyBzbG93cyBkb3duIHR5cGVzY3JpcHQuIFNpbXBseSBkZWZpbmluZyBgQ1NTSWRlbnRpZmllciA9IHN0cmluZ2AgaXMgcXVpY2tlciwgYnV0IHByZXZlbnRzIHdoZW4gdmFsaWRhdGluZyBzdWItSURTcyBvciBzZWxlY3RvciBmb3JtYXR0aW5nXG50eXBlIENTU0lkZW50aWZpZXI8SURTIGV4dGVuZHMgc3RyaW5nID0gc3RyaW5nPiA9IGAjJHtJRFN9YCB8IGAjJHtJRFN9PmAgfCBgLiR7c3RyaW5nfWAgfCBgWyR7c3RyaW5nfV1gXG5cbi8qIFZhbGlkV2hlblNlbGVjdG9ycyBhcmU6XG4gICAgQHN0YXJ0XG4gICAgQHJlYWR5XG4gICAgZXZlbnQ6c2VsZWN0b3JcbiAgICBldmVudCAgICAgICAgICAgXCJ0aGlzXCIgZWxlbWVudCwgZXZlbnQgdHlwZT0nZXZlbnQnXG4gICAgc2VsZWN0b3IgICAgICAgIHNwZWNpZmljZWQgc2VsZWN0b3JzLCBpbXBsaWVzIFwiY2hhbmdlXCIgZXZlbnRcbiovXG5cbmV4cG9ydCB0eXBlIFZhbGlkV2hlblNlbGVjdG9yPElEUyBleHRlbmRzIHN0cmluZyA9IHN0cmluZz4gPSBgJHtrZXlvZiBTcGVjaWFsV2hlbkV2ZW50c31gXG4gIHwgYCR7RXZlbnRBdHRyaWJ1dGV9OiR7Q1NTSWRlbnRpZmllcjxJRFM+fWBcbiAgfCBFdmVudEF0dHJpYnV0ZVxuICB8IENTU0lkZW50aWZpZXI8SURTPlxuXG50eXBlIElzVmFsaWRXaGVuU2VsZWN0b3I8Uz4gPSBTIGV4dGVuZHMgVmFsaWRXaGVuU2VsZWN0b3IgPyBTIDogbmV2ZXJcblxudHlwZSBFeHRyYWN0RXZlbnROYW1lczxTPlxuICA9IFMgZXh0ZW5kcyBrZXlvZiBTcGVjaWFsV2hlbkV2ZW50cyA/IFNcbiAgOiBTIGV4dGVuZHMgYCR7aW5mZXIgVn06JHtDU1NJZGVudGlmaWVyfWAgPyBFdmVudE5hbWVVbmlvbjxWPiBleHRlbmRzIG5ldmVyID8gbmV2ZXIgOiBFdmVudE5hbWVVbmlvbjxWPlxuICA6IFMgZXh0ZW5kcyBrZXlvZiBXaGVuRXZlbnRzID8gRXZlbnROYW1lVW5pb248Uz4gZXh0ZW5kcyBuZXZlciA/IG5ldmVyIDogRXZlbnROYW1lVW5pb248Uz5cbiAgOiBTIGV4dGVuZHMgQ1NTSWRlbnRpZmllciA/ICdjaGFuZ2UnXG4gIDogbmV2ZXJcblxudHlwZSBFeHRyYWN0RXZlbnRzPFM+ID0gV2hlbkV2ZW50c1tFeHRyYWN0RXZlbnROYW1lczxTPl1cblxuLyoqIHdoZW4gKiovXG5pbnRlcmZhY2UgRXZlbnRPYnNlcnZhdGlvbjxFdmVudE5hbWUgZXh0ZW5kcyBrZXlvZiBHbG9iYWxFdmVudEhhbmRsZXJzRXZlbnRNYXA+IHtcbiAgcHVzaDogKGV2OiBHbG9iYWxFdmVudEhhbmRsZXJzRXZlbnRNYXBbRXZlbnROYW1lXSkgPT4gdm9pZDtcbiAgdGVybWluYXRlOiAoZXg6IEVycm9yKSA9PiB2b2lkO1xuICBjb250YWluZXJSZWY6IFdlYWtSZWY8RWxlbWVudD5cbiAgc2VsZWN0b3I6IHN0cmluZyB8IG51bGw7XG4gIGluY2x1ZGVDaGlsZHJlbjogYm9vbGVhbjtcbn1cblxuLy8gS2V5ZWQgYnkgZG9jdW1lbnQsIHRoZW4gZXZlbnQgbmFtZSwgdGhlbiBjb250YWluZXIuIFRoZSBjb250YWluZXJzIGFyZSB3ZWFrbHkgaGVsZCBzbyB0aGF0IGFuIGVsZW1lbnQgdGhhdFxuLy8gdXNlZCBgd2hlbiguLi4pYCBjYW4gYmUgZ2FyYmFnZSBjb2xsZWN0ZWQgb25jZSBpdCBpcyByZW1vdmVkIGZyb20gdGhlIERPTS5cbmNvbnN0IGV2ZW50T2JzZXJ2YXRpb25zID0gbmV3IFdlYWtNYXA8RG9jdW1lbnRGcmFnbWVudCB8IERvY3VtZW50LCBNYXA8a2V5b2YgV2hlbkV2ZW50cywgV2Vha01hcDxFbGVtZW50IHwgRG9jdW1lbnRGcmFnbWVudCB8IERvY3VtZW50LCBTZXQ8RXZlbnRPYnNlcnZhdGlvbjxrZXlvZiBHbG9iYWxFdmVudEhhbmRsZXJzRXZlbnRNYXA+Pj4+PigpO1xuXG5mdW5jdGlvbiBkb2NFdmVudEhhbmRsZXI8RXZlbnROYW1lIGV4dGVuZHMga2V5b2YgR2xvYmFsRXZlbnRIYW5kbGVyc0V2ZW50TWFwPih0aGlzOiBEb2N1bWVudEZyYWdtZW50IHwgRG9jdW1lbnQsIGV2OiBHbG9iYWxFdmVudEhhbmRsZXJzRXZlbnRNYXBbRXZlbnROYW1lXSkge1xuICBpZiAoIWV2ZW50T2JzZXJ2YXRpb25zLmhhcyh0aGlzKSlcbiAgICBldmVudE9ic2VydmF0aW9ucy5zZXQodGhpcywgbmV3IE1hcCgpKTtcblxuICBjb25zdCBvYnNlcnZhdGlvbnMgPSBldmVudE9ic2VydmF0aW9ucy5nZXQodGhpcykhLmdldChldi50eXBlIGFzIGtleW9mIEdsb2JhbEV2ZW50SGFuZGxlcnNFdmVudE1hcCk7XG4gIGlmIChvYnNlcnZhdGlvbnMpIHtcbiAgICBsZXQgdGFyZ2V0ID0gZXYudGFyZ2V0O1xuICAgIHdoaWxlIChpc05vZGUodGFyZ2V0KSkge1xuICAgICAgY29uc3QgY29udGFpbmVyT2JzZXJ2YXRpb25zID0gb2JzZXJ2YXRpb25zLmdldCh0YXJnZXQgYXMgRWxlbWVudCk7XG4gICAgICBpZiAoY29udGFpbmVyT2JzZXJ2YXRpb25zKSB7XG4gICAgICAgIGZvciAoY29uc3QgbyBvZiBjb250YWluZXJPYnNlcnZhdGlvbnMpIHtcbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgY29uc3QgeyBwdXNoLCB0ZXJtaW5hdGUsIGNvbnRhaW5lclJlZiwgc2VsZWN0b3IsIGluY2x1ZGVDaGlsZHJlbiB9ID0gbztcbiAgICAgICAgICAgIGNvbnN0IGNvbnRhaW5lciA9IGNvbnRhaW5lclJlZi5kZXJlZigpO1xuICAgICAgICAgICAgaWYgKCFjb250YWluZXIgfHwgIWNvbnRhaW5lci5pc0Nvbm5lY3RlZCkge1xuICAgICAgICAgICAgICBjb25zdCBtc2cgPSBcIkNvbnRhaW5lciBgI1wiICsgY29udGFpbmVyPy5pZCArIFwiPlwiICsgKHNlbGVjdG9yIHx8ICcnKSArIFwiYCByZW1vdmVkIGZyb20gRE9NLiBSZW1vdmluZyBzdWJzY3JpcHRpb25cIjtcbiAgICAgICAgICAgICAgY29udGFpbmVyT2JzZXJ2YXRpb25zLmRlbGV0ZShvKTtcbiAgICAgICAgICAgICAgdGVybWluYXRlKG5ldyBFcnJvcihtc2cpKTtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIGlmIChzZWxlY3Rvcikge1xuICAgICAgICAgICAgICAgIC8vIFB1c2ggb25jZSBmb3IgZWFjaCBlbGVtZW50IG1hdGNoaW5nIHRoZSBzZWxlY3RvciB0aGF0IGlzIChvciwgaWYgaW5jbHVkZUNoaWxkcmVuLCBjb250YWlucylcbiAgICAgICAgICAgICAgICAvLyB0aGUgZXZlbnQgdGFyZ2V0IGFuZCBpcyBhIGRlc2NlbmRhbnQgb2YgdGhlIGNvbnRhaW5lci4gVGhpcyBpcyB0aGUgc2FtZSBzZXQgb2YgZWxlbWVudHMgYXNcbiAgICAgICAgICAgICAgICAvLyBjb250YWluZXIucXVlcnlTZWxlY3RvckFsbChzZWxlY3RvcikgZmlsdGVyZWQgYnkgdGhvc2UgY29uZGl0aW9ucywgYnV0IGZvdW5kIGJ5IHdhbGtpbmcgZnJvbVxuICAgICAgICAgICAgICAgIC8vIHRoZSB0YXJnZXQgdXAgdG8gdGhlIGNvbnRhaW5lciAoZXhjbHVzaXZlKSwgcmF0aGVyIHRoYW4gc2VhcmNoaW5nIHRoZSB3aG9sZSBjb250YWluZXIuXG4gICAgICAgICAgICAgICAgLy8gTm90ZTogc2VsZWN0b3JzIGFyZSBuZXZlciByZWxhdGl2ZSB0byB0aGUgY29udGFpbmVyIChlZy4gYDpzY29wZWApLCBhcyB3aGVuKCkgcmVqZWN0cyB0aGVtXG4gICAgICAgICAgICAgICAgbGV0IG1hdGNoZXMgPSAwO1xuICAgICAgICAgICAgICAgIGxldCBuID0gZXYudGFyZ2V0IGFzIE5vZGUgfCBudWxsO1xuICAgICAgICAgICAgICAgIGZvciAoOyBuICYmIG4gIT09IGNvbnRhaW5lcjsgbiA9IG4ucGFyZW50Tm9kZSkge1xuICAgICAgICAgICAgICAgICAgaWYgKG4ubm9kZVR5cGUgPT09IDEgLyogRUxFTUVOVF9OT0RFICovICYmIChpbmNsdWRlQ2hpbGRyZW4gfHwgbiA9PT0gZXYudGFyZ2V0KSAmJiAobiBhcyBFbGVtZW50KS5tYXRjaGVzKHNlbGVjdG9yKSlcbiAgICAgICAgICAgICAgICAgICAgbWF0Y2hlcyArPSAxO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBpZiAobiA9PT0gY29udGFpbmVyKSB7XG4gICAgICAgICAgICAgICAgICB3aGlsZSAobWF0Y2hlcy0tKVxuICAgICAgICAgICAgICAgICAgICBwdXNoKGV2KTtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgaWYgKGluY2x1ZGVDaGlsZHJlbiA/IGNvbnRhaW5lci5jb250YWlucyhldi50YXJnZXQgYXMgTm9kZSkgOiBldi50YXJnZXQgPT09IGNvbnRhaW5lcilcbiAgICAgICAgICAgICAgICAgIHB1c2goZXYpXG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9IGNhdGNoIChleCkge1xuICAgICAgICAgICAgY29uc29sZS53YXJuKCdkb2NFdmVudEhhbmRsZXInLCBleCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIGlmICghY29udGFpbmVyT2JzZXJ2YXRpb25zLnNpemUpXG4gICAgICAgICAgb2JzZXJ2YXRpb25zLmRlbGV0ZSh0YXJnZXQgYXMgRWxlbWVudCk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0YXJnZXQgPT09IHRoaXMpIGJyZWFrO1xuICAgICAgdGFyZ2V0ID0gdGFyZ2V0LnBhcmVudE5vZGU7XG4gICAgfVxuICB9XG59XG5cbmZ1bmN0aW9uIGlzQ1NTU2VsZWN0b3Ioczogc3RyaW5nKTogcyBpcyBDU1NJZGVudGlmaWVyIHtcbiAgcmV0dXJuIEJvb2xlYW4ocyAmJiAocy5zdGFydHNXaXRoKCcjJykgfHwgcy5zdGFydHNXaXRoKCcuJykgfHwgKHMuc3RhcnRzV2l0aCgnWycpICYmIHMuZW5kc1dpdGgoJ10nKSkpKTtcbn1cblxuZnVuY3Rpb24gY2hpbGRsZXNzPFQgZXh0ZW5kcyBzdHJpbmcgfCBudWxsPihzZWw6IFQpOiBUIGV4dGVuZHMgbnVsbCA/IHsgaW5jbHVkZUNoaWxkcmVuOiB0cnVlLCBzZWxlY3RvcjogbnVsbCB9IDogeyBpbmNsdWRlQ2hpbGRyZW46IGJvb2xlYW4sIHNlbGVjdG9yOiBUIH0ge1xuICBjb25zdCBpbmNsdWRlQ2hpbGRyZW4gPSAhc2VsIHx8ICFzZWwuZW5kc1dpdGgoJz4nKVxuICByZXR1cm4geyBpbmNsdWRlQ2hpbGRyZW4sIHNlbGVjdG9yOiBpbmNsdWRlQ2hpbGRyZW4gPyBzZWwgOiBzZWwuc2xpY2UoMCwgLTEpIH0gYXMgYW55O1xufVxuXG5mdW5jdGlvbiBwYXJzZVdoZW5TZWxlY3RvcjxFdmVudE5hbWUgZXh0ZW5kcyBzdHJpbmc+KHdoYXQ6IElzVmFsaWRXaGVuU2VsZWN0b3I8RXZlbnROYW1lPik6IHVuZGVmaW5lZCB8IFtSZXR1cm5UeXBlPHR5cGVvZiBjaGlsZGxlc3M+LCBrZXlvZiBHbG9iYWxFdmVudEhhbmRsZXJzRXZlbnRNYXBdIHtcbiAgY29uc3QgcGFydHMgPSB3aGF0LnNwbGl0KCc6Jyk7XG4gIGlmIChwYXJ0cy5sZW5ndGggPT09IDEpIHtcbiAgICBpZiAoaXNDU1NTZWxlY3RvcihwYXJ0c1swXSkpXG4gICAgICByZXR1cm4gW2NoaWxkbGVzcyhwYXJ0c1swXSksIFwiY2hhbmdlXCJdO1xuICAgIHJldHVybiBbeyBpbmNsdWRlQ2hpbGRyZW46IHRydWUsIHNlbGVjdG9yOiBudWxsIH0sIHBhcnRzWzBdIGFzIGtleW9mIEdsb2JhbEV2ZW50SGFuZGxlcnNFdmVudE1hcF07XG4gIH1cbiAgaWYgKHBhcnRzLmxlbmd0aCA9PT0gMikge1xuICAgIGlmIChpc0NTU1NlbGVjdG9yKHBhcnRzWzFdKSAmJiAhaXNDU1NTZWxlY3RvcihwYXJ0c1swXSkpXG4gICAgICByZXR1cm4gW2NoaWxkbGVzcyhwYXJ0c1sxXSksIHBhcnRzWzBdIGFzIGtleW9mIEdsb2JhbEV2ZW50SGFuZGxlcnNFdmVudE1hcF1cbiAgfVxuICByZXR1cm4gdW5kZWZpbmVkO1xufVxuXG5mdW5jdGlvbiBkb1Rocm93KG1lc3NhZ2U6IHN0cmluZyk6IG5ldmVyIHtcbiAgdGhyb3cgbmV3IEVycm9yKG1lc3NhZ2UpO1xufVxuXG5mdW5jdGlvbiB3aGVuRXZlbnQ8RXZlbnROYW1lIGV4dGVuZHMgc3RyaW5nPihjb250YWluZXI6IEVsZW1lbnQsIHdoYXQ6IElzVmFsaWRXaGVuU2VsZWN0b3I8RXZlbnROYW1lPiwgdHJhY2tlcj86IFdoZW5SZW1vdmFsVHJhY2tlciwgb3duZXI6IEVsZW1lbnQgPSBjb250YWluZXIpIHtcbiAgLy8gVGhlIGV2ZW50IHNvdXJjZSBlbmRzIHdoZW4gdGhlIG9ic2VydmVkIGVsZW1lbnQsIG9yIHRoZSBlbGVtZW50IHdob3NlIGB3aGVuKClgIGNyZWF0ZWQgaXQsIGlzIHJlbW92ZWRcbiAgY29uc3Qgc3RvcFdpdGggPSBvd25lciA9PT0gY29udGFpbmVyID8gW2NvbnRhaW5lcl0gOiBbY29udGFpbmVyLCBvd25lcl07XG4gIGNvbnN0IFt7IGluY2x1ZGVDaGlsZHJlbiwgc2VsZWN0b3IgfSwgZXZlbnROYW1lXSA9IHBhcnNlV2hlblNlbGVjdG9yKHdoYXQpID8/IGRvVGhyb3coXCJJbnZhbGlkIFdoZW5TZWxlY3RvcjogXCIgKyB3aGF0KTtcblxuICBpZiAoIWV2ZW50T2JzZXJ2YXRpb25zLmhhcyhjb250YWluZXIub3duZXJEb2N1bWVudCkpXG4gICAgZXZlbnRPYnNlcnZhdGlvbnMuc2V0KGNvbnRhaW5lci5vd25lckRvY3VtZW50LCBuZXcgTWFwKCkpO1xuXG4gIGlmICghZXZlbnRPYnNlcnZhdGlvbnMuZ2V0KGNvbnRhaW5lci5vd25lckRvY3VtZW50KSEuaGFzKGV2ZW50TmFtZSkpIHtcbiAgICBjb250YWluZXIub3duZXJEb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKGV2ZW50TmFtZSwgZG9jRXZlbnRIYW5kbGVyLCB7XG4gICAgICBwYXNzaXZlOiB0cnVlLFxuICAgICAgY2FwdHVyZTogdHJ1ZVxuICAgIH0pO1xuICAgIGV2ZW50T2JzZXJ2YXRpb25zLmdldChjb250YWluZXIub3duZXJEb2N1bWVudCkhLnNldChldmVudE5hbWUsIG5ldyBXZWFrTWFwKCkpO1xuICB9XG5cbiAgY29uc3Qgb2JzZXJ2YXRpb25zID0gZXZlbnRPYnNlcnZhdGlvbnMuZ2V0KGNvbnRhaW5lci5vd25lckRvY3VtZW50KSEuZ2V0KGV2ZW50TmFtZSkhO1xuICAvLyBXaGVuIHRoZSBjb25zdW1lcihzKSBzdG9wLCByZW1vdmUgdGhpcyBvYnNlcnZhdGlvbiwgYW5kIHRoZSBjb250YWluZXIncyBlbnRyeSBvbmNlIGl0IGhhcyBub25lLlxuICAvLyBUaGUgY29udGFpbmVyJ3MgU2V0IGlzIGxvb2tlZCB1cCBhdCB0aGUgdGltZSwgbm90IGNhcHR1cmVkIGhlcmUsIGFzIGFuIGVtcHR5IFNldCBtYXkgaGF2ZSBiZWVuIHJlbW92ZWRcbiAgLy8gYW5kIHJlcGxhY2VkIGluIHRoZSBtZWFudGltZS5cbiAgY29uc3QgcXVldWUgPSBxdWV1ZUl0ZXJhdGFibGVJdGVyYXRvcjxHbG9iYWxFdmVudEhhbmRsZXJzRXZlbnRNYXBba2V5b2YgR2xvYmFsRXZlbnRIYW5kbGVyc0V2ZW50TWFwXT4oKCkgPT4ge1xuICAgIHRyYWNrZXI/Lm9uUmVtb3ZhbChzdG9wV2l0aCwgZGV0YWlscyk7XG4gICAgY29uc3QgY29udGFpbmVyT2JzZXJ2YXRpb25zID0gb2JzZXJ2YXRpb25zLmdldChjb250YWluZXIpO1xuICAgIGlmIChjb250YWluZXJPYnNlcnZhdGlvbnM/LmRlbGV0ZShkZXRhaWxzKSAmJiAhY29udGFpbmVyT2JzZXJ2YXRpb25zLnNpemUpXG4gICAgICBvYnNlcnZhdGlvbnMuZGVsZXRlKGNvbnRhaW5lcik7XG4gIH0pO1xuICBjb25zdCBkZXRhaWxzOiBFdmVudE9ic2VydmF0aW9uPGtleW9mIEdsb2JhbEV2ZW50SGFuZGxlcnNFdmVudE1hcD4gPSB7XG4gICAgcHVzaDogcXVldWUucHVzaCxcbiAgICB0ZXJtaW5hdGUoZXg6IEVycm9yKSB7IHF1ZXVlLnJldHVybj8uKGV4KSB9LFxuICAgIGNvbnRhaW5lclJlZjogbmV3IFdlYWtSZWYoY29udGFpbmVyKSxcbiAgICBpbmNsdWRlQ2hpbGRyZW4sXG4gICAgc2VsZWN0b3JcbiAgfTtcblxuICAvLyBFbmQgdGhlIHF1ZXVlIChhbmQgc28gaXRzIGNvbnN1bWVycykgd2hlbiB0aGUgY29udGFpbmVyIGlzIHJlbW92ZWQgZnJvbSB0aGUgZG9jdW1lbnQsIHJhdGhlciB0aGFuIHdoZW4gdGhlIG5leHRcbiAgLy8gZXZlbnQgb2YgdGhpcyB0eXBlIGhhcHBlbnMgKCM3NClcbiAgaWYgKHRyYWNrZXIpIHtcbiAgICBpZiAoc3RvcFdpdGguc29tZShlID0+IHRyYWNrZXIuaGFzKGUpKSkge1xuICAgICAgcXVldWUucmV0dXJuPy4oKTtcbiAgICAgIHJldHVybiBxdWV1ZS5tdWx0aSgpO1xuICAgIH1cbiAgICB0cmFja2VyLm9uUmVtb3ZhbChzdG9wV2l0aCwgZGV0YWlscywgKCkgPT4geyBxdWV1ZS5yZXR1cm4/LigpIH0pO1xuICB9XG5cbiAgY29udGFpbmVyQW5kU2VsZWN0b3JzTW91bnRlZChjb250YWluZXIsIHNlbGVjdG9yID8gW3NlbGVjdG9yXSA6IHVuZGVmaW5lZClcbiAgICAudGhlbihfID0+IHtcbiAgICAgIC8vIERvbid0IHN0YXJ0IG9ic2VydmluZyBpZiB0aGUgY29uc3VtZXIocykgc3RvcHBlZCB3aGlsZSB3YWl0aW5nIGZvciB0aGUgY29udGFpbmVyIHRvIGJlIG1vdW50ZWRcbiAgICAgIGlmIChxdWV1ZS5sZW5ndGggPCAwKVxuICAgICAgICByZXR1cm47XG4gICAgICBpZiAoIW9ic2VydmF0aW9ucy5oYXMoY29udGFpbmVyKSlcbiAgICAgICAgb2JzZXJ2YXRpb25zLnNldChjb250YWluZXIsIG5ldyBTZXQoKSk7XG4gICAgICBvYnNlcnZhdGlvbnMuZ2V0KGNvbnRhaW5lcikhLmFkZChkZXRhaWxzKTtcbiAgICB9KTtcblxuICByZXR1cm4gcXVldWUubXVsdGkoKTtcbn1cblxuYXN5bmMgZnVuY3Rpb24qIGRvbmVJbW1lZGlhdGVseTxaPigpOiBBc3luY0l0ZXJhYmxlSXRlcmF0b3I8Wj4ge1xuICByZXR1cm4gdW5kZWZpbmVkIGFzIFo7XG59XG5cbi8qIFN5bnRhY3RpYyBzdWdhcjogY2hhaW5Bc3luYyBkZWNvcmF0ZXMgdGhlIHNwZWNpZmllZCBpdGVyYXRvciBzbyBpdCBjYW4gYmUgbWFwcGVkIGJ5XG4gIGEgZm9sbG93aW5nIGZ1bmN0aW9uLCBvciB1c2VkIGRpcmVjdGx5IGFzIGFuIGl0ZXJhYmxlICovXG5mdW5jdGlvbiBjaGFpbkFzeW5jPEEgZXh0ZW5kcyBBc3luY0V4dHJhSXRlcmFibGU8WD4sIFg+KHNyYzogQSk6IE1hcHBhYmxlSXRlcmFibGU8QT4ge1xuICBmdW5jdGlvbiBtYXBwYWJsZUFzeW5jSXRlcmFibGUobWFwcGVyOiBQYXJhbWV0ZXJzPHR5cGVvZiBzcmMubWFwPlswXSkge1xuICAgIHJldHVybiBzcmMubWFwKG1hcHBlcik7XG4gIH1cblxuICByZXR1cm4gT2JqZWN0LmFzc2lnbihpdGVyYWJsZUhlbHBlcnMobWFwcGFibGVBc3luY0l0ZXJhYmxlIGFzIHVua25vd24gYXMgQXN5bmNJdGVyYWJsZTxBPiksIHtcbiAgICBbU3ltYm9sLmFzeW5jSXRlcmF0b3JdOiAoKSA9PiBzcmNbU3ltYm9sLmFzeW5jSXRlcmF0b3JdKClcbiAgfSkgYXMgTWFwcGFibGVJdGVyYWJsZTxBPjtcbn1cblxuZnVuY3Rpb24gaXNWYWxpZFdoZW5TZWxlY3Rvcih3aGF0OiBXaGVuUGFyYW1ldGVyKTogd2hhdCBpcyBWYWxpZFdoZW5TZWxlY3RvciB7XG4gIGlmICghd2hhdClcbiAgICB0aHJvdyBuZXcgRXJyb3IoJ0ZhbHN5IGFzeW5jIHNvdXJjZSB3aWxsIG5ldmVyIGJlIHJlYWR5XFxuXFxuJyArIEpTT04uc3RyaW5naWZ5KHdoYXQpKTtcbiAgcmV0dXJuIHR5cGVvZiB3aGF0ID09PSAnc3RyaW5nJyAmJiB3aGF0WzBdICE9PSAnQCcgJiYgQm9vbGVhbihwYXJzZVdoZW5TZWxlY3Rvcih3aGF0KSk7XG59XG5cbmFzeW5jIGZ1bmN0aW9uKiBvbmNlPFQ+KHA6IFByb21pc2U8VD4pIHtcbiAgeWllbGQgcDtcbn1cblxuLyogSG93IGB3aGVuVW50aWxSZW1vdmVkYCBmaW5kcyBvdXQgdGhhdCBpdHMgY29udGFpbmVyIGhhcyBiZWVuIHJlbW92ZWQgZnJvbSB0aGUgZG9jdW1lbnQ6IHRoZSByZW1vdmFsIHRyYWNrZXJcbiAgb2YgdGhlIHRhZygpIHRoYXQgY3JlYXRlZCB0aGUgY29udGFpbmVyIChzZWUgYG11dGF0aW9uVHJhY2tlcmAgaW4gYWktdWkudHMpICovXG5leHBvcnQgaW50ZXJmYWNlIFdoZW5SZW1vdmFsVHJhY2tlciB7XG4gIGhhcyhlOiBOb2RlKTogYm9vbGVhbjtcbiAgb25SZW1vdmFsKGU6IE5vZGVbXSwga2V5OiBvYmplY3QsIGhhbmRsZXI/OiAoKSA9PiB2b2lkKTogdm9pZDtcbn1cblxuLyogU3RvcCB0aGUgaXRlcmF0aW9ucyBvZiBgc3JjYCB3aGVuIHRoZSBjb250YWluZXIgaXMgcmVtb3ZlZCBmcm9tIHRoZSBkb2N1bWVudCwgYXMgZHluYW1pYyBjb250ZW50IGFuZCBhdHRyaWJ1dGVzIGFyZS5cbiAgQW4gaXRlcmF0aW9uIHRoYXQgaXMgd2FpdGluZyBmb3IgaXRzIG5leHQgdmFsdWUgZW5kcyBhdCBvbmNlIChgbmV4dCgpYCByZXNvbHZlcyBgeyBkb25lOiB0cnVlIH1gKSwgYW5kIHRoZSBzb3VyY2Unc1xuICBgcmV0dXJuKClgIGlzIGNhbGxlZC4gQSBjb250YWluZXIgdGhhdCBpcyBuZXZlciBhZGRlZCB0byB0aGUgZG9jdW1lbnQgaXMgbmV2ZXIgcmVtb3ZlZCAoIzc0KSAqL1xuZnVuY3Rpb24gdW50aWxSZW1vdmVkPFQ+KHNyYzogQXN5bmNJdGVyYWJsZTxUPiwgY29udGFpbmVyOiBFbGVtZW50LCB0cmFja2VyOiBXaGVuUmVtb3ZhbFRyYWNrZXIpOiBBc3luY0l0ZXJhYmxlPFQ+IHtcbiAgcmV0dXJuIHtcbiAgICBbU3ltYm9sLmFzeW5jSXRlcmF0b3JdKCk6IEFzeW5jSXRlcmF0b3I8VD4ge1xuICAgICAgY29uc3QgaXQgPSBzcmNbU3ltYm9sLmFzeW5jSXRlcmF0b3JdKCk7XG4gICAgICBpZiAodHJhY2tlci5oYXMoY29udGFpbmVyKSkge1xuICAgICAgICAvLyBBbHJlYWR5IHJlbW92ZWQ6IHN0b3AgdGhlIHNvdXJjZSwgd2hpY2ggbWF5IGJlIGhvbGRpbmcgcmVzb3VyY2VzIChlZzogYSBzdWJzY3JpcHRpb24pLCBhbmQgZW5kXG4gICAgICAgIGl0LnJldHVybj8uKCk7XG4gICAgICAgIHJldHVybiBkb25lSW1tZWRpYXRlbHk8VD4oKTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgcmVtb3ZhbEtleSA9IHt9O1xuICAgICAgLy8gU2V0IHdoZW4gdGhlIGNvbnRhaW5lciBpcyByZW1vdmVkLCBvciB0aGUgY29uc3VtZXIgc3RvcHM6IGEgcGVuZGluZyBuZXh0KCkgdGhlbiByZXNvbHZlcyBhdCBvbmNlXG4gICAgICBsZXQgc3RvcHBlZCA9IGZhbHNlO1xuICAgICAgbGV0IHJlc29sdmVTdG9wcGVkOiAocjogSXRlcmF0b3JSZXN1bHQ8VD4pID0+IHZvaWQ7XG4gICAgICBjb25zdCB3aGVuU3RvcHBlZCA9IG5ldyBQcm9taXNlPEl0ZXJhdG9yUmVzdWx0PFQ+PihyZXNvbHZlID0+IHJlc29sdmVTdG9wcGVkID0gcmVzb2x2ZSk7XG4gICAgICBjb25zdCBzdG9wID0gKHZhbHVlPzogYW55KSA9PiB7XG4gICAgICAgIHN0b3BwZWQgPSB0cnVlO1xuICAgICAgICB0cmFja2VyLm9uUmVtb3ZhbChbY29udGFpbmVyXSwgcmVtb3ZhbEtleSk7XG4gICAgICAgIHJlc29sdmVTdG9wcGVkKHsgZG9uZTogdHJ1ZSwgdmFsdWUgfSk7XG4gICAgICB9XG4gICAgICB0cmFja2VyLm9uUmVtb3ZhbChbY29udGFpbmVyXSwgcmVtb3ZhbEtleSwgKCkgPT4ge1xuICAgICAgICBpZiAoIXN0b3BwZWQpIHtcbiAgICAgICAgICBzdG9wKCk7XG4gICAgICAgICAgaXQucmV0dXJuPy4oKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHJldHVybiB7XG4gICAgICAgIG5leHQoLi4uYXJnczogW10gfCBbdW5kZWZpbmVkXSkge1xuICAgICAgICAgIGlmIChzdG9wcGVkKSByZXR1cm4gUHJvbWlzZS5yZXNvbHZlKHsgZG9uZTogdHJ1ZSwgdmFsdWU6IHVuZGVmaW5lZCB9KTtcbiAgICAgICAgICByZXR1cm4gUHJvbWlzZS5yYWNlKFtpdC5uZXh0KC4uLmFyZ3MpLCB3aGVuU3RvcHBlZF0pLnRoZW4ociA9PiB7XG4gICAgICAgICAgICBpZiAoci5kb25lKSBzdG9wKHIudmFsdWUpO1xuICAgICAgICAgICAgcmV0dXJuIHI7XG4gICAgICAgICAgfSwgZXggPT4ge1xuICAgICAgICAgICAgc3RvcCgpO1xuICAgICAgICAgICAgdGhyb3cgZXg7XG4gICAgICAgICAgfSk7XG4gICAgICAgIH0sXG4gICAgICAgIHJldHVybih2PzogYW55KSB7XG4gICAgICAgICAgaWYgKHN0b3BwZWQpIHJldHVybiBQcm9taXNlLnJlc29sdmUoeyBkb25lOiB0cnVlLCB2YWx1ZTogdiB9KTtcbiAgICAgICAgICBzdG9wKHYpO1xuICAgICAgICAgIHJldHVybiBpdC5yZXR1cm4gPyBpdC5yZXR1cm4odikgOiBQcm9taXNlLnJlc29sdmUoeyBkb25lOiB0cnVlLCB2YWx1ZTogdiB9KTtcbiAgICAgICAgfSxcbiAgICAgICAgdGhyb3coZXg/OiBhbnkpIHtcbiAgICAgICAgICBpZiAoc3RvcHBlZCkgcmV0dXJuIFByb21pc2UucmVqZWN0KGV4KTtcbiAgICAgICAgICBzdG9wKCk7XG4gICAgICAgICAgcmV0dXJuIGl0LnRocm93ID8gaXQudGhyb3coZXgpIDogUHJvbWlzZS5yZWplY3QoZXgpO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgIH1cbiAgfTtcbn1cblxuLyogVGhlIGltcGxlbWVudGF0aW9uIG9mIGBlbHQud2hlbiguLi4pYDogYXMgYHdoZW4oLi4uKWAsIGJ1dCB0aGUgcmVzdWx0IHN0b3BzIHdoZW4gYGVsdGAgaXMgcmVtb3ZlZCBmcm9tIHRoZSBkb2N1bWVudCAqL1xuZXhwb3J0IGZ1bmN0aW9uIHdoZW5VbnRpbFJlbW92ZWQ8UyBleHRlbmRzIFdoZW5QYXJhbWV0ZXJzPih0cmFja2VyOiBXaGVuUmVtb3ZhbFRyYWNrZXIsIGNvbnRhaW5lcjogRWxlbWVudCwgLi4uc291cmNlczogUyk6IFdoZW5SZXR1cm48Uz4ge1xuICByZXR1cm4gd2hlbkltcGwoY29udGFpbmVyLCBzb3VyY2VzLCB0cmFja2VyKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHdoZW48UyBleHRlbmRzIFdoZW5QYXJhbWV0ZXJzPihjb250YWluZXI6IEVsZW1lbnQsIC4uLnNvdXJjZXM6IFMpOiBXaGVuUmV0dXJuPFM+IHtcbiAgcmV0dXJuIHdoZW5JbXBsKGNvbnRhaW5lciwgc291cmNlcyk7XG59XG5cbmZ1bmN0aW9uIHdoZW5JbXBsPFMgZXh0ZW5kcyBXaGVuUGFyYW1ldGVycz4oY29udGFpbmVyOiBFbGVtZW50LCBzb3VyY2VzOiBTLCB0cmFja2VyPzogV2hlblJlbW92YWxUcmFja2VyKTogV2hlblJldHVybjxTPiB7XG4gIC8vIFNoYXJlIHRoZSByb290IG9mIHRoZSByZXN1bHQuIFVubGVzcyBpdCdzIGFscmVhZHkgc2hhcmVkIChhbiBldmVudCBzb3VyY2UsIHdoaWNoIGVuZHMgaXRzZWxmIHdoZW4gdGhlIGNvbnRhaW5lclxuICAvLyBpcyByZW1vdmVkKSwgd3JhcCBpdCBmaXJzdCwgc28gYWxsIGl0cyBjb25zdW1lcnMgc3RvcCB3aGVuIHRoZSBjb250YWluZXIgaXMgcmVtb3ZlZCAoIzc0KVxuICBjb25zdCBzaGFyZSA9IDxUPihyb290OiBBc3luY0l0ZXJhYmxlPFQ+LCBhbHJlYWR5U2hhcmVkPzogYm9vbGVhbikgPT4gYWxyZWFkeVNoYXJlZFxuICAgID8gaXRlcmFibGVIZWxwZXJzKHJvb3QpXG4gICAgOiBpdGVyYWJsZUhlbHBlcnModHJhY2tlciA/IHVudGlsUmVtb3ZlZChyb290LCBjb250YWluZXIsIHRyYWNrZXIpIDogcm9vdCkubXVsdGkoKTtcblxuICBpZiAoIXNvdXJjZXMgfHwgc291cmNlcy5sZW5ndGggPT09IDApIHtcbiAgICByZXR1cm4gY2hhaW5Bc3luYyhzaGFyZSh3aGVuRXZlbnQoY29udGFpbmVyLCBcImNoYW5nZVwiLCB0cmFja2VyKSwgdHJ1ZSkpIGFzIHVua25vd24gYXMgV2hlblJldHVybjxTPjtcbiAgfVxuXG4gIGNvbnN0IGl0ZXJhdG9ycyA9IHNvdXJjZXMuZmlsdGVyKHdoYXQgPT4gdHlwZW9mIHdoYXQgIT09ICdzdHJpbmcnIHx8IHdoYXRbMF0gIT09ICdAJykubWFwKHdoYXQgPT4gdHlwZW9mIHdoYXQgPT09ICdzdHJpbmcnXG4gICAgPyB3aGVuRXZlbnQoY29udGFpbmVyLCB3aGF0LCB0cmFja2VyKVxuICAgIDogaXNFbGVtZW50KHdoYXQpXG4gICAgICA/IHdoZW5FdmVudCh3aGF0LCBcImNoYW5nZVwiLCB0cmFja2VyLCBjb250YWluZXIpXG4gICAgICA6IGlzUHJvbWlzZUxpa2Uod2hhdClcbiAgICAgICAgPyBvbmNlKHdoYXQpXG4gICAgICAgIDogd2hhdCBhcyBBc3luY0l0ZXJhYmxlPGFueT4pOyAvLyBBbiBpdGVyYWJsZSBwcm9wZXJ0eSBpcyBhbiBBc3luY0l0ZXJhYmxlIGF0IHJ1bnRpbWVcblxuICBpZiAoc291cmNlcy5pbmNsdWRlcygnQHN0YXJ0JykpIHtcbiAgICAvLyBOQjogdXNlIGEgZmxhZywgbm90IGJ5IHJlcGxhY2luZyBgbmV4dGAsIGFzIGBmb3IgYXdhaXRgIHJlYWRzIGBuZXh0YCBvbmx5IG9uY2UgKCM1NylcbiAgICBsZXQgc3RhcnRlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHN0YXJ0OiBBc3luY0l0ZXJhYmxlSXRlcmF0b3I8e30+ID0ge1xuICAgICAgW1N5bWJvbC5hc3luY0l0ZXJhdG9yXTogKCkgPT4gc3RhcnQsXG4gICAgICBuZXh0KCkge1xuICAgICAgICBpZiAoc3RhcnRlZClcbiAgICAgICAgICByZXR1cm4gUHJvbWlzZS5yZXNvbHZlKHsgZG9uZTogdHJ1ZSwgdmFsdWU6IHVuZGVmaW5lZCB9KTtcbiAgICAgICAgc3RhcnRlZCA9IHRydWU7XG4gICAgICAgIHJldHVybiBQcm9taXNlLnJlc29sdmUoeyBkb25lOiBmYWxzZSwgdmFsdWU6IHt9IH0pO1xuICAgICAgfSxcbiAgICAgIHJldHVybih2PzogYW55KSB7XG4gICAgICAgIHN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgICByZXR1cm4gUHJvbWlzZS5yZXNvbHZlKHsgZG9uZTogdHJ1ZSwgdmFsdWU6IHYgfSk7XG4gICAgICB9XG4gICAgfTtcbiAgICBpdGVyYXRvcnMucHVzaChzdGFydCk7XG4gIH1cblxuICBpZiAoc291cmNlcy5pbmNsdWRlcygnQHJlYWR5JykpIHtcbiAgICBjb25zdCB3YXRjaFNlbGVjdG9ycyA9IHNvdXJjZXMuZmlsdGVyKGlzVmFsaWRXaGVuU2VsZWN0b3IpLm1hcCh3aGF0ID0+IHBhcnNlV2hlblNlbGVjdG9yKHdoYXQpPy5bMF0pO1xuXG4gICAgY29uc3QgaXNNaXNzaW5nID0gKHNlbDogQ1NTSWRlbnRpZmllciB8IHN0cmluZyB8IG51bGwgfCB1bmRlZmluZWQpOiBzZWwgaXMgQ1NTSWRlbnRpZmllciA9PiBCb29sZWFuKHR5cGVvZiBzZWwgPT09ICdzdHJpbmcnICYmICFjb250YWluZXIucXVlcnlTZWxlY3RvcihzZWwpKTtcblxuICAgIGNvbnN0IG1pc3NpbmcgPSB3YXRjaFNlbGVjdG9ycy5tYXAodyA9PiB3Py5zZWxlY3RvcikuZmlsdGVyKGlzTWlzc2luZyk7XG5cbiAgICBsZXQgZXZlbnRzOiBBc3luY0l0ZXJhdG9yPGFueSwgYW55LCB1bmRlZmluZWQ+IHwgdW5kZWZpbmVkID0gdW5kZWZpbmVkO1xuICAgIGNvbnN0IGFpOiBBc3luY0l0ZXJhYmxlSXRlcmF0b3I8YW55PiA9IHtcbiAgICAgIFtTeW1ib2wuYXN5bmNJdGVyYXRvcl0oKSB7IHJldHVybiBhaSB9LFxuICAgICAgdGhyb3coZXg6IGFueSkge1xuICAgICAgICBpZiAoZXZlbnRzPy50aHJvdykgcmV0dXJuIGV2ZW50cy50aHJvdyhleCk7XG4gICAgICAgIHJldHVybiBQcm9taXNlLnJlc29sdmUoeyBkb25lOiB0cnVlLCB2YWx1ZTogZXggfSk7XG4gICAgICB9LFxuICAgICAgcmV0dXJuKHY/OiBhbnkpIHtcbiAgICAgICAgaWYgKGV2ZW50cz8ucmV0dXJuKSByZXR1cm4gZXZlbnRzLnJldHVybih2KTtcbiAgICAgICAgcmV0dXJuIFByb21pc2UucmVzb2x2ZSh7IGRvbmU6IHRydWUsIHZhbHVlOiB2IH0pO1xuICAgICAgfSxcbiAgICAgIG5leHQoKSB7XG4gICAgICAgIGlmIChldmVudHMpIHJldHVybiBldmVudHMubmV4dCgpO1xuXG4gICAgICAgIHJldHVybiBjb250YWluZXJBbmRTZWxlY3RvcnNNb3VudGVkKGNvbnRhaW5lciwgbWlzc2luZykudGhlbigoKSA9PiB7XG4gICAgICAgICAgY29uc3QgbWVyZ2VkID0gKGl0ZXJhdG9ycy5sZW5ndGggPiAxKVxuICAgICAgICAgICAgPyBtZXJnZSguLi5pdGVyYXRvcnMpXG4gICAgICAgICAgICA6IGl0ZXJhdG9ycy5sZW5ndGggPT09IDFcbiAgICAgICAgICAgICAgPyBpdGVyYXRvcnNbMF1cbiAgICAgICAgICAgICAgOiBkb25lSW1tZWRpYXRlbHkoKTtcblxuICAgICAgICAgIC8vIE5vdyBldmVyeXRoaW5nIGlzIHJlYWR5LCB3ZSBzaW1wbHkgZGVsZWdhdGUgYWxsIGFzeW5jIG9wcyB0byB0aGUgdW5kZXJseWluZ1xuICAgICAgICAgIC8vIG1lcmdlZCBhc3luY0l0ZXJhdG9yIFwiZXZlbnRzXCJcbiAgICAgICAgICBldmVudHMgPSBtZXJnZWRbU3ltYm9sLmFzeW5jSXRlcmF0b3JdKCk7XG5cbiAgICAgICAgICByZXR1cm4geyBkb25lOiBmYWxzZSwgdmFsdWU6IFJlYWR5IH07XG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH07XG4gICAgLy8gYGFpYCBpcyBhIHNpbmdsZSBpdGVyYXRvciwgc28gc2hhcmUgaXQ6IGV2ZXJ5IGNvbnN1bWVyIGdldHMgZXZlcnkgZXZlbnQgKCM2NylcbiAgICByZXR1cm4gY2hhaW5Bc3luYyhzaGFyZShhaSkpO1xuICB9XG5cbiAgLy8gQSBgd2hlbigpYCByZXN1bHQgaXMgc2hhcmVkIGF0IGl0cyByb290LCBsaWtlIGFuIGl0ZXJhYmxlIHByb3BlcnR5OiBldmVyeSBjb25zdW1lciBnZXRzIGV2ZXJ5IGV2ZW50ICgjNjcpLlxuICAvLyBBIHNpbmdsZSBldmVudCBvciBlbGVtZW50IHNvdXJjZSAoZnJvbSBgd2hlbkV2ZW50YCkgaXMgYWxyZWFkeSBzaGFyZWQuIEFueXRoaW5nIGVsc2UgKGEgYG1lcmdlKClgIG9mIHNldmVyYWxcbiAgLy8gc291cmNlcywgYSBwcm9taXNlLCBgQHN0YXJ0YCBvciBhbiBhc3luYyBpdGVyYWJsZSBwYXNzZWQgaW4pIGlzIGEgc2luZ2xlIGl0ZXJhdG9yLCBzbyBpdCdzIHNoYXJlZCBoZXJlLlxuICBjb25zdCBhbHJlYWR5U2hhcmVkID0gaXRlcmF0b3JzLmxlbmd0aCA9PT0gMSAmJiBzb3VyY2VzLmV2ZXJ5KHdoYXQgPT4gdHlwZW9mIHdoYXQgPT09ICdzdHJpbmcnIHx8IGlzRWxlbWVudCh3aGF0KSk7XG4gIGNvbnN0IG1lcmdlZCA9IChpdGVyYXRvcnMubGVuZ3RoID4gMSlcbiAgICA/IG1lcmdlKC4uLml0ZXJhdG9ycylcbiAgICA6IGl0ZXJhdG9ycy5sZW5ndGggPT09IDFcbiAgICAgID8gaXRlcmF0b3JzWzBdXG4gICAgICA6IChkb25lSW1tZWRpYXRlbHk8V2hlbkl0ZXJhdGVkVHlwZTxTPj4oKSk7XG5cbiAgcmV0dXJuIGNoYWluQXN5bmMoc2hhcmUobWVyZ2VkLCBhbHJlYWR5U2hhcmVkKSk7XG59XG5cbmZ1bmN0aW9uIGNvbnRhaW5lckFuZFNlbGVjdG9yc01vdW50ZWQoY29udGFpbmVyOiBFbGVtZW50LCBzZWxlY3RvcnM/OiBzdHJpbmdbXSkge1xuICBmdW5jdGlvbiBjb250YWluZXJJc0luRE9NKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChjb250YWluZXIuaXNDb25uZWN0ZWQpXG4gICAgICByZXR1cm4gUHJvbWlzZS5yZXNvbHZlKCk7XG5cbiAgICBjb25zdCBwcm9taXNlID0gbmV3IFByb21pc2U8dm9pZD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgICAgcmV0dXJuIG5ldyBNdXRhdGlvbk9ic2VydmVyKChyZWNvcmRzLCBtdXRhdGlvbikgPT4ge1xuICAgICAgICBpZiAocmVjb3Jkcy5zb21lKHIgPT4gci5hZGRlZE5vZGVzPy5sZW5ndGgpKSB7XG4gICAgICAgICAgaWYgKGNvbnRhaW5lci5pc0Nvbm5lY3RlZCkge1xuICAgICAgICAgICAgbXV0YXRpb24uZGlzY29ubmVjdCgpO1xuICAgICAgICAgICAgcmVzb2x2ZSgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICBpZiAocmVjb3Jkcy5zb21lKHIgPT4gWy4uLnIucmVtb3ZlZE5vZGVzXS5zb21lKHIgPT4gciA9PT0gY29udGFpbmVyIHx8IHIuY29udGFpbnMoY29udGFpbmVyKSkpKSB7XG4gICAgICAgICAgbXV0YXRpb24uZGlzY29ubmVjdCgpO1xuICAgICAgICAgIHJlamVjdChuZXcgRXJyb3IoXCJSZW1vdmVkIGZyb20gRE9NXCIpKTtcbiAgICAgICAgfVxuICAgICAgfSkub2JzZXJ2ZShjb250YWluZXIub3duZXJEb2N1bWVudC5ib2R5LCB7XG4gICAgICAgIHN1YnRyZWU6IHRydWUsXG4gICAgICAgIGNoaWxkTGlzdDogdHJ1ZVxuICAgICAgfSlcbiAgICB9KTtcblxuICAgIGlmIChERUJVRykge1xuICAgICAgY29uc3Qgc3RhY2sgPSBuZXcgRXJyb3IoKS5zdGFjaz8ucmVwbGFjZSgvXkVycm9yLywgYEVsZW1lbnQgbm90IG1vdW50ZWQgYWZ0ZXIgJHt0aW1lT3V0V2FybiAvIDEwMDB9IHNlY29uZHM6YCk7XG4gICAgICBjb25zdCB3YXJuVGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgICAgY29uc29sZS53YXJuKHN0YWNrICsgXCJcXG5cIiArIGNvbnRhaW5lci5vdXRlckhUTUwpO1xuICAgICAgICAvL3JlamVjdChuZXcgRXJyb3IoXCJFbGVtZW50IG5vdCBtb3VudGVkIGFmdGVyIDUgc2Vjb25kc1wiKSk7XG4gICAgICB9LCB0aW1lT3V0V2Fybik7XG5cbiAgICAgIHByb21pc2UuZmluYWxseSgoKSA9PiBjbGVhclRpbWVvdXQod2FyblRpbWVyKSlcbiAgICB9XG5cbiAgICByZXR1cm4gcHJvbWlzZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGFsbFNlbGVjdG9yc1ByZXNlbnQobWlzc2luZzogc3RyaW5nW10pOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBtaXNzaW5nID0gbWlzc2luZy5maWx0ZXIoc2VsID0+ICFjb250YWluZXIucXVlcnlTZWxlY3RvcihzZWwpKVxuICAgIGlmICghbWlzc2luZy5sZW5ndGgpIHtcbiAgICAgIHJldHVybiBQcm9taXNlLnJlc29sdmUoKTsgLy8gTm90aGluZyBpcyBtaXNzaW5nXG4gICAgfVxuXG4gICAgY29uc3QgcHJvbWlzZSA9IG5ldyBQcm9taXNlPHZvaWQ+KHJlc29sdmUgPT4gbmV3IE11dGF0aW9uT2JzZXJ2ZXIoKHJlY29yZHMsIG11dGF0aW9uKSA9PiB7XG4gICAgICBpZiAocmVjb3Jkcy5zb21lKHIgPT4gci5hZGRlZE5vZGVzPy5sZW5ndGgpKSB7XG4gICAgICAgIGlmIChtaXNzaW5nLmV2ZXJ5KHNlbCA9PiBjb250YWluZXIucXVlcnlTZWxlY3RvcihzZWwpKSkge1xuICAgICAgICAgIG11dGF0aW9uLmRpc2Nvbm5lY3QoKTtcbiAgICAgICAgICByZXNvbHZlKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KS5vYnNlcnZlKGNvbnRhaW5lciwge1xuICAgICAgc3VidHJlZTogdHJ1ZSxcbiAgICAgIGNoaWxkTGlzdDogdHJ1ZVxuICAgIH0pKTtcblxuICAgIC8qIGRlYnVnZ2luZyBoZWxwOiB3YXJuIGlmIHdhaXRpbmcgYSBsb25nIHRpbWUgZm9yIGEgc2VsZWN0b3JzIHRvIGJlIHJlYWR5ICovXG4gICAgaWYgKERFQlVHKSB7XG4gICAgICBjb25zdCBzdGFjayA9IG5ldyBFcnJvcigpLnN0YWNrPy5yZXBsYWNlKC9eRXJyb3IvLCBgTWlzc2luZyBzZWxlY3RvcnMgYWZ0ZXIgJHt0aW1lT3V0V2FybiAvIDEwMDB9IHNlY29uZHM6IGApID8/ICc/Pyc7XG4gICAgICBjb25zdCB3YXJuVGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgICAgY29uc29sZS53YXJuKHN0YWNrICsgbWlzc2luZyArIFwiXFxuXCIpO1xuICAgICAgfSwgdGltZU91dFdhcm4pO1xuXG4gICAgICBwcm9taXNlLmZpbmFsbHkoKCkgPT4gY2xlYXJUaW1lb3V0KHdhcm5UaW1lcikpXG4gICAgfVxuXG4gICAgcmV0dXJuIHByb21pc2U7XG4gIH1cbiAgaWYgKHNlbGVjdG9ycz8ubGVuZ3RoKVxuICAgIHJldHVybiBjb250YWluZXJJc0luRE9NKCkudGhlbigoKSA9PiBhbGxTZWxlY3RvcnNQcmVzZW50KHNlbGVjdG9ycykpXG4gIHJldHVybiBjb250YWluZXJJc0luRE9NKCk7XG59XG4iLCAiLyogVHlwZXMgZm9yIHRhZyBjcmVhdGlvbiwgaW1wbGVtZW50ZWQgYnkgYHRhZygpYCBpbiBhaS11aS50cy5cbiAgTm8gY29kZS9kYXRhIGlzIGRlY2xhcmVkIGluIHRoaXMgZmlsZSAoZXhjZXB0IHRoZSByZS1leHBvcnRlZCBzeW1ib2xzIGZyb20gaXRlcmF0b3JzLnRzKS5cbiovXG5cbmltcG9ydCB0eXBlIHsgQXN5bmNFeHRyYUl0ZXJhYmxlLCBBc3luY1Byb3ZpZGVyLCBJZ25vcmUsIEl0ZXJhYmxlUHJvcGVydGllcywgSXRlcmFibGVQcm9wZXJ0eVByaW1pdGl2ZSwgSXRlcmFibGVQcm9wZXJ0eVZhbHVlLCBJdGVyYWJsZVR5cGUgfSBmcm9tIFwiLi9pdGVyYXRvcnMuanNcIjtcbmltcG9ydCB0eXBlIHsgVW5pcXVlSUQgfSBmcm9tIFwiLi9haS11aS5qc1wiO1xuXG5leHBvcnQgdHlwZSBDaGlsZFRhZ3MgPSBOb2RlIC8vIFRoaW5ncyB0aGF0IGFyZSBET00gbm9kZXMgKGluY2x1ZGluZyBlbGVtZW50cylcbiAgfCBudW1iZXIgfCBzdHJpbmcgfCBib29sZWFuIC8vIFRoaW5ncyB0aGF0IGNhbiBiZSBjb252ZXJ0ZWQgdG8gdGV4dCBub2RlcyB2aWEgdG9TdHJpbmdcbiAgfCB1bmRlZmluZWQgfCB2b2lkIC8vIEEgdmFsdWUgdGhhdCB3b24ndCBnZW5lcmF0ZSBhbiBlbGVtZW50XG4gIHwgdHlwZW9mIElnbm9yZSAvLyBBIHZhbHVlIHRoYXQgd29uJ3QgZ2VuZXJhdGUgYW4gZWxlbWVudFxuICAvLyBOQjogd2UgY2FuJ3QgY2hlY2sgdGhlIGNvbnRhaW5lZCB0eXBlIGF0IHJ1bnRpbWUsIHNvIHdlIGhhdmUgdG8gYmUgbGliZXJhbFxuICAvLyBhbmQgd2FpdCBmb3IgdGhlIGRlLWNvbnRhaW5tZW50IHRvIGZhaWwgaWYgaXQgdHVybnMgb3V0IHRvIG5vdCBiZSBhIGBDaGlsZFRhZ3NgXG4gIHwgQXN5bmNJdGVyYWJsZTxDaGlsZFRhZ3M+IHwgQXN5bmNJdGVyYXRvcjxDaGlsZFRhZ3M+IHwgUHJvbWlzZUxpa2U8Q2hpbGRUYWdzPiAvLyBUaGluZ3MgdGhhdCB3aWxsIHJlc29sdmUgdG8gYW55IG9mIHRoZSBhYm92ZVxuICB8IEFycmF5PENoaWxkVGFncz5cbiAgfCBJdGVyYWJsZTxDaGlsZFRhZ3M+IC8vIEl0ZXJhYmxlIHRoaW5ncyB0aGF0IGhvbGQgdGhlIGFib3ZlLCBsaWtlIEFycmF5cywgSFRNTENvbGxlY3Rpb24sIE5vZGVMaXN0XG5cbi8qIFR5cGVzIHVzZWQgdG8gdmFsaWRhdGUgYW4gZXh0ZW5kZWQgdGFnIGRlY2xhcmF0aW9uICovXG5cbnR5cGUgRGVlcFBhcnRpYWw8WD4gPSBbWF0gZXh0ZW5kcyBbe31dID8geyBbSyBpbiBrZXlvZiBYXT86IERlZXBQYXJ0aWFsPFhbS10+IH0gOiBYXG50eXBlIE5ldmVyRW1wdHk8TyBleHRlbmRzIG9iamVjdD4gPSB7fSBleHRlbmRzIE8gPyBuZXZlciA6IE9cbnR5cGUgT21pdFR5cGU8VCwgVj4gPSBbeyBbSyBpbiBrZXlvZiBUIGFzIFRbS10gZXh0ZW5kcyBWID8gbmV2ZXIgOiBLXTogVFtLXSB9XVtudW1iZXJdXG50eXBlIFBpY2tUeXBlPFQsIFY+ID0gW3sgW0sgaW4ga2V5b2YgVCBhcyBUW0tdIGV4dGVuZHMgViA/IEsgOiBuZXZlcl06IFRbS10gfV1bbnVtYmVyXVxuXG4vLyBGb3IgaW5mb3JtYXRpdmUgcHVycG9zZXMgLSB1bnVzZWQgaW4gcHJhY3RpY2VcbmludGVyZmFjZSBfTm90X0RlY2xhcmVkXyB7IH1cbmludGVyZmFjZSBfTm90X0FycmF5XyB7IH1cbnR5cGUgRXhjZXNzS2V5czxBLCBCPiA9XG4gIEEgZXh0ZW5kcyBhbnlbXVxuICA/IEIgZXh0ZW5kcyBhbnlbXVxuICA/IEV4Y2Vzc0tleXM8QVtudW1iZXJdLCBCW251bWJlcl0+XG4gIDogX05vdF9BcnJheV9cbiAgOiBCIGV4dGVuZHMgYW55W11cbiAgPyBfTm90X0FycmF5X1xuICA6IE5ldmVyRW1wdHk8T21pdFR5cGU8e1xuICAgIFtLIGluIGtleW9mIEFdOiBLIGV4dGVuZHMga2V5b2YgQlxuICAgID8gQVtLXSBleHRlbmRzIChCW0tdIGV4dGVuZHMgRnVuY3Rpb24gPyBCW0tdIDogRGVlcFBhcnRpYWw8QltLXT4pXG4gICAgPyBuZXZlciA6IEJbS11cbiAgICA6IF9Ob3RfRGVjbGFyZWRfXG4gIH0sIG5ldmVyPj5cblxudHlwZSBPdmVybGFwcGluZ0tleXM8QSxCPiA9IEIgZXh0ZW5kcyBuZXZlciA/IG5ldmVyXG4gIDogQSBleHRlbmRzIG5ldmVyID8gbmV2ZXJcbiAgOiBrZXlvZiBBICYga2V5b2YgQlxuXG50eXBlIENoZWNrUHJvcGVydHlDbGFzaGVzPEJhc2VDcmVhdG9yIGV4dGVuZHMgRXhUYWdDcmVhdG9yPGFueT4sIEQgZXh0ZW5kcyBPdmVycmlkZXMsIFJlc3VsdCA9IG5ldmVyPlxuICA9IChPdmVybGFwcGluZ0tleXM8RFsnb3ZlcnJpZGUnXSxEWydkZWNsYXJlJ10+XG4gICAgfCBPdmVybGFwcGluZ0tleXM8RFsnaXRlcmFibGUnXSxEWydkZWNsYXJlJ10+XG4gICAgfCBPdmVybGFwcGluZ0tleXM8RFsnaXRlcmFibGUnXSxEWydvdmVycmlkZSddPlxuICAgIHwgT3ZlcmxhcHBpbmdLZXlzPERbJ2l0ZXJhYmxlJ10sT21pdDxUYWdDcmVhdG9yQXR0cmlidXRlczxCYXNlQ3JlYXRvcj4sIGtleW9mIEJhc2VJdGVyYWJsZXM8QmFzZUNyZWF0b3I+Pj5cbiAgICB8IE92ZXJsYXBwaW5nS2V5czxEWydkZWNsYXJlJ10sVGFnQ3JlYXRvckF0dHJpYnV0ZXM8QmFzZUNyZWF0b3I+PlxuICApIGV4dGVuZHMgbmV2ZXJcbiAgPyBFeGNlc3NLZXlzPERbJ292ZXJyaWRlJ10sIFRhZ0NyZWF0b3JBdHRyaWJ1dGVzPEJhc2VDcmVhdG9yPj4gZXh0ZW5kcyBuZXZlclxuICAgID8gUmVzdWx0XG4gICAgOiB7ICdgb3ZlcnJpZGVgIGhhcyBwcm9wZXJ0aWVzIG5vdCBpbiB0aGUgYmFzZSB0YWcgb3Igb2YgdGhlIHdyb25nIHR5cGUsIGFuZCBzaG91bGQgbWF0Y2gnOiBFeGNlc3NLZXlzPERbJ292ZXJyaWRlJ10sIFRhZ0NyZWF0b3JBdHRyaWJ1dGVzPEJhc2VDcmVhdG9yPj4gfVxuICA6IE9taXRUeXBlPHtcbiAgICAnYGRlY2xhcmVgIGNsYXNoZXMgd2l0aCBiYXNlIHByb3BlcnRpZXMnOiBPdmVybGFwcGluZ0tleXM8RFsnZGVjbGFyZSddLFRhZ0NyZWF0b3JBdHRyaWJ1dGVzPEJhc2VDcmVhdG9yPj4sXG4gICAgJ2BpdGVyYWJsZWAgY2xhc2hlcyB3aXRoIGJhc2UgcHJvcGVydGllcyc6IE92ZXJsYXBwaW5nS2V5czxEWydpdGVyYWJsZSddLE9taXQ8VGFnQ3JlYXRvckF0dHJpYnV0ZXM8QmFzZUNyZWF0b3I+LCBrZXlvZiBCYXNlSXRlcmFibGVzPEJhc2VDcmVhdG9yPj4+LFxuICAgICdgaXRlcmFibGVgIGNsYXNoZXMgd2l0aCBgb3ZlcnJpZGVgJzogT3ZlcmxhcHBpbmdLZXlzPERbJ2l0ZXJhYmxlJ10sRFsnb3ZlcnJpZGUnXT4sXG4gICAgJ2BpdGVyYWJsZWAgY2xhc2hlcyB3aXRoIGBkZWNsYXJlYCc6IE92ZXJsYXBwaW5nS2V5czxEWydpdGVyYWJsZSddLERbJ2RlY2xhcmUnXT4sXG4gICAgJ2BvdmVycmlkZWAgY2xhc2hlcyB3aXRoIGBkZWNsYXJlYCc6IE92ZXJsYXBwaW5nS2V5czxEWydvdmVycmlkZSddLERbJ2RlY2xhcmUnXT5cbiAgfSwgbmV2ZXI+XG5cbi8qIFR5cGVzIHRoYXQgZm9ybSB0aGUgZGVzY3JpcHRpb24gb2YgYW4gZXh0ZW5kZWQgdGFnICovXG5cbmV4cG9ydCB0eXBlIE92ZXJyaWRlcyA9IHtcbiAgLyogVmFsdWVzIGZvciBwcm9wZXJ0aWVzIHRoYXQgYWxyZWFkeSBleGlzdCBpbiBhbnkgYmFzZSBhIHRhZyBpcyBleHRlbmRlZCBmcm9tICovXG4gIG92ZXJyaWRlPzogb2JqZWN0O1xuICAvKiBEZWNsYXJhdGlvbiBhbmQgZGVmYXVsdCB2YWx1ZXMgZm9yIG5ldyBwcm9wZXJ0aWVzIGluIHRoaXMgdGFnIGRlZmluaXRpb24uICovXG4gIGRlY2xhcmU/OiBvYmplY3Q7XG4gIC8qIERlY2xhcmF0aW9uIGFuZCBkZWZhdWx0IHZhbHVlZXMgZm9yIG5vdyBwcm9wZXJ0aWVzIHRoYXQgYXJlIGJveGVkIGJ5IGRlZmluZUl0ZXJhYmxlUHJvcGVydGllcyAqL1xuICBpdGVyYWJsZT86IHsgW2s6IHN0cmluZ106IEl0ZXJhYmxlUHJvcGVydHlWYWx1ZSB9O1xuICAvKiBTcGVjaWZpY2F0aW9uIG9mIHRoZSB0eXBlcyBvZiBlbGVtZW50cyBieSBJRCB0aGF0IGFyZSBjb250YWluZWQgYnkgdGhpcyB0YWcgKi9cbiAgaWRzPzogeyBbaWQ6IHN0cmluZ106IFRhZ0NyZWF0b3JGdW5jdGlvbjxhbnk+OyB9O1xuICAvKiBTdGF0aWMgQ1NTIHJlZmVyZW5jZWQgYnkgdGhpcyB0YWcgKi9cbiAgc3R5bGVzPzogc3RyaW5nO1xufVxuXG5pbnRlcmZhY2UgVGFnQ3JlYXRvckZvcklEUzxJIGV4dGVuZHMgTm9uTnVsbGFibGU8T3ZlcnJpZGVzWydpZHMnXT4+IHtcbiAgPGNvbnN0IEsgZXh0ZW5kcyBrZXlvZiBJPihcbiAgICBhdHRyczp7IGlkOiBLIH0gJiBFeGNsdWRlPFBhcmFtZXRlcnM8SVtLXT5bMF0sIENoaWxkVGFncz4sXG4gICAgLi4uY2hpbGRyZW46IENoaWxkVGFnc1tdXG4gICk6IFJldHVyblR5cGU8SVtLXT5cbn1cblxudHlwZSBJRFM8SSBleHRlbmRzIE92ZXJyaWRlc1snaWRzJ10+ID0gSSBleHRlbmRzIE5vbk51bGxhYmxlPE92ZXJyaWRlc1snaWRzJ10+ID8ge1xuICBpZHM6IHtcbiAgICBbSiBpbiBrZXlvZiBJXTogUmV0dXJuVHlwZTxJW0pdPjtcbiAgfSAmIFRhZ0NyZWF0b3JGb3JJRFM8ST5cbn0gOiB7IGlkczoge30gfVxuXG5leHBvcnQgdHlwZSBDb25zdHJ1Y3RlZCA9IHtcbiAgY29uc3RydWN0ZWQ6ICgpID0+IChDaGlsZFRhZ3MgfCB2b2lkIHwgUHJvbWlzZUxpa2U8dm9pZCB8IENoaWxkVGFncz4gfCBJdGVyYWJsZVR5cGU8dm9pZCB8IENoaWxkVGFncz4pO1xufVxuXG4vLyBJbmZlciB0aGUgZWZmZWN0aXZlIHNldCBvZiBhdHRyaWJ1dGVzIGZyb20gYW4gRXhUYWdDcmVhdG9yXG5leHBvcnQgdHlwZSBUYWdDcmVhdG9yQXR0cmlidXRlczxUIGV4dGVuZHMgRXhUYWdDcmVhdG9yPGFueT4+ID0gVCBleHRlbmRzIEV4VGFnQ3JlYXRvcjxpbmZlciBCYXNlQXR0cnM+XG4gID8gQmFzZUF0dHJzXG4gIDogbmV2ZXJcblxuLy8gSW5mZXIgdGhlIGVmZmVjdGl2ZSBzZXQgb2YgaXRlcmFibGUgYXR0cmlidXRlcyBmcm9tIHRoZSBfYW5jZXN0b3JzXyBvZiBhbiBFeFRhZ0NyZWF0b3JcbnR5cGUgQmFzZUl0ZXJhYmxlczxCYXNlPiA9XG4gIEJhc2UgZXh0ZW5kcyBFeFRhZ0NyZWF0b3I8aW5mZXIgX0Jhc2UsIGluZmVyIFN1cGVyLCBpbmZlciBTdXBlckRlZnMgZXh0ZW5kcyBPdmVycmlkZXMsIGluZmVyIF9TdGF0aWNzPlxuICA/IEJhc2VJdGVyYWJsZXM8U3VwZXI+IGV4dGVuZHMgbmV2ZXJcbiAgICA/IFN1cGVyRGVmc1snaXRlcmFibGUnXSBleHRlbmRzIG9iamVjdFxuICAgICAgPyBTdXBlckRlZnNbJ2l0ZXJhYmxlJ11cbiAgICAgIDoge31cbiAgICA6IEJhc2VJdGVyYWJsZXM8U3VwZXI+ICYgU3VwZXJEZWZzWydpdGVyYWJsZSddXG4gIDogbmV2ZXJcblxuLy8gV29yayBvdXQgdGhlIHR5cGVzIG9mIGFsbCB0aGUgbm9uLWl0ZXJhYmxlIHByb3BlcnRpZXMgb2YgYW4gRXhUYWdDcmVhdG9yXG50eXBlIENvbWJpbmVkTm9uSXRlcmFibGVQcm9wZXJ0aWVzPEQgZXh0ZW5kcyBPdmVycmlkZXMsIEJhc2UgZXh0ZW5kcyBFeFRhZ0NyZWF0b3I8YW55Pj4gPVxuICBEWydkZWNsYXJlJ11cbiAgJiBEWydvdmVycmlkZSddXG4gICYgSURTPERbJ2lkcyddPlxuICAmIE9taXQ8VGFnQ3JlYXRvckF0dHJpYnV0ZXM8QmFzZT4sIGtleW9mIERbJ2l0ZXJhYmxlJ10+XG5cbnR5cGUgQ29tYmluZWRJdGVyYWJsZVByb3BlcnRpZXM8RCBleHRlbmRzIE92ZXJyaWRlcywgQmFzZSBleHRlbmRzIEV4VGFnQ3JlYXRvcjxhbnk+PiA9IEJhc2VJdGVyYWJsZXM8QmFzZT4gJiBEWydpdGVyYWJsZSddXG5cbmV4cG9ydCBjb25zdCBjYWxsU3RhY2tTeW1ib2wgPSBTeW1ib2woJ2NhbGxTdGFjaycpO1xuZXhwb3J0IGludGVyZmFjZSBDb25zdHJ1Y3RvckNhbGxTdGFjayBleHRlbmRzIFRhZ0NyZWF0aW9uT3B0aW9ucyB7XG4gIFtjYWxsU3RhY2tTeW1ib2xdPzogT3ZlcnJpZGVzW107XG4gIFtrOiBzdHJpbmddOiB1bmtub3duXG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgRXh0ZW5kVGFnRnVuY3Rpb24geyAoYXR0cnM6IENvbnN0cnVjdG9yQ2FsbFN0YWNrIHwgQ2hpbGRUYWdzLCAuLi5jaGlsZHJlbjogQ2hpbGRUYWdzW10pOiBFbGVtZW50IH1cblxuaW50ZXJmYWNlIEluc3RhbmNlVW5pcXVlSUQgeyBbVW5pcXVlSURdOiBzdHJpbmcgfVxuZXhwb3J0IHR5cGUgSW5zdGFuY2U8VCA9IEluc3RhbmNlVW5pcXVlSUQ+ID0gSW5zdGFuY2VVbmlxdWVJRCAmIFRcblxuZXhwb3J0IGludGVyZmFjZSBFeHRlbmRUYWdGdW5jdGlvbkluc3RhbmNlIGV4dGVuZHMgRXh0ZW5kVGFnRnVuY3Rpb24ge1xuICBzdXBlcjogVGFnQ3JlYXRvcjxFbGVtZW50PjtcbiAgZGVmaW5pdGlvbjogT3ZlcnJpZGVzO1xuICB2YWx1ZU9mOiAoKSA9PiBzdHJpbmc7XG4gIGV4dGVuZGVkOiAodGhpczogVGFnQ3JlYXRvcjxFbGVtZW50PiwgX292ZXJyaWRlczogT3ZlcnJpZGVzIHwgKChpbnN0YW5jZT86IEluc3RhbmNlKSA9PiBPdmVycmlkZXMpKSA9PiBFeHRlbmRUYWdGdW5jdGlvbkluc3RhbmNlO1xufVxuXG5pbnRlcmZhY2UgVGFnQ29uc3R1Y3RvciB7XG4gIGNvbnN0cnVjdG9yOiBFeHRlbmRUYWdGdW5jdGlvbkluc3RhbmNlO1xufVxuXG50eXBlIENvbWJpbmVkVGhpc1R5cGU8RCBleHRlbmRzIE92ZXJyaWRlcywgQmFzZSBleHRlbmRzIEV4VGFnQ3JlYXRvcjxhbnk+PiA9XG4gIFRhZ0NvbnN0dWN0b3IgJlxuICBSZWFkV3JpdGVBdHRyaWJ1dGVzPFxuICAgIEl0ZXJhYmxlUHJvcGVydGllczxDb21iaW5lZEl0ZXJhYmxlUHJvcGVydGllczxELCBCYXNlPj5cbiAgICAmIENvbWJpbmVkTm9uSXRlcmFibGVQcm9wZXJ0aWVzPEQsIEJhc2U+LFxuICAgIERbJ2RlY2xhcmUnXVxuICAgICYgRFsnb3ZlcnJpZGUnXVxuICAgICYgQ29tYmluZWRJdGVyYWJsZVByb3BlcnRpZXM8RCwgQmFzZT5cbiAgICAmIE9taXQ8VGFnQ3JlYXRvckF0dHJpYnV0ZXM8QmFzZT4sIGtleW9mIENvbWJpbmVkSXRlcmFibGVQcm9wZXJ0aWVzPEQsIEJhc2U+PlxuICA+XG5cbnR5cGUgU3RhdGljUmVmZXJlbmNlczxEZWZpbml0aW9ucyBleHRlbmRzIE92ZXJyaWRlcywgQmFzZSBleHRlbmRzIEV4VGFnQ3JlYXRvcjxhbnk+PiA9IFBpY2tUeXBlPFxuICBEZWZpbml0aW9uc1snZGVjbGFyZSddXG4gICYgRGVmaW5pdGlvbnNbJ292ZXJyaWRlJ11cbiAgJiBUYWdDcmVhdG9yQXR0cmlidXRlczxCYXNlPixcbiAgYW55XG4+XG5cbi8qIFRoZSB0YWcgY3JlYXRvciByZXR1cm5lZCBieSBleHRlbmRlZCguLi4pLCBvciBhIHR5cGUgZGVzY3JpYmluZyB3aHkgdGhlIGRlZmluaXRpb25zIGFyZSBpbnZhbGlkICovXG50eXBlIEV4dGVuZGVkVGFnUmVzdWx0PEJhc2VDcmVhdG9yIGV4dGVuZHMgRXhUYWdDcmVhdG9yPGFueT4sIFN1cHBsaWVkRGVmaW5pdGlvbnMsIERlZmluaXRpb25zIGV4dGVuZHMgT3ZlcnJpZGVzPiA9XG4gIENoZWNrQ29uc3RydWN0ZWRSZXR1cm48U3VwcGxpZWREZWZpbml0aW9ucyxcbiAgICBDaGVja1Byb3BlcnR5Q2xhc2hlczxCYXNlQ3JlYXRvciwgRGVmaW5pdGlvbnMsXG4gICAgICBFeFRhZ0NyZWF0b3I8XG4gICAgICAgIEl0ZXJhYmxlUHJvcGVydGllczxDb21iaW5lZEl0ZXJhYmxlUHJvcGVydGllczxEZWZpbml0aW9ucywgQmFzZUNyZWF0b3I+PlxuICAgICAgICAmIENvbWJpbmVkTm9uSXRlcmFibGVQcm9wZXJ0aWVzPERlZmluaXRpb25zLCBCYXNlQ3JlYXRvcj4sXG4gICAgICAgIEJhc2VDcmVhdG9yLFxuICAgICAgICBEZWZpbml0aW9ucyxcbiAgICAgICAgU3RhdGljUmVmZXJlbmNlczxEZWZpbml0aW9ucywgQmFzZUNyZWF0b3I+XG4gICAgICA+XG4gICAgPlxuICA+XG5cbi8qIFRoZSBjb25zdHJhaW50IG9uIHRoZSBkZWZpbml0aW9ucyBwYXNzZWQgdG8gZXh0ZW5kZWQoKS4gSXQgaXMgbmV2ZXIgYSByZXN0cmljdGlvbiAoYW55IG9iamVjdCBzYXRpc2ZpZXMgaXQpLCBidXRcblRTIHVzZXMgaXQgYXMgdGhlIGNvbnRleHR1YWwgdHlwZSBvZiB0aGUgZGVmaW5pdGlvbnMsIHNvIHRoZSBldmVudCBwYXJhbWV0ZXIgb2YgYW4gZXZlbnQgaGFuZGxlciBpbiBgb3ZlcnJpZGVgIGlzXG50eXBlZCAoZWc6IGBvbmtleWRvd24oZSlgIGdpdmVzIGBlYCB0aGUgdHlwZSBLZXlib2FyZEV2ZW50KS4gVGhlIGhhbmRsZXJzIGhhdmUgbm8gYHRoaXNgIHBhcmFtZXRlciwgc28gYHRoaXNgIGlzIGdpdmVuXG5ieSBUaGlzVHlwZTw+IGFzIGZvciBvdGhlciBtZW1iZXJzICgjNzEpLiBUaGUgaW5kZXggc2lnbmF0dXJlcyBzdG9wIHRoaXMgYmVpbmcgYSBcIndlYWsgdHlwZVwiLCB3aGljaCBhbiBvYmplY3RcbndpdGggbm9uZSBvZiBpdHMgKG9wdGlvbmFsKSBtZW1iZXJzIHdvdWxkIGZhaWwgdG8gc2F0aXNmeS4gKi9cbnR5cGUgRGVmaW5pdGlvbnNDb250ZXh0ID0ge1xuICBbazogc3RyaW5nXTogdW5rbm93bjtcbiAgb3ZlcnJpZGU/OiB7IFtrOiBzdHJpbmddOiB1bmtub3duIH0gJiB7XG4gICAgW0sgaW4ga2V5b2YgR2xvYmFsRXZlbnRIYW5kbGVyc10/OiBFeGNsdWRlPEdsb2JhbEV2ZW50SGFuZGxlcnNbS10sIG51bGw+IGV4dGVuZHMgKGU6IGluZmVyIEUpID0+IGluZmVyIFJcbiAgICAgID8gKChlOiBFKSA9PiBSKSB8IG51bGxcbiAgICAgIDogR2xvYmFsRXZlbnRIYW5kbGVyc1tLXVxuICB9XG59XG4vKiBJZiBub3RoaW5nIGNvdWxkIGJlIGluZmVycmVkIGZvciB0aGUgZGVmaW5pdGlvbnMgKGVnOiBgZXh0ZW5kZWQoe30pYCksIFRTIGdpdmVzIHRoZSBjb25zdHJhaW50LCB3aGljaCBpcyB0cmVhdGVkIGFzIG5vIGRlZmluaXRpb25zICovXG50eXBlIFN1cHBsaWVkPFM+ID0gW1NdIGV4dGVuZHMgW0RlZmluaXRpb25zQ29udGV4dF0gPyBbRGVmaW5pdGlvbnNDb250ZXh0XSBleHRlbmRzIFtTXSA/IHt9IDogUyA6IFM7XG50eXBlIFN1cHBsaWVkT3ZlcnJpZGVzPFM+ID0gU3VwcGxpZWQ8Uz4gZXh0ZW5kcyBPdmVycmlkZXMgPyBTdXBwbGllZDxTPiA6IHt9O1xuXG4vLyBgdGhpc2AgaW4gdGhpcy5leHRlbmRlZCguLi4pIGlzIEJhc2VDcmVhdG9yXG5pbnRlcmZhY2UgRXh0ZW5kZWRUYWcge1xuICA8XG4gICAgQmFzZUNyZWF0b3IgZXh0ZW5kcyBFeFRhZ0NyZWF0b3I8YW55PixcbiAgICBTdXBwbGllZERlZmluaXRpb25zIGV4dGVuZHMgRGVmaW5pdGlvbnNDb250ZXh0LFxuICAgIERlZmluaXRpb25zIGV4dGVuZHMgT3ZlcnJpZGVzID0gU3VwcGxpZWRPdmVycmlkZXM8U3VwcGxpZWREZWZpbml0aW9ucz4sXG4gICAgVGFnSW5zdGFuY2UgZXh0ZW5kcyBJbnN0YW5jZVVuaXF1ZUlEID0gSW5zdGFuY2VVbmlxdWVJRFxuICA+KHRoaXM6IEJhc2VDcmVhdG9yLCBfOiAoaW5zdDpUYWdJbnN0YW5jZSkgPT4gU3VwcGxpZWREZWZpbml0aW9ucyAmIFRoaXNUeXBlPENvbWJpbmVkVGhpc1R5cGU8RGVmaW5pdGlvbnMsIEJhc2VDcmVhdG9yPj4pXG4gIDogRXh0ZW5kZWRUYWdSZXN1bHQ8QmFzZUNyZWF0b3IsIFN1cHBsaWVkPFN1cHBsaWVkRGVmaW5pdGlvbnM+LCBEZWZpbml0aW9ucz5cblxuICA8XG4gICAgQmFzZUNyZWF0b3IgZXh0ZW5kcyBFeFRhZ0NyZWF0b3I8YW55PixcbiAgICBTdXBwbGllZERlZmluaXRpb25zIGV4dGVuZHMgRGVmaW5pdGlvbnNDb250ZXh0LFxuICAgIERlZmluaXRpb25zIGV4dGVuZHMgT3ZlcnJpZGVzID0gU3VwcGxpZWRPdmVycmlkZXM8U3VwcGxpZWREZWZpbml0aW9ucz5cbiAgPih0aGlzOiBCYXNlQ3JlYXRvciwgXzogU3VwcGxpZWREZWZpbml0aW9ucyAmIFRoaXNUeXBlPENvbWJpbmVkVGhpc1R5cGU8RGVmaW5pdGlvbnMsIEJhc2VDcmVhdG9yPj4pXG4gIDogRXh0ZW5kZWRUYWdSZXN1bHQ8QmFzZUNyZWF0b3IsIFN1cHBsaWVkPFN1cHBsaWVkRGVmaW5pdGlvbnM+LCBEZWZpbml0aW9ucz5cbn1cblxudHlwZSBDaGVja0lzSXRlcmFibGVQcm9wZXJ0eVZhbHVlPFQsIFByZWZpeCBleHRlbmRzIHN0cmluZyA9ICcnPiA9IHtcbiAgW0sgaW4ga2V5b2YgVF06IEV4Y2x1ZGU8VFtLXSwgdW5kZWZpbmVkPiBleHRlbmRzIEl0ZXJhYmxlUHJvcGVydHlQcmltaXRpdmVcbiAgPyBuZXZlciAvLyBUaGlzIGlzbid0IGEgcHJvYmxlbSBhcyBpdCdzIGFuIEl0ZXJhYmxlUHJvcGVydHlQcmltaXRpdmVcbiAgOiBFeGNsdWRlPFRbS10sIHVuZGVmaW5lZD4gZXh0ZW5kcyBGdW5jdGlvblxuICAgID8geyBbUCBpbiBgJHtQcmVmaXh9JHtLICYgc3RyaW5nfWBdOiBFeGNsdWRlPFRbS10sIHVuZGVmaW5lZD4gfSAvLyBJdGVyYWJsZVByb3BlcnR5UHJpbWl0aXZlIGRvZXNuJ3QgYWxsb3cgRnVuY3Rpb25zXG4gICAgOiBFeGNsdWRlPFRbS10sIHVuZGVmaW5lZD4gZXh0ZW5kcyBvYmplY3QgLy8gSXRlcmFibGVQcm9wZXJ0eVByaW1pdGl2ZSBhbGxvd3Mgb2JqZWN0cyBpZiB0aGV5IGFyZSBhcmUgbWFwcyBvZiBJdGVyYWJsZVByb3BlcnR5UHJpbWl0aXZlc1xuICAgICAgPyBFeGNsdWRlPFRbS10sIHVuZGVmaW5lZD4gZXh0ZW5kcyBBcnJheTxpbmZlciBaPiAvLyAuLi4ub3IgYXJyYXlzIG9mIEl0ZXJhYmxlUHJvcGVydHlQcmltaXRpdmVzXG4gICAgICAgID8gWiBleHRlbmRzIEl0ZXJhYmxlUHJvcGVydHlWYWx1ZSA/IG5ldmVyIDogeyBbUCBpbiBgJHtQcmVmaXh9JHtLICYgc3RyaW5nfWBdOiBFeGNsdWRlPFpbXSwgdW5kZWZpbmVkPiB9Ly8gSWYgaXQncyBhbiBhcnJheW0gY2hlY2sgdGhlIGFycmF5IG1lbWJlciB1bmlvbiBpcyBhbHNvIGFzc2lnbmFibGUgdG8gSXRlcmFibGVQcm9wZXJ0eVByaW1pdGl2ZVxuICAgICAgICA6IENoZWNrSXNJdGVyYWJsZVByb3BlcnR5VmFsdWU8RXhjbHVkZTxUW0tdLCB1bmRlZmluZWQ+LCBgJHtQcmVmaXh9JHtLICYgc3RyaW5nfS5gPlxuICAgICAgOiB7IFtQIGluIGAke1ByZWZpeH0ke0sgJiBzdHJpbmd9YF06IEV4Y2x1ZGU8VFtLXSwgdW5kZWZpbmVkPiB9XG59W2tleW9mIFRdIGV4dGVuZHMgaW5mZXIgT1xuICA/IHsgW0sgaW4ga2V5b2YgT106IE9bS10gfVxuICA6IG5ldmVyO1xuXG50eXBlIENoZWNrQ29uc3RydWN0ZWRSZXR1cm48U3VwcGxpZWREZWZpbml0aW9ucywgUmVzdWx0PiA9XG4gIFN1cHBsaWVkRGVmaW5pdGlvbnMgZXh0ZW5kcyB7IGNvbnN0cnVjdGVkOiBhbnkgfVxuICA/IFN1cHBsaWVkRGVmaW5pdGlvbnMgZXh0ZW5kcyBDb25zdHJ1Y3RlZFxuICAgID8gUmVzdWx0XG4gICAgOiB7IFwiYGNvbnN0cnVjdGVkYCBkb2VzIG5vdCByZXR1cm4gQ2hpbGRUYWdzXCI6IFN1cHBsaWVkRGVmaW5pdGlvbnNbJ2NvbnN0cnVjdGVkJ10gfVxuICA6IEV4Y2Vzc0tleXM8U3VwcGxpZWREZWZpbml0aW9ucywgT3ZlcnJpZGVzICYgQ29uc3RydWN0ZWQ+IGV4dGVuZHMgbmV2ZXJcbiAgICA/IFJlc3VsdFxuICAgIDogU3VwcGxpZWREZWZpbml0aW9ucyBleHRlbmRzIHsgaXRlcmFibGU6IGFueSB9XG4gICAgICA/IHsgXCJUaGUgZXh0ZW5kZWQgdGFnIGRlZmludGlvbiBjb250YWlucyBub24taXRlcmFibGUgdHlwZXNcIjogRXhjbHVkZTxDaGVja0lzSXRlcmFibGVQcm9wZXJ0eVZhbHVlPFN1cHBsaWVkRGVmaW5pdGlvbnNbJ2l0ZXJhYmxlJ10+LCB1bmRlZmluZWQ+IH1cbiAgICAgIDogeyBcIlRoZSBleHRlbmRlZCB0YWcgZGVmaW50aW9uIGNvbnRhaW5zIHVua25vd24gb3IgaW5jb3JyZWN0bHkgdHlwZWQga2V5c1wiOiBrZXlvZiBFeGNlc3NLZXlzPFN1cHBsaWVkRGVmaW5pdGlvbnMsIE92ZXJyaWRlcyAmIENvbnN0cnVjdGVkPiB9XG5cbmV4cG9ydCBpbnRlcmZhY2UgVGFnQ3JlYXRpb25PcHRpb25zIHtcbiAgZGVidWdnZXI/OiBib29sZWFuXG59XG5cbnR5cGUgUmVUeXBlZEV2ZW50SGFuZGxlcnM8VD4gPSB7XG4gIFtLIGluIGtleW9mIFRdOiBLIGV4dGVuZHMga2V5b2YgR2xvYmFsRXZlbnRIYW5kbGVyc1xuICAgID8gRXhjbHVkZTxHbG9iYWxFdmVudEhhbmRsZXJzW0tdLCBudWxsPiBleHRlbmRzIChlOiBpbmZlciBFKT0+aW5mZXIgUlxuICAgICAgPyAoKGU6IEUpPT5SKSB8IG51bGxcbiAgICAgIDogVFtLXVxuICAgIDogVFtLXVxufVxuXG50eXBlIEFzeW5jQXR0cjxYPiA9IEFzeW5jUHJvdmlkZXI8WD4gfCBQcm9taXNlTGlrZTxBc3luY1Byb3ZpZGVyPFg+IHwgWD5cbmV4cG9ydCB0eXBlIFBvc3NpYmx5QXN5bmM8WD4gPSBbWF0gZXh0ZW5kcyBbb2JqZWN0XSAvKiBOb3QgXCJuYWtlZFwiIHRvIHByZXZlbnQgdW5pb24gZGlzdHJpYnV0aW9uICovXG4gID8gWCBleHRlbmRzIEFzeW5jUHJvdmlkZXI8aW5mZXIgVT5cbiAgICA/IFggZXh0ZW5kcyAoQXN5bmNQcm92aWRlcjxVPiAmIFUpXG4gICAgICA/IFUgfCBBc3luY0F0dHI8VT4gLy8gaXRlcmFibGUgcHJvcGVydHlcbiAgICAgIDogWCB8IFByb21pc2VMaWtlPFg+IC8vIHNvbWUgb3RoZXIgQXN5bmNQcm92aWRlclxuICAgIDogWCBleHRlbmRzIChhbnlbXSB8IEZ1bmN0aW9uKVxuICAgICAgPyBYIGV4dGVuZHMgUGFydGlhbDxBc3luY0V4dHJhSXRlcmFibGU8aW5mZXIgVT4+XG4gICAgICAgID8gWCB8IFUgfCBBc3luY0F0dHI8VT4gLy8gaXRlcmFibGUgYXJyYXkgcHJvcGVydHksIHdoaWNoIGNhbiBiZSBhc3NpZ25lZCBhIHBsYWluIGFycmF5XG4gICAgICAgIDogWCB8IEFzeW5jQXR0cjxYPiAgLy8gQXJyYXkgb3IgRnVuY3Rpb24sIHdoaWNoIGNhbiBiZSBwcm92aWRlZCBhc3luY1xuICAgICAgOiB7IFtLIGluIGtleW9mIFhdPzogUG9zc2libHlBc3luYzxYW0tdPiB9IHwgUGFydGlhbDxYPiB8IEFzeW5jQXR0cjxQYXJ0aWFsPFg+PiAvLyBPdGhlciBvYmplY3QgLSBwYXJ0aWFsbHksIHBvc3NpYmxlIGFzeW5jXG4gIDogWCB8IEFzeW5jQXR0cjxYPiAvLyBTb21ldGhpbmcgZWxzZSAobnVtYmVyLCBldGMpLCB3aGljaCBjYW4gYmUgcHJvdmlkZWQgYXN5bmNcblxudHlwZSBSZWFkV3JpdGVBdHRyaWJ1dGVzPEUsIEJhc2UgPSBFPiA9IEUgZXh0ZW5kcyB7IGF0dHJpYnV0ZXM6IGFueSB9XG4gID8gKE9taXQ8RSwgJ2F0dHJpYnV0ZXMnPiAmIHtcbiAgICBnZXQgYXR0cmlidXRlcygpOiBOYW1lZE5vZGVNYXA7XG4gICAgc2V0IGF0dHJpYnV0ZXModjogUG9zc2libHlBc3luYzxPbWl0PEJhc2UsJ2F0dHJpYnV0ZXMnPj4pO1xuICB9KVxuICA6IChPbWl0PEUsICdhdHRyaWJ1dGVzJz4pXG5cbmV4cG9ydCB0eXBlIFRhZ0NyZWF0b3JBcmdzPEE+ID0gW10gfCBbQSAmIFRhZ0NyZWF0aW9uT3B0aW9uc10gfCBbQSAmIFRhZ0NyZWF0aW9uT3B0aW9ucywgLi4uQ2hpbGRUYWdzW11dIHwgQ2hpbGRUYWdzW11cbi8qIEEgVGFnQ3JlYXRvciBpcyBhIGZ1bmN0aW9uIHRoYXQgb3B0aW9uYWxseSB0YWtlcyBhdHRyaWJ1dGVzICYgY2hpbGRyZW4sIGFuZCBjcmVhdGVzIHRoZSB0YWdzLlxuICBUaGUgYXR0cmlidXRlcyBhcmUgUG9zc2libHlBc3luYy4gVGhlIHJldHVybiBoYXMgYGNvbnN0cnVjdG9yYCBzZXQgdG8gdGhpcyBmdW5jdGlvbiAoc2luY2UgaXQgaW5zdGFudGlhdGVkIGl0KVxuKi9cbmV4cG9ydCB0eXBlIFRhZ0NyZWF0b3JGdW5jdGlvbjxCYXNlIGV4dGVuZHMgb2JqZWN0PiA9ICguLi5hcmdzOiBUYWdDcmVhdG9yQXJnczxQb3NzaWJseUFzeW5jPEJhc2U+ICYgVGhpc1R5cGU8QmFzZT4+KSA9PiBSZWFkV3JpdGVBdHRyaWJ1dGVzPEJhc2U+XG5cbi8qIEEgVGFnQ3JlYXRvciBpcyBUYWdDcmVhdG9yRnVuY3Rpb24gZGVjb3JhdGVkIHdpdGggc29tZSBleHRyYSBtZXRob2RzLiBUaGUgU3VwZXIgJiBTdGF0aWNzIGFyZ3MgYXJlIG9ubHlcbmV2ZXIgc3BlY2lmaWVkIGJ5IEV4dGVuZGVkVGFnIChpbnRlcm5hbGx5KSwgYW5kIHNvIGlzIG5vdCBleHBvcnRlZCAqL1xudHlwZSBFeFRhZ0NyZWF0b3I8QmFzZSBleHRlbmRzIG9iamVjdCxcbiAgU3VwZXIgZXh0ZW5kcyAodW5rbm93biB8IEV4VGFnQ3JlYXRvcjxhbnk+KSA9IHVua25vd24sXG4gIFN1cGVyRGVmcyBleHRlbmRzIE92ZXJyaWRlcyA9IHt9LFxuICBTdGF0aWNzID0ge30sXG4+ID0gVGFnQ3JlYXRvckZ1bmN0aW9uPFJlVHlwZWRFdmVudEhhbmRsZXJzPEJhc2U+PiAmIHtcbiAgLyogSXQgY2FuIGFsc28gYmUgZXh0ZW5kZWQgKi9cbiAgZXh0ZW5kZWQ6IEV4dGVuZGVkVGFnXG4gIC8qIEl0IGlzIGJhc2VkIG9uIGEgXCJzdXBlclwiIFRhZ0NyZWF0b3IgKi9cbiAgc3VwZXI6IFN1cGVyXG4gIC8qIEl0IGhhcyBhIGZ1bmN0aW9uIHRoYXQgZXhwb3NlcyB0aGUgZGlmZmVyZW5jZXMgYmV0d2VlbiB0aGUgdGFncyBpdCBjcmVhdGVzIGFuZCBpdHMgc3VwZXIgKi9cbiAgZGVmaW5pdGlvbj86IE92ZXJyaWRlcyAmIEluc3RhbmNlVW5pcXVlSUQ7IC8qIENvbnRhaW5zIHRoZSBkZWZpbml0aW9ucyAmIFVuaXF1ZUlEIGZvciBhbiBleHRlbmRlZCB0YWcuIHVuZGVmaW5lZCBmb3IgYmFzZSB0YWdzICovXG4gIC8qIEl0IGhhcyBhIG5hbWUgKHNldCB0byBhIGNsYXNzIG9yIGRlZmluaXRpb24gbG9jYXRpb24pLCB3aGljaCBpcyBoZWxwZnVsIHdoZW4gZGVidWdnaW5nICovXG4gIHJlYWRvbmx5IG5hbWU6IHN0cmluZztcbiAgLyogQ2FuIHRlc3QgaWYgYW4gZWxlbWVudCB3YXMgY3JlYXRlZCBieSB0aGlzIGZ1bmN0aW9uIG9yIGEgYmFzZSB0YWcgZnVuY3Rpb24uIERlY2xhcmVkIGFzIGEgdHlwZSBwcmVkaWNhdGVcbiAgc28gYGluc3RhbmNlb2ZgIG5hcnJvd3MgdG8gdGhlIHR5cGUgb2YgZWxlbWVudCB0aGlzIGZ1bmN0aW9uIGNyZWF0ZXMgKFRTIDUuMyspICovXG4gIFtTeW1ib2wuaGFzSW5zdGFuY2VdKGVsdDogYW55KTogZWx0IGlzIFJlYWRXcml0ZUF0dHJpYnV0ZXM8UmVUeXBlZEV2ZW50SGFuZGxlcnM8QmFzZT4+O1xufSAmIEluc3RhbmNlVW5pcXVlSUQgJlxuLy8gYFN0YXRpY3NgIGhlcmUgaXMgdGhhdCBzYW1lIGFzIFN0YXRpY1JlZmVyZW5jZXM8U3VwZXIsIFN1cGVyRGVmcz4sIGJ1dCB0aGUgY2lyY3VsYXIgcmVmZXJlbmNlIGJyZWFrcyBUU1xuLy8gc28gd2UgY29tcHV0ZSB0aGUgU3RhdGljcyBvdXRzaWRlIHRoaXMgdHlwZSBkZWNsYXJhdGlvbiBhcyBwYXNzIHRoZW0gYXMgYSByZXN1bHRcblN0YXRpY3NcblxuZXhwb3J0IHR5cGUgVGFnQ3JlYXRvcjxCYXNlIGV4dGVuZHMgb2JqZWN0PiA9IEV4VGFnQ3JlYXRvcjxCYXNlLCBuZXZlciwgbmV2ZXIsIHt9PlxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTs7O0FDQ08sTUFBTSxRQUFRLFdBQVcsU0FBUyxPQUFPLFdBQVcsU0FBUyxRQUFRLFFBQVEsV0FBVyxPQUFPLE1BQU0sbUJBQW1CLENBQUMsS0FBSztBQUU5SCxNQUFNLGNBQWM7QUFFM0IsTUFBTSxXQUFXO0FBQUEsSUFDZixPQUFPLE1BQVc7QUFDaEIsVUFBSSxNQUFPLFNBQVEsSUFBSSxnQkFBZ0IsR0FBRyxNQUFNLElBQUksTUFBTSxFQUFFLE9BQU8sUUFBUSxrQkFBaUIsSUFBSSxDQUFDO0FBQUEsSUFDbkc7QUFBQSxJQUNBLFFBQVEsTUFBVztBQUNqQixVQUFJLE1BQU8sU0FBUSxLQUFLLGlCQUFpQixHQUFHLE1BQU0sSUFBSSxNQUFNLEVBQUUsT0FBTyxRQUFRLGtCQUFpQixJQUFJLENBQUM7QUFBQSxJQUNyRztBQUFBLElBQ0EsUUFBUSxNQUFXO0FBQ2pCLFVBQUksTUFBTyxTQUFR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QUFhO0FBQzNDLGVBQUssRUFBRSxZQUFZO0FBQUEsTUFDdkIsQ0FBQztBQUFBLElBQ0gsQ0FBQyxFQUFFLFFBQVEsTUFBTSxFQUFFLFNBQVMsTUFBTSxXQUFXLEtBQUssQ0FBQztBQUVuRCxXQUFPO0FBQUEsTUFDTCxJQUFJLEdBQVE7QUFDVixlQUFPLENBQUMsUUFBUSxJQUFJLENBQUMsSUFBSSxRQUN2QixFQUFFLGVBQWUsUUFBUSxPQUFPLENBQUMsR0FBRyxTQUNwQztBQUFBLE1BQ0o7QUFBQSxNQUNBLElBQUksR0FBUTtBQUFFLGVBQU8sUUFBUSxJQUFJLENBQUM7QUFBQSxNQUFFO0FBQUEsTUFDcEMsa0JBQWtCLEdBQVMsTUFBa0I7QUFDM0MsZUFBTyxTQUFTLElBQUksQ0FBQyxHQUFHLElBQUksSUFBSTtBQUFBLE1BQ2xDO0FBQUEsTUFDQSxVQUFVLEdBQVcsTUFBa0IsU0FBOEI7QUFDbkUsWUFBSSxTQUFTO0FBQ1gsWUFBRSxRQUFRLENBQUFDLE9BQUs7QUFDYixrQkFBTUMsT0FBTSxTQUFTLElBQUlELEVBQUMsS0FBSyxvQkFBSSxJQUEwQjtBQUM3RCxxQkFBUyxJQUFJQSxJQUFHQyxJQUFHO0FBQ25CLFlBQUFBLEtBQUksSUFBSSxNQUFNLE9BQU87QUFBQSxVQUN2QixDQUFDO0FBQUEsUUFDSCxPQUNLO0FBQ0gsWUFBRSxRQUFRLENBQUFELE9BQUs7QUFDYixrQkFBTUMsT0FBTSxTQUFTLElBQUlELEVBQUM7QUFDMUIsZ0JBQUlDLE1BQUs7QUFDUCxjQUFBQSxLQUFJLE9BQU8sSUFBSTtBQUNmLGtCQUFJLENBQUNBLEtBQUk7QUFDUCx5QkFBUyxPQUFPRCxFQUFDO0FBQUEsWUFDckI7QUFBQSxVQUNGLENBQUM7QUFBQSxRQUNIO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxFQUNGOyIsCiAgIm5hbWVzIjogWyJtYXAiLCAidiIsICJhIiwgImV4IiwgImQiLCAib25jZSIsICJhbHJlYWR5U2hhcmVkIiwgIm9uY2UiLCAibWVyZ2VkIiwgInIiLCAiaWQiLCAidW5pcXVlIiwgIm4iLCAiY2hpbGRyZW4iLCAiZSIsICJtYXAiXQp9Cg==
