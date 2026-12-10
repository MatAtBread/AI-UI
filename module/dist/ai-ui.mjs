var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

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
export {
  iterators_exports as Iterators,
  Ready,
  UniqueID,
  tag,
  when
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vc3JjL2RlYnVnLnRzIiwgIi4uL3NyYy9kZWZlcnJlZC50cyIsICIuLi9zcmMvaXRlcmF0b3JzLnRzIiwgIi4uL3NyYy9mZWVkcy50cyIsICIuLi9zcmMvZG9tLnRzIiwgIi4uL3NyYy93aGVuLnRzIiwgIi4uL3NyYy90YWdzLnRzIiwgIi4uL3NyYy9haS11aS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLy8gQHRzLWlnbm9yZVxuZXhwb3J0IGNvbnN0IERFQlVHID0gZ2xvYmFsVGhpcy5ERUJVRyA9PSAnKicgfHwgZ2xvYmFsVGhpcy5ERUJVRyA9PSB0cnVlIHx8IEJvb2xlYW4oZ2xvYmFsVGhpcy5ERUJVRz8ubWF0Y2goLyhefFxcVylBSS1VSShcXFd8JCkvKSkgfHwgZmFsc2U7XG5leHBvcnQgeyBfY29uc29sZSBhcyBjb25zb2xlIH07XG5leHBvcnQgY29uc3QgdGltZU91dFdhcm4gPSA1MDAwO1xuXG5jb25zdCBfY29uc29sZSA9IHtcbiAgbG9nKC4uLmFyZ3M6IGFueSkge1xuICAgIGlmIChERUJVRykgY29uc29sZS5sb2coJyhBSS1VSSkgTE9HOicsIC4uLmFyZ3MsIG5ldyBFcnJvcigpLnN0YWNrPy5yZXBsYWNlKC9FcnJvclxcblxccyouKlxcbi8sJ1xcbicpKVxuICB9LFxuICB3YXJuKC4uLmFyZ3M6IGFueSkge1xuICAgIGlmIChERUJVRykgY29uc29sZS53YXJuKCcoQUktVUkpIFdBUk46JywgLi4uYXJncywgbmV3IEVycm9yKCkuc3RhY2s/LnJlcGxhY2UoL0Vycm9yXFxuXFxzKi4qXFxuLywnXFxuJykpXG4gIH0sXG4gIGluZm8oLi4uYXJnczogYW55KSB7XG4gICAgaWYgKERFQlVHKSBjb25zb2xlLmluZm8oJyhBSS1VSSkgSU5GTzonLCAuLi5hcmdzKVxuICB9XG59XG5cbiIsICJpbXBvcnQgeyBERUJVRywgY29uc29sZSB9IGZyb20gXCIuL2RlYnVnLmpzXCI7XG5cbi8vIENyZWF0ZSBhIGRlZmVycmVkIFByb21pc2UsIHdoaWNoIGNhbiBiZSBhc3luY2hyb25vdXNseS9leHRlcm5hbGx5IHJlc29sdmVkIG9yIHJlamVjdGVkLlxuY29uc3QgZGVidWdJZCA9IFN5bWJvbChcImRlZmVycmVkUHJvbWlzZUlEXCIpO1xuXG5leHBvcnQgdHlwZSBEZWZlcnJlZFByb21pc2U8VD4gPSBQcm9taXNlPFQ+ICYge1xuICByZXNvbHZlOiAodmFsdWU6IFQgfCBQcm9taXNlTGlrZTxUPikgPT4gdm9pZDtcbiAgcmVqZWN0OiAodmFsdWU6IGFueSkgPT4gdm9pZDtcbiAgW2RlYnVnSWRdPzogbnVtYmVyXG59XG5cbi8vIFVzZWQgdG8gc3VwcHJlc3MgVFMgZXJyb3IgYWJvdXQgdXNlIGJlZm9yZSBpbml0aWFsaXNhdGlvblxuY29uc3Qgbm90aGluZyA9ICh2OiBhbnkpPT57fTtcbmxldCBpZCA9IDE7XG5leHBvcnQgZnVuY3Rpb24gZGVmZXJyZWQ8VD4oKTogRGVmZXJyZWRQcm9taXNlPFQ+IHtcbiAgbGV0IHJlc29sdmU6ICh2YWx1ZTogVCB8IFByb21pc2VMaWtlPFQ+KSA9PiB2b2lkID0gbm90aGluZztcbiAgbGV0IHJlamVjdDogKHZhbHVlOiBhbnkpID0+IHZvaWQgPSBub3RoaW5nO1xuICBjb25zdCBwcm9taXNlID0gbmV3IFByb21pc2U8VD4oKC4uLnIpID0+IFtyZXNvbHZlLCByZWplY3RdID0gcikgYXMgRGVmZXJyZWRQcm9taXNlPFQ+O1xuICBwcm9taXNlLnJlc29sdmUgPSByZXNvbHZlO1xuICBwcm9taXNlLnJlamVjdCA9IHJlamVjdDtcbiAgaWYgKERFQlVHKSB7XG4gICAgcHJvbWlzZVtkZWJ1Z0lkXSA9IGlkKys7XG4gICAgY29uc3QgaW5pdExvY2F0aW9uID0gbmV3IEVycm9yKCkuc3RhY2s7XG4gICAgcHJvbWlzZS5jYXRjaChleCA9PiAoZXggaW5zdGFuY2VvZiBFcnJvciB8fCBleD8udmFsdWUgaW5zdGFuY2VvZiBFcnJvcikgPyBjb25zb2xlLmxvZyhcIkRlZmVycmVkIHJlamVjdGlvblwiLCBleCwgXCJhbGxvY2F0ZWQgYXQgXCIsIGluaXRMb2NhdGlvbikgOiB1bmRlZmluZWQpO1xuICB9XG4gIHJldHVybiBwcm9taXNlO1xufVxuXG4vLyBUcnVlIGlmIGBleHByIGluIHhgIGlzIHZhbGlkXG5leHBvcnQgZnVuY3Rpb24gaXNPYmplY3RMaWtlKHg6IGFueSk6IHggaXMgRnVuY3Rpb24gfCB7fSB7XG4gIHJldHVybiB4ICYmIHR5cGVvZiB4ID09PSAnb2JqZWN0JyB8fCB0eXBlb2YgeCA9PT0gJ2Z1bmN0aW9uJ1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNQcm9taXNlTGlrZTxUPih4OiBhbnkpOiB4IGlzIFByb21pc2VMaWtlPFQ+IHtcbiAgcmV0dXJuIGlzT2JqZWN0TGlrZSh4KSAmJiAoJ3RoZW4nIGluIHgpICYmIHR5cGVvZiB4LnRoZW4gPT09ICdmdW5jdGlvbic7XG59XG4iLCAiaW1wb3J0IHsgREVCVUcsIGNvbnNvbGUgfSBmcm9tIFwiLi9kZWJ1Zy5qc1wiXG5pbXBvcnQgeyBEZWZlcnJlZFByb21pc2UsIGRlZmVycmVkLCBpc09iamVjdExpa2UsIGlzUHJvbWlzZUxpa2UgfSBmcm9tIFwiLi9kZWZlcnJlZC5qc1wiXG5pbXBvcnQgeyBpc0ZlZWRpbmcsIHN0YXJ0RmVlZCwgc3RvcEZlZWQsIGVuZEZlZWQgfSBmcm9tIFwiLi9mZWVkcy5qc1wiXG5cbi8qIEl0ZXJhYmxlUHJvcGVydGllcyBjYW4ndCBiZSBjb3JyZWN0bHkgdHlwZWQgaW4gVFMgcmlnaHQgbm93LCBlaXRoZXIgdGhlIGRlY2xhcmF0aW9uXG4gIHdvcmtzIGZvciByZXRyaWV2YWwgKHRoZSBnZXR0ZXIpLCBvciBpdCB3b3JrcyBmb3IgYXNzaWdubWVudHMgKHRoZSBzZXR0ZXIpLCBidXQgdGhlcmUnc1xuICBubyBUUyBzeW50YXggdGhhdCBwZXJtaXRzIGNvcnJlY3QgdHlwZS1jaGVja2luZyBhdCBwcmVzZW50LlxuXG4gIElkZWFsbHksIGl0IHdvdWxkIGJlOlxuXG4gIHR5cGUgSXRlcmFibGVQcm9wZXJ0aWVzPElQPiA9IHtcbiAgICBnZXQgW0sgaW4ga2V5b2YgSVBdKCk6IEFzeW5jRXh0cmFJdGVyYWJsZTxJUFtLXT4gJiBJUFtLXVxuICAgIHNldCBbSyBpbiBrZXlvZiBJUF0odjogSVBbS10pXG4gIH1cbiAgU2VlIGh0dHBzOi8vZ2l0aHViLmNvbS9taWNyb3NvZnQvVHlwZVNjcmlwdC9pc3N1ZXMvNDM4MjZcblxuICBXZSBjaG9vc2UgdGhlIGZvbGxvd2luZyB0eXBlIGRlc2NyaXB0aW9uIHRvIGF2b2lkIHRoZSBpc3N1ZXMgYWJvdmUuIEJlY2F1c2UgdGhlIEFzeW5jRXh0cmFJdGVyYWJsZVxuICBpcyBQYXJ0aWFsIGl0IGNhbiBiZSBvbWl0dGVkIGZyb20gYXNzaWdubWVudHM6XG4gICAgdGhpcy5wcm9wID0gdmFsdWU7ICAvLyBWYWxpZCwgYXMgbG9uZyBhcyB2YWx1cyBoYXMgdGhlIHNhbWUgdHlwZSBhcyB0aGUgcHJvcFxuICAuLi5hbmQgd2hlbiByZXRyaWV2ZWQgaXQgd2lsbCBiZSB0aGUgdmFsdWUgdHlwZSwgYW5kIG9wdGlvbmFsbHkgdGhlIGFzeW5jIGl0ZXJhdG9yOlxuICAgIERpdih0aGlzLnByb3ApIDsgLy8gdGhlIHZhbHVlXG4gICAgdGhpcy5wcm9wLm1hcCEoLi4uLikgIC8vIHRoZSBpdGVyYXRvciAobm90ZSB0aGUgdHJhaWxpbmcgJyEnIHRvIGFzc2VydCBub24tbnVsbCB2YWx1ZSlcblxuICBUaGlzIHJlbGllcyBvbiBhIGhhY2sgdG8gYHdyYXBBc3luY0hlbHBlcmAgaW4gaXRlcmF0b3JzLnRzIHdoaWNoICphY2NlcHRzKiBhIFBhcnRpYWw8QXN5bmNJdGVyYXRvcj5cbiAgYnV0IGNhc3RzIGl0IHRvIGEgQXN5bmNJdGVyYXRvciBiZWZvcmUgdXNlLlxuXG4gIFRoZSBpdGVyYWJpbGl0eSBvZiBwcm9wZXJ0aWVzIG9mIGFuIG9iamVjdCBpcyBkZXRlcm1pbmVkIGJ5IHRoZSBwcmVzZW5jZSBhbmQgdmFsdWUgb2YgdGhlIGBJdGVyYWJpbGl0eWAgc3ltYm9sLlxuICBCeSBkZWZhdWx0LCB0aGUgY3VycmVudCBpbXBsZW1lbnRhdGlvbiBkb2VzIGEgZGVlcCBtYXBwaW5nLCBzbyBhbiBpdGVyYWJsZSBwcm9wZXJ0eSAnb2JqJyBpcyBpdHNlbGZcbiAgaXRlcmFibGUsIGFzIGFyZSBpdCdzIG1lbWJlcnMuIFRoZSBvbmx5IGRlZmluZWQgdmFsdWUgYXQgcHJlc2VudCBpcyBcInNoYWxsb3dcIiwgaW4gd2hpY2ggY2FzZSAnb2JqJyByZW1haW5zXG4gIGl0ZXJhYmxlLCBidXQgaXQncyBtZW1iZXRycyBhcmUganVzdCBQT0pTIHZhbHVlcy5cbiovXG5cbi8vIEJhc2UgdHlwZXMgdGhhdCBjYW4gYmUgbWFkZSBkZWZpbmVkIGFzIGl0ZXJhYmxlOiBiYXNpY2FsbHkgYW55dGhpbmdcbmV4cG9ydCB0eXBlIEl0ZXJhYmxlUHJvcGVydHlQcmltaXRpdmUgPSAoc3RyaW5nIHwgbnVtYmVyIHwgYmlnaW50IHwgYm9vbGVhbiB8IHVuZGVmaW5lZCB8IG51bGwgfCBvYmplY3QgfCBGdW5jdGlvbiB8IHN5bWJvbClcbi8vIFdlIHNob3VsZCBleGNsdWRlIEFzeW5jSXRlcmFibGUgZnJvbSB0aGUgdHlwZXMgdGhhdCBjYW4gYmUgYXNzaWduZWQgdG8gaXRlcmFibGVzIChhbmQgdGhlcmVmb3JlIHBhc3NlZCB0byBkZWZpbmVJdGVyYWJsZVByb3BlcnR5KVxuZXhwb3J0IHR5cGUgSXRlcmFibGVQcm9wZXJ0eVZhbHVlID0gSXRlcmFibGVQcm9wZXJ0eVByaW1pdGl2ZSAvLyBFeGNsdWRlPEl0ZXJhYmxlUHJvcGVydHlQcmltaXRpdmUsIEFzeW5jSXRlcmF0b3I8YW55PiB8IEFzeW5jSXRlcmFibGU8YW55Pj5cblxuZXhwb3J0IGNvbnN0IEl0ZXJhYmlsaXR5ID0gU3ltYm9sKFwiSXRlcmFiaWxpdHlcIik7XG5leHBvcnQgaW50ZXJmYWNlIEl0ZXJhYmlsaXR5PERlcHRoIGV4dGVuZHMgJ3NoYWxsb3cnID0gJ3NoYWxsb3cnPiB7IFtJdGVyYWJpbGl0eV06IERlcHRoIH1cblxuZGVjbGFyZSBnbG9iYWwge1xuICAvLyBUaGlzIGlzIHBhdGNoIHRvIHRoZSBzdGQgbGliIGRlZmluaXRpb24gb2YgQXJyYXk8VD4uIEkgZG9uJ3Qga25vdyB3aHkgaXQncyBhYnNlbnQsXG4gIC8vIGFzIHRoaXMgaXMgdGhlIGltcGxlbWVudGF0aW9uIGluIGFsbCBKYXZhU2NyaXB0IGVuZ2luZXMuIEl0IGlzIHByb2JhYmx5IGEgcmVzdWx0XG4gIC8vIG9mIGl0cyBhYnNlbmNlIGluIGh0dHBzOi8vZGV2ZWxvcGVyLm1vemlsbGEub3JnL2VuLVVTL2RvY3MvV2ViL0phdmFTY3JpcHQvUmVmZXJlbmNlL0dsb2JhbF9PYmplY3RzL0FycmF5L3ZhbHVlcyxcbiAgLy8gd2hpY2ggaW5oZXJpdHMgZnJvbSB0aGUgT2JqZWN0LnByb3RvdHlwZSwgd2hpY2ggbWFrZXMgbm8gY2xhaW0gZm9yIHRoZSByZXR1cm4gdHlwZVxuICAvLyBzaW5jZSBpdCBjb3VsZCBiZSBvdmVycmlkZGVtLiBIb3dldmVyLCBpbiB0aGF0IGNhc2UsIGEgVFMgZGVmbiBzaG91bGQgYWxzbyBvdmVycmlkZSBpdFxuICAvLyBsaWtlIE51bWJlciwgU3RyaW5nLCBCb29sZWFuIGV0YyBkby5cbiAgaW50ZXJmYWNlIEFycmF5PFQ+IHtcbiAgICB2YWx1ZU9mKCk6IEFycmF5PFQ+O1xuICB9XG4gIC8vIEFzIGFib3ZlLCB0aGUgcmV0dXJuIHR5cGUgY291bGQgYmUgVCByYXRoZXIgdGhhbiBPYmplY3QsIHNpbmNlIHRoaXMgaXMgdGhlIGRlZmF1bHQgaW1wbCxcbiAgLy8gYnV0IGl0J3Mgbm90LCBmb3Igc29tZSByZWFzb24uXG4gIGludGVyZmFjZSBPYmplY3Qge1xuICAgIHZhbHVlT2Y8VD4odGhpczogVCk6IElzSXRlcmFibGVQcm9wZXJ0eTxULCBPYmplY3Q+XG4gIH1cbn1cblxuLypcbiAgICAgIEJlY2F1c2UgVFMgZG9lc24ndCBpbXBsZW1lbnQgc2VwYXJhdGUgdHlwZXMgZm9yIHJlYWQvd3JpdGUsIG9yIGNvbXB1dGVkIGdldHRlci9zZXR0ZXIgbmFtZXMgKHdoaWNoIERPIGFsbG93XG4gICAgICBkaWZmZXJlbnQgdHlwZXMgZm9yIGFzc2lnbm1lbnQgYW5kIGV2YWx1YXRpb24pLCBpdCBpcyBub3QgcG9zc2libGUgdG8gZGVmaW5lIHR5cGUgZm9yIGFycmF5IG1lbWJlcnMgdGhhdCBwZXJtaXRcbiAgICAgIGRlcmVmZXJlbmNpbmcgb2Ygbm9uLWNsYXNoaW5oIGFycmF5IGtleXMgc3VjaCBhcyBgam9pbmAgb3IgYHNvcnRgIGFuZCBBc3luY0l0ZXJhdG9yIG1ldGhvZHMgd2hpY2ggYWxzbyBhbGxvd3NcbiAgICAgIHNpbXBsZSBhc3NpZ25tZW50IG9mIHRoZSBmb3JtIGB0aGlzLml0ZXJhYmxlQXJyYXlNZW1iZXIgPSBbLi4uXWAuXG5cbiAgICAgIFRoZSBDT1JSRUNUIHR5cGUgZm9yIHRoZXNlIGZpZWxkcyB3b3VsZCBiZSAoaWYgVFMgaGFkIHN5bnRheCBmb3IgaXQpOlxuICAgICAgZ2V0IFtLXSAoKTogT21pdDxBcnJheTxFICYgQXN5bmNFeHRyYUl0ZXJhYmxlPEU+LCBOb25BY2Nlc3NpYmxlSXRlcmFibGVBcnJheUtleXM+ICYgQXN5bmNFeHRyYUl0ZXJhYmxlPEVbXT5cbiAgICAgIHNldCBbS10gKCk6IEFycmF5PEU+IHwgQXN5bmNFeHRyYUl0ZXJhYmxlPEVbXT5cbiovXG50eXBlIE5vbkFjY2Vzc2libGVJdGVyYWJsZUFycmF5S2V5cyA9IGtleW9mIEFycmF5PGFueT4gJiBrZXlvZiBBc3luY0l0ZXJhYmxlSGVscGVyc1xuXG5leHBvcnQgdHlwZSBJdGVyYWJsZVR5cGU8VD4gPSBbVF0gZXh0ZW5kcyBbaW5mZXIgVV0gPyBVICYgUGFydGlhbDxBc3luY0V4dHJhSXRlcmFibGU8VT4+IDogbmV2ZXI7XG5cbmV4cG9ydCB0eXBlIEl0ZXJhYmxlUHJvcGVydGllczxUPiA9IFtUXSBleHRlbmRzIFtpbmZlciBJUF0gP1xuICBbSVBdIGV4dGVuZHMgW1BhcnRpYWw8QXN5bmNFeHRyYUl0ZXJhYmxlPHVua25vd24+Pl0gfCBbSXRlcmFiaWxpdHk8J3NoYWxsb3cnPl0gPyBJUFxuICA6IFtJUF0gZXh0ZW5kcyBbb2JqZWN0XSA/XG4gICAgSVAgZXh0ZW5kcyBBcnJheTxpbmZlciBFPiA/IE9taXQ8SXRlcmFibGVQcm9wZXJ0aWVzPEU+W10sIE5vbkFjY2Vzc2libGVJdGVyYWJsZUFycmF5S2V5cz4gJiBQYXJ0aWFsPEFzeW5jRXh0cmFJdGVyYWJsZTxFW10+PlxuICA6IHsgW0sgaW4ga2V5b2YgSVBdOiBJdGVyYWJsZVByb3BlcnRpZXM8SVBbS10+ICYgSXRlcmFibGVUeXBlPElQW0tdPiB9XG4gIDogSXRlcmFibGVUeXBlPElQPlxuICA6IG5ldmVyO1xuXG5leHBvcnQgdHlwZSBJc0l0ZXJhYmxlUHJvcGVydHk8USwgUiA9IG5ldmVyPiA9IFtRXSBleHRlbmRzIFtQYXJ0aWFsPEFzeW5jRXh0cmFJdGVyYWJsZTxpbmZlciBWPj5dID8gViA6IFJcblxuLyogVGhpbmdzIHRvIHN1cHBsaWVtZW50IHRoZSBKUyBiYXNlIEFzeW5jSXRlcmFibGUgKi9cbmV4cG9ydCBpbnRlcmZhY2UgUXVldWVJdGVyYXRhYmxlSXRlcmF0b3I8VD4gZXh0ZW5kcyBBc3luY0l0ZXJhYmxlSXRlcmF0b3I8VD4sIEFzeW5jSXRlcmFibGVIZWxwZXJzIHtcbiAgcHVzaCh2YWx1ZTogVCk6IGJvb2xlYW47XG4gIHJlYWRvbmx5IGxlbmd0aDogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEFzeW5jRXh0cmFJdGVyYWJsZTxUPiBleHRlbmRzIEFzeW5jSXRlcmFibGU8VD4sIEFzeW5jSXRlcmFibGVIZWxwZXJzIHsgfVxuXG4vLyBOQjogVGhpcyBhbHNvIChpbmNvcnJlY3RseSkgcGFzc2VzIHN5bmMgaXRlcmF0b3JzLCBhcyB0aGUgcHJvdG9jb2wgbmFtZXMgYXJlIHRoZSBzYW1lXG5mdW5jdGlvbiBpc0FzeW5jSXRlcmF0b3I8VCA9IHVua25vd24+KG86IGFueSB8IEFzeW5jSXRlcmF0b3I8VD4pOiBvIGlzIEFzeW5jSXRlcmF0b3I8VD4ge1xuICByZXR1cm4gaXNPYmplY3RMaWtlKG8pICYmICduZXh0JyBpbiBvICYmIHR5cGVvZiBvPy5uZXh0ID09PSAnZnVuY3Rpb24nXG59XG5mdW5jdGlvbiBpc0FzeW5jSXRlcmFibGU8VCA9IHVua25vd24+KG86IGFueSB8IEFzeW5jSXRlcmFibGU8VD4pOiBvIGlzIEFzeW5jSXRlcmFibGU8VD4ge1xuICByZXR1cm4gaXNPYmplY3RMaWtlKG8pICYmIChTeW1ib2wuYXN5bmNJdGVyYXRvciBpbiBvKSAmJiB0eXBlb2Ygb1tTeW1ib2wuYXN5bmNJdGVyYXRvcl0gPT09ICdmdW5jdGlvbidcbn1cbmV4cG9ydCBmdW5jdGlvbiBpc0FzeW5jSXRlcjxUID0gdW5rbm93bj4obzogYW55IHwgQXN5bmNJdGVyYWJsZTxUPiB8IEFzeW5jSXRlcmF0b3I8VD4pOiBvIGlzIEFzeW5jSXRlcmFibGU8VD4gfCBBc3luY0l0ZXJhdG9yPFQ+IHtcbiAgcmV0dXJuIGlzQXN5bmNJdGVyYWJsZShvKSB8fCBpc0FzeW5jSXRlcmF0b3Iobylcbn1cblxuZXhwb3J0IHR5cGUgQXN5bmNQcm92aWRlcjxUPiA9IEFzeW5jSXRlcmF0b3I8VD4gfCBBc3luY0l0ZXJhYmxlPFQ+IHwgQXN5bmNJdGVyYWJsZUl0ZXJhdG9yPFQ+XG5cbmV4cG9ydCBmdW5jdGlvbiBhc3luY0l0ZXJhdG9yPFQ+KG86IEFzeW5jUHJvdmlkZXI8VD4pIHtcbiAgaWYgKGlzQXN5bmNJdGVyYWJsZShvKSkgcmV0dXJuIG9bU3ltYm9sLmFzeW5jSXRlcmF0b3JdKCk7XG4gIGlmIChpc0FzeW5jSXRlcmF0b3IobykpIHJldHVybiBvO1xuICB0aHJvdyBuZXcgRXJyb3IoXCJOb3QgYW4gYXN5bmMgcHJvdmlkZXJcIik7XG59XG5cbnR5cGUgQXN5bmNJdGVyYWJsZUhlbHBlcnMgPSB0eXBlb2YgYXN5bmNFeHRyYXM7XG5leHBvcnQgY29uc3QgYXN5bmNFeHRyYXMgPSB7XG4gIGZpbHRlck1hcDxVIGV4dGVuZHMgUGFydGlhbEl0ZXJhYmxlLCBSPih0aGlzOiBVLFxuICAgIGZuOiBNYXBwZXI8SGVscGVyQXN5bmNJdGVyYWJsZTxVPiwgUj4sXG4gICAgaW5pdGlhbFZhbHVlOiBOb0luZmVyPFI+IHwgdHlwZW9mIElnbm9yZSA9IElnbm9yZVxuICApIHtcbiAgICByZXR1cm4gZmlsdGVyTWFwKHRoaXMsIGZuLCBpbml0aWFsVmFsdWUpXG4gIH0sXG4gIG1hcCxcbiAgZmlsdGVyLFxuICB1bmlxdWUsXG4gIHdhaXRGb3IsXG4gIG11bHRpLFxuICBpbml0aWFsbHksXG4gIGNvbnN1bWUsXG4gIG1lcmdlPFQsIEEgZXh0ZW5kcyBQYXJ0aWFsPEFzeW5jSXRlcmFibGU8YW55Pj5bXT4odGhpczogUGFydGlhbEl0ZXJhYmxlPFQ+LCAuLi5tOiBBKSB7XG4gICAgcmV0dXJuIG1lcmdlKHRoaXMsIC4uLm0pO1xuICB9LFxuICBjb21iaW5lPFQgZXh0ZW5kcyBQYXJ0aWFsPEFzeW5jSXRlcmFibGU8VD4+LCBTIGV4dGVuZHMgQ29tYmluZWRJdGVyYWJsZSwgTyBleHRlbmRzIENvbWJpbmVPcHRpb25zPFMgJiB7IF90aGlzOiBUIH0+Pih0aGlzOiBQYXJ0aWFsSXRlcmFibGU8VD4sIG90aGVyczogUywgb3B0czogTyA9IHt9IGFzIE8pIHtcbiAgICBjb25zdCBzb3VyY2VzID0gT2JqZWN0LmFzc2lnbih7ICdfdGhpcyc6IHRoaXMgfSwgb3RoZXJzKTtcbiAgICByZXR1cm4gY29tYmluZShzb3VyY2VzLCBvcHRzKTtcbiAgfVxufTtcblxuY29uc3QgZXh0cmFLZXlzID0gWy4uLk9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoYXN5bmNFeHRyYXMpLCAuLi5PYmplY3Qua2V5cyhhc3luY0V4dHJhcyldIGFzIChrZXlvZiB0eXBlb2YgYXN5bmNFeHRyYXMpW107XG5cbi8vIExpa2UgT2JqZWN0LmFzc2lnbiwgYnV0IHRoZSBhc3NpZ25lZCBwcm9wZXJ0aWVzIGFyZSBub3QgZW51bWVyYWJsZVxuY29uc3QgaXRlcmF0b3JDYWxsU2l0ZSA9IFN5bWJvbChcIkl0ZXJhdG9yQ2FsbFNpdGVcIik7XG5mdW5jdGlvbiBhc3NpZ25IaWRkZW48RCBleHRlbmRzIG9iamVjdCwgUyBleHRlbmRzIG9iamVjdD4oZDogRCwgczogUykge1xuICBjb25zdCBrZXlzID0gWy4uLk9iamVjdC5nZXRPd25Qcm9wZXJ0eU5hbWVzKHMpLCAuLi5PYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKHMpXTtcbiAgZm9yIChjb25zdCBrIG9mIGtleXMpIHtcbiAgICBPYmplY3QuZGVmaW5lUHJvcGVydHkoZCwgaywgeyAuLi5PYmplY3QuZ2V0T3duUHJvcGVydHlEZXNjcmlwdG9yKHMsIGspLCBlbnVtZXJhYmxlOiBmYWxzZSB9KTtcbiAgfVxuICBpZiAoREVCVUcpIHtcbiAgICBpZiAoIShpdGVyYXRvckNhbGxTaXRlIGluIGQpKSBPYmplY3QuZGVmaW5lUHJvcGVydHkoZCwgaXRlcmF0b3JDYWxsU2l0ZSwgeyB2YWx1ZTogbmV3IEVycm9yKCkuc3RhY2sgfSlcbiAgfVxuICByZXR1cm4gZCBhcyBEICYgUztcbn1cblxuY29uc3QgX3BlbmRpbmcgPSBTeW1ib2woJ3BlbmRpbmcnKTtcbmNvbnN0IF9pdGVtcyA9IFN5bWJvbCgnaXRlbXMnKTtcbmZ1bmN0aW9uIGludGVybmFsUXVldWVJdGVyYXRhYmxlSXRlcmF0b3I8VD4oc3RvcCA9ICgpID0+IHsgfSkge1xuICBjb25zdCBxID0ge1xuICAgIFtfcGVuZGluZ106IFtdIGFzIERlZmVycmVkUHJvbWlzZTxJdGVyYXRvclJlc3VsdDxUPj5bXSB8IG51bGwsXG4gICAgW19pdGVtc106IFtdIGFzIEl0ZXJhdG9yUmVzdWx0PFQ+W10gfCBudWxsLFxuXG4gICAgW1N5bWJvbC5hc3luY0l0ZXJhdG9yXSgpIHtcbiAgICAgIHJldHVybiBxIGFzIEFzeW5jSXRlcmFibGVJdGVyYXRvcjxUPjtcbiAgICB9LFxuXG4gICAgbmV4dCgpIHtcbiAgICAgIGlmIChxW19pdGVtc10/Lmxlbmd0aCkge1xuICAgICAgICByZXR1cm4gUHJvbWlzZS5yZXNvbHZlKHFbX2l0ZW1zXS5zaGlmdCgpISk7XG4gICAgICB9XG5cbiAgICAgIGlmICghcVtfcGVuZGluZ10pXG4gICAgICAgIHJldHVybiBQcm9taXNlLnJlc29sdmUoeyBkb25lOiB0cnVlIGFzIGNvbnN0LCB2YWx1ZTogdW5kZWZpbmVkIH0pO1xuXG4gICAgICBjb25zdCB2YWx1ZSA9IGRlZmVycmVkPEl0ZXJhdG9yUmVzdWx0PFQ+PigpO1xuICAgICAgLy8gV2UgaW5zdGFsbCBhIGNhdGNoIGhhbmRsZXIgYXMgdGhlIHByb21pc2UgbWlnaHQgbGVnaXRpbWF0ZWx5IHJlamVjdCBiZWZvcmUgYW55dGhpbmcgd2FpdHMgZm9yIGl0LFxuICAgICAgLy8gYW5kIHRoaXMgc3VwcHJlc3NlcyB0aGUgdW5jYXVnaHQgZXhjZXB0aW9uIHdhcm5pbmcuXG4gICAgICB2YWx1ZS5jYXRjaChleCA9PiB7IH0pO1xuICAgICAgcVtfcGVuZGluZ10udW5zaGlmdCh2YWx1ZSk7XG4gICAgICByZXR1cm4gdmFsdWU7XG4gICAgfSxcblxuICAgIHJldHVybih2PzogdW5rbm93bikge1xuICAgICAgY29uc3QgdmFsdWUgPSB7IGRvbmU6IHRydWUgYXMgY29uc3QsIHZhbHVlOiB1bmRlZmluZWQgfTtcbiAgICAgIGlmIChxW19wZW5kaW5nXSkge1xuICAgICAgICB0cnkgeyBzdG9wKCkgfSBjYXRjaCAoZXgpIHsgfVxuICAgICAgICB3aGlsZSAocVtfcGVuZGluZ10ubGVuZ3RoKVxuICAgICAgICAgIHFbX3BlbmRpbmddLnBvcCgpIS5yZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgcVtfaXRlbXNdID0gcVtfcGVuZGluZ10gPSBudWxsO1xuICAgICAgfVxuICAgICAgcmV0dXJuIFByb21pc2UucmVzb2x2ZSh2YWx1ZSk7XG4gICAgfSxcblxuICAgIHRocm93KC4uLmFyZ3M6IGFueVtdKSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IHsgZG9uZTogdHJ1ZSBhcyBjb25zdCwgdmFsdWU6IGFyZ3NbMF0gfTtcbiAgICAgIGlmIChxW19wZW5kaW5nXSkge1xuICAgICAgICB0cnkgeyBzdG9wKCkgfSBjYXRjaCAoZXgpIHsgfVxuICAgICAgICB3aGlsZSAocVtfcGVuZGluZ10ubGVuZ3RoKVxuICAgICAgICAgIHFbX3BlbmRpbmddLnBvcCgpIS5yZWplY3QodmFsdWUudmFsdWUpO1xuICAgICAgICBxW19pdGVtc10gPSBxW19wZW5kaW5nXSA9IG51bGw7XG4gICAgICB9XG4gICAgICByZXR1cm4gUHJvbWlzZS5yZXNvbHZlKHZhbHVlKTtcbiAgICB9LFxuXG4gICAgZ2V0IGxlbmd0aCgpIHtcbiAgICAgIGlmICghcVtfaXRlbXNdKSByZXR1cm4gLTE7IC8vIFRoZSBxdWV1ZSBoYXMgbm8gY29uc3VtZXJzIGFuZCBoYXMgdGVybWluYXRlZC5cbiAgICAgIHJldHVybiBxW19pdGVtc10ubGVuZ3RoO1xuICAgIH0sXG5cbiAgICBwdXNoKHZhbHVlOiBUKSB7XG4gICAgICBpZiAoIXFbX3BlbmRpbmddKVxuICAgICAgICByZXR1cm4gZmFsc2U7XG5cbiAgICAgIGlmIChxW19wZW5kaW5nXS5sZW5ndGgpIHtcbiAgICAgICAgcVtfcGVuZGluZ10ucG9wKCkhLnJlc29sdmUoeyBkb25lOiBmYWxzZSwgdmFsdWUgfSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBpZiAoIXFbX2l0ZW1zXSkge1xuICAgICAgICAgIGNvbnNvbGUubG9nKCdEaXNjYXJkaW5nIHF1ZXVlIHB1c2ggYXMgdGhlcmUgYXJlIG5vIGNvbnN1bWVycycpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHFbX2l0ZW1zXS5wdXNoKHsgZG9uZTogZmFsc2UsIHZhbHVlIH0pXG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH1cbiAgfTtcbiAgcmV0dXJuIHdpdGhIZWxwZXJzKHEpO1xufVxuXG4vKiBIb3cgdmFsdWVzIHB1c2hlZCB0byBhIGRlYm91bmNlZCBxdWV1ZSBhcmUgaGVsZCB3aGlsZSBubyBjb25zdW1lciBpcyB3YWl0aW5nIGZvciB0aGVtOlxuICAgICdkaXN0aW5jdCcgKGRlZmF1bHQpOiBldmVyeSB2YWx1ZSBub3QgYWxyZWFkeSBoZWxkIGlzIHF1ZXVlZCwgc28gYSBsYXRlIGNvbnN1bWVyIHJlY2VpdmVzIGVhY2ggb2YgdGhlbSBpbiB0dXJuXG4gICAgJ2xhdGVzdCc6IG9ubHkgdGhlIG1vc3QgcmVjZW50bHkgcHVzaGVkIHZhbHVlIGlzIGhlbGQsIHNvIGEgbGF0ZSBjb25zdW1lciByZWNlaXZlcyBqdXN0IHRoZSBjdXJyZW50IHZhbHVlXG4qL1xuZXhwb3J0IHR5cGUgSXRlcmFibGVCYWNrbG9nID0gJ2Rpc3RpbmN0JyB8ICdsYXRlc3QnO1xuXG5jb25zdCBfaW5mbGlnaHQgPSBTeW1ib2woJ2luZmxpZ2h0Jyk7XG5jb25zdCBfcXVldWVkID0gU3ltYm9sKCdxdWV1ZWQnKTtcbmZ1bmN0aW9uIGludGVybmFsRGVib3VuY2VRdWV1ZUl0ZXJhdGFibGVJdGVyYXRvcjxUPihzdG9wID0gKCkgPT4geyB9LCBiYWNrbG9nOiBJdGVyYWJsZUJhY2tsb2cgPSAnZGlzdGluY3QnKSB7XG4gIGNvbnN0IHEgPSBpbnRlcm5hbFF1ZXVlSXRlcmF0YWJsZUl0ZXJhdG9yPFQ+KHN0b3ApIGFzIFJldHVyblR5cGU8dHlwZW9mIGludGVybmFsUXVldWVJdGVyYXRhYmxlSXRlcmF0b3I8VD4+ICYgeyBbX2luZmxpZ2h0XTogU2V0PFQ+LCBbX3F1ZXVlZF06IFNldDxUPiB9O1xuICBxW19pbmZsaWdodF0gPSBuZXcgU2V0PFQ+KCk7XG4gIC8vIEFuIGluZGV4IG9mIHRoZSB2YWx1ZXMgaW4gcVtfaXRlbXNdLCBzbyBkZS1kdXBsaWNhdGlvbiBkb2Vzbid0IG5lZWQgdG8gc2NhbiB0aGUgcXVldWUuXG4gIC8vIE5hTiBpcyBuZXZlciBhZGRlZCwgYXMgYE5hTiAhPT0gTmFOYCwgc28gTmFOcyBhcmUgbmV2ZXIgZGUtZHVwbGljYXRlZCAoYXMgd2l0aCB0aGUgb3JpZ2luYWwgYD09PWAgc2NhbilcbiAgcVtfcXVldWVkXSA9IG5ldyBTZXQ8VD4oKTtcblxuICBjb25zdCBuZXh0ID0gcS5uZXh0O1xuICBxLm5leHQgPSBmdW5jdGlvbiAoKSB7XG4gICAgaWYgKHFbX2l0ZW1zXT8ubGVuZ3RoKVxuICAgICAgcVtfcXVldWVkXS5kZWxldGUocVtfaXRlbXNdWzBdLnZhbHVlKTtcbiAgICByZXR1cm4gbmV4dCgpO1xuICB9XG5cbiAgcS5wdXNoID0gZnVuY3Rpb24gKHZhbHVlOiBUKSB7XG4gICAgaWYgKCFxW19wZW5kaW5nXSlcbiAgICAgIHJldHVybiBmYWxzZTtcblxuICAgIC8vIERlYm91bmNlXG4gICAgaWYgKHFbX2luZmxpZ2h0XS5oYXModmFsdWUpKVxuICAgICAgcmV0dXJuIHRydWU7XG5cbiAgICBpZiAocVtfcGVuZGluZ10ubGVuZ3RoKSB7XG4gICAgICBxW19pbmZsaWdodF0uYWRkKHZhbHVlKTtcbiAgICAgIGNvbnN0IHAgPSBxW19wZW5kaW5nXS5wb3AoKSE7XG4gICAgICBwLmZpbmFsbHkoKCkgPT4gcVtfaW5mbGlnaHRdLmRlbGV0ZSh2YWx1ZSkpO1xuICAgICAgcC5yZXNvbHZlKHsgZG9uZTogZmFsc2UsIHZhbHVlIH0pO1xuICAgIH0gZWxzZSB7XG4gICAgICBpZiAoIXFbX2l0ZW1zXSkge1xuICAgICAgICBjb25zb2xlLmxvZygnRGlzY2FyZGluZyBxdWV1ZSBwdXNoIGFzIHRoZXJlIGFyZSBubyBjb25zdW1lcnMnKTtcbiAgICAgIH0gZWxzZSBpZiAoYmFja2xvZyA9PT0gJ2xhdGVzdCcpIHtcbiAgICAgICAgcVtfaXRlbXNdLmxlbmd0aCA9IDA7XG4gICAgICAgIHFbX3F1ZXVlZF0uY2xlYXIoKTtcbiAgICAgICAgcVtfaXRlbXNdLnB1c2goeyBkb25lOiBmYWxzZSwgdmFsdWUgfSk7XG4gICAgICAgIGlmICh2YWx1ZSA9PT0gdmFsdWUpIHFbX3F1ZXVlZF0uYWRkKHZhbHVlKTtcbiAgICAgIH0gZWxzZSBpZiAodmFsdWUgIT09IHZhbHVlIHx8ICFxW19xdWV1ZWRdLmhhcyh2YWx1ZSkpIHtcbiAgICAgICAgcVtfaXRlbXNdLnB1c2goeyBkb25lOiBmYWxzZSwgdmFsdWUgfSk7XG4gICAgICAgIGlmICh2YWx1ZSA9PT0gdmFsdWUpIHFbX3F1ZXVlZF0uYWRkKHZhbHVlKTtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cbiAgcmV0dXJuIHE7XG59XG5cbi8vIFJlLWV4cG9ydCB0byBoaWRlIHRoZSBpbnRlcm5hbHNcbmV4cG9ydCBjb25zdCBxdWV1ZUl0ZXJhdGFibGVJdGVyYXRvcjogPFQ+KHN0b3A/OiAoKSA9PiB2b2lkKSA9PiBRdWV1ZUl0ZXJhdGFibGVJdGVyYXRvcjxUPiA9IGludGVybmFsUXVldWVJdGVyYXRhYmxlSXRlcmF0b3I7XG5leHBvcnQgY29uc3QgZGVib3VuY2VRdWV1ZUl0ZXJhdGFibGVJdGVyYXRvcjogPFQ+KHN0b3A/OiAoKSA9PiB2b2lkLCBiYWNrbG9nPzogSXRlcmFibGVCYWNrbG9nKSA9PiBRdWV1ZUl0ZXJhdGFibGVJdGVyYXRvcjxUPiA9IGludGVybmFsRGVib3VuY2VRdWV1ZUl0ZXJhdGFibGVJdGVyYXRvcjtcblxuZGVjbGFyZSBnbG9iYWwge1xuICBpbnRlcmZhY2UgT2JqZWN0Q29uc3RydWN0b3Ige1xuICAgIGRlZmluZVByb3BlcnRpZXM8VCwgTSBleHRlbmRzIHsgW0s6IHN0cmluZyB8IHN5bWJvbF06IFR5cGVkUHJvcGVydHlEZXNjcmlwdG9yPGFueT4gfT4obzogVCwgcHJvcGVydGllczogTSAmIFRoaXNUeXBlPGFueT4pOiBUICYge1xuICAgICAgW0sgaW4ga2V5b2YgTV06IE1bS10gZXh0ZW5kcyBUeXBlZFByb3BlcnR5RGVzY3JpcHRvcjxpbmZlciBUPiA/IFQgOiBuZXZlclxuICAgIH07XG4gIH1cbn1cblxuLyogRGVmaW5lIGEgXCJpdGVyYWJsZSBwcm9wZXJ0eVwiIG9uIGBvYmpgLlxuICAgVGhpcyBpcyBhIHByb3BlcnR5IHRoYXQgaG9sZHMgYSBib3hlZCAod2l0aGluIGFuIE9iamVjdCgpIGNhbGwpIHZhbHVlLCBhbmQgaXMgYWxzbyBhbiBBc3luY0l0ZXJhYmxlSXRlcmF0b3IuIHdoaWNoXG4gICB5aWVsZHMgd2hlbiB0aGUgcHJvcGVydHkgaXMgc2V0LlxuICAgVGhpcyByb3V0aW5lIGNyZWF0ZXMgdGhlIGdldHRlci9zZXR0ZXIgZm9yIHRoZSBzcGVjaWZpZWQgcHJvcGVydHksIGFuZCBtYW5hZ2VzIHRoZSBhYXNzb2NpYXRlZCBhc3luYyBpdGVyYXRvci5cbiovXG5cbmNvbnN0IF9wcm94aWVkQXN5bmNJdGVyYXRvciA9IFN5bWJvbCgnX3Byb3hpZWRBc3luY0l0ZXJhdG9yJyk7XG5leHBvcnQgZnVuY3Rpb24gZGVmaW5lSXRlcmFibGVQcm9wZXJ0eTxUIGV4dGVuZHMgb2JqZWN0LCBjb25zdCBOIGV4dGVuZHMgc3RyaW5nIHwgc3ltYm9sLCBWIGV4dGVuZHMgSXRlcmFibGVQcm9wZXJ0eVZhbHVlPihvYmo6IFQsIG5hbWU6IE4sIHY6IFYsIGJhY2tsb2c6IEl0ZXJhYmxlQmFja2xvZyA9ICdkaXN0aW5jdCcsIGxhdGVzdEFzc2lnbm1lbnRXaW5zID0gZmFsc2UpOiBUICYgSXRlcmFibGVQcm9wZXJ0aWVzPHsgW2sgaW4gTl06IFYgfT4ge1xuICAvLyBUaGUgcXVldWUgb2YgYXNzaWduZWQgdmFsdWVzLCBhbmQgdGhlIG11bHRpLWNvbnN1bWVyIGl0ZXJhYmxlIHRoYXQgcmVhZHMgaXQuIFdlIGRvbid0IGNyZWF0ZSB0aGVzZSB1bnRpbFxuICAvLyBhIHZhbHVlIGlzIGFzc2lnbmVkIG9yIGEgY29uc3VtZXIgc3RhcnRzIGl0ZXJhdGluZy4gV2hlbiB0aGUgbGFzdCBjb25zdW1lciBsZWF2ZXMsIGBtdWx0aWAgY2xvc2VzIHRoZSBxdWV1ZVxuICAvLyB0byByZWxlYXNlIGl0LCBzbyB3ZSBjcmVhdGUgYSBuZXcgcGFpciBmb3IgdGhlIG5leHQgYXNzaWdubWVudCBvciBjb25zdW1lci5cbiAgbGV0IHF1ZXVlOiBRdWV1ZUl0ZXJhdGFibGVJdGVyYXRvcjxWPiB8IHVuZGVmaW5lZDtcbiAgbGV0IGNvbnN1bWVyczogQXN5bmNFeHRyYUl0ZXJhYmxlPFY+IHwgdW5kZWZpbmVkO1xuICBmdW5jdGlvbiBzb3VyY2UoKSB7XG4gICAgaWYgKCFxdWV1ZSB8fCBxdWV1ZS5sZW5ndGggPCAwIC8qIGNsb3NlZCAqLykge1xuICAgICAgcXVldWUgPSBkZWJvdW5jZVF1ZXVlSXRlcmF0YWJsZUl0ZXJhdG9yPFY+KHVuZGVmaW5lZCwgYmFja2xvZyk7XG4gICAgICBjb25zdW1lcnMgPSBxdWV1ZS5tdWx0aSgpO1xuICAgIH1cbiAgICByZXR1cm4gY29uc3VtZXJzITtcbiAgfVxuICBjb25zdCBwdXNoID0gKHY6IFYpID0+IChzb3VyY2UoKSwgcXVldWUhLnB1c2godikpO1xuXG4gIC8vIFRoZSBoZWxwZXJzIChtYXAsIGZpbHRlci4uLikgb25seSBpbnZva2UgW1N5bWJvbC5hc3luY0l0ZXJhdG9yXSB3aGVuIHRoZXkgYXJlIHRoZW1zZWx2ZXMgaXRlcmF0ZWQsXG4gIC8vIHNvIG5vdGhpbmcgaXMgY3JlYXRlZCBieSBhIHByb3BlcnR5IHRoYXQgaXMgbmV2ZXIgY29uc3VtZWRcbiAgY29uc3QgZXh0cmFzID0geyBbU3ltYm9sLmFzeW5jSXRlcmF0b3JdKCkgeyByZXR1cm4gc291cmNlKClbU3ltYm9sLmFzeW5jSXRlcmF0b3JdKCkgfSB9IGFzIEFzeW5jRXh0cmFJdGVyYWJsZTxWPiAmIHsgW0l0ZXJhYmlsaXR5XT86ICdzaGFsbG93JyB9O1xuICBleHRyYUtleXMuZm9yRWFjaCgoaykgPT4gLy8gQHRzLWlnbm9yZVxuICAgIGV4dHJhc1trXSA9IGFzeW5jRXh0cmFzW2tdKVxuICBpZiAodHlwZW9mIHYgPT09ICdvYmplY3QnICYmIHYgJiYgSXRlcmFiaWxpdHkgaW4gdiAmJiB2W0l0ZXJhYmlsaXR5XSA9PT0gJ3NoYWxsb3cnKSB7XG4gICAgZXh0cmFzW0l0ZXJhYmlsaXR5XSA9IHZbSXRlcmFiaWxpdHldO1xuICB9XG5cbiAgbGV0IGEgPSBib3godiwgZXh0cmFzKTtcbiAgbGV0IHBpcGVkOiBBc3luY0l0ZXJhYmxlPFY+IHwgdW5kZWZpbmVkID0gdW5kZWZpbmVkO1xuXG4gIE9iamVjdC5kZWZpbmVQcm9wZXJ0eShvYmosIG5hbWUsIHtcbiAgICBnZXQoKTogViB7IHJldHVybiBhIH0sXG4gICAgc2V0KHY6IFYgfCBBc3luY0V4dHJhSXRlcmFibGU8Vj4pIHtcbiAgICAgIGlmICh2ICE9PSBhKSB7XG4gICAgICAgIGlmIChpc0FzeW5jSXRlcmFibGUodikpIHtcbiAgICAgICAgICAvLyBBc3NpZ25pbmcgbXVsdGlwbGUgYXN5bmMgaXRlcmF0b3JzIHRvIGEgc2luZ2xlIGl0ZXJhYmxlIGlzIHByb2JhYmx5IGFcbiAgICAgICAgICAvLyBiYWQgaWRlYSBmcm9tIGEgcmVhc29uaW5nIHBvaW50IG9mIHZpZXcsIGFuZCBtdWx0aXBsZSBpbXBsZW1lbnRhdGlvbnNcbiAgICAgICAgICAvLyBhcmUgcG9zc2libGU6XG4gICAgICAgICAgLy8gICogbWVyZ2U/XG4gICAgICAgICAgLy8gICogaWdub3JlIHN1YnNlcXVlbnQgYXNzaWdubWVudHM/XG4gICAgICAgICAgLy8gICogdGVybWluYXRlIHRoZSBmaXJzdCB0aGVuIGNvbnN1bWUgdGhlIHNlY29uZD9cbiAgICAgICAgICAvLyBUaGUgc29sdXRpb24gaGVyZSAob25lIG9mIG1hbnkgcG9zc2liaWxpdGllcykgaXMgdGhlIGxldHRlcjogb25seSB0byBhbGxvd1xuICAgICAgICAgIC8vIG1vc3QgcmVjZW50IGFzc2lnbm1lbnQgdG8gd29yaywgdGVybWluYXRpbmcgYW55IHByZWNlZWRpbmcgaXRlcmF0b3Igd2hlbiBpdCBuZXh0XG4gICAgICAgICAgLy8geWllbGRzIGFuZCBmaW5kcyB0aGlzIGNvbnN1bWVyIGhhcyBiZWVuIHJlLWFzc2lnbmVkLlxuXG4gICAgICAgICAgLy8gSWYgdGhlIGl0ZXJhdG9yIGhhcyBiZWVuIHJlYXNzaWduZWQgd2l0aCBubyBjaGFuZ2UsIGp1c3QgaWdub3JlIGl0LCBhcyB3ZSdyZSBhbHJlYWR5IGNvbnN1bWluZyBpdFxuICAgICAgICAgIGlmIChwaXBlZCA9PT0gdilcbiAgICAgICAgICAgIHJldHVybjtcblxuICAgICAgICAgIHBpcGVkID0gdiBhcyBBc3luY0l0ZXJhYmxlPFY+O1xuICAgICAgICAgIC8vIFdpdGggbGF0ZXN0QXNzaWdubWVudFdpbnMgKCM2NCksIHRoaXMgYWxzbyBzdG9wcyBhIHN0cmVhbSBhc3NpZ25lZCB0byB0aGlzIHByb3BlcnR5IGFzIGFuIGF0dHJpYnV0ZVxuICAgICAgICAgIC8vICh1bmxlc3MgaXQncyBhIHZhbHVlIGZyb20gdGhhdCBzdHJlYW0pXG4gICAgICAgICAgY29uc3QgZmVlZCA9IGxhdGVzdEFzc2lnbm1lbnRXaW5zICYmICFpc0ZlZWRpbmcoKSA/IHsgc291cmNlOiB2LCBzdG9wKCkgeyBpZiAocGlwZWQgPT09IHYpIHBpcGVkID0gdW5kZWZpbmVkIH0gfSA6IHVuZGVmaW5lZDtcbiAgICAgICAgICBpZiAoZmVlZCkgc3RhcnRGZWVkKG9iaiwgbmFtZSwgZmVlZCk7XG4gICAgICAgICAgbGV0IHN0YWNrID0gREVCVUcgPyBuZXcgRXJyb3IoKSA6IHVuZGVmaW5lZDtcbiAgICAgICAgICBpZiAoREVCVUcpXG4gICAgICAgICAgICBjb25zb2xlLmluZm8obmV3IEVycm9yKGBJdGVyYWJsZSBcIiR7bmFtZS50b1N0cmluZygpfVwiIGhhcyBiZWVuIGFzc2lnbmVkIHRvIGNvbnN1bWUgYW5vdGhlciBpdGVyYXRvci4gRGlkIHlvdSBtZWFuIHRvIGRlY2xhcmUgaXQ/YCkpO1xuICAgICAgICAgIGNvbnN1bWUuY2FsbCh2IGFzIEFzeW5jSXRlcmFibGU8Vj4sIHkgPT4ge1xuICAgICAgICAgICAgaWYgKHYgIT09IHBpcGVkKSB7XG4gICAgICAgICAgICAgIC8vIFdlJ3JlIGJlaW5nIHBpcGVkIGZyb20gc29tZXRoaW5nIGVsc2UuIFdlIHdhbnQgdG8gc3RvcCB0aGF0IG9uZSBhbmQgZ2V0IHBpcGVkIGZyb20gdGhpcyBvbmVcbiAgICAgICAgICAgICAgdGhyb3cgbmV3IEVycm9yKGBQaXBlZCBpdGVyYWJsZSBcIiR7bmFtZS50b1N0cmluZygpfVwiIGhhcyBiZWVuIHJlcGxhY2VkIGJ5IGFub3RoZXIgaXRlcmF0b3JgLCB7IGNhdXNlOiBzdGFjayB9KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHB1c2goeT8udmFsdWVPZigpIGFzIFYpXG4gICAgICAgICAgfSkuY2F0Y2goZXggPT4gY29uc29sZS5pbmZvKGV4KSlcbiAgICAgICAgICAgIC5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgICAgaWYgKHYgPT09IHBpcGVkKSBwaXBlZCA9IHVuZGVmaW5lZDtcbiAgICAgICAgICAgICAgaWYgKGZlZWQpIGVuZEZlZWQob2JqLCBuYW1lLCBmZWVkKTtcbiAgICAgICAgICAgIH0pO1xuXG4gICAgICAgICAgLy8gRWFybHkgcmV0dXJuIGFzIHdlJ3JlIGdvaW5nIHRvIHBpcGUgdmFsdWVzIGluIGxhdGVyXG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGlmIChsYXRlc3RBc3NpZ25tZW50V2lucykge1xuICAgICAgICAgICAgLy8gU3RvcCBhbnkgc3RyZWFtIGZlZWRpbmcgdGhpcyBwcm9wZXJ0eSwgdW5sZXNzIHRoaXMgdmFsdWUgaXMgZnJvbSB0aGF0IHN0cmVhbSAoIzY0KVxuICAgICAgICAgICAgaWYgKCFpc0ZlZWRpbmcoKSkgc3RvcEZlZWQob2JqLCBuYW1lKTtcbiAgICAgICAgICB9IGVsc2UgaWYgKHBpcGVkICYmIERFQlVHKSB7XG4gICAgICAgICAgICBjb25zb2xlLmxvZyhgSXRlcmFibGUgXCIke25hbWUudG9TdHJpbmcoKX1cIiBpcyBhbHJlYWR5IHBpcGVkIGZyb20gYW5vdGhlciBpdGVyYXRvciwgYW5kIG1pZ2h0IGJlIG92ZXJyd2l0dGVuIGxhdGVyYCk7XG4gICAgICAgICAgfVxuICAgICAgICAgIGEgPSBib3godiwgZXh0cmFzKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgcHVzaCh2Py52YWx1ZU9mKCkgYXMgVik7XG4gICAgfSxcbiAgICBlbnVtZXJhYmxlOiB0cnVlXG4gIH0pO1xuICByZXR1cm4gb2JqIGFzIGFueTtcblxuICBmdW5jdGlvbiBib3g8Vj4oYTogViwgcGRzOiBBc3luY0V4dHJhSXRlcmFibGU8Vj4pOiBWICYgQXN5bmNFeHRyYUl0ZXJhYmxlPFY+IHtcbiAgICBpZiAoYSA9PT0gbnVsbCB8fCBhID09PSB1bmRlZmluZWQpIHtcbiAgICAgIHJldHVybiBhc3NpZ25IaWRkZW4oT2JqZWN0LmNyZWF0ZShudWxsLCB7XG4gICAgICAgIHZhbHVlT2Y6IHsgdmFsdWUoKSB7IHJldHVybiBhIH0sIHdyaXRhYmxlOiB0cnVlLCBjb25maWd1cmFibGU6IHRydWUgfSxcbiAgICAgICAgdG9KU09OOiB7IHZhbHVlKCkgeyByZXR1cm4gYSB9LCB3cml0YWJsZTogdHJ1ZSwgY29uZmlndXJhYmxlOiB0cnVlIH1cbiAgICAgIH0pLCBwZHMpO1xuICAgIH1cbiAgICBzd2l0Y2ggKHR5cGVvZiBhKSB7XG4gICAgICBjYXNlICdiaWdpbnQnOlxuICAgICAgY2FzZSAnYm9vbGVhbic6XG4gICAgICBjYXNlICdudW1iZXInOlxuICAgICAgY2FzZSAnc3RyaW5nJzpcbiAgICAgICAgLy8gQm94ZXMgdHlwZXMsIGluY2x1ZGluZyBCaWdJbnRcbiAgICAgICAgcmV0dXJuIGFzc2lnbkhpZGRlbihPYmplY3QoYSksIE9iamVjdC5hc3NpZ24ocGRzLCB7XG4gICAgICAgICAgdG9KU09OKCkgeyByZXR1cm4gYS52YWx1ZU9mKCkgfVxuICAgICAgICB9KSk7XG4gICAgICBjYXNlICdmdW5jdGlvbic6XG4gICAgICBjYXNlICdvYmplY3QnOlxuICAgICAgICAvLyBXZSBib3ggb2JqZWN0cyBieSBjcmVhdGluZyBhIFByb3h5IGZvciB0aGUgb2JqZWN0IHRoYXQgcHVzaGVzIG9uIGdldC9zZXQvZGVsZXRlLCBhbmQgbWFwcyB0aGUgc3VwcGxpZWQgYXN5bmMgaXRlcmF0b3IgdG8gcHVzaCB0aGUgc3BlY2lmaWVkIGtleVxuICAgICAgICAvLyBUaGUgcHJveGllcyBhcmUgcmVjdXJzaXZlLCBzbyB0aGF0IGlmIGFuIG9iamVjdCBjb250YWlucyBvYmplY3RzLCB0aGV5IHRvbyBhcmUgcHJveGllZC4gT2JqZWN0cyBjb250YWluaW5nIHByaW1pdGl2ZXMgcmVtYWluIHByb3hpZWQgdG9cbiAgICAgICAgLy8gaGFuZGxlIHRoZSBnZXQvc2V0L3NlbGV0ZSBpbiBwbGFjZSBvZiB0aGUgdXN1YWwgcHJpbWl0aXZlIGJveGluZyB2aWEgT2JqZWN0KHByaW1pdGl2ZVZhbHVlKVxuICAgICAgICAvLyBAdHMtaWdub3JlXG4gICAgICAgIHJldHVybiBib3hPYmplY3QoYSwgcGRzKTtcblxuICAgIH1cbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdJdGVyYWJsZSBwcm9wZXJ0aWVzIGNhbm5vdCBiZSBvZiB0eXBlIFwiJyArIHR5cGVvZiBhICsgJ1wiJyk7XG4gIH1cblxuICB0eXBlIFdpdGhQYXRoID0geyBbX3Byb3hpZWRBc3luY0l0ZXJhdG9yXTogeyBhOiBWLCBwYXRoOiBzdHJpbmcgfCBudWxsIH0gfTtcbiAgdHlwZSBQb3NzaWJseVdpdGhQYXRoID0gViB8IFdpdGhQYXRoO1xuICBmdW5jdGlvbiBpc1Byb3hpZWRBc3luY0l0ZXJhdG9yKG86IFBvc3NpYmx5V2l0aFBhdGgpOiBvIGlzIFdpdGhQYXRoIHtcbiAgICByZXR1cm4gaXNPYmplY3RMaWtlKG8pICYmIF9wcm94aWVkQXN5bmNJdGVyYXRvciBpbiBvO1xuICB9XG4gIGZ1bmN0aW9uIGRlc3RydWN0dXJlKG86IGFueSwgcGF0aDogc3RyaW5nKSB7XG4gICAgY29uc3QgZmllbGRzID0gcGF0aC5zcGxpdCgnLicpLnNsaWNlKDEpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgZmllbGRzLmxlbmd0aCAmJiAoKG8gPSBvPy5bZmllbGRzW2ldXSkgIT09IHVuZGVmaW5lZCk7IGkrKyk7XG4gICAgcmV0dXJuIG87XG4gIH1cbiAgZnVuY3Rpb24gYm94T2JqZWN0KGE6IFYsIHBkczogQXN5bmNFeHRyYUl0ZXJhYmxlPFBvc3NpYmx5V2l0aFBhdGg+KSB7XG4gICAgbGV0IHdpdGhQYXRoOiBBc3luY0V4dHJhSXRlcmFibGU8V2l0aFBhdGhbdHlwZW9mIF9wcm94aWVkQXN5bmNJdGVyYXRvcl0+O1xuICAgIGxldCB3aXRob3V0UGF0aDogQXN5bmNFeHRyYUl0ZXJhYmxlPFY+O1xuICAgIHJldHVybiBuZXcgUHJveHkoYSBhcyBvYmplY3QsIGhhbmRsZXIoKSkgYXMgViAmIEFzeW5jRXh0cmFJdGVyYWJsZTxWPjtcblxuICAgIGZ1bmN0aW9uIGhhbmRsZXIocGF0aCA9ICcnKTogUHJveHlIYW5kbGVyPG9iamVjdD4ge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgLy8gQSBib3hlZCBvYmplY3QgaGFzIGl0cyBvd24ga2V5cywgYW5kIHRoZSBrZXlzIG9mIGFuIEFzeW5jRXh0cmFJdGVyYWJsZVxuICAgICAgICBoYXModGFyZ2V0LCBrZXkpIHtcbiAgICAgICAgICByZXR1cm4ga2V5ID09PSBfcHJveGllZEFzeW5jSXRlcmF0b3IgfHwga2V5ID09PSBTeW1ib2wudG9QcmltaXRpdmUgfHwga2V5IGluIHRhcmdldCB8fCBrZXkgaW4gcGRzO1xuICAgICAgICB9LFxuICAgICAgICAvLyBXaGVuIGEga2V5IGlzIHNldCBpbiB0aGUgdGFyZ2V0LCBwdXNoIHRoZSBjaGFuZ2VcbiAgICAgICAgc2V0KHRhcmdldCwga2V5LCB2YWx1ZSwgcmVjZWl2ZXIpIHtcbiAgICAgICAgICBpZiAoT2JqZWN0Lmhhc093bihwZHMsIGtleSkpIHtcbiAgICAgICAgICAgIHRocm93IG5ldyBFcnJvcihgQ2Fubm90IHNldCAke25hbWUudG9TdHJpbmcoKX0ke3BhdGh9LiR7a2V5LnRvU3RyaW5nKCl9IGFzIGl0IGlzIHBhcnQgb2YgYXN5bmNJdGVyYXRvcmApO1xuICAgICAgICAgIH1cbiAgICAgICAgICBpZiAoUmVmbGVjdC5nZXQodGFyZ2V0LCBrZXksIHJlY2VpdmVyKSAhPT0gdmFsdWUpIHtcbiAgICAgICAgICAgIHB1c2goeyBbX3Byb3hpZWRBc3luY0l0ZXJhdG9yXTogeyBhLCBwYXRoIH0gfSBhcyBhbnkpO1xuICAgICAgICAgIH1cbiAgICAgICAgICByZXR1cm4gUmVmbGVjdC5zZXQodGFyZ2V0LCBrZXksIHZhbHVlLCByZWNlaXZlcik7XG4gICAgICAgIH0sXG4gICAgICAgIGRlbGV0ZVByb3BlcnR5KHRhcmdldCwga2V5KSB7XG4gICAgICAgICAgaWYgKFJlZmxlY3QuZGVsZXRlUHJvcGVydHkodGFyZ2V0LCBrZXkpKSB7XG4gICAgICAgICAgICBwdXNoKHsgW19wcm94aWVkQXN5bmNJdGVyYXRvcl06IHsgYSwgcGF0aCB9IH0gYXMgYW55KTtcbiAgICAgICAgICAgIHJldHVybiB0cnVlO1xuICAgICAgICAgIH1cbiAgICAgICAgICByZXR1cm4gZmFsc2U7XG4gICAgICAgIH0sXG4gICAgICAgIC8vIFdoZW4gZ2V0dGluZyB0aGUgdmFsdWUgb2YgYSBib3hlZCBvYmplY3QgbWVtYmVyLCBwcmVmZXIgYXN5bmNFeHRyYUl0ZXJhYmxlIG92ZXIgdGFyZ2V0IGtleXNcbiAgICAgICAgZ2V0KHRhcmdldCwga2V5LCByZWNlaXZlcikge1xuICAgICAgICAgIC8vIElmIHRoZSBrZXkgaXMgYW4gYXN5bmNFeHRyYUl0ZXJhYmxlIG1lbWJlciwgY3JlYXRlIHRoZSBtYXBwZWQgcXVldWUgdG8gZ2VuZXJhdGUgaXRcbiAgICAgICAgICBpZiAoT2JqZWN0Lmhhc093bihwZHMsIGtleSkpIHtcbiAgICAgICAgICAgIGlmICghcGF0aC5sZW5ndGgpIHtcbiAgICAgICAgICAgICAgd2l0aG91dFBhdGggPz89IGZpbHRlck1hcChwZHMsIG8gPT4gaXNQcm94aWVkQXN5bmNJdGVyYXRvcihvKSA/IG9bX3Byb3hpZWRBc3luY0l0ZXJhdG9yXS5hIDogbyk7XG4gICAgICAgICAgICAgIHJldHVybiB3aXRob3V0UGF0aFtrZXkgYXMga2V5b2YgdHlwZW9mIHBkc107XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICB3aXRoUGF0aCA/Pz0gZmlsdGVyTWFwKHBkcywgbyA9PiBpc1Byb3hpZWRBc3luY0l0ZXJhdG9yKG8pID8gb1tfcHJveGllZEFzeW5jSXRlcmF0b3JdIDogeyBhOiBvLCBwYXRoOiBudWxsIH0pO1xuXG4gICAgICAgICAgICAgIGxldCBhaSA9IGZpbHRlck1hcCh3aXRoUGF0aCwgKG8sIHApID0+IHtcbiAgICAgICAgICAgICAgICBjb25zdCB2ID0gZGVzdHJ1Y3R1cmUoby5hLCBwYXRoKTtcbiAgICAgICAgICAgICAgICByZXR1cm4gcCAhPT0gdiB8fCBvLnBhdGggPT09IG51bGwgfHwgby5wYXRoLnN0YXJ0c1dpdGgocGF0aCkgPyB2IDogSWdub3JlO1xuICAgICAgICAgICAgICB9LCBJZ25vcmUsIGRlc3RydWN0dXJlKGEsIHBhdGgpKTtcbiAgICAgICAgICAgICAgcmV0dXJuIGFpW2tleSBhcyBrZXlvZiB0eXBlb2YgYWldO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIElmIHRoZSBrZXkgaXMgYSB0YXJnZXQgcHJvcGVydHksIGNyZWF0ZSB0aGUgcHJveHkgdG8gaGFuZGxlIGl0XG4gICAgICAgICAgaWYgKGtleSA9PT0gJ3ZhbHVlT2YnIHx8IChrZXkgPT09ICd0b0pTT04nICYmICEoJ3RvSlNPTicgaW4gdGFyZ2V0KSkpXG4gICAgICAgICAgICByZXR1cm4gKCkgPT4gZGVzdHJ1Y3R1cmUoYSwgcGF0aCk7XG4gICAgICAgICAgaWYgKGtleSA9PT0gU3ltYm9sLnRvUHJpbWl0aXZlKSB7XG4gICAgICAgICAgICAvLyBTcGVjaWFsIGNhc2UsIHNpbmNlIFN5bWJvbC50b1ByaW1pdGl2ZSBpcyBpbiBoYSgpLCB3ZSBuZWVkIHRvIGltcGxlbWVudCBpdFxuICAgICAgICAgICAgcmV0dXJuIGZ1bmN0aW9uIChoaW50PzogJ3N0cmluZycgfCAnbnVtYmVyJyB8ICdkZWZhdWx0Jykge1xuICAgICAgICAgICAgICBpZiAoUmVmbGVjdC5oYXModGFyZ2V0LCBrZXkpKVxuICAgICAgICAgICAgICAgIHJldHVybiBSZWZsZWN0LmdldCh0YXJnZXQsIGtleSwgdGFyZ2V0KS5jYWxsKHRhcmdldCwgaGludCk7XG4gICAgICAgICAgICAgIGlmIChoaW50ID09PSAnc3RyaW5nJykgcmV0dXJuIHRhcmdldC50b1N0cmluZygpO1xuICAgICAgICAgICAgICBpZiAoaGludCA9PT0gJ251bWJlcicpIHJldHVybiBOdW1iZXIodGFyZ2V0KTtcbiAgICAgICAgICAgICAgcmV0dXJuIHRhcmdldC52YWx1ZU9mKCk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICAgIGlmICh0eXBlb2Yga2V5ID09PSAnc3RyaW5nJykge1xuICAgICAgICAgICAgaWYgKCghKGtleSBpbiB0YXJnZXQpIHx8IE9iamVjdC5oYXNPd24odGFyZ2V0LCBrZXkpKSAmJiAhKEl0ZXJhYmlsaXR5IGluIHRhcmdldCAmJiB0YXJnZXRbSXRlcmFiaWxpdHldID09PSAnc2hhbGxvdycpKSB7XG4gICAgICAgICAgICAgIGNvbnN0IGZpZWxkID0gUmVmbGVjdC5nZXQodGFyZ2V0LCBrZXksIHJlY2VpdmVyKTtcbiAgICAgICAgICAgICAgcmV0dXJuICh0eXBlb2YgZmllbGQgPT09ICdmdW5jdGlvbicpIHx8IGlzQXN5bmNJdGVyKGZpZWxkKVxuICAgICAgICAgICAgICAgID8gZmllbGRcbiAgICAgICAgICAgICAgICA6IG5ldyBQcm94eShPYmplY3QoZmllbGQpLCBoYW5kbGVyKHBhdGggKyAnLicgKyBrZXkpKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgICAgLy8gVGhpcyBpcyBhIHN5bWJvbGljIGVudHJ5LCBvciBhIHByb3RvdHlwaWNhbCB2YWx1ZSAoc2luY2UgaXQncyBpbiB0aGUgdGFyZ2V0LCBidXQgbm90IGEgdGFyZ2V0IHByb3BlcnR5KVxuICAgICAgICAgIHJldHVybiBSZWZsZWN0LmdldCh0YXJnZXQsIGtleSwgcmVjZWl2ZXIpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG59XG5cbi8qXG4gIEV4dGVuc2lvbnMgdG8gdGhlIEFzeW5jSXRlcmFibGU6XG4qL1xuLy9jb25zdCBmb3JldmVyID0gbmV3IFByb21pc2U8YW55PigoKSA9PiB7IH0pO1xuXG4vKiBNZXJnZSBhc3luY0l0ZXJhYmxlcyBpbnRvIGEgc2luZ2xlIGFzeW5jSXRlcmFibGUgKi9cblxuLyogVFMgaGFjayB0byBleHBvc2UgdGhlIHJldHVybiBBc3luY0dlbmVyYXRvciBhIGdlbmVyYXRvciBvZiB0aGUgdW5pb24gb2YgdGhlIG1lcmdlZCB0eXBlcyAqL1xudHlwZSBDb2xsYXBzZUl0ZXJhYmxlVHlwZTxUPiA9IFRbXSBleHRlbmRzIFBhcnRpYWw8QXN5bmNJdGVyYWJsZTxpbmZlciBVPj5bXSA/IFUgOiBuZXZlcjtcbnR5cGUgQ29sbGFwc2VJdGVyYWJsZVR5cGVzPFQ+ID0gQXN5bmNJdGVyYWJsZTxDb2xsYXBzZUl0ZXJhYmxlVHlwZTxUPj47XG5cbi8qIEEga2V5ZWQgc2V0IG9mIHByb21pc2VzLCBmcm9tIHdoaWNoIHRoZSBuZXh0IHNldHRsZWQgZW50cnkgY2FuIGJlIHRha2VuLiBJdCByZXBsYWNlcyByZXBlYXRlZGx5IGNhbGxpbmdcbiAgYFByb21pc2UucmFjZShtYXAudmFsdWVzKCkpYCwgd2hpY2ggYXR0YWNoZXMgYSBuZXcgcmVhY3Rpb24gdG8gZXZlcnkgcGVuZGluZyBwcm9taXNlIG9uIGV2ZXJ5IGNhbGwsIHNvXG4gIGEgcHJvbWlzZSB0aGF0IHN0YXlzIHBlbmRpbmcgd2hpbGUgb3RoZXJzIHNldHRsZSBhY2N1bXVsYXRlcyByZWFjdGlvbnMgKGFuZCBtZW1vcnkpIHdpdGhvdXQgbGltaXQuXG4gIEhlcmUgZWFjaCBwcm9taXNlIGhhcyBleGFjdGx5IG9uZSByZWFjdGlvbi4gRW50cmllcyBzZXR0bGUgaW4gdGhlIG9yZGVyIHRoZXkgc2V0dGxlZCwgYW5kIGFuIGVudHJ5XG4gIHRoYXQgaXMgZGVsZXRlZCBvciByZXBsYWNlZCBiZWZvcmUgaXQgaXMgdGFrZW4gaXMgbmV2ZXIgcmV0dXJuZWQuXG4qL1xuZnVuY3Rpb24gc2V0dGxlZFF1ZXVlPEssIFQ+KCkge1xuICBjb25zdCBwZW5kaW5nID0gbmV3IE1hcDxLLCBQcm9taXNlTGlrZTxUPj4oKTtcbiAgY29uc3Qgc2V0dGxlZDogeyBrZXk6IEssIHByb21pc2U6IFByb21pc2VMaWtlPFQ+LCBvazogYm9vbGVhbiwgdmFsdWU6IGFueSB9W10gPSBbXTtcbiAgbGV0IHdha2U6IERlZmVycmVkUHJvbWlzZTx2b2lkPiB8IHVuZGVmaW5lZDtcblxuICBmdW5jdGlvbiBzZXR0bGUoa2V5OiBLLCBwcm9taXNlOiBQcm9taXNlTGlrZTxUPiwgb2s6IGJvb2xlYW4sIHZhbHVlOiBhbnkpIHtcbiAgICBpZiAocGVuZGluZy5nZXQoa2V5KSA9PT0gcHJvbWlzZSkge1xuICAgICAgc2V0dGxlZC5wdXNoKHsga2V5LCBwcm9taXNlLCBvaywgdmFsdWUgfSk7XG4gICAgICBjb25zdCB3ID0gd2FrZTtcbiAgICAgIHdha2UgPSB1bmRlZmluZWQ7XG4gICAgICB3Py5yZXNvbHZlKCk7XG4gICAgfVxuICB9XG5cbiAgLy8gUmVzb2x2ZSB3aXRoIHRoZSBuZXh0IGVudHJ5IHRvIHNldHRsZSwgb3IgcmVqZWN0IGlmIGl0IHJlamVjdGVkLCBhcyBQcm9taXNlLnJhY2UoKSB3b3VsZFxuICBmdW5jdGlvbiBuZXh0KCk6IFByb21pc2U8eyBrZXk6IEssIHZhbHVlOiBUIH0+IHtcbiAgICB3aGlsZSAoc2V0dGxlZC5sZW5ndGgpIHtcbiAgICAgIGNvbnN0IHMgPSBzZXR0bGVkLnNoaWZ0KCkhO1xuICAgICAgaWYgKHBlbmRpbmcuZ2V0KHMua2V5KSA9PT0gcy5wcm9taXNlKVxuICAgICAgICByZXR1cm4gcy5vayA/IFByb21pc2UucmVzb2x2ZSh7IGtleTogcy5rZXksIHZhbHVlOiBzLnZhbHVlIH0pIDogUHJvbWlzZS5yZWplY3Qocy52YWx1ZSk7XG4gICAgfVxuICAgIHdha2UgPz89IGRlZmVycmVkPHZvaWQ+KCk7XG4gICAgcmV0dXJuIHdha2UudGhlbihuZXh0KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgbmV4dCxcbiAgICBnZXQgc2l6ZSgpIHsgcmV0dXJuIHBlbmRpbmcuc2l6ZSB9LFxuICAgIGhhcyhrZXk6IEspIHsgcmV0dXJuIHBlbmRpbmcuaGFzKGtleSkgfSxcbiAgICBkZWxldGUoa2V5OiBLKSB7IHJldHVybiBwZW5kaW5nLmRlbGV0ZShrZXkpIH0sXG4gICAgc2V0KGtleTogSywgcHJvbWlzZTogUHJvbWlzZUxpa2U8VD4pIHtcbiAgICAgIHBlbmRpbmcuc2V0KGtleSwgcHJvbWlzZSk7XG4gICAgICBwcm9taXNlLnRoZW4odiA9PiBzZXR0bGUoa2V5LCBwcm9taXNlLCB0cnVlLCB2KSwgeCA9PiBzZXR0bGUoa2V5LCBwcm9taXNlLCBmYWxzZSwgeCkpO1xuICAgIH1cbiAgfVxufVxuXG5leHBvcnQgY29uc3QgbWVyZ2UgPSA8QSBleHRlbmRzIFBhcnRpYWw8QXN5bmNJdGVyYWJsZTxUWWllbGQ+IHwgQXN5bmNJdGVyYXRvcjxUWWllbGQsIFRSZXR1cm4sIFROZXh0Pj5bXSwgVFlpZWxkLCBUUmV0dXJuLCBUTmV4dD4oLi4uYWk6IEEpID0+IHtcbiAgY29uc3QgaXQgPSBuZXcgTWFwPG51bWJlciwgKHVuZGVmaW5lZCB8IEFzeW5jSXRlcmF0b3I8YW55Pik+KCk7XG4gIGNvbnN0IHByb21pc2VzID0gc2V0dGxlZFF1ZXVlPG51bWJlciwgSXRlcmF0b3JSZXN1bHQ8YW55Pj4oKTtcblxuICBsZXQgaW5pdCA9ICgpID0+IHtcbiAgICBpbml0ID0gKCkgPT4geyB9XG4gICAgZm9yIChsZXQgbiA9IDA7IG4gPCBhaS5sZW5ndGg7IG4rKykge1xuICAgICAgY29uc3QgYSA9IGFpW25dIGFzIEFzeW5jSXRlcmFibGU8VFlpZWxkPiB8IEFzeW5jSXRlcmF0b3I8VFlpZWxkLCBUUmV0dXJuLCBUTmV4dD47XG4gICAgICBjb25zdCBpdGVyID0gU3ltYm9sLmFzeW5jSXRlcmF0b3IgaW4gYSA/IGFbU3ltYm9sLmFzeW5jSXRlcmF0b3JdKCkgOiBhIGFzIEFzeW5jSXRlcmF0b3I8YW55PjtcbiAgICAgIGl0LnNldChuLCBpdGVyKTtcbiAgICAgIHByb21pc2VzLnNldChuLCBpdGVyLm5leHQoKSk7XG4gICAgfVxuICB9XG5cbiAgY29uc3QgcmVzdWx0czogKFRZaWVsZCB8IFRSZXR1cm4pW10gPSBuZXcgQXJyYXkoYWkubGVuZ3RoKTtcblxuICBjb25zdCBtZXJnZWQ6IEFzeW5jSXRlcmFibGU8QVtudW1iZXJdPiA9IHtcbiAgICBbU3ltYm9sLmFzeW5jSXRlcmF0b3JdKCkge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgX19wcm90b19fOiBtZXJnZWQsXG4gICAgICAgIG5leHQoKSB7XG4gICAgICAgICAgaW5pdCgpO1xuICAgICAgICAgIHJldHVybiBwcm9taXNlcy5zaXplXG4gICAgICAgICAgICA/IHByb21pc2VzLm5leHQoKS50aGVuKCh7IGtleSwgdmFsdWU6IHJlc3VsdCB9KSA9PiB7XG4gICAgICAgICAgICAgIGlmIChyZXN1bHQuZG9uZSkge1xuICAgICAgICAgICAgICAgIHByb21pc2VzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgICAgIGl0LmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgICAgIHJlc3VsdHNba2V5XSA9IHJlc3VsdC52YWx1ZTtcbiAgICAgICAgICAgICAgICByZXR1cm4gdGhpcy5uZXh0KCk7XG4gICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgcHJvbWlzZXMuc2V0KGtleSxcbiAgICAgICAgICAgICAgICAgIGl0LmhhcyhrZXkpXG4gICAgICAgICAgICAgICAgICAgID8gUHJvbWlzZS5yZXNvbHZlKGl0LmdldChrZXkpIS5uZXh0KCkpLmNhdGNoKGV4ID0+ICh7IGRvbmU6IHRydWUsIHZhbHVlOiBleCB9KSlcbiAgICAgICAgICAgICAgICAgICAgOiBQcm9taXNlLnJlc29sdmUoeyBkb25lOiB0cnVlLCB2YWx1ZTogdW5kZWZpbmVkIH0pKVxuICAgICAgICAgICAgICAgIHJldHVybiByZXN1bHQ7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH0pLmNhdGNoKGV4ID0+IHtcbiAgICAgICAgICAgICAgLy8gYGV4YCBpcyB0aGUgdW5kZXJseWluZyBhc3luYyBpdGVyYXRpb24gZXhjZXB0aW9uXG4gICAgICAgICAgICAgIHJldHVybiB0aGlzLnRocm93IShleCkgLy8gPz8gUHJvbWlzZS5yZWplY3QoeyBkb25lOiB0cnVlIGFzIGNvbnN0LCB2YWx1ZTogbmV3IEVycm9yKFwiSXRlcmF0b3IgbWVyZ2UgZXhjZXB0aW9uXCIpIH0pO1xuICAgICAgICAgICAgfSlcbiAgICAgICAgICAgIDogUHJvbWlzZS5yZXNvbHZlKHsgZG9uZTogdHJ1ZSBhcyBjb25zdCwgdmFsdWU6IHJlc3VsdHMgfSk7XG4gICAgICAgIH0sXG4gICAgICAgIGFzeW5jIHJldHVybihyKSB7XG4gICAgICAgICAgZm9yIChjb25zdCBrZXkgb2YgaXQua2V5cygpKSB7XG4gICAgICAgICAgICBpZiAocHJvbWlzZXMuaGFzKGtleSkpIHtcbiAgICAgICAgICAgICAgcHJvbWlzZXMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICAgIHJlc3VsdHNba2V5XSA9IGF3YWl0IGl0LmdldChrZXkpPy5yZXR1cm4/Lih7IGRvbmU6IHRydWUsIHZhbHVlOiByIH0pLnRoZW4odiA9PiB2LnZhbHVlLCBleCA9PiBleCk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICAgIHJldHVybiB7IGRvbmU6IHRydWUsIHZhbHVlOiByZXN1bHRzIH07XG4gICAgICAgIH0sXG4gICAgICAgIGFzeW5jIHRocm93KGV4OiBhbnkpIHtcbiAgICAgICAgICBmb3IgKGNvbnN0IGtleSBvZiBpdC5rZXlzKCkpIHtcbiAgICAgICAgICAgIGlmIChwcm9taXNlcy5oYXMoa2V5KSkge1xuICAgICAgICAgICAgICBwcm9taXNlcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgICAgcmVzdWx0c1trZXldID0gYXdhaXQgaXQuZ2V0KGtleSk/LnRocm93Py4oZXgpLnRoZW4odiA9PiB2LnZhbHVlLCBleCA9PiBleCk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICAgIC8vIEJlY2F1c2Ugd2UndmUgcGFzc2VkIHRoZSBleGNlcHRpb24gb24gdG8gYWxsIHRoZSBzb3VyY2VzLCB3ZSdyZSBub3cgZG9uZVxuICAgICAgICAgIHJldHVybiB7IGRvbmU6IHRydWUsIHZhbHVlOiByZXN1bHRzIH07XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH07XG4gIHJldHVybiB3aXRoSGVscGVycyhtZXJnZWQgYXMgdW5rbm93biBhcyBDb2xsYXBzZUl0ZXJhYmxlVHlwZXM8QVtudW1iZXJdPik7XG59XG5cbnR5cGUgQ29tYmluZWRJdGVyYWJsZSA9IHsgW2s6IHN0cmluZyB8IG51bWJlciB8IHN5bWJvbF06IFBhcnRpYWxJdGVyYWJsZSB9O1xudHlwZSBDb21iaW5lZEl0ZXJhYmxlVHlwZTxTIGV4dGVuZHMgQ29tYmluZWRJdGVyYWJsZT4gPSB7XG4gIFtLIGluIGtleW9mIFNdPzogU1tLXSBleHRlbmRzIFBhcnRpYWxJdGVyYWJsZTxpbmZlciBUPiA/IFQgOiBuZXZlclxufTtcbnR5cGUgUmVxdWlyZWRDb21iaW5lZEl0ZXJhYmxlUmVzdWx0PFMgZXh0ZW5kcyBDb21iaW5lZEl0ZXJhYmxlPiA9IEFzeW5jRXh0cmFJdGVyYWJsZTx7XG4gIFtLIGluIGtleW9mIFNdOiBTW0tdIGV4dGVuZHMgUGFydGlhbEl0ZXJhYmxlPGluZmVyIFQ+ID8gVCA6IG5ldmVyXG59PjtcbnR5cGUgUGFydGlhbENvbWJpbmVkSXRlcmFibGVSZXN1bHQ8UyBleHRlbmRzIENvbWJpbmVkSXRlcmFibGU+ID0gQXN5bmNFeHRyYUl0ZXJhYmxlPHtcbiAgW0sgaW4ga2V5b2YgU10/OiBTW0tdIGV4dGVuZHMgUGFydGlhbEl0ZXJhYmxlPGluZmVyIFQ+ID8gVCA6IG5ldmVyXG59PjtcbmV4cG9ydCBpbnRlcmZhY2UgQ29tYmluZU9wdGlvbnM8UyBleHRlbmRzIENvbWJpbmVkSXRlcmFibGU+IHtcbiAgaWdub3JlUGFydGlhbD86IGJvb2xlYW47IC8vIFNldCB0byBhdm9pZCB5aWVsZGluZyBpZiBzb21lIHNvdXJjZXMgYXJlIGFic2VudFxuICBpbml0aWFsbHk/OiBDb21iaW5lZEl0ZXJhYmxlVHlwZTxTPjsgLy8gb3B0aW9uYWwgaW5pdGlhbCB2YWx1ZXMgZm9yIGluZGl2aWR1YWwgZmllbGRzXG59XG50eXBlIENvbWJpbmVkSXRlcmFibGVSZXN1bHQ8UyBleHRlbmRzIENvbWJpbmVkSXRlcmFibGUsIE8gZXh0ZW5kcyBDb21iaW5lT3B0aW9uczxTPj4gPSB0cnVlIGV4dGVuZHMgT1snaWdub3JlUGFydGlhbCddID8gUmVxdWlyZWRDb21iaW5lZEl0ZXJhYmxlUmVzdWx0PFM+IDogUGFydGlhbENvbWJpbmVkSXRlcmFibGVSZXN1bHQ8Uz5cblxuZXhwb3J0IGNvbnN0IGNvbWJpbmUgPSA8UyBleHRlbmRzIENvbWJpbmVkSXRlcmFibGUsIE8gZXh0ZW5kcyBDb21iaW5lT3B0aW9uczxTPj4oc3JjOiBTLCBvcHRzID0ge30gYXMgTyk6IENvbWJpbmVkSXRlcmFibGVSZXN1bHQ8UyxPPiA9PiB7XG4gIGNvbnN0IGFjY3VtdWxhdGVkOiBDb21iaW5lZEl0ZXJhYmxlVHlwZTxTPiA9IG9wdHMuaW5pdGlhbGx5ID8gb3B0cy5pbml0aWFsbHkgOiB7fTtcbiAgY29uc3Qgc2kgPSBuZXcgTWFwPHN0cmluZyB8IG51bWJlciB8IHN5bWJvbCwgQXN5bmNJdGVyYXRvcjxhbnk+PigpO1xuICBsZXQgcGM6IFJldHVyblR5cGU8dHlwZW9mIHNldHRsZWRRdWV1ZTxzdHJpbmcgfCBudW1iZXIgfCBzeW1ib2wsIEl0ZXJhdG9yUmVzdWx0PGFueT4+PjsgLy8gSW5pdGlhbGl6ZWQgbGF6aWx5XG4gIGNvbnN0IGNpID0ge1xuICAgIFtTeW1ib2wuYXN5bmNJdGVyYXRvcl0oKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBfX3Byb3RvX186IGNpLFxuICAgICAgICBuZXh0KCk6IFByb21pc2U8SXRlcmF0b3JSZXN1bHQ8Q29tYmluZWRJdGVyYWJsZVR5cGU8Uz4+PiB7XG4gICAgICAgICAgaWYgKHBjID09PSB1bmRlZmluZWQpIHtcbiAgICAgICAgICAgIHBjID0gc2V0dGxlZFF1ZXVlKCk7XG4gICAgICAgICAgICBmb3IgKGNvbnN0IFtrLCBzaXRdIG9mIE9iamVjdC5lbnRyaWVzKHNyYykpIHtcbiAgICAgICAgICAgICAgY29uc3Qgc291cmNlID0gc2l0W1N5bWJvbC5hc3luY0l0ZXJhdG9yXSEoKTtcbiAgICAgICAgICAgICAgc2kuc2V0KGssIHNvdXJjZSk7XG4gICAgICAgICAgICAgIHBjLnNldChrLCBzb3VyY2UubmV4dCgpKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICByZXR1cm4gKGZ1bmN0aW9uIHN0ZXAoKTogUHJvbWlzZTxJdGVyYXRvclJlc3VsdDxDb21iaW5lZEl0ZXJhYmxlVHlwZTxTPj4+IHtcbiAgICAgICAgICAgIHJldHVybiBwYy5uZXh0KCkudGhlbigoeyBrZXk6IGssIHZhbHVlOiBpciB9KSA9PiB7XG4gICAgICAgICAgICAgIGlmIChpci5kb25lKSB7XG4gICAgICAgICAgICAgICAgcGMuZGVsZXRlKGspO1xuICAgICAgICAgICAgICAgIHNpLmRlbGV0ZShrKTtcbiAgICAgICAgICAgICAgICBpZiAoIXBjLnNpemUpXG4gICAgICAgICAgICAgICAgICByZXR1cm4geyBkb25lOiB0cnVlLCB2YWx1ZTogdW5kZWZpbmVkIH07XG4gICAgICAgICAgICAgICAgcmV0dXJuIHN0ZXAoKTtcbiAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICBhY2N1bXVsYXRlZFtrIGFzIGtleW9mIHR5cGVvZiBhY2N1bXVsYXRlZF0gPSBpci52YWx1ZTtcbiAgICAgICAgICAgICAgICBwYy5zZXQoaywgc2kuZ2V0KGspIS5uZXh0KCkpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgIGlmIChvcHRzLmlnbm9yZVBhcnRpYWwpIHtcbiAgICAgICAgICAgICAgICBpZiAoT2JqZWN0LmtleXMoYWNjdW11bGF0ZWQpLmxlbmd0aCA8IE9iamVjdC5rZXlzKHNyYykubGVuZ3RoKVxuICAgICAgICAgICAgICAgICAgcmV0dXJuIHN0ZXAoKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICByZXR1cm4geyBkb25lOiBmYWxzZSwgdmFsdWU6IGFjY3VtdWxhdGVkIH07XG4gICAgICAgICAgICB9KVxuICAgICAgICAgIH0pKCk7XG4gICAgICAgIH0sXG4gICAgICAgIHJldHVybih2PzogYW55KSB7XG4gICAgICAgICAgZm9yIChjb25zdCBhaSBvZiBzaS52YWx1ZXMoKSkge1xuICAgICAgICAgICAgYWkucmV0dXJuPy4odilcbiAgICAgICAgICB9O1xuICAgICAgICAgIHJldHVybiBQcm9taXNlLnJlc29sdmUoeyBkb25lOiB0cnVlLCB2YWx1ZTogdiB9KTtcbiAgICAgICAgfSxcbiAgICAgICAgdGhyb3coZXg6IGFueSkge1xuICAgICAgICAgIGZvciAoY29uc3QgYWkgb2Ygc2kudmFsdWVzKCkpXG4gICAgICAgICAgICBhaS50aHJvdz8uKGV4KVxuICAgICAgICAgIHJldHVybiBQcm9taXNlLnJlc29sdmUoeyBkb25lOiB0cnVlLCB2YWx1ZTogZXggfSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH07XG4gIHJldHVybiB3aXRoSGVscGVycyhjaSk7XG59XG5cblxuLyogQnkgZGVmYXVsdCwgdGhlIGhlbHBlcnMgYXJlIGFkZGVkIHRvIGVhY2ggYXN5bmMgaXRlcmFibGUgdGhlIGxpYnJhcnkgY3JlYXRlcyBhcyBvd24sIG5vbi1lbnVtZXJhYmxlXG4gIHByb3BlcnRpZXMsIGV4YWN0bHkgYXMgYGl0ZXJhYmxlSGVscGVycygpYCBkb2VzIGZvciBhbnkgb3RoZXIgb2JqZWN0LiBDYWxsaW5nIGBpbmhlcml0SGVscGVycyh0cnVlKWAgbWFrZXNcbiAgdGhlIGl0ZXJhYmxlcyBzdWJzZXF1ZW50bHkgY3JlYXRlZCBieSB0aGUgbGlicmFyeSAoYnkgdGhlIGhlbHBlcnMsIG1lcmdlLCBjb21iaW5lIGFuZCB0aGUgcXVldWVzKSBpbmhlcml0XG4gIHRoZSBoZWxwZXJzIGZyb20gYSBzaGFyZWQgcHJvdG90eXBlIGluc3RlYWQuIFRoaXMgaXMgcXVpY2tlciB0byBjcmVhdGUsIGJ1dCBpcyB2aXNpYmxlIHRvIGNvZGUgdGhhdCBpbnNwZWN0c1xuICBvYmplY3RzIChlZy4gYE9iamVjdC5nZXRPd25Qcm9wZXJ0eU5hbWVzKClgLCBgT2JqZWN0Lmhhc093bigpYCwgYE9iamVjdC5nZXRQcm90b3R5cGVPZigpYCkuXG4gIGBpdGVyYWJsZUhlbHBlcnMoKWAgYWx3YXlzIGFkZHMgb3duIHByb3BlcnRpZXMsIHNvIGl0IGNhbiBzdGlsbCBhdWdtZW50IGFueSBvYmplY3QgdGhhdCBpbXBsZW1lbnRzIHRoZVxuICBBc3luY0l0ZXJhYmxlIGludGVyZmFjZS4gQm94ZWQgdmFsdWVzIG9mIGl0ZXJhYmxlIHByb3BlcnRpZXMgYXJlIHVuYWZmZWN0ZWQ6IGdpdmluZyBlYWNoIHByb3BlcnR5IGl0cyBvd25cbiAgcHJvdG90eXBlIG1hZGUgcmVhZGluZyB0aGVtICh0aGUgbW9zdCBmcmVxdWVudCBvcGVyYXRpb24pIHVwIHRvIDIuN3ggc2xvd2VyIGluIFY4LlxuKi9cbmxldCBoZWxwZXJzSW5oZXJpdGVkID0gZmFsc2U7XG5sZXQgaGVscGVyc1Byb3RvdHlwZTogQXN5bmNJdGVyYWJsZUhlbHBlcnMgfCB1bmRlZmluZWQ7XG5leHBvcnQgZnVuY3Rpb24gaW5oZXJpdEhlbHBlcnMoaW5oZXJpdDogYm9vbGVhbikge1xuICBoZWxwZXJzSW5oZXJpdGVkID0gaW5oZXJpdDtcbn1cblxuLy8gQXR0YWNoIHRoZSBoZWxwZXJzIHRvIGFuIEFzeW5jSXRlcmFibGUgY3JlYXRlZCBieSB0aGlzIGxpYnJhcnlcbmZ1bmN0aW9uIHdpdGhIZWxwZXJzPEEgZXh0ZW5kcyBBc3luY0l0ZXJhYmxlPGFueT4+KGFpOiBBKTogQSAmIEFzeW5jRXh0cmFJdGVyYWJsZTxBIGV4dGVuZHMgQXN5bmNJdGVyYWJsZTxpbmZlciBUPiA/IFQgOiB1bmtub3duPiB7XG4gIGlmICghaGVscGVyc0luaGVyaXRlZClcbiAgICByZXR1cm4gaXRlcmFibGVIZWxwZXJzKGFpKTtcblxuICBjb25zdCBwcm90byA9IGhlbHBlcnNQcm90b3R5cGUgPz89IGFzc2lnbkhpZGRlbihPYmplY3QuY3JlYXRlKE9iamVjdC5wcm90b3R5cGUpLCBhc3luY0V4dHJhcyk7XG4gIE9iamVjdC5zZXRQcm90b3R5cGVPZihhaSwgcHJvdG8pO1xuICBpZiAoREVCVUcgJiYgIShpdGVyYXRvckNhbGxTaXRlIGluIGFpKSkgT2JqZWN0LmRlZmluZVByb3BlcnR5KGFpLCBpdGVyYXRvckNhbGxTaXRlLCB7IHZhbHVlOiBuZXcgRXJyb3IoKS5zdGFjayB9KTtcbiAgcmV0dXJuIGFpIGFzIEEgZXh0ZW5kcyBBc3luY0l0ZXJhYmxlPGluZmVyIFQ+ID8gQXN5bmNFeHRyYUl0ZXJhYmxlPFQ+ICYgQSA6IG5ldmVyO1xufVxuXG5mdW5jdGlvbiBpc0V4dHJhSXRlcmFibGU8VD4oaTogYW55KTogaSBpcyBBc3luY0V4dHJhSXRlcmFibGU8VD4ge1xuICByZXR1cm4gaXNBc3luY0l0ZXJhYmxlKGkpXG4gICAgJiYgZXh0cmFLZXlzLmV2ZXJ5KGsgPT4gKGsgaW4gaSkgJiYgKGkgYXMgYW55KVtrXSA9PT0gYXN5bmNFeHRyYXNba10pO1xufVxuXG4vLyBBdHRhY2ggdGhlIHByZS1kZWZpbmVkIGhlbHBlcnMgb250byBhbiBBc3luY0l0ZXJhYmxlIGFuZCByZXR1cm4gdGhlIG1vZGlmaWVkIG9iamVjdCBjb3JyZWN0bHkgdHlwZWRcbmV4cG9ydCBmdW5jdGlvbiBpdGVyYWJsZUhlbHBlcnM8QSBleHRlbmRzIEFzeW5jSXRlcmFibGU8YW55Pj4oYWk6IEEpOiBBICYgQXN5bmNFeHRyYUl0ZXJhYmxlPEEgZXh0ZW5kcyBBc3luY0l0ZXJhYmxlPGluZmVyIFQ+ID8gVCA6IHVua25vd24+IHtcbiAgaWYgKCFpc0V4dHJhSXRlcmFibGUoYWkpKSB7XG4gICAgYXNzaWduSGlkZGVuKGFpLCBhc3luY0V4dHJhcyk7XG4gIH1cbiAgcmV0dXJuIGFpIGFzIEEgZXh0ZW5kcyBBc3luY0l0ZXJhYmxlPGluZmVyIFQ+ID8gQXN5bmNFeHRyYUl0ZXJhYmxlPFQ+ICYgQSA6IG5ldmVyXG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZW5lcmF0b3JIZWxwZXJzPEcgZXh0ZW5kcyAoLi4uYXJnczogYW55W10pID0+IFIsIFIgZXh0ZW5kcyBBc3luY0dlbmVyYXRvcj4oZzogRykge1xuICByZXR1cm4gZnVuY3Rpb24gKC4uLmFyZ3M6IFBhcmFtZXRlcnM8Rz4pOiBSZXR1cm5UeXBlPEc+IHtcbiAgICBjb25zdCBhaSA9IGcoLi4uYXJncyk7XG4gICAgcmV0dXJuIGl0ZXJhYmxlSGVscGVycyhhaSkgYXMgUmV0dXJuVHlwZTxHPjtcbiAgfSBhcyAoLi4uYXJnczogUGFyYW1ldGVyczxHPikgPT4gUmV0dXJuVHlwZTxHPiAmIEFzeW5jRXh0cmFJdGVyYWJsZTxSZXR1cm5UeXBlPEc+IGV4dGVuZHMgQXN5bmNHZW5lcmF0b3I8aW5mZXIgVD4gPyBUIDogdW5rbm93bj5cbn1cblxuLyogQXN5bmNJdGVyYWJsZSBoZWxwZXJzLCB3aGljaCBjYW4gYmUgYXR0YWNoZWQgdG8gYW4gQXN5bmNJdGVyYXRvciB3aXRoIGBpdGVyYWJsZUhlbHBlcnMoYWkpYCwgYW5kIGludm9rZWQgZGlyZWN0bHkgZm9yIGZvcmVpZ24gYXN5bmNJdGVyYXRvcnMgKi9cblxuLyogdHlwZXMgdGhhdCBhY2NlcHQgUGFydGlhbHMgYXMgcG90ZW50aWFsbHUgYXN5bmMgaXRlcmF0b3JzLCBzaW5jZSB3ZSBwZXJtaXQgdGhpcyBJTiBUWVBJTkcgc29cbiAgaXRlcmFibGUgcHJvcGVydGllcyBkb24ndCBjb21wbGFpbiBvbiBldmVyeSBhY2Nlc3MgYXMgdGhleSBhcmUgZGVjbGFyZWQgYXMgViAmIFBhcnRpYWw8QXN5bmNJdGVyYWJsZTxWPj5cbiAgZHVlIHRvIHRoZSBzZXR0ZXJzIGFuZCBnZXR0ZXJzIGhhdmluZyBkaWZmZXJlbnQgdHlwZXMsIGJ1dCB1bmRlY2xhcmFibGUgaW4gVFMgZHVlIHRvIHN5bnRheCBsaW1pdGF0aW9ucyAqL1xudHlwZSBIZWxwZXJBc3luY0l0ZXJhYmxlPFEgZXh0ZW5kcyBQYXJ0aWFsPEFzeW5jSXRlcmFibGU8YW55Pj4+ID0gSGVscGVyQXN5bmNJdGVyYXRvcjxSZXF1aXJlZDxRPlt0eXBlb2YgU3ltYm9sLmFzeW5jSXRlcmF0b3JdPjtcbnR5cGUgSGVscGVyQXN5bmNJdGVyYXRvcjxGPiA9XG4gIEYgZXh0ZW5kcyAoKSA9PiBBc3luY0l0ZXJhdG9yPGluZmVyIFQ+XG4gID8gVCA6IG5ldmVyO1xuXG5hc3luYyBmdW5jdGlvbiBjb25zdW1lPFUgZXh0ZW5kcyBQYXJ0aWFsPEFzeW5jSXRlcmFibGU8YW55Pj4+KHRoaXM6IFUsIGY/OiAodTogSGVscGVyQXN5bmNJdGVyYWJsZTxVPikgPT4gdm9pZCB8IFByb21pc2VMaWtlPHZvaWQ+KTogUHJvbWlzZTx2b2lkPiB7XG4gIGxldCBsYXN0OiB1bmRlZmluZWQgfCB2b2lkIHwgUHJvbWlzZUxpa2U8dm9pZD4gPSB1bmRlZmluZWQ7XG4gIGZvciBhd2FpdCAoY29uc3QgdSBvZiB0aGlzIGFzIEFzeW5jSXRlcmFibGU8SGVscGVyQXN5bmNJdGVyYWJsZTxVPj4pIHtcbiAgICBsYXN0ID0gZj8uKHUpO1xuICB9XG4gIGF3YWl0IGxhc3Q7XG59XG5cbi8qIEEgZ2VuZXJhbCBmaWx0ZXIgJiBtYXBwZXIgdGhhdCBjYW4gaGFuZGxlIGV4Y2VwdGlvbnMgJiByZXR1cm5zICovXG5leHBvcnQgY29uc3QgSWdub3JlID0gU3ltYm9sKFwiSWdub3JlXCIpO1xuZXhwb3J0IHR5cGUgTWFwcGVyPFUsIFI+ID0gKG86IFUsIHByZXY6IE5vSW5mZXI8Uj4gfCB0eXBlb2YgSWdub3JlKSA9PiBQcm9taXNlTGlrZTxSIHwgdHlwZW9mIElnbm9yZT4gfCBSIHwgdHlwZW9mIElnbm9yZTtcbmV4cG9ydCBhc3luYyBmdW5jdGlvbiAqb25jZTxUPih2OlQpIHtcbiAgeWllbGQgdjtcbn1cblxudHlwZSBQYXJ0aWFsSXRlcmFibGU8VCA9IGFueT4gPSBQYXJ0aWFsPEFzeW5jSXRlcmFibGU8VD4+O1xuXG50eXBlIE1heWJlUHJvbWlzZWQ8VD4gPSBQcm9taXNlTGlrZTxUPiB8IFQ7XG5mdW5jdGlvbiByZXNvbHZlU3luYzxaLCBSPih2OiBNYXliZVByb21pc2VkPFo+LCB0aGVuOiAodjogWikgPT4gUiwgZXhjZXB0OiAoeDogYW55KSA9PiBhbnkpOiBNYXliZVByb21pc2VkPFI+IHtcbiAgaWYgKGlzUHJvbWlzZUxpa2UodikpXG4gICAgcmV0dXJuIHYudGhlbih0aGVuLCBleGNlcHQpO1xuICB0cnkge1xuICAgIHJldHVybiB0aGVuKHYpXG4gIH0gY2F0Y2ggKGV4KSB7XG4gICAgcmV0dXJuIGV4Y2VwdChleClcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gZmlsdGVyTWFwPFUgZXh0ZW5kcyBQYXJ0aWFsSXRlcmFibGUsIFI+KHNvdXJjZTogVSxcbiAgZm46IE1hcHBlcjxIZWxwZXJBc3luY0l0ZXJhYmxlPFU+LCBSPixcbiAgaW5pdGlhbFZhbHVlOiBOb0luZmVyPFI+IHwgUHJvbWlzZTxOb0luZmVyPFI+PiB8IHR5cGVvZiBJZ25vcmUgPSBJZ25vcmUsXG4gIGluaXRpYWxQcmV2OiBOb0luZmVyPFI+IHwgdHlwZW9mIElnbm9yZSA9IElnbm9yZVxuKTogQXN5bmNFeHRyYUl0ZXJhYmxlPFI+IHtcbiAgbGV0IGZhaTogQXN5bmNJdGVyYWJsZTxSPiA9IHtcbiAgICBbU3ltYm9sLmFzeW5jSXRlcmF0b3JdKCkge1xuICAgICAgLy8gRWFjaCBpdGVyYXRvciBoYXMgaXRzIG93biBzb3VyY2UgaXRlcmF0b3IgYW5kIHByZXZpb3VzIHZhbHVlLCBzbyAoZm9yIGV4YW1wbGUpIHR3byBjb25zdW1lcnMgb2ZcbiAgICAgIC8vIGB4Lm1hcChmKWAsIHdoZXJlIGB4YCBpcyBhIG11bHRpKCksIGVhY2ggcmVjZWl2ZSBldmVyeSB2YWx1ZSwgYW5kIGBwcmV2YCBpcyB0aGF0IG9mIHRoZSBjb25zdW1lciAoIzU2KVxuICAgICAgbGV0IGFpOiBBc3luY0l0ZXJhdG9yPEhlbHBlckFzeW5jSXRlcmFibGU8VT4+O1xuICAgICAgbGV0IHByZXYgPSBpbml0aWFsUHJldjtcbiAgICAgIGZ1bmN0aW9uIGRvbmUodjogSXRlcmF0b3JSZXN1bHQ8SGVscGVyQXN5bmNJdGVyYXRvcjxSZXF1aXJlZDxVPlt0eXBlb2YgU3ltYm9sLmFzeW5jSXRlcmF0b3JdPiwgYW55PiB8IHVuZGVmaW5lZCl7XG4gICAgICAgIGFpID0gbnVsbCE7XG4gICAgICAgIHByZXYgPSBJZ25vcmU7XG4gICAgICAgIHJldHVybiB7IGRvbmU6IHRydWUsIHZhbHVlOiB2Py52YWx1ZSB9XG4gICAgICB9XG4gICAgICByZXR1cm4ge1xuICAgICAgICBfX3Byb3RvX186IGZhaSxcblxuICAgICAgICBuZXh0KC4uLmFyZ3M6IFtdIHwgW3VuZGVmaW5lZF0pIHtcbiAgICAgICAgICBpZiAoaW5pdGlhbFZhbHVlICE9PSBJZ25vcmUpIHtcbiAgICAgICAgICAgIGlmIChpc1Byb21pc2VMaWtlKGluaXRpYWxWYWx1ZSkpIHtcbiAgICAgICAgICAgICAgY29uc3QgaW5pdCA9IGluaXRpYWxWYWx1ZS50aGVuKHZhbHVlID0+ICh7IGRvbmU6IGZhbHNlLCB2YWx1ZSB9KSk7XG4gICAgICAgICAgICAgIGluaXRpYWxWYWx1ZSA9IElnbm9yZTtcbiAgICAgICAgICAgICAgcmV0dXJuIGluaXQ7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBjb25zdCBpbml0ID0gUHJvbWlzZS5yZXNvbHZlKHsgZG9uZTogZmFsc2UsIHZhbHVlOiBpbml0aWFsVmFsdWUgfSk7XG4gICAgICAgICAgICAgIGluaXRpYWxWYWx1ZSA9IElnbm9yZTtcbiAgICAgICAgICAgICAgcmV0dXJuIGluaXQ7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgcmV0dXJuIG5ldyBQcm9taXNlPEl0ZXJhdG9yUmVzdWx0PFI+PihmdW5jdGlvbiBzdGVwKHJlc29sdmUsIHJlamVjdCkge1xuICAgICAgICAgICAgaWYgKCFhaSlcbiAgICAgICAgICAgICAgYWkgPSBzb3VyY2VbU3ltYm9sLmFzeW5jSXRlcmF0b3JdISgpO1xuICAgICAgICAgICAgYWkubmV4dCguLi5hcmdzKS50aGVuKFxuICAgICAgICAgICAgICBwID0+IHAuZG9uZVxuICAgICAgICAgICAgICAgID8gKHByZXYgPSBJZ25vcmUsIHJlc29sdmUocCkpXG4gICAgICAgICAgICAgICAgOiByZXNvbHZlU3luYyhmbihwLnZhbHVlLCBwcmV2KSxcbiAgICAgICAgICAgICAgICAgIGYgPT4gZiA9PT0gSWdub3JlXG4gICAgICAgICAgICAgICAgICAgID8gc3RlcChyZXNvbHZlLCByZWplY3QpXG4gICAgICAgICAgICAgICAgICAgIDogcmVzb2x2ZSh7IGRvbmU6IGZhbHNlLCB2YWx1ZTogcHJldiA9IGYgfSksXG4gICAgICAgICAgICAgICAgICBleCA9PiB7XG4gICAgICAgICAgICAgICAgICAgIHByZXYgPSBJZ25vcmU7IC8vIFJlbW92ZSByZWZlcmVuY2UgZm9yIEdDXG4gICAgICAgICAgICAgICAgICAgIC8vIFRoZSBmaWx0ZXIgZnVuY3Rpb24gZmFpbGVkLiBXZSBjaGVjayBhaSBoZXJlIGFzIGl0IG1pZ2h0IGhhdmUgYmVlbiB0ZXJtaW5hdGVkIGFscmVhZHlcbiAgICAgICAgICAgICAgICAgICAgY29uc3Qgc291cmNlUmVzcG9uc2UgPSBhaT8udGhyb3c/LihleCkgPz8gYWk/LnJldHVybj8uKGV4KTtcbiAgICAgICAgICAgICAgICAgICAgLy8gVGVybWluYXRlIHRoZSBzb3VyY2UgKGFpKSBhbmQgY29uc3VtZXIgKHJlamVjdClcbiAgICAgICAgICAgICAgICAgICAgaWYgKGlzUHJvbWlzZUxpa2Uoc291cmNlUmVzcG9uc2UpKSBzb3VyY2VSZXNwb25zZS50aGVuKHJlamVjdCwgcmVqZWN0KTtcbiAgICAgICAgICAgICAgICAgICAgZWxzZSByZWplY3QoeyBkb25lOiB0cnVlLCB2YWx1ZTogZXggfSlcbiAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICApLFxuICAgICAgICAgICAgICBleCA9PiB7XG4gICAgICAgICAgICAgICAgLy8gVGhlIHNvdXJjZSB0aHJldy4gVGVsbCB0aGUgY29uc3VtZXJcbiAgICAgICAgICAgICAgICBwcmV2ID0gSWdub3JlOyAvLyBSZW1vdmUgcmVmZXJlbmNlIGZvciBHQ1xuICAgICAgICAgICAgICAgIHJlamVjdCh7IGRvbmU6IHRydWUsIHZhbHVlOiBleCB9KVxuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICApLmNhdGNoKGV4ID0+IHtcbiAgICAgICAgICAgICAgLy8gVGhlIGNhbGxiYWNrIHRocmV3XG4gICAgICAgICAgICAgIHByZXYgPSBJZ25vcmU7IC8vIFJlbW92ZSByZWZlcmVuY2UgZm9yIEdDXG4gICAgICAgICAgICAgIGNvbnN0IHNvdXJjZVJlc3BvbnNlID0gYWk/LnRocm93Py4oZXgpID8/IGFpPy5yZXR1cm4/LihleCk7XG4gICAgICAgICAgICAgIC8vIFRlcm1pbmF0ZSB0aGUgc291cmNlIChhaSkgYW5kIGNvbnN1bWVyIChyZWplY3QpXG4gICAgICAgICAgICAgIGlmIChpc1Byb21pc2VMaWtlKHNvdXJjZVJlc3BvbnNlKSkgc291cmNlUmVzcG9uc2UudGhlbihyZWplY3QsIHJlamVjdCk7XG4gICAgICAgICAgICAgIGVsc2UgcmVqZWN0KHsgZG9uZTogdHJ1ZSwgdmFsdWU6IHNvdXJjZVJlc3BvbnNlIH0pXG4gICAgICAgICAgICB9KVxuICAgICAgICAgIH0pXG4gICAgICAgIH0sXG5cbiAgICAgICAgdGhyb3coZXg6IGFueSkge1xuICAgICAgICAgIC8vIFRoZSBjb25zdW1lciB3YW50cyB1cyB0byBleGl0IHdpdGggYW4gZXhjZXB0aW9uLiBUZWxsIHRoZSBzb3VyY2VcbiAgICAgICAgICByZXR1cm4gUHJvbWlzZS5yZXNvbHZlKGFpPy50aHJvdz8uKGV4KSA/PyBhaT8ucmV0dXJuPy4oZXgpKS50aGVuKGRvbmUsIGRvbmUpXG4gICAgICAgIH0sXG5cbiAgICAgICAgcmV0dXJuKHY/OiBhbnkpIHtcbiAgICAgICAgICAvLyBUaGUgY29uc3VtZXIgdG9sZCB1cyB0byByZXR1cm4sIHNvIHdlIG5lZWQgdG8gdGVybWluYXRlIHRoZSBzb3VyY2VcbiAgICAgICAgICByZXR1cm4gUHJvbWlzZS5yZXNvbHZlKGFpPy5yZXR1cm4/Lih2KSkudGhlbihkb25lLCBkb25lKVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9O1xuICByZXR1cm4gd2l0aEhlbHBlcnMoZmFpKVxufVxuXG5mdW5jdGlvbiBtYXA8VSBleHRlbmRzIFBhcnRpYWxJdGVyYWJsZSwgUj4odGhpczogVSwgbWFwcGVyOiBNYXBwZXI8SGVscGVyQXN5bmNJdGVyYWJsZTxVPiwgUj4pOiBBc3luY0V4dHJhSXRlcmFibGU8Uj4ge1xuICByZXR1cm4gZmlsdGVyTWFwKHRoaXMsIG1hcHBlcik7XG59XG5cbmZ1bmN0aW9uIGZpbHRlcjxVIGV4dGVuZHMgUGFydGlhbEl0ZXJhYmxlPih0aGlzOiBVLCBmbjogKG86IEhlbHBlckFzeW5jSXRlcmFibGU8VT4pID0+IGJvb2xlYW4gfCBQcm9taXNlTGlrZTxib29sZWFuPik6IEFzeW5jRXh0cmFJdGVyYWJsZTxIZWxwZXJBc3luY0l0ZXJhYmxlPFU+PiB7XG4gIHJldHVybiBmaWx0ZXJNYXAodGhpcywgYXN5bmMgbyA9PiAoYXdhaXQgZm4obykgPyBvIDogSWdub3JlKSk7XG59XG5cbi8qIGBpc0RpZmZlcmVudChuZXh0LCBwcmV2KWAgcmV0dXJucyB0cnVlIGlmIGBuZXh0YCBzaG91bGQgYmUgeWllbGRlZCwgaWUuIGl0IGlzIGRpZmZlcmVudCBmcm9tIGBwcmV2YCAoIzYwKS5cbiAgVGhlIGRlZmF1bHQgZHJvcHMgdmFsdWVzIHRoYXQgYXJlIGA9PT1gIHRvIHRoZSBwcmV2aW91cyB2YWx1ZS4gKi9cbmZ1bmN0aW9uIHVuaXF1ZTxVIGV4dGVuZHMgUGFydGlhbEl0ZXJhYmxlPih0aGlzOiBVLCBpc0RpZmZlcmVudD86IChuZXh0OiBIZWxwZXJBc3luY0l0ZXJhYmxlPFU+LCBwcmV2OiBIZWxwZXJBc3luY0l0ZXJhYmxlPFU+KSA9PiBib29sZWFuIHwgUHJvbWlzZUxpa2U8Ym9vbGVhbj4pOiBBc3luY0V4dHJhSXRlcmFibGU8SGVscGVyQXN5bmNJdGVyYWJsZTxVPj4ge1xuICByZXR1cm4gaXNEaWZmZXJlbnRcbiAgICA/IGZpbHRlck1hcCh0aGlzLCAobywgcCkgPT4ge1xuICAgICAgaWYgKHAgPT09IElnbm9yZSkgcmV0dXJuIG87XG4gICAgICAvLyBPbmx5IHdhaXQgaWYgdGhlIGZ1bmN0aW9uIGlzIGFzeW5jLCBzbyBhIHN5bmNocm9ub3VzIHRlc3QgZG9lc24ndCBhZGQgYSBtaWNyb3Rhc2sgcGVyIHZhbHVlXG4gICAgICBjb25zdCBkID0gaXNEaWZmZXJlbnQobywgcCk7XG4gICAgICByZXR1cm4gaXNQcm9taXNlTGlrZShkKSA/IGQudGhlbihkID0+IGQgPyBvIDogSWdub3JlKSA6IGQgPyBvIDogSWdub3JlO1xuICAgIH0pXG4gICAgOiBmaWx0ZXJNYXAodGhpcywgKG8sIHApID0+IG8gPT09IHAgPyBJZ25vcmUgOiBvKTtcbn1cblxuZnVuY3Rpb24gaW5pdGlhbGx5PFUgZXh0ZW5kcyBQYXJ0aWFsSXRlcmFibGUsIEkgPSBIZWxwZXJBc3luY0l0ZXJhYmxlPFU+Pih0aGlzOiBVLCBpbml0VmFsdWU6IEkpOiBBc3luY0V4dHJhSXRlcmFibGU8SGVscGVyQXN5bmNJdGVyYWJsZTxVPiB8IEk+IHtcbiAgcmV0dXJuIGZpbHRlck1hcDxVLCBIZWxwZXJBc3luY0l0ZXJhYmxlPFU+IHwgST4odGhpcywgbyA9PiBvLCBpbml0VmFsdWUpO1xufVxuXG5mdW5jdGlvbiB3YWl0Rm9yPFUgZXh0ZW5kcyBQYXJ0aWFsSXRlcmFibGU+KHRoaXM6IFUsIGNiOiAoZG9uZTogKHZhbHVlOiB2b2lkIHwgUHJvbWlzZUxpa2U8dm9pZD4pID0+IHZvaWQpID0+IHZvaWQpOiBBc3luY0V4dHJhSXRlcmFibGU8SGVscGVyQXN5bmNJdGVyYWJsZTxVPj4ge1xuICByZXR1cm4gZmlsdGVyTWFwKHRoaXMsIG8gPT4gbmV3IFByb21pc2U8SGVscGVyQXN5bmNJdGVyYWJsZTxVPj4ocmVzb2x2ZSA9PiB7IGNiKCgpID0+IHJlc29sdmUobykpOyByZXR1cm4gbyB9KSk7XG59XG5cbmZ1bmN0aW9uIG11bHRpPFUgZXh0ZW5kcyBQYXJ0aWFsSXRlcmFibGU+KHRoaXM6IFUpOiBBc3luY0V4dHJhSXRlcmFibGU8SGVscGVyQXN5bmNJdGVyYWJsZTxVPj4ge1xuICB0eXBlIFQgPSBIZWxwZXJBc3luY0l0ZXJhYmxlPFU+O1xuICBjb25zdCBzb3VyY2UgPSB0aGlzO1xuICBjb25zdCBjb25zdW1lcnMgPSBuZXcgU2V0PEFzeW5jSXRlcmF0b3I8VD4+KCk7XG4gIGxldCBjdXJyZW50OiBEZWZlcnJlZFByb21pc2U8SXRlcmF0b3JSZXN1bHQ8VCwgYW55Pj47XG4gIGxldCBhaTogQXN5bmNJdGVyYXRvcjxULCBhbnksIHVuZGVmaW5lZD4gfCB1bmRlZmluZWQgPSB1bmRlZmluZWQ7XG4gIC8vIFRoZSBtb3N0IHJlY2VudCB2YWx1ZSAobm90IGRvbmUpIHRoZSBzb3VyY2UgcHJvZHVjZWQsIGFuZCBob3cgbWFueSB2YWx1ZXMgaXQgaGFzIHByb2R1Y2VkLiBBIGNvbnN1bWVyIHRoYXRcbiAgLy8gY2FsbHMgbmV4dCgpIGFmdGVyIG1pc3Npbmcgc29tZSB2YWx1ZXMgaXMgZ2l2ZW4gdGhlIG1vc3QgcmVjZW50IG9mIHRoZW0gc3RyYWlnaHQgYXdheSwgcmF0aGVyIHRoYW4gd2FpdGluZyBmb3JcbiAgLy8gdGhlIG5leHQgb25lLCBzbyBpdCBhbHdheXMgY2F0Y2hlcyB1cCB3aXRoIHRoZSBmaW5hbCB2YWx1ZSBvZiBhIGJ1cnN0ICgjNTYpXG4gIGxldCBsYXRlc3Q6IEl0ZXJhdG9yUmVzdWx0PFQsIGFueT4gfCB1bmRlZmluZWQ7XG4gIGxldCBwcm9kdWNlZCA9IDA7XG5cbiAgLy8gVGhlIHNvdXJjZSBoYXMgcHJvZHVjZWQgYSBuZXcgcmVzdWx0LiBXaGVuIHRoZSBzb3VyY2UgaGFzIGZpbmlzaGVkIChvciBmYWlsZWQpLCBgY3VycmVudGAga2VlcHNcbiAgLy8gdGhlIGZpbmFsIChyZXNvbHZlZCBvciByZWplY3RlZCkgcHJvbWlzZSwgc28gY29uc3VtZXJzIHRoYXQgY2FsbCBgbmV4dCgpYCBsYXRlciBnZXQgdGhlIHNhbWUgcmVzdWx0ICgjNTUpXG4gIGZ1bmN0aW9uIHN0ZXAoaXQ/OiBJdGVyYXRvclJlc3VsdDxULCBhbnk+KSB7XG4gICAgaWYgKGl0KSB7XG4gICAgICBpZiAoIWl0LmRvbmUpIHtcbiAgICAgICAgbGF0ZXN0ID0gaXQ7XG4gICAgICAgIHByb2R1Y2VkICs9IDE7XG4gICAgICB9XG4gICAgICBjdXJyZW50Py5yZXNvbHZlKGl0KTtcbiAgICB9XG4gICAgaWYgKCFpdD8uZG9uZSkge1xuICAgICAgY3VycmVudCA9IGRlZmVycmVkPEl0ZXJhdG9yUmVzdWx0PFQ+PigpO1xuICAgICAgaWYgKGFpKSB7XG4gICAgICAgIGNvbnN0IGMgPSBjdXJyZW50O1xuICAgICAgICBhaS5uZXh0KClcbiAgICAgICAgICAudGhlbihzdGVwKVxuICAgICAgICAgIC5jYXRjaChlcnJvciA9PiB7XG4gICAgICAgICAgICAvLyBTdXBwcmVzcyB0aGUgdW5oYW5kbGVkIHJlamVjdGlvbiB3YXJuaW5nIGlmIG5vIGNvbnN1bWVyIGlzIHdhaXRpbmdcbiAgICAgICAgICAgIGMuY2F0Y2goKCkgPT4geyB9KTtcbiAgICAgICAgICAgIGMucmVqZWN0KHsgZG9uZTogdHJ1ZSwgdmFsdWU6IGVycm9yIH0pO1xuICAgICAgICAgIH0pO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGN1cnJlbnQucmVzb2x2ZSh7IGRvbmU6IHRydWUsIHZhbHVlOiB1bmRlZmluZWQgfSk7XG4gICAgICAgIH1cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBkb25lKHY6IEl0ZXJhdG9yUmVzdWx0PEhlbHBlckFzeW5jSXRlcmF0b3I8UmVxdWlyZWQ8VT5bdHlwZW9mIFN5bWJvbC5hc3luY0l0ZXJhdG9yXT4sIGFueT4gfCB1bmRlZmluZWQpIHtcbiAgICBjb25zdCByZXN1bHQgPSB7IGRvbmU6IHRydWUsIHZhbHVlOiB2Py52YWx1ZSB9O1xuICAgIC8vIFRoZSBmaW5hbCBjb25zdW1lciBtYXkgaGF2ZSBhIG5leHQoKSB3YWl0aW5nLCB3aGljaCB0aGUgc291cmNlIHdvbid0IG5vdyBzZXR0bGUsIHNvIGVuZCBpdCBoZXJlLiBUaGlzIGhhcyBub1xuICAgIC8vIGVmZmVjdCBpZiBgY3VycmVudGAgaGFzIGFscmVhZHkgc2V0dGxlZFxuICAgIGN1cnJlbnQ/LnJlc29sdmUocmVzdWx0IGFzIEl0ZXJhdG9yUmVzdWx0PFQ+KTtcbiAgICBhaSA9IG1haSA9IGN1cnJlbnQgPSBudWxsITtcbiAgICBsYXRlc3QgPSB1bmRlZmluZWQ7XG4gICAgcmV0dXJuIHJlc3VsdDtcbiAgfVxuXG4gIGxldCBtYWk6IEFzeW5jSXRlcmFibGU8VD4gPSB7XG4gICAgW1N5bWJvbC5hc3luY0l0ZXJhdG9yXSgpIHtcbiAgICAgIC8vIFRoZSBudW1iZXIgb2Ygc291cmNlIHZhbHVlcyB0aGlzIGNvbnN1bWVyIGhhcyBiZWVuIGdpdmVuIChvciBpcyB3YWl0aW5nIGZvcikuIFVuZGVmaW5lZCB1bnRpbCBpdHMgZmlyc3RcbiAgICAgIC8vIG5leHQoKSwgYXMgYSBuZXcgY29uc3VtZXIgc3RhcnRzIHdpdGggdGhlIG5leHQgdmFsdWUsIG5vdCB0aGUgbGF0ZXN0IG9uZVxuICAgICAgbGV0IHNlZW46IG51bWJlciB8IHVuZGVmaW5lZDtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIF9fcHJvdG9fXzogbWFpLFxuICAgICAgICBuZXh0KCkge1xuICAgICAgICAgIGlmICghYWkpIHtcbiAgICAgICAgICAgIGFpID0gc291cmNlW1N5bWJvbC5hc3luY0l0ZXJhdG9yXSEoKTtcbiAgICAgICAgICAgIHN0ZXAoKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgY29uc3VtZXJzLmFkZCh0aGlzKTtcbiAgICAgICAgICBpZiAoc2VlbiAhPT0gdW5kZWZpbmVkICYmIHNlZW4gPCBwcm9kdWNlZCAmJiBsYXRlc3QpIHtcbiAgICAgICAgICAgIC8vIFRoaXMgY29uc3VtZXIgaGFzIG1pc3NlZCBvbmUgb3IgbW9yZSB2YWx1ZXMuIEdpdmUgaXQgdGhlIG1vc3QgcmVjZW50IG9uZVxuICAgICAgICAgICAgc2VlbiA9IHByb2R1Y2VkO1xuICAgICAgICAgICAgcmV0dXJuIFByb21pc2UucmVzb2x2ZShsYXRlc3QpO1xuICAgICAgICAgIH1cbiAgICAgICAgICAvLyBXYWl0IGZvciB0aGUgbmV4dCB2YWx1ZSAob3IgdGhlIGZpbmFsIHJlc3VsdCBpZiB0aGUgc291cmNlIGhhcyBmaW5pc2hlZClcbiAgICAgICAgICBzZWVuID0gcHJvZHVjZWQgKyAxO1xuICAgICAgICAgIHJldHVybiBjdXJyZW50O1xuICAgICAgICB9LFxuXG4gICAgICAgIHRocm93KGV4OiBhbnkpIHtcbiAgICAgICAgICAvLyBUaGUgY29uc3VtZXIgd2FudHMgdXMgdG8gZXhpdCB3aXRoIGFuIGV4Y2VwdGlvbi4gVGVsbCB0aGUgc291cmNlIGlmIHdlJ3JlIHRoZSBmaW5hbCBvbmVcbiAgICAgICAgICBpZiAoIWNvbnN1bWVycy5oYXModGhpcykpXG4gICAgICAgICAgICB0aHJvdyBuZXcgRXJyb3IoXCJBc3luY0l0ZXJhdG9yIHByb3RvY29sIGVycm9yXCIpO1xuICAgICAgICAgIGNvbnN1bWVycy5kZWxldGUodGhpcyk7XG4gICAgICAgICAgaWYgKGNvbnN1bWVycy5zaXplKVxuICAgICAgICAgICAgcmV0dXJuIFByb21pc2UucmVzb2x2ZSh7IGRvbmU6IHRydWUsIHZhbHVlOiBleCB9KTtcbiAgICAgICAgICByZXR1cm4gc3RvcFNvdXJjZSgoKSA9PiBhaT8udGhyb3c/LihleCkgPz8gYWk/LnJldHVybj8uKGV4KSwgZXgpO1xuICAgICAgICB9LFxuXG4gICAgICAgIHJldHVybih2PzogYW55KSB7XG4gICAgICAgICAgLy8gVGhlIGNvbnN1bWVyIHRvbGQgdXMgdG8gcmV0dXJuLCBzbyB3ZSBuZWVkIHRvIHRlcm1pbmF0ZSB0aGUgc291cmNlIGlmIHdlJ3JlIHRoZSBvbmx5IG9uZVxuICAgICAgICAgIGlmICghY29uc3VtZXJzLmhhcyh0aGlzKSlcbiAgICAgICAgICAgIHRocm93IG5ldyBFcnJvcihcIkFzeW5jSXRlcmF0b3IgcHJvdG9jb2wgZXJyb3JcIik7XG4gICAgICAgICAgY29uc3VtZXJzLmRlbGV0ZSh0aGlzKTtcbiAgICAgICAgICBpZiAoY29uc3VtZXJzLnNpemUpXG4gICAgICAgICAgICByZXR1cm4gUHJvbWlzZS5yZXNvbHZlKHsgZG9uZTogdHJ1ZSwgdmFsdWU6IHYgfSk7XG4gICAgICAgICAgcmV0dXJuIHN0b3BTb3VyY2UoKCkgPT4gYWk/LnJldHVybj8uKHYpLCB2KTtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICB9XG4gIH07XG5cbiAgLyogVGhlIGZpbmFsIGNvbnN1bWVyIGhhcyBzdG9wcGVkLCBzbyBzdG9wIHRoZSBzb3VyY2UsIGJ1dCBkb24ndCB3YWl0IGZvciBpdC4gQW4gYXN5bmMgZ2VuZXJhdG9yIG9ubHkgc2V0dGxlc1xuICAgIHJldHVybigpIChhbmQgYSBwZW5kaW5nIG5leHQoKSkgb25jZSB3aGF0ZXZlciBpdCdzIGF3YWl0aW5nIGhhcyByZXNvbHZlZCwgd2hpY2ggbWF5IGJlIG5ldmVyLiBCZWZvcmUsIHRoZSBmaW5hbFxuICAgIGNvbnN1bWVyJ3MgcmV0dXJuKCksIGFuZCBhbnkgbmV4dCgpIGl0IGhhZCB3YWl0aW5nLCB3YWl0ZWQgZm9yIHRoZSBzb3VyY2UsIHNvIGEgYGZvciBhd2FpdGAgb3ZlciBhIG11bHRpKCkgb2YgYVxuICAgIHN0YWxsZWQgZ2VuZXJhdG9yIGNvdWxkIGhhbmcgYXQgaXRzIGBicmVha2AgKCM3NikgKi9cbiAgZnVuY3Rpb24gc3RvcFNvdXJjZShzdG9wOiAoKSA9PiB1bmtub3duLCB2OiBhbnkpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3Qgc3RvcHBpbmcgPSBzdG9wKCk7XG4gICAgICBpZiAoaXNQcm9taXNlTGlrZShzdG9wcGluZykpIHN0b3BwaW5nLnRoZW4odW5kZWZpbmVkLCAoKSA9PiB7IH0pO1xuICAgIH0gY2F0Y2ggKGV4KSB7XG4gICAgICAvLyBBcyBiZWZvcmUsIGFuIGV4Y2VwdGlvbiBzdG9wcGluZyB0aGUgc291cmNlIGlzbid0IHBhc3NlZCB0byB0aGUgY29uc3VtZXJcbiAgICB9XG4gICAgcmV0dXJuIFByb21pc2UucmVzb2x2ZShkb25lKHsgZG9uZTogdHJ1ZSwgdmFsdWU6IHYgfSkpO1xuICB9XG4gIHJldHVybiB3aXRoSGVscGVycyhtYWkpO1xufVxuXG4vKiBUaGUgaGVscGVycyBhcyBwbGFpbiBmdW5jdGlvbnMgdGhhdCB0YWtlIHRoZSBzb3VyY2UgYXMgdGhlaXIgZmlyc3QgcGFyYW1ldGVyLCBzbyB0aGV5IGNhbiBiZSB1c2VkIHdpdGggYW55IGFzeW5jXG4gIGl0ZXJhYmxlLCB3aGV0aGVyIG9yIG5vdCBpdCBoYXMgaGFkIHRoZSBoZWxwZXJzIGF0dGFjaGVkLiBUaGlzIGlzIHBhcnRpY3VsYXJseSB1c2VmdWwgZm9yIGl0ZXJhYmxlIHByb3BlcnRpZXMsXG4gIHdob3NlIGhlbHBlcnMgYXJlIHR5cGVkIGFzIG9wdGlvbmFsLCBzbyBgSXRlcmF0b3JzLm1hcCh0aGlzLmNvdW50LCBmbilgIGNhbiBiZSB1c2VkIGluIHBsYWNlIG9mIGB0aGlzLmNvdW50Lm1hcCEoZm4pYC5cbiAgYGZpbHRlck1hcGAsIGBtZXJnZWAgYW5kIGBjb21iaW5lYCBhcmUgYWxyZWFkeSBleHBvcnRlZCBpbiB0aGlzIGZvcm0uIE5vdGUgdGhhdCBgY29tYmluZWAgKHVubGlrZSB0aGUgaGVscGVyIG1lbWJlcilcbiAgaGFzIG5vIGltcGxpY2l0IGBfdGhpc2Agc291cmNlLiBUaGUgbWV0aG9kIGltcGxlbWVudGF0aW9ucyBhcmUgdW5jaGFuZ2VkIChhbmQga2VlcCB0aGVpciBgbmFtZWApLlxuKi9cbmZ1bmN0aW9uIG1hcE9mPFUgZXh0ZW5kcyBQYXJ0aWFsSXRlcmFibGUsIFI+KHNvdXJjZTogVSwgbWFwcGVyOiBNYXBwZXI8SGVscGVyQXN5bmNJdGVyYWJsZTxVPiwgUj4pOiBBc3luY0V4dHJhSXRlcmFibGU8Uj4ge1xuICByZXR1cm4gZmlsdGVyTWFwKHNvdXJjZSwgbWFwcGVyKTtcbn1cbmZ1bmN0aW9uIGZpbHRlck9mPFUgZXh0ZW5kcyBQYXJ0aWFsSXRlcmFibGU+KHNvdXJjZTogVSwgZm46IChvOiBIZWxwZXJBc3luY0l0ZXJhYmxlPFU+KSA9PiBib29sZWFuIHwgUHJvbWlzZUxpa2U8Ym9vbGVhbj4pOiBBc3luY0V4dHJhSXRlcmFibGU8SGVscGVyQXN5bmNJdGVyYWJsZTxVPj4ge1xuICByZXR1cm4gZmlsdGVyLmNhbGwoc291cmNlLCBmbikgYXMgQXN5bmNFeHRyYUl0ZXJhYmxlPEhlbHBlckFzeW5jSXRlcmFibGU8VT4+O1xufVxuZnVuY3Rpb24gdW5pcXVlT2Y8VSBleHRlbmRzIFBhcnRpYWxJdGVyYWJsZT4oc291cmNlOiBVLCBpc0RpZmZlcmVudD86IChuZXh0OiBIZWxwZXJBc3luY0l0ZXJhYmxlPFU+LCBwcmV2OiBIZWxwZXJBc3luY0l0ZXJhYmxlPFU+KSA9PiBib29sZWFuIHwgUHJvbWlzZUxpa2U8Ym9vbGVhbj4pOiBBc3luY0V4dHJhSXRlcmFibGU8SGVscGVyQXN5bmNJdGVyYWJsZTxVPj4ge1xuICByZXR1cm4gdW5pcXVlLmNhbGwoc291cmNlLCBpc0RpZmZlcmVudCkgYXMgQXN5bmNFeHRyYUl0ZXJhYmxlPEhlbHBlckFzeW5jSXRlcmFibGU8VT4+O1xufVxuZnVuY3Rpb24gaW5pdGlhbGx5T2Y8VSBleHRlbmRzIFBhcnRpYWxJdGVyYWJsZSwgSSA9IEhlbHBlckFzeW5jSXRlcmFibGU8VT4+KHNvdXJjZTogVSwgaW5pdFZhbHVlOiBJKTogQXN5bmNFeHRyYUl0ZXJhYmxlPEhlbHBlckFzeW5jSXRlcmFibGU8VT4gfCBJPiB7XG4gIHJldHVybiBpbml0aWFsbHkuY2FsbChzb3VyY2UsIGluaXRWYWx1ZSkgYXMgQXN5bmNFeHRyYUl0ZXJhYmxlPEhlbHBlckFzeW5jSXRlcmFibGU8VT4gfCBJPjtcbn1cbmZ1bmN0aW9uIHdhaXRGb3JPZjxVIGV4dGVuZHMgUGFydGlhbEl0ZXJhYmxlPihzb3VyY2U6IFUsIGNiOiAoZG9uZTogKHZhbHVlOiB2b2lkIHwgUHJvbWlzZUxpa2U8dm9pZD4pID0+IHZvaWQpID0+IHZvaWQpOiBBc3luY0V4dHJhSXRlcmFibGU8SGVscGVyQXN5bmNJdGVyYWJsZTxVPj4ge1xuICByZXR1cm4gd2FpdEZvci5jYWxsKHNvdXJjZSwgY2IpIGFzIEFzeW5jRXh0cmFJdGVyYWJsZTxIZWxwZXJBc3luY0l0ZXJhYmxlPFU+Pjtcbn1cbmZ1bmN0aW9uIG11bHRpT2Y8VSBleHRlbmRzIFBhcnRpYWxJdGVyYWJsZT4oc291cmNlOiBVKTogQXN5bmNFeHRyYUl0ZXJhYmxlPEhlbHBlckFzeW5jSXRlcmFibGU8VT4+IHtcbiAgcmV0dXJuIG11bHRpLmNhbGwoc291cmNlKSBhcyBBc3luY0V4dHJhSXRlcmFibGU8SGVscGVyQXN5bmNJdGVyYWJsZTxVPj47XG59XG5mdW5jdGlvbiBjb25zdW1lT2Y8VSBleHRlbmRzIFBhcnRpYWxJdGVyYWJsZT4oc291cmNlOiBVLCBmPzogKHU6IEhlbHBlckFzeW5jSXRlcmFibGU8VT4pID0+IHZvaWQgfCBQcm9taXNlTGlrZTx2b2lkPik6IFByb21pc2U8dm9pZD4ge1xuICByZXR1cm4gY29uc3VtZS5jYWxsKHNvdXJjZSwgZik7XG59XG5leHBvcnQge1xuICBtYXBPZiBhcyBtYXAsXG4gIGZpbHRlck9mIGFzIGZpbHRlcixcbiAgdW5pcXVlT2YgYXMgdW5pcXVlLFxuICBpbml0aWFsbHlPZiBhcyBpbml0aWFsbHksXG4gIHdhaXRGb3JPZiBhcyB3YWl0Rm9yLFxuICBtdWx0aU9mIGFzIG11bHRpLFxuICBjb25zdW1lT2YgYXMgY29uc3VtZVxufTtcblxuZXhwb3J0IGZ1bmN0aW9uIGF1Z21lbnRHbG9iYWxBc3luY0dlbmVyYXRvcnMoKSB7XG4gIGxldCBnID0gKGFzeW5jIGZ1bmN0aW9uKiAoKSB7IH0pKCk7XG4gIHdoaWxlIChnKSB7XG4gICAgY29uc3QgZGVzYyA9IE9iamVjdC5nZXRPd25Qcm9wZXJ0eURlc2NyaXB0b3IoZywgU3ltYm9sLmFzeW5jSXRlcmF0b3IpO1xuICAgIGlmIChkZXNjKSB7XG4gICAgICBpdGVyYWJsZUhlbHBlcnMoZyk7XG4gICAgICBicmVhaztcbiAgICB9XG4gICAgZyA9IE9iamVjdC5nZXRQcm90b3R5cGVPZihnKTtcbiAgfVxuICBpZiAoIWcpIHtcbiAgICBjb25zb2xlLndhcm4oXCJGYWlsZWQgdG8gYXVnbWVudCB0aGUgcHJvdG90eXBlIG9mIGAoYXN5bmMgZnVuY3Rpb24qKCkpKClgXCIpO1xuICB9XG59XG5cbiIsICIvKiBJbnRlcm5hbCAobm90IGV4cG9ydGVkIGJ5IGFpLXVpLnRzKTogdGhlIHNvdXJjZSBjdXJyZW50bHkgXCJmZWVkaW5nXCIgYSBwcm9wZXJ0eSBvZiBhbiBvYmplY3QsIHRoYXQgaXMsIGFzc2lnbmluZ1xuICB2YWx1ZXMgdG8gaXQgb3ZlciB0aW1lLiBBIHNvdXJjZSBpcyBhbiBhc3luYyBpdGVyYWJsZSBvciBhIHByb21pc2UgYXNzaWduZWQgYXMgYW4gYXR0cmlidXRlLCBvciBhbiBhc3luYyBpdGVyYWJsZVxuICBwaXBlZCBpbnRvIGFuIGl0ZXJhYmxlIHByb3BlcnR5LlxuXG4gIE9ubHkgdXNlZCB3aGVuIHRoZSBgbGF0ZXN0QXNzaWdubWVudFdpbnNgIG9wdGlvbiBpcyBzZXQgKCM2NCkuIFRoZW4sIGFzc2lnbmluZyBhbnl0aGluZyB0byBhIHByb3BlcnR5IHN0b3BzIHRoZSBzb3VyY2VcbiAgY3VycmVudGx5IGZlZWRpbmcgaXQsIHNvIHRoZSBtb3N0IHJlY2VudCBhc3NpZ25tZW50IHdpbnMuIEFzc2lnbm1lbnRzIG1hZGUgYnkgYSBzb3VyY2UgaXRzZWxmIChhbmQgQUktVUkncyBvd25cbiAgaW50ZXJuYWwgYXNzaWdubWVudHMpIGFyZSBtYWRlIHdpdGhpbiBgYXNGZWVkKClgLCBhbmQgZG9uJ3Qgc3RvcCBhbnl0aGluZy5cbiovXG5cbmV4cG9ydCBpbnRlcmZhY2UgRmVlZCB7XG4gIHNvdXJjZTogdW5rbm93bjsgIC8vIFRoZSBhc3luYyBpdGVyYWJsZSBvciBwcm9taXNlXG4gIHN0b3AoKTogdm9pZDsgICAgIC8vIFN0b3AgaXQgYXNzaWduaW5nIHZhbHVlc1xufVxuXG5jb25zdCBmZWVkcyA9IG5ldyBXZWFrTWFwPG9iamVjdCwgTWFwPFByb3BlcnR5S2V5LCBGZWVkPj4oKTtcbmxldCBmZWVkaW5nID0gMDtcblxuLyogVHJ1ZSBpZiBhbiBhc3NpZ25tZW50IGlzIGJlaW5nIG1hZGUgYnkgYSBzb3VyY2UgKG9yIGJ5IEFJLVVJIGl0c2VsZiksIHJhdGhlciB0aGFuIGJ5IHRoZSB1c2VyICovXG5leHBvcnQgZnVuY3Rpb24gaXNGZWVkaW5nKCkge1xuICByZXR1cm4gZmVlZGluZyA+IDA7XG59XG5cbi8qIE1ha2UgYXNzaWdubWVudHMgYXMgYSBzb3VyY2UgKG9yIGludGVybmFsbHkpLCBzbyB0aGV5IGRvbid0IHN0b3AgdGhlIHNvdXJjZSBmZWVkaW5nIHRoZSBwcm9wZXJ0eSAqL1xuZXhwb3J0IGZ1bmN0aW9uIGFzRmVlZChmbjogKCkgPT4gdm9pZCkge1xuICBmZWVkaW5nICs9IDE7XG4gIHRyeSB7XG4gICAgZm4oKTtcbiAgfSBmaW5hbGx5IHtcbiAgICBmZWVkaW5nIC09IDE7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGN1cnJlbnRGZWVkKG9iajogb2JqZWN0LCBrOiBQcm9wZXJ0eUtleSkge1xuICByZXR1cm4gZmVlZHMuZ2V0KG9iaik/LmdldChrKTtcbn1cblxuLyogU3RvcCB0aGUgc291cmNlIGN1cnJlbnRseSBmZWVkaW5nIG9ialtrXSwgaWYgYW55ICovXG5leHBvcnQgZnVuY3Rpb24gc3RvcEZlZWQob2JqOiBvYmplY3QsIGs6IFByb3BlcnR5S2V5KSB7XG4gIGNvbnN0IG1hcCA9IGZlZWRzLmdldChvYmopO1xuICBjb25zdCBmZWVkID0gbWFwPy5nZXQoayk7XG4gIGlmIChmZWVkKSB7XG4gICAgbWFwIS5kZWxldGUoayk7XG4gICAgZmVlZC5zdG9wKCk7XG4gIH1cbn1cblxuLyogYGZlZWRgIGlzIG5vdyB0aGUgc291cmNlIGZlZWRpbmcgb2JqW2tdLiBBbnkgb3RoZXIgc291cmNlIGlzIHN0b3BwZWQgKi9cbmV4cG9ydCBmdW5jdGlvbiBzdGFydEZlZWQob2JqOiBvYmplY3QsIGs6IFByb3BlcnR5S2V5LCBmZWVkOiBGZWVkKSB7XG4gIHN0b3BGZWVkKG9iaiwgayk7XG4gIGxldCBtYXAgPSBmZWVkcy5nZXQob2JqKTtcbiAgaWYgKCFtYXApIGZlZWRzLnNldChvYmosIG1hcCA9IG5ldyBNYXAoKSk7XG4gIG1hcC5zZXQoaywgZmVlZCk7XG59XG5cbi8qIGBmZWVkYCBoYXMgZmluaXNoZWQsIHNvIGZvcmdldCBpdCAodW5sZXNzIGFub3RoZXIgc291cmNlIGhhcyBhbHJlYWR5IHJlcGxhY2VkIGl0KSAqL1xuZXhwb3J0IGZ1bmN0aW9uIGVuZEZlZWQob2JqOiBvYmplY3QsIGs6IFByb3BlcnR5S2V5LCBmZWVkOiBGZWVkKSB7XG4gIGNvbnN0IG1hcCA9IGZlZWRzLmdldChvYmopO1xuICBpZiAobWFwPy5nZXQoaykgPT09IGZlZWQpXG4gICAgbWFwLmRlbGV0ZShrKTtcbn1cbiIsICIvKiBUZXN0cyBmb3IgRE9NIG5vZGVzIHRoYXQgZG9uJ3QgZGVwZW5kIG9uIHRoZSBnbG9iYWwgYE5vZGVgIG9yIGBFbGVtZW50YCBjb25zdHJ1Y3RvcnMsIHNvIHRoYXQgbm9kZXNcbiAgY3JlYXRlZCBieSBhbm90aGVyIHdpbmRvdyAoc3VjaCBhcyBhbiBpZnJhbWUsIG9yIGFub3RoZXIganNkb20gaW5zdGFuY2UpIGFyZSByZWNvZ25pc2VkLCBhcyBhcmVcbiAgbm9kZXMgaW4gZW52aXJvbm1lbnRzIHdoZXJlIHRob3NlIGdsb2JhbHMgZG9uJ3QgZXhpc3QuICovXG5cbmV4cG9ydCBjb25zdCBYSFRNTF9OUyA9ICdodHRwOi8vd3d3LnczLm9yZy8xOTk5L3hodG1sJztcblxuZXhwb3J0IGZ1bmN0aW9uIGlzTm9kZSh4OiBhbnkpOiB4IGlzIE5vZGUge1xuICByZXR1cm4geCAhPT0gbnVsbCAmJiB0eXBlb2YgeCA9PT0gJ29iamVjdCdcbiAgICAmJiB0eXBlb2YgeC5ub2RlVHlwZSA9PT0gJ251bWJlcicgJiYgdHlwZW9mIHgubm9kZU5hbWUgPT09ICdzdHJpbmcnICYmIHR5cGVvZiB4LmNsb25lTm9kZSA9PT0gJ2Z1bmN0aW9uJztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGlzRWxlbWVudCh4OiBhbnkpOiB4IGlzIEVsZW1lbnQge1xuICByZXR1cm4gaXNOb2RlKHgpICYmIHgubm9kZVR5cGUgPT09IDEgLyogTm9kZS5FTEVNRU5UX05PREUgKi87XG59XG5cbi8qIEVxdWl2YWxlbnQgdG8gYHggaW5zdGFuY2VvZiBIVE1MRWxlbWVudGAgaW4gdGhlIGVsZW1lbnQncyBvd24gd2luZG93ICovXG5leHBvcnQgZnVuY3Rpb24gaXNIVE1MRWxlbWVudCh4OiBhbnkpOiB4IGlzIEhUTUxFbGVtZW50IHtcbiAgcmV0dXJuIGlzRWxlbWVudCh4KSAmJiB4Lm5hbWVzcGFjZVVSSSA9PT0gWEhUTUxfTlM7XG59XG4iLCAiaW1wb3J0IHsgREVCVUcsIGNvbnNvbGUsIHRpbWVPdXRXYXJuIH0gZnJvbSAnLi9kZWJ1Zy5qcyc7XG5pbXBvcnQgeyBpc1Byb21pc2VMaWtlIH0gZnJvbSAnLi9kZWZlcnJlZC5qcyc7XG5pbXBvcnQgeyBpc05vZGUsIGlzRWxlbWVudCB9IGZyb20gJy4vZG9tLmpzJztcbmltcG9ydCB7IGl0ZXJhYmxlSGVscGVycywgbWVyZ2UsIEFzeW5jRXh0cmFJdGVyYWJsZSwgcXVldWVJdGVyYXRhYmxlSXRlcmF0b3IgfSBmcm9tIFwiLi9pdGVyYXRvcnMuanNcIjtcblxuLypcbiAgYHdoZW4oLi4uLilgIGlzIGJvdGggYW4gQXN5bmNJdGVyYWJsZSBvZiB0aGUgZXZlbnRzIGl0IGNhbiBnZW5lcmF0ZSBieSBvYnNlcnZhdGlvbixcbiAgYW5kIGEgZnVuY3Rpb24gdGhhdCBjYW4gbWFwIHRob3NlIGV2ZW50cyB0byBhIHNwZWNpZmllZCB0eXBlLCBlZzpcblxuICB0aGlzLndoZW4oJ2tleXVwOiNlbGVtZXQnKSA9PiBBc3luY0l0ZXJhYmxlPEtleWJvYXJkRXZlbnQ+XG4gIHRoaXMud2hlbignI2VsZW1ldCcpKGUgPT4gZS50YXJnZXQpID0+IEFzeW5jSXRlcmFibGU8RXZlbnRUYXJnZXQ+XG4qL1xuLy8gVmFyYXJncyB0eXBlIHBhc3NlZCB0byBcIndoZW5cIlxudHlwZSBXaGVuUGFyYW1ldGVyPElEUyBleHRlbmRzIHN0cmluZyA9IHN0cmluZz4gPSBWYWxpZFdoZW5TZWxlY3RvcjxJRFM+XG4gIHwgRWxlbWVudCAvKiBJbXBsaWVzIFwiY2hhbmdlXCIgZXZlbnQgKi9cbiAgfCBQcm9taXNlPGFueT4gLyogSnVzdCBnZXRzIHdyYXBwZWQgaW4gYSBzaW5nbGUgYHlpZWxkYCAqL1xuICB8IEFzeW5jSXRlcmFibGU8YW55PlxuICB8IFBhcnRpYWw8QXN5bmNFeHRyYUl0ZXJhYmxlPGFueT4+IC8qIEFuIGl0ZXJhYmxlIHByb3BlcnR5LCB3aG9zZSB0eXBlIG1hcmtzIGl0cyBhc3luYyBpdGVyYXRvciBhcyBvcHRpb25hbCAoIzc0KSAqL1xuXG5leHBvcnQgdHlwZSBXaGVuUGFyYW1ldGVyczxJRFMgZXh0ZW5kcyBzdHJpbmcgPSBzdHJpbmc+ID0gUmVhZG9ubHlBcnJheTxXaGVuUGFyYW1ldGVyPElEUz4+XG5cbi8vIFRoZSBJdGVyYXRlZCB0eXBlIGdlbmVyYXRlZCBieSBcIndoZW5cIiwgYmFzZWQgb24gdGhlIHBhcmFtZXRlcnNcbi8vIFRoZSB2YWx1ZSB0eXBlIG9mIGFuIGl0ZXJhYmxlIHByb3BlcnR5IChzZWUgSXRlcmFibGVUeXBlIGluIGl0ZXJhdG9ycy50cyksIHdoaWNoIGlzbid0IGFuIEFzeW5jSXRlcmFibGUgdG8gVFNcbnR5cGUgSXRlcmFibGVQcm9wZXJ0eVR5cGU8UT4gPSBRIGV4dGVuZHMgQXN5bmNJdGVyYWJsZTxhbnk+IHwgc3RyaW5nIHwgRWxlbWVudCB8IFByb21pc2VMaWtlPGFueT4gPyBuZXZlclxuICA6IFEgZXh0ZW5kcyBQYXJ0aWFsPEFzeW5jRXh0cmFJdGVyYWJsZTxpbmZlciBWPj4gPyB1bmtub3duIGV4dGVuZHMgViA/IG5ldmVyIDogVlxuICA6IG5ldmVyXG5cbnR5cGUgV2hlbkl0ZXJhdGVkVHlwZTxTIGV4dGVuZHMgV2hlblBhcmFtZXRlcnM+ID1cbiAgKEV4dHJhY3Q8U1tudW1iZXJdLCBBc3luY0l0ZXJhYmxlPGFueT4+IGV4dGVuZHMgQXN5bmNJdGVyYWJsZTxpbmZlciBJPiA/IHVua25vd24gZXh0ZW5kcyBJID8gbmV2ZXIgOiBJIDogbmV2ZXIpXG4gIHwgSXRlcmFibGVQcm9wZXJ0eVR5cGU8U1tudW1iZXJdPlxuICB8IEV4dHJhY3RFdmVudHM8RXh0cmFjdDxTW251bWJlcl0sIHN0cmluZz4+XG4gIHwgKEV4dHJhY3Q8U1tudW1iZXJdLCBFbGVtZW50PiBleHRlbmRzIG5ldmVyID8gbmV2ZXIgOiBFdmVudClcblxudHlwZSBNYXBwYWJsZUl0ZXJhYmxlPEEgZXh0ZW5kcyBBc3luY0l0ZXJhYmxlPGFueT4+ID1cbiAgQSBleHRlbmRzIEFzeW5jSXRlcmFibGU8aW5mZXIgVD4gP1xuICBBICYgQXN5bmNFeHRyYUl0ZXJhYmxlPFQ+ICZcbiAgKDxSPihtYXBwZXI6ICh2YWx1ZTogQSBleHRlbmRzIEFzeW5jSXRlcmFibGU8aW5mZXIgVD4gPyBUIDogbmV2ZXIpID0+IFIpID0+IChBc3luY0V4dHJhSXRlcmFibGU8QXdhaXRlZDxSPj4pKVxuICA6IG5ldmVyXG5cbi8vIFRoZSBleHRlbmRlZCBpdGVyYXRvciB0aGF0IHN1cHBvcnRzIGFzeW5jIGl0ZXJhdG9yIG1hcHBpbmcsIGNoYWluaW5nLCBldGNcbmV4cG9ydCB0eXBlIFdoZW5SZXR1cm48UyBleHRlbmRzIFdoZW5QYXJhbWV0ZXJzPiA9XG4gIE1hcHBhYmxlSXRlcmFibGU8XG4gICAgQXN5bmNFeHRyYUl0ZXJhYmxlPFxuICAgICAgV2hlbkl0ZXJhdGVkVHlwZTxTPj4+XG5cbnR5cGUgRW1wdHlPYmplY3QgPSBSZWNvcmQ8c3RyaW5nIHwgc3ltYm9sIHwgbnVtYmVyLCBuZXZlcj5cblxuaW50ZXJmYWNlIFNwZWNpYWxXaGVuRXZlbnRzIHtcbiAgXCJAc3RhcnRcIjogRW1wdHlPYmplY3QsICAvLyBBbHdheXMgZmlyZXMgd2hlbiByZWZlcmVuY2VkXG4gIFwiQHJlYWR5XCI6IEVtcHR5T2JqZWN0ICAgLy8gRmlyZXMgd2hlbiBhbGwgRWxlbWVudCBzcGVjaWZpZWQgc291cmNlcyBhcmUgbW91bnRlZCBpbiB0aGUgRE9NXG59XG5cbmV4cG9ydCBjb25zdCBSZWFkeSA9IE9iamVjdC5mcmVlemUoe30pO1xuXG5pbnRlcmZhY2UgV2hlbkV2ZW50cyBleHRlbmRzIEdsb2JhbEV2ZW50SGFuZGxlcnNFdmVudE1hcCwgU3BlY2lhbFdoZW5FdmVudHMgeyB9XG50eXBlIEV2ZW50TmFtZUxpc3Q8VCBleHRlbmRzIHN0cmluZz4gPSBUIGV4dGVuZHMga2V5b2YgV2hlbkV2ZW50c1xuICA/IFRcbiAgOiBUIGV4dGVuZHMgYCR7aW5mZXIgUyBleHRlbmRzIGtleW9mIFdoZW5FdmVudHN9LCR7aW5mZXIgUn1gXG4gID8gRXZlbnROYW1lTGlzdDxSPiBleHRlbmRzIG5ldmVyID8gbmV2ZXIgOiBgJHtTfSwke0V2ZW50TmFtZUxpc3Q8Uj59YFxuICA6IG5ldmVyXG5cbnR5cGUgRXZlbnROYW1lVW5pb248VCBleHRlbmRzIHN0cmluZz4gPSBUIGV4dGVuZHMga2V5b2YgV2hlbkV2ZW50c1xuICA/IFRcbiAgOiBUIGV4dGVuZHMgYCR7aW5mZXIgUyBleHRlbmRzIGtleW9mIFdoZW5FdmVudHN9LCR7aW5mZXIgUn1gXG4gID8gRXZlbnROYW1lTGlzdDxSPiBleHRlbmRzIG5ldmVyID8gbmV2ZXIgOiBTIHwgRXZlbnROYW1lTGlzdDxSPlxuICA6IG5ldmVyXG5cblxudHlwZSBFdmVudEF0dHJpYnV0ZSA9IGAke2tleW9mIEdsb2JhbEV2ZW50SGFuZGxlcnNFdmVudE1hcH1gXG4vLyBOb3RlOiB0aGlzIHNsb3dzIGRvd24gdHlwZXNjcmlwdC4gU2ltcGx5IGRlZmluaW5nIGBDU1NJZGVudGlmaWVyID0gc3RyaW5nYCBpcyBxdWlja2VyLCBidXQgcHJldmVudHMgd2hlbiB2YWxpZGF0aW5nIHN1Yi1JRFNzIG9yIHNlbGVjdG9yIGZvcm1hdHRpbmdcbnR5cGUgQ1NTSWRlbnRpZmllcjxJRFMgZXh0ZW5kcyBzdHJpbmcgPSBzdHJpbmc+ID0gYCMke0lEU31gIHwgYCMke0lEU30+YCB8IGAuJHtzdHJpbmd9YCB8IGBbJHtzdHJpbmd9XWBcblxuLyogVmFsaWRXaGVuU2VsZWN0b3JzIGFyZTpcbiAgICBAc3RhcnRcbiAgICBAcmVhZHlcbiAgICBldmVudDpzZWxlY3RvclxuICAgIGV2ZW50ICAgICAgICAgICBcInRoaXNcIiBlbGVtZW50LCBldmVudCB0eXBlPSdldmVudCdcbiAgICBzZWxlY3RvciAgICAgICAgc3BlY2lmaWNlZCBzZWxlY3RvcnMsIGltcGxpZXMgXCJjaGFuZ2VcIiBldmVudFxuKi9cblxuZXhwb3J0IHR5cGUgVmFsaWRXaGVuU2VsZWN0b3I8SURTIGV4dGVuZHMgc3RyaW5nID0gc3RyaW5nPiA9IGAke2tleW9mIFNwZWNpYWxXaGVuRXZlbnRzfWBcbiAgfCBgJHtFdmVudEF0dHJpYnV0ZX06JHtDU1NJZGVudGlmaWVyPElEUz59YFxuICB8IEV2ZW50QXR0cmlidXRlXG4gIHwgQ1NTSWRlbnRpZmllcjxJRFM+XG5cbnR5cGUgSXNWYWxpZFdoZW5TZWxlY3RvcjxTPiA9IFMgZXh0ZW5kcyBWYWxpZFdoZW5TZWxlY3RvciA/IFMgOiBuZXZlclxuXG50eXBlIEV4dHJhY3RFdmVudE5hbWVzPFM+XG4gID0gUyBleHRlbmRzIGtleW9mIFNwZWNpYWxXaGVuRXZlbnRzID8gU1xuICA6IFMgZXh0ZW5kcyBgJHtpbmZlciBWfToke0NTU0lkZW50aWZpZXJ9YCA/IEV2ZW50TmFtZVVuaW9uPFY+IGV4dGVuZHMgbmV2ZXIgPyBuZXZlciA6IEV2ZW50TmFtZVVuaW9uPFY+XG4gIDogUyBleHRlbmRzIGtleW9mIFdoZW5FdmVudHMgPyBFdmVudE5hbWVVbmlvbjxTPiBleHRlbmRzIG5ldmVyID8gbmV2ZXIgOiBFdmVudE5hbWVVbmlvbjxTPlxuICA6IFMgZXh0ZW5kcyBDU1NJZGVudGlmaWVyID8gJ2NoYW5nZSdcbiAgOiBuZXZlclxuXG50eXBlIEV4dHJhY3RFdmVudHM8Uz4gPSBXaGVuRXZlbnRzW0V4dHJhY3RFdmVudE5hbWVzPFM+XVxuXG4vKiogd2hlbiAqKi9cbmludGVyZmFjZSBFdmVudE9ic2VydmF0aW9uPEV2ZW50TmFtZSBleHRlbmRzIGtleW9mIEdsb2JhbEV2ZW50SGFuZGxlcnNFdmVudE1hcD4ge1xuICBwdXNoOiAoZXY6IEdsb2JhbEV2ZW50SGFuZGxlcnNFdmVudE1hcFtFdmVudE5hbWVdKSA9PiB2b2lkO1xuICB0ZXJtaW5hdGU6IChleDogRXJyb3IpID0+IHZvaWQ7XG4gIGNvbnRhaW5lclJlZjogV2Vha1JlZjxFbGVtZW50PlxuICBzZWxlY3Rvcjogc3RyaW5nIHwgbnVsbDtcbiAgaW5jbHVkZUNoaWxkcmVuOiBib29sZWFuO1xufVxuXG4vLyBLZXllZCBieSBkb2N1bWVudCwgdGhlbiBldmVudCBuYW1lLCB0aGVuIGNvbnRhaW5lci4gVGhlIGNvbnRhaW5lcnMgYXJlIHdlYWtseSBoZWxkIHNvIHRoYXQgYW4gZWxlbWVudCB0aGF0XG4vLyB1c2VkIGB3aGVuKC4uLilgIGNhbiBiZSBnYXJiYWdlIGNvbGxlY3RlZCBvbmNlIGl0IGlzIHJlbW92ZWQgZnJvbSB0aGUgRE9NLlxuY29uc3QgZXZlbnRPYnNlcnZhdGlvbnMgPSBuZXcgV2Vha01hcDxEb2N1bWVudEZyYWdtZW50IHwgRG9jdW1lbnQsIE1hcDxrZXlvZiBXaGVuRXZlbnRzLCBXZWFrTWFwPEVsZW1lbnQgfCBEb2N1bWVudEZyYWdtZW50IHwgRG9jdW1lbnQsIFNldDxFdmVudE9ic2VydmF0aW9uPGtleW9mIEdsb2JhbEV2ZW50SGFuZGxlcnNFdmVudE1hcD4+Pj4+KCk7XG5cbmZ1bmN0aW9uIGRvY0V2ZW50SGFuZGxlcjxFdmVudE5hbWUgZXh0ZW5kcyBrZXlvZiBHbG9iYWxFdmVudEhhbmRsZXJzRXZlbnRNYXA+KHRoaXM6IERvY3VtZW50RnJhZ21lbnQgfCBEb2N1bWVudCwgZXY6IEdsb2JhbEV2ZW50SGFuZGxlcnNFdmVudE1hcFtFdmVudE5hbWVdKSB7XG4gIGlmICghZXZlbnRPYnNlcnZhdGlvbnMuaGFzKHRoaXMpKVxuICAgIGV2ZW50T2JzZXJ2YXRpb25zLnNldCh0aGlzLCBuZXcgTWFwKCkpO1xuXG4gIGNvbnN0IG9ic2VydmF0aW9ucyA9IGV2ZW50T2JzZXJ2YXRpb25zLmdldCh0aGlzKSEuZ2V0KGV2LnR5cGUgYXMga2V5b2YgR2xvYmFsRXZlbnRIYW5kbGVyc0V2ZW50TWFwKTtcbiAgaWYgKG9ic2VydmF0aW9ucykge1xuICAgIGxldCB0YXJnZXQgPSBldi50YXJnZXQ7XG4gICAgd2hpbGUgKGlzTm9kZSh0YXJnZXQpKSB7XG4gICAgICBjb25zdCBjb250YWluZXJPYnNlcnZhdGlvbnMgPSBvYnNlcnZhdGlvbnMuZ2V0KHRhcmdldCBhcyBFbGVtZW50KTtcbiAgICAgIGlmIChjb250YWluZXJPYnNlcnZhdGlvbnMpIHtcbiAgICAgICAgZm9yIChjb25zdCBvIG9mIGNvbnRhaW5lck9ic2VydmF0aW9ucykge1xuICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICBjb25zdCB7IHB1c2gsIHRlcm1pbmF0ZSwgY29udGFpbmVyUmVmLCBzZWxlY3RvciwgaW5jbHVkZUNoaWxkcmVuIH0gPSBvO1xuICAgICAgICAgICAgY29uc3QgY29udGFpbmVyID0gY29udGFpbmVyUmVmLmRlcmVmKCk7XG4gICAgICAgICAgICBpZiAoIWNvbnRhaW5lciB8fCAhY29udGFpbmVyLmlzQ29ubmVjdGVkKSB7XG4gICAgICAgICAgICAgIGNvbnN0IG1zZyA9IFwiQ29udGFpbmVyIGAjXCIgKyBjb250YWluZXI/LmlkICsgXCI+XCIgKyAoc2VsZWN0b3IgfHwgJycpICsgXCJgIHJlbW92ZWQgZnJvbSBET00uIFJlbW92aW5nIHN1YnNjcmlwdGlvblwiO1xuICAgICAgICAgICAgICBjb250YWluZXJPYnNlcnZhdGlvbnMuZGVsZXRlKG8pO1xuICAgICAgICAgICAgICB0ZXJtaW5hdGUobmV3IEVycm9yKG1zZykpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgaWYgKHNlbGVjdG9yKSB7XG4gICAgICAgICAgICAgICAgLy8gUHVzaCBvbmNlIGZvciBlYWNoIGVsZW1lbnQgbWF0Y2hpbmcgdGhlIHNlbGVjdG9yIHRoYXQgaXMgKG9yLCBpZiBpbmNsdWRlQ2hpbGRyZW4sIGNvbnRhaW5zKVxuICAgICAgICAgICAgICAgIC8vIHRoZSBldmVudCB0YXJnZXQgYW5kIGlzIGEgZGVzY2VuZGFudCBvZiB0aGUgY29udGFpbmVyLiBUaGlzIGlzIHRoZSBzYW1lIHNldCBvZiBlbGVtZW50cyBhc1xuICAgICAgICAgICAgICAgIC8vIGNvbnRhaW5lci5xdWVyeVNlbGVjdG9yQWxsKHNlbGVjdG9yKSBmaWx0ZXJlZCBieSB0aG9zZSBjb25kaXRpb25zLCBidXQgZm91bmQgYnkgd2Fsa2luZyBmcm9tXG4gICAgICAgICAgICAgICAgLy8gdGhlIHRhcmdldCB1cCB0byB0aGUgY29udGFpbmVyIChleGNsdXNpdmUpLCByYXRoZXIgdGhhbiBzZWFyY2hpbmcgdGhlIHdob2xlIGNvbnRhaW5lci5cbiAgICAgICAgICAgICAgICAvLyBOb3RlOiBzZWxlY3RvcnMgYXJlIG5ldmVyIHJlbGF0aXZlIHRvIHRoZSBjb250YWluZXIgKGVnLiBgOnNjb3BlYCksIGFzIHdoZW4oKSByZWplY3RzIHRoZW1cbiAgICAgICAgICAgICAgICBsZXQgbWF0Y2hlcyA9IDA7XG4gICAgICAgICAgICAgICAgbGV0IG4gPSBldi50YXJnZXQgYXMgTm9kZSB8IG51bGw7XG4gICAgICAgICAgICAgICAgZm9yICg7IG4gJiYgbiAhPT0gY29udGFpbmVyOyBuID0gbi5wYXJlbnROb2RlKSB7XG4gICAgICAgICAgICAgICAgICBpZiAobi5ub2RlVHlwZSA9PT0gMSAvKiBFTEVNRU5UX05PREUgKi8gJiYgKGluY2x1ZGVDaGlsZHJlbiB8fCBuID09PSBldi50YXJnZXQpICYmIChuIGFzIEVsZW1lbnQpLm1hdGNoZXMoc2VsZWN0b3IpKVxuICAgICAgICAgICAgICAgICAgICBtYXRjaGVzICs9IDE7XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGlmIChuID09PSBjb250YWluZXIpIHtcbiAgICAgICAgICAgICAgICAgIHdoaWxlIChtYXRjaGVzLS0pXG4gICAgICAgICAgICAgICAgICAgIHB1c2goZXYpO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICBpZiAoaW5jbHVkZUNoaWxkcmVuID8gY29udGFpbmVyLmNvbnRhaW5zKGV2LnRhcmdldCBhcyBOb2RlKSA6IGV2LnRhcmdldCA9PT0gY29udGFpbmVyKVxuICAgICAgICAgICAgICAgICAgcHVzaChldilcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH0gY2F0Y2ggKGV4KSB7XG4gICAgICAgICAgICBjb25zb2xlLndhcm4oJ2RvY0V2ZW50SGFuZGxlcicsIGV4KTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgaWYgKCFjb250YWluZXJPYnNlcnZhdGlvbnMuc2l6ZSlcbiAgICAgICAgICBvYnNlcnZhdGlvbnMuZGVsZXRlKHRhcmdldCBhcyBFbGVtZW50KTtcbiAgICAgIH1cblxuICAgICAgaWYgKHRhcmdldCA9PT0gdGhpcykgYnJlYWs7XG4gICAgICB0YXJnZXQgPSB0YXJnZXQucGFyZW50Tm9kZTtcbiAgICB9XG4gIH1cbn1cblxuZnVuY3Rpb24gaXNDU1NTZWxlY3RvcihzOiBzdHJpbmcpOiBzIGlzIENTU0lkZW50aWZpZXIge1xuICByZXR1cm4gQm9vbGVhbihzICYmIChzLnN0YXJ0c1dpdGgoJyMnKSB8fCBzLnN0YXJ0c1dpdGgoJy4nKSB8fCAocy5zdGFydHNXaXRoKCdbJykgJiYgcy5lbmRzV2l0aCgnXScpKSkpO1xufVxuXG5mdW5jdGlvbiBjaGlsZGxlc3M8VCBleHRlbmRzIHN0cmluZyB8IG51bGw+KHNlbDogVCk6IFQgZXh0ZW5kcyBudWxsID8geyBpbmNsdWRlQ2hpbGRyZW46IHRydWUsIHNlbGVjdG9yOiBudWxsIH0gOiB7IGluY2x1ZGVDaGlsZHJlbjogYm9vbGVhbiwgc2VsZWN0b3I6IFQgfSB7XG4gIGNvbnN0IGluY2x1ZGVDaGlsZHJlbiA9ICFzZWwgfHwgIXNlbC5lbmRzV2l0aCgnPicpXG4gIHJldHVybiB7IGluY2x1ZGVDaGlsZHJlbiwgc2VsZWN0b3I6IGluY2x1ZGVDaGlsZHJlbiA/IHNlbCA6IHNlbC5zbGljZSgwLCAtMSkgfSBhcyBhbnk7XG59XG5cbmZ1bmN0aW9uIHBhcnNlV2hlblNlbGVjdG9yPEV2ZW50TmFtZSBleHRlbmRzIHN0cmluZz4od2hhdDogSXNWYWxpZFdoZW5TZWxlY3RvcjxFdmVudE5hbWU+KTogdW5kZWZpbmVkIHwgW1JldHVyblR5cGU8dHlwZW9mIGNoaWxkbGVzcz4sIGtleW9mIEdsb2JhbEV2ZW50SGFuZGxlcnNFdmVudE1hcF0ge1xuICBjb25zdCBwYXJ0cyA9IHdoYXQuc3BsaXQoJzonKTtcbiAgaWYgKHBhcnRzLmxlbmd0aCA9PT0gMSkge1xuICAgIGlmIChpc0NTU1NlbGVjdG9yKHBhcnRzWzBdKSlcbiAgICAgIHJldHVybiBbY2hpbGRsZXNzKHBhcnRzWzBdKSwgXCJjaGFuZ2VcIl07XG4gICAgcmV0dXJuIFt7IGluY2x1ZGVDaGlsZHJlbjogdHJ1ZSwgc2VsZWN0b3I6IG51bGwgfSwgcGFydHNbMF0gYXMga2V5b2YgR2xvYmFsRXZlbnRIYW5kbGVyc0V2ZW50TWFwXTtcbiAgfVxuICBpZiAocGFydHMubGVuZ3RoID09PSAyKSB7XG4gICAgaWYgKGlzQ1NTU2VsZWN0b3IocGFydHNbMV0pICYmICFpc0NTU1NlbGVjdG9yKHBhcnRzWzBdKSlcbiAgICAgIHJldHVybiBbY2hpbGRsZXNzKHBhcnRzWzFdKSwgcGFydHNbMF0gYXMga2V5b2YgR2xvYmFsRXZlbnRIYW5kbGVyc0V2ZW50TWFwXVxuICB9XG4gIHJldHVybiB1bmRlZmluZWQ7XG59XG5cbmZ1bmN0aW9uIGRvVGhyb3cobWVzc2FnZTogc3RyaW5nKTogbmV2ZXIge1xuICB0aHJvdyBuZXcgRXJyb3IobWVzc2FnZSk7XG59XG5cbmZ1bmN0aW9uIHdoZW5FdmVudDxFdmVudE5hbWUgZXh0ZW5kcyBzdHJpbmc+KGNvbnRhaW5lcjogRWxlbWVudCwgd2hhdDogSXNWYWxpZFdoZW5TZWxlY3RvcjxFdmVudE5hbWU+LCB0cmFja2VyPzogV2hlblJlbW92YWxUcmFja2VyLCBvd25lcjogRWxlbWVudCA9IGNvbnRhaW5lcikge1xuICAvLyBUaGUgZXZlbnQgc291cmNlIGVuZHMgd2hlbiB0aGUgb2JzZXJ2ZWQgZWxlbWVudCwgb3IgdGhlIGVsZW1lbnQgd2hvc2UgYHdoZW4oKWAgY3JlYXRlZCBpdCwgaXMgcmVtb3ZlZFxuICBjb25zdCBzdG9wV2l0aCA9IG93bmVyID09PSBjb250YWluZXIgPyBbY29udGFpbmVyXSA6IFtjb250YWluZXIsIG93bmVyXTtcbiAgY29uc3QgW3sgaW5jbHVkZUNoaWxkcmVuLCBzZWxlY3RvciB9LCBldmVudE5hbWVdID0gcGFyc2VXaGVuU2VsZWN0b3Iod2hhdCkgPz8gZG9UaHJvdyhcIkludmFsaWQgV2hlblNlbGVjdG9yOiBcIiArIHdoYXQpO1xuXG4gIGlmICghZXZlbnRPYnNlcnZhdGlvbnMuaGFzKGNvbnRhaW5lci5vd25lckRvY3VtZW50KSlcbiAgICBldmVudE9ic2VydmF0aW9ucy5zZXQoY29udGFpbmVyLm93bmVyRG9jdW1lbnQsIG5ldyBNYXAoKSk7XG5cbiAgaWYgKCFldmVudE9ic2VydmF0aW9ucy5nZXQoY29udGFpbmVyLm93bmVyRG9jdW1lbnQpIS5oYXMoZXZlbnROYW1lKSkge1xuICAgIGNvbnRhaW5lci5vd25lckRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoZXZlbnROYW1lLCBkb2NFdmVudEhhbmRsZXIsIHtcbiAgICAgIHBhc3NpdmU6IHRydWUsXG4gICAgICBjYXB0dXJlOiB0cnVlXG4gICAgfSk7XG4gICAgZXZlbnRPYnNlcnZhdGlvbnMuZ2V0KGNvbnRhaW5lci5vd25lckRvY3VtZW50KSEuc2V0KGV2ZW50TmFtZSwgbmV3IFdlYWtNYXAoKSk7XG4gIH1cblxuICBjb25zdCBvYnNlcnZhdGlvbnMgPSBldmVudE9ic2VydmF0aW9ucy5nZXQoY29udGFpbmVyLm93bmVyRG9jdW1lbnQpIS5nZXQoZXZlbnROYW1lKSE7XG4gIC8vIFdoZW4gdGhlIGNvbnN1bWVyKHMpIHN0b3AsIHJlbW92ZSB0aGlzIG9ic2VydmF0aW9uLCBhbmQgdGhlIGNvbnRhaW5lcidzIGVudHJ5IG9uY2UgaXQgaGFzIG5vbmUuXG4gIC8vIFRoZSBjb250YWluZXIncyBTZXQgaXMgbG9va2VkIHVwIGF0IHRoZSB0aW1lLCBub3QgY2FwdHVyZWQgaGVyZSwgYXMgYW4gZW1wdHkgU2V0IG1heSBoYXZlIGJlZW4gcmVtb3ZlZFxuICAvLyBhbmQgcmVwbGFjZWQgaW4gdGhlIG1lYW50aW1lLlxuICBjb25zdCBxdWV1ZSA9IHF1ZXVlSXRlcmF0YWJsZUl0ZXJhdG9yPEdsb2JhbEV2ZW50SGFuZGxlcnNFdmVudE1hcFtrZXlvZiBHbG9iYWxFdmVudEhhbmRsZXJzRXZlbnRNYXBdPigoKSA9PiB7XG4gICAgdHJhY2tlcj8ub25SZW1vdmFsKHN0b3BXaXRoLCBkZXRhaWxzKTtcbiAgICBjb25zdCBjb250YWluZXJPYnNlcnZhdGlvbnMgPSBvYnNlcnZhdGlvbnMuZ2V0KGNvbnRhaW5lcik7XG4gICAgaWYgKGNvbnRhaW5lck9ic2VydmF0aW9ucz8uZGVsZXRlKGRldGFpbHMpICYmICFjb250YWluZXJPYnNlcnZhdGlvbnMuc2l6ZSlcbiAgICAgIG9ic2VydmF0aW9ucy5kZWxldGUoY29udGFpbmVyKTtcbiAgfSk7XG4gIGNvbnN0IGRldGFpbHM6IEV2ZW50T2JzZXJ2YXRpb248a2V5b2YgR2xvYmFsRXZlbnRIYW5kbGVyc0V2ZW50TWFwPiA9IHtcbiAgICBwdXNoOiBxdWV1ZS5wdXNoLFxuICAgIHRlcm1pbmF0ZShleDogRXJyb3IpIHsgcXVldWUucmV0dXJuPy4oZXgpIH0sXG4gICAgY29udGFpbmVyUmVmOiBuZXcgV2Vha1JlZihjb250YWluZXIpLFxuICAgIGluY2x1ZGVDaGlsZHJlbixcbiAgICBzZWxlY3RvclxuICB9O1xuXG4gIC8vIEVuZCB0aGUgcXVldWUgKGFuZCBzbyBpdHMgY29uc3VtZXJzKSB3aGVuIHRoZSBjb250YWluZXIgaXMgcmVtb3ZlZCBmcm9tIHRoZSBkb2N1bWVudCwgcmF0aGVyIHRoYW4gd2hlbiB0aGUgbmV4dFxuICAvLyBldmVudCBvZiB0aGlzIHR5cGUgaGFwcGVucyAoIzc0KVxuICBpZiAodHJhY2tlcikge1xuICAgIGlmIChzdG9wV2l0aC5zb21lKGUgPT4gdHJhY2tlci5oYXMoZSkpKSB7XG4gICAgICBxdWV1ZS5yZXR1cm4/LigpO1xuICAgICAgcmV0dXJuIHF1ZXVlLm11bHRpKCk7XG4gICAgfVxuICAgIHRyYWNrZXIub25SZW1vdmFsKHN0b3BXaXRoLCBkZXRhaWxzLCAoKSA9PiB7IHF1ZXVlLnJldHVybj8uKCkgfSk7XG4gIH1cblxuICBjb250YWluZXJBbmRTZWxlY3RvcnNNb3VudGVkKGNvbnRhaW5lciwgc2VsZWN0b3IgPyBbc2VsZWN0b3JdIDogdW5kZWZpbmVkKVxuICAgIC50aGVuKF8gPT4ge1xuICAgICAgLy8gRG9uJ3Qgc3RhcnQgb2JzZXJ2aW5nIGlmIHRoZSBjb25zdW1lcihzKSBzdG9wcGVkIHdoaWxlIHdhaXRpbmcgZm9yIHRoZSBjb250YWluZXIgdG8gYmUgbW91bnRlZFxuICAgICAgaWYgKHF1ZXVlLmxlbmd0aCA8IDApXG4gICAgICAgIHJldHVybjtcbiAgICAgIGlmICghb2JzZXJ2YXRpb25zLmhhcyhjb250YWluZXIpKVxuICAgICAgICBvYnNlcnZhdGlvbnMuc2V0KGNvbnRhaW5lciwgbmV3IFNldCgpKTtcbiAgICAgIG9ic2VydmF0aW9ucy5nZXQoY29udGFpbmVyKSEuYWRkKGRldGFpbHMpO1xuICAgIH0pO1xuXG4gIHJldHVybiBxdWV1ZS5tdWx0aSgpO1xufVxuXG5hc3luYyBmdW5jdGlvbiogZG9uZUltbWVkaWF0ZWx5PFo+KCk6IEFzeW5jSXRlcmFibGVJdGVyYXRvcjxaPiB7XG4gIHJldHVybiB1bmRlZmluZWQgYXMgWjtcbn1cblxuLyogU3ludGFjdGljIHN1Z2FyOiBjaGFpbkFzeW5jIGRlY29yYXRlcyB0aGUgc3BlY2lmaWVkIGl0ZXJhdG9yIHNvIGl0IGNhbiBiZSBtYXBwZWQgYnlcbiAgYSBmb2xsb3dpbmcgZnVuY3Rpb24sIG9yIHVzZWQgZGlyZWN0bHkgYXMgYW4gaXRlcmFibGUgKi9cbmZ1bmN0aW9uIGNoYWluQXN5bmM8QSBleHRlbmRzIEFzeW5jRXh0cmFJdGVyYWJsZTxYPiwgWD4oc3JjOiBBKTogTWFwcGFibGVJdGVyYWJsZTxBPiB7XG4gIGZ1bmN0aW9uIG1hcHBhYmxlQXN5bmNJdGVyYWJsZShtYXBwZXI6IFBhcmFtZXRlcnM8dHlwZW9mIHNyYy5tYXA+WzBdKSB7XG4gICAgcmV0dXJuIHNyYy5tYXAobWFwcGVyKTtcbiAgfVxuXG4gIHJldHVybiBPYmplY3QuYXNzaWduKGl0ZXJhYmxlSGVscGVycyhtYXBwYWJsZUFzeW5jSXRlcmFibGUgYXMgdW5rbm93biBhcyBBc3luY0l0ZXJhYmxlPEE+KSwge1xuICAgIFtTeW1ib2wuYXN5bmNJdGVyYXRvcl06ICgpID0+IHNyY1tTeW1ib2wuYXN5bmNJdGVyYXRvcl0oKVxuICB9KSBhcyBNYXBwYWJsZUl0ZXJhYmxlPEE+O1xufVxuXG5mdW5jdGlvbiBpc1ZhbGlkV2hlblNlbGVjdG9yKHdoYXQ6IFdoZW5QYXJhbWV0ZXIpOiB3aGF0IGlzIFZhbGlkV2hlblNlbGVjdG9yIHtcbiAgaWYgKCF3aGF0KVxuICAgIHRocm93IG5ldyBFcnJvcignRmFsc3kgYXN5bmMgc291cmNlIHdpbGwgbmV2ZXIgYmUgcmVhZHlcXG5cXG4nICsgSlNPTi5zdHJpbmdpZnkod2hhdCkpO1xuICByZXR1cm4gdHlwZW9mIHdoYXQgPT09ICdzdHJpbmcnICYmIHdoYXRbMF0gIT09ICdAJyAmJiBCb29sZWFuKHBhcnNlV2hlblNlbGVjdG9yKHdoYXQpKTtcbn1cblxuYXN5bmMgZnVuY3Rpb24qIG9uY2U8VD4ocDogUHJvbWlzZTxUPikge1xuICB5aWVsZCBwO1xufVxuXG4vKiBIb3cgYHdoZW5VbnRpbFJlbW92ZWRgIGZpbmRzIG91dCB0aGF0IGl0cyBjb250YWluZXIgaGFzIGJlZW4gcmVtb3ZlZCBmcm9tIHRoZSBkb2N1bWVudDogdGhlIHJlbW92YWwgdHJhY2tlclxuICBvZiB0aGUgdGFnKCkgdGhhdCBjcmVhdGVkIHRoZSBjb250YWluZXIgKHNlZSBgbXV0YXRpb25UcmFja2VyYCBpbiBhaS11aS50cykgKi9cbmV4cG9ydCBpbnRlcmZhY2UgV2hlblJlbW92YWxUcmFja2VyIHtcbiAgaGFzKGU6IE5vZGUpOiBib29sZWFuO1xuICBvblJlbW92YWwoZTogTm9kZVtdLCBrZXk6IG9iamVjdCwgaGFuZGxlcj86ICgpID0+IHZvaWQpOiB2b2lkO1xufVxuXG4vKiBTdG9wIHRoZSBpdGVyYXRpb25zIG9mIGBzcmNgIHdoZW4gdGhlIGNvbnRhaW5lciBpcyByZW1vdmVkIGZyb20gdGhlIGRvY3VtZW50LCBhcyBkeW5hbWljIGNvbnRlbnQgYW5kIGF0dHJpYnV0ZXMgYXJlLlxuICBBbiBpdGVyYXRpb24gdGhhdCBpcyB3YWl0aW5nIGZvciBpdHMgbmV4dCB2YWx1ZSBlbmRzIGF0IG9uY2UgKGBuZXh0KClgIHJlc29sdmVzIGB7IGRvbmU6IHRydWUgfWApLCBhbmQgdGhlIHNvdXJjZSdzXG4gIGByZXR1cm4oKWAgaXMgY2FsbGVkLiBBIGNvbnRhaW5lciB0aGF0IGlzIG5ldmVyIGFkZGVkIHRvIHRoZSBkb2N1bWVudCBpcyBuZXZlciByZW1vdmVkICgjNzQpICovXG5mdW5jdGlvbiB1bnRpbFJlbW92ZWQ8VD4oc3JjOiBBc3luY0l0ZXJhYmxlPFQ+LCBjb250YWluZXI6IEVsZW1lbnQsIHRyYWNrZXI6IFdoZW5SZW1vdmFsVHJhY2tlcik6IEFzeW5jSXRlcmFibGU8VD4ge1xuICByZXR1cm4ge1xuICAgIFtTeW1ib2wuYXN5bmNJdGVyYXRvcl0oKTogQXN5bmNJdGVyYXRvcjxUPiB7XG4gICAgICBjb25zdCBpdCA9IHNyY1tTeW1ib2wuYXN5bmNJdGVyYXRvcl0oKTtcbiAgICAgIGlmICh0cmFja2VyLmhhcyhjb250YWluZXIpKSB7XG4gICAgICAgIC8vIEFscmVhZHkgcmVtb3ZlZDogc3RvcCB0aGUgc291cmNlLCB3aGljaCBtYXkgYmUgaG9sZGluZyByZXNvdXJjZXMgKGVnOiBhIHN1YnNjcmlwdGlvbiksIGFuZCBlbmRcbiAgICAgICAgaXQucmV0dXJuPy4oKTtcbiAgICAgICAgcmV0dXJuIGRvbmVJbW1lZGlhdGVseTxUPigpO1xuICAgICAgfVxuXG4gICAgICBjb25zdCByZW1vdmFsS2V5ID0ge307XG4gICAgICAvLyBTZXQgd2hlbiB0aGUgY29udGFpbmVyIGlzIHJlbW92ZWQsIG9yIHRoZSBjb25zdW1lciBzdG9wczogYSBwZW5kaW5nIG5leHQoKSB0aGVuIHJlc29sdmVzIGF0IG9uY2VcbiAgICAgIGxldCBzdG9wcGVkID0gZmFsc2U7XG4gICAgICBsZXQgcmVzb2x2ZVN0b3BwZWQ6IChyOiBJdGVyYXRvclJlc3VsdDxUPikgPT4gdm9pZDtcbiAgICAgIGNvbnN0IHdoZW5TdG9wcGVkID0gbmV3IFByb21pc2U8SXRlcmF0b3JSZXN1bHQ8VD4+KHJlc29sdmUgPT4gcmVzb2x2ZVN0b3BwZWQgPSByZXNvbHZlKTtcbiAgICAgIGNvbnN0IHN0b3AgPSAodmFsdWU/OiBhbnkpID0+IHtcbiAgICAgICAgc3RvcHBlZCA9IHRydWU7XG4gICAgICAgIHRyYWNrZXIub25SZW1vdmFsKFtjb250YWluZXJdLCByZW1vdmFsS2V5KTtcbiAgICAgICAgcmVzb2x2ZVN0b3BwZWQoeyBkb25lOiB0cnVlLCB2YWx1ZSB9KTtcbiAgICAgIH1cbiAgICAgIHRyYWNrZXIub25SZW1vdmFsKFtjb250YWluZXJdLCByZW1vdmFsS2V5LCAoKSA9PiB7XG4gICAgICAgIGlmICghc3RvcHBlZCkge1xuICAgICAgICAgIHN0b3AoKTtcbiAgICAgICAgICBpdC5yZXR1cm4/LigpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgcmV0dXJuIHtcbiAgICAgICAgbmV4dCguLi5hcmdzOiBbXSB8IFt1bmRlZmluZWRdKSB7XG4gICAgICAgICAgaWYgKHN0b3BwZWQpIHJldHVybiBQcm9taXNlLnJlc29sdmUoeyBkb25lOiB0cnVlLCB2YWx1ZTogdW5kZWZpbmVkIH0pO1xuICAgICAgICAgIHJldHVybiBQcm9taXNlLnJhY2UoW2l0Lm5leHQoLi4uYXJncyksIHdoZW5TdG9wcGVkXSkudGhlbihyID0+IHtcbiAgICAgICAgICAgIGlmIChyLmRvbmUpIHN0b3Aoci52YWx1ZSk7XG4gICAgICAgICAgICByZXR1cm4gcjtcbiAgICAgICAgICB9LCBleCA9PiB7XG4gICAgICAgICAgICBzdG9wKCk7XG4gICAgICAgICAgICB0aHJvdyBleDtcbiAgICAgICAgICB9KTtcbiAgICAgICAgfSxcbiAgICAgICAgcmV0dXJuKHY/OiBhbnkpIHtcbiAgICAgICAgICBpZiAoc3RvcHBlZCkgcmV0dXJuIFByb21pc2UucmVzb2x2ZSh7IGRvbmU6IHRydWUsIHZhbHVlOiB2IH0pO1xuICAgICAgICAgIHN0b3Aodik7XG4gICAgICAgICAgcmV0dXJuIGl0LnJldHVybiA/IGl0LnJldHVybih2KSA6IFByb21pc2UucmVzb2x2ZSh7IGRvbmU6IHRydWUsIHZhbHVlOiB2IH0pO1xuICAgICAgICB9LFxuICAgICAgICB0aHJvdyhleD86IGFueSkge1xuICAgICAgICAgIGlmIChzdG9wcGVkKSByZXR1cm4gUHJvbWlzZS5yZWplY3QoZXgpO1xuICAgICAgICAgIHN0b3AoKTtcbiAgICAgICAgICByZXR1cm4gaXQudGhyb3cgPyBpdC50aHJvdyhleCkgOiBQcm9taXNlLnJlamVjdChleCk7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgfVxuICB9O1xufVxuXG4vKiBUaGUgaW1wbGVtZW50YXRpb24gb2YgYGVsdC53aGVuKC4uLilgOiBhcyBgd2hlbiguLi4pYCwgYnV0IHRoZSByZXN1bHQgc3RvcHMgd2hlbiBgZWx0YCBpcyByZW1vdmVkIGZyb20gdGhlIGRvY3VtZW50ICovXG5leHBvcnQgZnVuY3Rpb24gd2hlblVudGlsUmVtb3ZlZDxTIGV4dGVuZHMgV2hlblBhcmFtZXRlcnM+KHRyYWNrZXI6IFdoZW5SZW1vdmFsVHJhY2tlciwgY29udGFpbmVyOiBFbGVtZW50LCAuLi5zb3VyY2VzOiBTKTogV2hlblJldHVybjxTPiB7XG4gIHJldHVybiB3aGVuSW1wbChjb250YWluZXIsIHNvdXJjZXMsIHRyYWNrZXIpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gd2hlbjxTIGV4dGVuZHMgV2hlblBhcmFtZXRlcnM+KGNvbnRhaW5lcjogRWxlbWVudCwgLi4uc291cmNlczogUyk6IFdoZW5SZXR1cm48Uz4ge1xuICByZXR1cm4gd2hlbkltcGwoY29udGFpbmVyLCBzb3VyY2VzKTtcbn1cblxuZnVuY3Rpb24gd2hlbkltcGw8UyBleHRlbmRzIFdoZW5QYXJhbWV0ZXJzPihjb250YWluZXI6IEVsZW1lbnQsIHNvdXJjZXM6IFMsIHRyYWNrZXI/OiBXaGVuUmVtb3ZhbFRyYWNrZXIpOiBXaGVuUmV0dXJuPFM+IHtcbiAgLy8gU2hhcmUgdGhlIHJvb3Qgb2YgdGhlIHJlc3VsdC4gVW5sZXNzIGl0J3MgYWxyZWFkeSBzaGFyZWQgKGFuIGV2ZW50IHNvdXJjZSwgd2hpY2ggZW5kcyBpdHNlbGYgd2hlbiB0aGUgY29udGFpbmVyXG4gIC8vIGlzIHJlbW92ZWQpLCB3cmFwIGl0IGZpcnN0LCBzbyBhbGwgaXRzIGNvbnN1bWVycyBzdG9wIHdoZW4gdGhlIGNvbnRhaW5lciBpcyByZW1vdmVkICgjNzQpXG4gIGNvbnN0IHNoYXJlID0gPFQ+KHJvb3Q6IEFzeW5jSXRlcmFibGU8VD4sIGFscmVhZHlTaGFyZWQ/OiBib29sZWFuKSA9PiBhbHJlYWR5U2hhcmVkXG4gICAgPyBpdGVyYWJsZUhlbHBlcnMocm9vdClcbiAgICA6IGl0ZXJhYmxlSGVscGVycyh0cmFja2VyID8gdW50aWxSZW1vdmVkKHJvb3QsIGNvbnRhaW5lciwgdHJhY2tlcikgOiByb290KS5tdWx0aSgpO1xuXG4gIGlmICghc291cmNlcyB8fCBzb3VyY2VzLmxlbmd0aCA9PT0gMCkge1xuICAgIHJldHVybiBjaGFpbkFzeW5jKHNoYXJlKHdoZW5FdmVudChjb250YWluZXIsIFwiY2hhbmdlXCIsIHRyYWNrZXIpLCB0cnVlKSkgYXMgdW5rbm93biBhcyBXaGVuUmV0dXJuPFM+O1xuICB9XG5cbiAgY29uc3QgaXRlcmF0b3JzID0gc291cmNlcy5maWx0ZXIod2hhdCA9PiB0eXBlb2Ygd2hhdCAhPT0gJ3N0cmluZycgfHwgd2hhdFswXSAhPT0gJ0AnKS5tYXAod2hhdCA9PiB0eXBlb2Ygd2hhdCA9PT0gJ3N0cmluZydcbiAgICA/IHdoZW5FdmVudChjb250YWluZXIsIHdoYXQsIHRyYWNrZXIpXG4gICAgOiBpc0VsZW1lbnQod2hhdClcbiAgICAgID8gd2hlbkV2ZW50KHdoYXQsIFwiY2hhbmdlXCIsIHRyYWNrZXIsIGNvbnRhaW5lcilcbiAgICAgIDogaXNQcm9taXNlTGlrZSh3aGF0KVxuICAgICAgICA/IG9uY2Uod2hhdClcbiAgICAgICAgOiB3aGF0IGFzIEFzeW5jSXRlcmFibGU8YW55Pik7IC8vIEFuIGl0ZXJhYmxlIHByb3BlcnR5IGlzIGFuIEFzeW5jSXRlcmFibGUgYXQgcnVudGltZVxuXG4gIGlmIChzb3VyY2VzLmluY2x1ZGVzKCdAc3RhcnQnKSkge1xuICAgIC8vIE5COiB1c2UgYSBmbGFnLCBub3QgYnkgcmVwbGFjaW5nIGBuZXh0YCwgYXMgYGZvciBhd2FpdGAgcmVhZHMgYG5leHRgIG9ubHkgb25jZSAoIzU3KVxuICAgIGxldCBzdGFydGVkID0gZmFsc2U7XG4gICAgY29uc3Qgc3RhcnQ6IEFzeW5jSXRlcmFibGVJdGVyYXRvcjx7fT4gPSB7XG4gICAgICBbU3ltYm9sLmFzeW5jSXRlcmF0b3JdOiAoKSA9PiBzdGFydCxcbiAgICAgIG5leHQoKSB7XG4gICAgICAgIGlmIChzdGFydGVkKVxuICAgICAgICAgIHJldHVybiBQcm9taXNlLnJlc29sdmUoeyBkb25lOiB0cnVlLCB2YWx1ZTogdW5kZWZpbmVkIH0pO1xuICAgICAgICBzdGFydGVkID0gdHJ1ZTtcbiAgICAgICAgcmV0dXJuIFByb21pc2UucmVzb2x2ZSh7IGRvbmU6IGZhbHNlLCB2YWx1ZToge30gfSk7XG4gICAgICB9LFxuICAgICAgcmV0dXJuKHY/OiBhbnkpIHtcbiAgICAgICAgc3RhcnRlZCA9IHRydWU7XG4gICAgICAgIHJldHVybiBQcm9taXNlLnJlc29sdmUoeyBkb25lOiB0cnVlLCB2YWx1ZTogdiB9KTtcbiAgICAgIH1cbiAgICB9O1xuICAgIGl0ZXJhdG9ycy5wdXNoKHN0YXJ0KTtcbiAgfVxuXG4gIGlmIChzb3VyY2VzLmluY2x1ZGVzKCdAcmVhZHknKSkge1xuICAgIGNvbnN0IHdhdGNoU2VsZWN0b3JzID0gc291cmNlcy5maWx0ZXIoaXNWYWxpZFdoZW5TZWxlY3RvcikubWFwKHdoYXQgPT4gcGFyc2VXaGVuU2VsZWN0b3Iod2hhdCk/LlswXSk7XG5cbiAgICBjb25zdCBpc01pc3NpbmcgPSAoc2VsOiBDU1NJZGVudGlmaWVyIHwgc3RyaW5nIHwgbnVsbCB8IHVuZGVmaW5lZCk6IHNlbCBpcyBDU1NJZGVudGlmaWVyID0+IEJvb2xlYW4odHlwZW9mIHNlbCA9PT0gJ3N0cmluZycgJiYgIWNvbnRhaW5lci5xdWVyeVNlbGVjdG9yKHNlbCkpO1xuXG4gICAgY29uc3QgbWlzc2luZyA9IHdhdGNoU2VsZWN0b3JzLm1hcCh3ID0+IHc/LnNlbGVjdG9yKS5maWx0ZXIoaXNNaXNzaW5nKTtcblxuICAgIGxldCBldmVudHM6IEFzeW5jSXRlcmF0b3I8YW55LCBhbnksIHVuZGVmaW5lZD4gfCB1bmRlZmluZWQgPSB1bmRlZmluZWQ7XG4gICAgY29uc3QgYWk6IEFzeW5jSXRlcmFibGVJdGVyYXRvcjxhbnk+ID0ge1xuICAgICAgW1N5bWJvbC5hc3luY0l0ZXJhdG9yXSgpIHsgcmV0dXJuIGFpIH0sXG4gICAgICB0aHJvdyhleDogYW55KSB7XG4gICAgICAgIGlmIChldmVudHM/LnRocm93KSByZXR1cm4gZXZlbnRzLnRocm93KGV4KTtcbiAgICAgICAgcmV0dXJuIFByb21pc2UucmVzb2x2ZSh7IGRvbmU6IHRydWUsIHZhbHVlOiBleCB9KTtcbiAgICAgIH0sXG4gICAgICByZXR1cm4odj86IGFueSkge1xuICAgICAgICBpZiAoZXZlbnRzPy5yZXR1cm4pIHJldHVybiBldmVudHMucmV0dXJuKHYpO1xuICAgICAgICByZXR1cm4gUHJvbWlzZS5yZXNvbHZlKHsgZG9uZTogdHJ1ZSwgdmFsdWU6IHYgfSk7XG4gICAgICB9LFxuICAgICAgbmV4dCgpIHtcbiAgICAgICAgaWYgKGV2ZW50cykgcmV0dXJuIGV2ZW50cy5uZXh0KCk7XG5cbiAgICAgICAgcmV0dXJuIGNvbnRhaW5lckFuZFNlbGVjdG9yc01vdW50ZWQoY29udGFpbmVyLCBtaXNzaW5nKS50aGVuKCgpID0+IHtcbiAgICAgICAgICBjb25zdCBtZXJnZWQgPSAoaXRlcmF0b3JzLmxlbmd0aCA+IDEpXG4gICAgICAgICAgICA/IG1lcmdlKC4uLml0ZXJhdG9ycylcbiAgICAgICAgICAgIDogaXRlcmF0b3JzLmxlbmd0aCA9PT0gMVxuICAgICAgICAgICAgICA/IGl0ZXJhdG9yc1swXVxuICAgICAgICAgICAgICA6IGRvbmVJbW1lZGlhdGVseSgpO1xuXG4gICAgICAgICAgLy8gTm93IGV2ZXJ5dGhpbmcgaXMgcmVhZHksIHdlIHNpbXBseSBkZWxlZ2F0ZSBhbGwgYXN5bmMgb3BzIHRvIHRoZSB1bmRlcmx5aW5nXG4gICAgICAgICAgLy8gbWVyZ2VkIGFzeW5jSXRlcmF0b3IgXCJldmVudHNcIlxuICAgICAgICAgIGV2ZW50cyA9IG1lcmdlZFtTeW1ib2wuYXN5bmNJdGVyYXRvcl0oKTtcblxuICAgICAgICAgIHJldHVybiB7IGRvbmU6IGZhbHNlLCB2YWx1ZTogUmVhZHkgfTtcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfTtcbiAgICAvLyBgYWlgIGlzIGEgc2luZ2xlIGl0ZXJhdG9yLCBzbyBzaGFyZSBpdDogZXZlcnkgY29uc3VtZXIgZ2V0cyBldmVyeSBldmVudCAoIzY3KVxuICAgIHJldHVybiBjaGFpbkFzeW5jKHNoYXJlKGFpKSk7XG4gIH1cblxuICAvLyBBIGB3aGVuKClgIHJlc3VsdCBpcyBzaGFyZWQgYXQgaXRzIHJvb3QsIGxpa2UgYW4gaXRlcmFibGUgcHJvcGVydHk6IGV2ZXJ5IGNvbnN1bWVyIGdldHMgZXZlcnkgZXZlbnQgKCM2NykuXG4gIC8vIEEgc2luZ2xlIGV2ZW50IG9yIGVsZW1lbnQgc291cmNlIChmcm9tIGB3aGVuRXZlbnRgKSBpcyBhbHJlYWR5IHNoYXJlZC4gQW55dGhpbmcgZWxzZSAoYSBgbWVyZ2UoKWAgb2Ygc2V2ZXJhbFxuICAvLyBzb3VyY2VzLCBhIHByb21pc2UsIGBAc3RhcnRgIG9yIGFuIGFzeW5jIGl0ZXJhYmxlIHBhc3NlZCBpbikgaXMgYSBzaW5nbGUgaXRlcmF0b3IsIHNvIGl0J3Mgc2hhcmVkIGhlcmUuXG4gIGNvbnN0IGFscmVhZHlTaGFyZWQgPSBpdGVyYXRvcnMubGVuZ3RoID09PSAxICYmIHNvdXJjZXMuZXZlcnkod2hhdCA9PiB0eXBlb2Ygd2hhdCA9PT0gJ3N0cmluZycgfHwgaXNFbGVtZW50KHdoYXQpKTtcbiAgY29uc3QgbWVyZ2VkID0gKGl0ZXJhdG9ycy5sZW5ndGggPiAxKVxuICAgID8gbWVyZ2UoLi4uaXRlcmF0b3JzKVxuICAgIDogaXRlcmF0b3JzLmxlbmd0aCA9PT0gMVxuICAgICAgPyBpdGVyYXRvcnNbMF1cbiAgICAgIDogKGRvbmVJbW1lZGlhdGVseTxXaGVuSXRlcmF0ZWRUeXBlPFM+PigpKTtcblxuICByZXR1cm4gY2hhaW5Bc3luYyhzaGFyZShtZXJnZWQsIGFscmVhZHlTaGFyZWQpKTtcbn1cblxuZnVuY3Rpb24gY29udGFpbmVyQW5kU2VsZWN0b3JzTW91bnRlZChjb250YWluZXI6IEVsZW1lbnQsIHNlbGVjdG9ycz86IHN0cmluZ1tdKSB7XG4gIGZ1bmN0aW9uIGNvbnRhaW5lcklzSW5ET00oKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGNvbnRhaW5lci5pc0Nvbm5lY3RlZClcbiAgICAgIHJldHVybiBQcm9taXNlLnJlc29sdmUoKTtcblxuICAgIGNvbnN0IHByb21pc2UgPSBuZXcgUHJvbWlzZTx2b2lkPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgICByZXR1cm4gbmV3IE11dGF0aW9uT2JzZXJ2ZXIoKHJlY29yZHMsIG11dGF0aW9uKSA9PiB7XG4gICAgICAgIGlmIChyZWNvcmRzLnNvbWUociA9PiByLmFkZGVkTm9kZXM/Lmxlbmd0aCkpIHtcbiAgICAgICAgICBpZiAoY29udGFpbmVyLmlzQ29ubmVjdGVkKSB7XG4gICAgICAgICAgICBtdXRhdGlvbi5kaXNjb25uZWN0KCk7XG4gICAgICAgICAgICByZXNvbHZlKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIGlmIChyZWNvcmRzLnNvbWUociA9PiBbLi4uci5yZW1vdmVkTm9kZXNdLnNvbWUociA9PiByID09PSBjb250YWluZXIgfHwgci5jb250YWlucyhjb250YWluZXIpKSkpIHtcbiAgICAgICAgICBtdXRhdGlvbi5kaXNjb25uZWN0KCk7XG4gICAgICAgICAgcmVqZWN0KG5ldyBFcnJvcihcIlJlbW92ZWQgZnJvbSBET01cIikpO1xuICAgICAgICB9XG4gICAgICB9KS5vYnNlcnZlKGNvbnRhaW5lci5vd25lckRvY3VtZW50LmJvZHksIHtcbiAgICAgICAgc3VidHJlZTogdHJ1ZSxcbiAgICAgICAgY2hpbGRMaXN0OiB0cnVlXG4gICAgICB9KVxuICAgIH0pO1xuXG4gICAgaWYgKERFQlVHKSB7XG4gICAgICBjb25zdCBzdGFjayA9IG5ldyBFcnJvcigpLnN0YWNrPy5yZXBsYWNlKC9eRXJyb3IvLCBgRWxlbWVudCBub3QgbW91bnRlZCBhZnRlciAke3RpbWVPdXRXYXJuIC8gMTAwMH0gc2Vjb25kczpgKTtcbiAgICAgIGNvbnN0IHdhcm5UaW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgICBjb25zb2xlLndhcm4oc3RhY2sgKyBcIlxcblwiICsgY29udGFpbmVyLm91dGVySFRNTCk7XG4gICAgICAgIC8vcmVqZWN0KG5ldyBFcnJvcihcIkVsZW1lbnQgbm90IG1vdW50ZWQgYWZ0ZXIgNSBzZWNvbmRzXCIpKTtcbiAgICAgIH0sIHRpbWVPdXRXYXJuKTtcblxuICAgICAgcHJvbWlzZS5maW5hbGx5KCgpID0+IGNsZWFyVGltZW91dCh3YXJuVGltZXIpKVxuICAgIH1cblxuICAgIHJldHVybiBwcm9taXNlO1xuICB9XG5cbiAgZnVuY3Rpb24gYWxsU2VsZWN0b3JzUHJlc2VudChtaXNzaW5nOiBzdHJpbmdbXSk6IFByb21pc2U8dm9pZD4ge1xuICAgIG1pc3NpbmcgPSBtaXNzaW5nLmZpbHRlcihzZWwgPT4gIWNvbnRhaW5lci5xdWVyeVNlbGVjdG9yKHNlbCkpXG4gICAgaWYgKCFtaXNzaW5nLmxlbmd0aCkge1xuICAgICAgcmV0dXJuIFByb21pc2UucmVzb2x2ZSgpOyAvLyBOb3RoaW5nIGlzIG1pc3NpbmdcbiAgICB9XG5cbiAgICBjb25zdCBwcm9taXNlID0gbmV3IFByb21pc2U8dm9pZD4ocmVzb2x2ZSA9PiBuZXcgTXV0YXRpb25PYnNlcnZlcigocmVjb3JkcywgbXV0YXRpb24pID0+IHtcbiAgICAgIGlmIChyZWNvcmRzLnNvbWUociA9PiByLmFkZGVkTm9kZXM/Lmxlbmd0aCkpIHtcbiAgICAgICAgaWYgKG1pc3NpbmcuZXZlcnkoc2VsID0+IGNvbnRhaW5lci5xdWVyeVNlbGVjdG9yKHNlbCkpKSB7XG4gICAgICAgICAgbXV0YXRpb24uZGlzY29ubmVjdCgpO1xuICAgICAgICAgIHJlc29sdmUoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pLm9ic2VydmUoY29udGFpbmVyLCB7XG4gICAgICBzdWJ0cmVlOiB0cnVlLFxuICAgICAgY2hpbGRMaXN0OiB0cnVlXG4gICAgfSkpO1xuXG4gICAgLyogZGVidWdnaW5nIGhlbHA6IHdhcm4gaWYgd2FpdGluZyBhIGxvbmcgdGltZSBmb3IgYSBzZWxlY3RvcnMgdG8gYmUgcmVhZHkgKi9cbiAgICBpZiAoREVCVUcpIHtcbiAgICAgIGNvbnN0IHN0YWNrID0gbmV3IEVycm9yKCkuc3RhY2s/LnJlcGxhY2UoL15FcnJvci8sIGBNaXNzaW5nIHNlbGVjdG9ycyBhZnRlciAke3RpbWVPdXRXYXJuIC8gMTAwMH0gc2Vjb25kczogYCkgPz8gJz8/JztcbiAgICAgIGNvbnN0IHdhcm5UaW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgICBjb25zb2xlLndhcm4oc3RhY2sgKyBtaXNzaW5nICsgXCJcXG5cIik7XG4gICAgICB9LCB0aW1lT3V0V2Fybik7XG5cbiAgICAgIHByb21pc2UuZmluYWxseSgoKSA9PiBjbGVhclRpbWVvdXQod2FyblRpbWVyKSlcbiAgICB9XG5cbiAgICByZXR1cm4gcHJvbWlzZTtcbiAgfVxuICBpZiAoc2VsZWN0b3JzPy5sZW5ndGgpXG4gICAgcmV0dXJuIGNvbnRhaW5lcklzSW5ET00oKS50aGVuKCgpID0+IGFsbFNlbGVjdG9yc1ByZXNlbnQoc2VsZWN0b3JzKSlcbiAgcmV0dXJuIGNvbnRhaW5lcklzSW5ET00oKTtcbn1cbiIsICIvKiBUeXBlcyBmb3IgdGFnIGNyZWF0aW9uLCBpbXBsZW1lbnRlZCBieSBgdGFnKClgIGluIGFpLXVpLnRzLlxuICBObyBjb2RlL2RhdGEgaXMgZGVjbGFyZWQgaW4gdGhpcyBmaWxlIChleGNlcHQgdGhlIHJlLWV4cG9ydGVkIHN5bWJvbHMgZnJvbSBpdGVyYXRvcnMudHMpLlxuKi9cblxuaW1wb3J0IHR5cGUgeyBBc3luY0V4dHJhSXRlcmFibGUsIEFzeW5jUHJvdmlkZXIsIElnbm9yZSwgSXRlcmFibGVQcm9wZXJ0aWVzLCBJdGVyYWJsZVByb3BlcnR5UHJpbWl0aXZlLCBJdGVyYWJsZVByb3BlcnR5VmFsdWUsIEl0ZXJhYmxlVHlwZSB9IGZyb20gXCIuL2l0ZXJhdG9ycy5qc1wiO1xuaW1wb3J0IHR5cGUgeyBVbmlxdWVJRCB9IGZyb20gXCIuL2FpLXVpLmpzXCI7XG5cbmV4cG9ydCB0eXBlIENoaWxkVGFncyA9IE5vZGUgLy8gVGhpbmdzIHRoYXQgYXJlIERPTSBub2RlcyAoaW5jbHVkaW5nIGVsZW1lbnRzKVxuICB8IG51bWJlciB8IHN0cmluZyB8IGJvb2xlYW4gLy8gVGhpbmdzIHRoYXQgY2FuIGJlIGNvbnZlcnRlZCB0byB0ZXh0IG5vZGVzIHZpYSB0b1N0cmluZ1xuICB8IHVuZGVmaW5lZCB8IHZvaWQgLy8gQSB2YWx1ZSB0aGF0IHdvbid0IGdlbmVyYXRlIGFuIGVsZW1lbnRcbiAgfCB0eXBlb2YgSWdub3JlIC8vIEEgdmFsdWUgdGhhdCB3b24ndCBnZW5lcmF0ZSBhbiBlbGVtZW50XG4gIC8vIE5COiB3ZSBjYW4ndCBjaGVjayB0aGUgY29udGFpbmVkIHR5cGUgYXQgcnVudGltZSwgc28gd2UgaGF2ZSB0byBiZSBsaWJlcmFsXG4gIC8vIGFuZCB3YWl0IGZvciB0aGUgZGUtY29udGFpbm1lbnQgdG8gZmFpbCBpZiBpdCB0dXJucyBvdXQgdG8gbm90IGJlIGEgYENoaWxkVGFnc2BcbiAgfCBBc3luY0l0ZXJhYmxlPENoaWxkVGFncz4gfCBBc3luY0l0ZXJhdG9yPENoaWxkVGFncz4gfCBQcm9taXNlTGlrZTxDaGlsZFRhZ3M+IC8vIFRoaW5ncyB0aGF0IHdpbGwgcmVzb2x2ZSB0byBhbnkgb2YgdGhlIGFib3ZlXG4gIHwgQXJyYXk8Q2hpbGRUYWdzPlxuICB8IEl0ZXJhYmxlPENoaWxkVGFncz4gLy8gSXRlcmFibGUgdGhpbmdzIHRoYXQgaG9sZCB0aGUgYWJvdmUsIGxpa2UgQXJyYXlzLCBIVE1MQ29sbGVjdGlvbiwgTm9kZUxpc3RcblxuLyogVHlwZXMgdXNlZCB0byB2YWxpZGF0ZSBhbiBleHRlbmRlZCB0YWcgZGVjbGFyYXRpb24gKi9cblxudHlwZSBEZWVwUGFydGlhbDxYPiA9IFtYXSBleHRlbmRzIFt7fV0gPyB7IFtLIGluIGtleW9mIFhdPzogRGVlcFBhcnRpYWw8WFtLXT4gfSA6IFhcbnR5cGUgTmV2ZXJFbXB0eTxPIGV4dGVuZHMgb2JqZWN0PiA9IHt9IGV4dGVuZHMgTyA/IG5ldmVyIDogT1xudHlwZSBPbWl0VHlwZTxULCBWPiA9IFt7IFtLIGluIGtleW9mIFQgYXMgVFtLXSBleHRlbmRzIFYgPyBuZXZlciA6IEtdOiBUW0tdIH1dW251bWJlcl1cbnR5cGUgUGlja1R5cGU8VCwgVj4gPSBbeyBbSyBpbiBrZXlvZiBUIGFzIFRbS10gZXh0ZW5kcyBWID8gSyA6IG5ldmVyXTogVFtLXSB9XVtudW1iZXJdXG5cbi8vIEZvciBpbmZvcm1hdGl2ZSBwdXJwb3NlcyAtIHVudXNlZCBpbiBwcmFjdGljZVxuaW50ZXJmYWNlIF9Ob3RfRGVjbGFyZWRfIHsgfVxuaW50ZXJmYWNlIF9Ob3RfQXJyYXlfIHsgfVxudHlwZSBFeGNlc3NLZXlzPEEsIEI+ID1cbiAgQSBleHRlbmRzIGFueVtdXG4gID8gQiBleHRlbmRzIGFueVtdXG4gID8gRXhjZXNzS2V5czxBW251bWJlcl0sIEJbbnVtYmVyXT5cbiAgOiBfTm90X0FycmF5X1xuICA6IEIgZXh0ZW5kcyBhbnlbXVxuICA/IF9Ob3RfQXJyYXlfXG4gIDogTmV2ZXJFbXB0eTxPbWl0VHlwZTx7XG4gICAgW0sgaW4ga2V5b2YgQV06IEsgZXh0ZW5kcyBrZXlvZiBCXG4gICAgPyBBW0tdIGV4dGVuZHMgKEJbS10gZXh0ZW5kcyBGdW5jdGlvbiA/IEJbS10gOiBEZWVwUGFydGlhbDxCW0tdPilcbiAgICA/IG5ldmVyIDogQltLXVxuICAgIDogX05vdF9EZWNsYXJlZF9cbiAgfSwgbmV2ZXI+PlxuXG50eXBlIE92ZXJsYXBwaW5nS2V5czxBLEI+ID0gQiBleHRlbmRzIG5ldmVyID8gbmV2ZXJcbiAgOiBBIGV4dGVuZHMgbmV2ZXIgPyBuZXZlclxuICA6IGtleW9mIEEgJiBrZXlvZiBCXG5cbnR5cGUgQ2hlY2tQcm9wZXJ0eUNsYXNoZXM8QmFzZUNyZWF0b3IgZXh0ZW5kcyBFeFRhZ0NyZWF0b3I8YW55PiwgRCBleHRlbmRzIE92ZXJyaWRlcywgUmVzdWx0ID0gbmV2ZXI+XG4gID0gKE92ZXJsYXBwaW5nS2V5czxEWydvdmVycmlkZSddLERbJ2RlY2xhcmUnXT5cbiAgICB8IE92ZXJsYXBwaW5nS2V5czxEWydpdGVyYWJsZSddLERbJ2RlY2xhcmUnXT5cbiAgICB8IE92ZXJsYXBwaW5nS2V5czxEWydpdGVyYWJsZSddLERbJ292ZXJyaWRlJ10+XG4gICAgfCBPdmVybGFwcGluZ0tleXM8RFsnaXRlcmFibGUnXSxPbWl0PFRhZ0NyZWF0b3JBdHRyaWJ1dGVzPEJhc2VDcmVhdG9yPiwga2V5b2YgQmFzZUl0ZXJhYmxlczxCYXNlQ3JlYXRvcj4+PlxuICAgIHwgT3ZlcmxhcHBpbmdLZXlzPERbJ2RlY2xhcmUnXSxUYWdDcmVhdG9yQXR0cmlidXRlczxCYXNlQ3JlYXRvcj4+XG4gICkgZXh0ZW5kcyBuZXZlclxuICA/IEV4Y2Vzc0tleXM8RFsnb3ZlcnJpZGUnXSwgVGFnQ3JlYXRvckF0dHJpYnV0ZXM8QmFzZUNyZWF0b3I+PiBleHRlbmRzIG5ldmVyXG4gICAgPyBSZXN1bHRcbiAgICA6IHsgJ2BvdmVycmlkZWAgaGFzIHByb3BlcnRpZXMgbm90IGluIHRoZSBiYXNlIHRhZyBvciBvZiB0aGUgd3JvbmcgdHlwZSwgYW5kIHNob3VsZCBtYXRjaCc6IEV4Y2Vzc0tleXM8RFsnb3ZlcnJpZGUnXSwgVGFnQ3JlYXRvckF0dHJpYnV0ZXM8QmFzZUNyZWF0b3I+PiB9XG4gIDogT21pdFR5cGU8e1xuICAgICdgZGVjbGFyZWAgY2xhc2hlcyB3aXRoIGJhc2UgcHJvcGVydGllcyc6IE92ZXJsYXBwaW5nS2V5czxEWydkZWNsYXJlJ10sVGFnQ3JlYXRvckF0dHJpYnV0ZXM8QmFzZUNyZWF0b3I+PixcbiAgICAnYGl0ZXJhYmxlYCBjbGFzaGVzIHdpdGggYmFzZSBwcm9wZXJ0aWVzJzogT3ZlcmxhcHBpbmdLZXlzPERbJ2l0ZXJhYmxlJ10sT21pdDxUYWdDcmVhdG9yQXR0cmlidXRlczxCYXNlQ3JlYXRvcj4sIGtleW9mIEJhc2VJdGVyYWJsZXM8QmFzZUNyZWF0b3I+Pj4sXG4gICAgJ2BpdGVyYWJsZWAgY2xhc2hlcyB3aXRoIGBvdmVycmlkZWAnOiBPdmVybGFwcGluZ0tleXM8RFsnaXRlcmFibGUnXSxEWydvdmVycmlkZSddPixcbiAgICAnYGl0ZXJhYmxlYCBjbGFzaGVzIHdpdGggYGRlY2xhcmVgJzogT3ZlcmxhcHBpbmdLZXlzPERbJ2l0ZXJhYmxlJ10sRFsnZGVjbGFyZSddPixcbiAgICAnYG92ZXJyaWRlYCBjbGFzaGVzIHdpdGggYGRlY2xhcmVgJzogT3ZlcmxhcHBpbmdLZXlzPERbJ292ZXJyaWRlJ10sRFsnZGVjbGFyZSddPlxuICB9LCBuZXZlcj5cblxuLyogVHlwZXMgdGhhdCBmb3JtIHRoZSBkZXNjcmlwdGlvbiBvZiBhbiBleHRlbmRlZCB0YWcgKi9cblxuZXhwb3J0IHR5cGUgT3ZlcnJpZGVzID0ge1xuICAvKiBWYWx1ZXMgZm9yIHByb3BlcnRpZXMgdGhhdCBhbHJlYWR5IGV4aXN0IGluIGFueSBiYXNlIGEgdGFnIGlzIGV4dGVuZGVkIGZyb20gKi9cbiAgb3ZlcnJpZGU/OiBvYmplY3Q7XG4gIC8qIERlY2xhcmF0aW9uIGFuZCBkZWZhdWx0IHZhbHVlcyBmb3IgbmV3IHByb3BlcnRpZXMgaW4gdGhpcyB0YWcgZGVmaW5pdGlvbi4gKi9cbiAgZGVjbGFyZT86IG9iamVjdDtcbiAgLyogRGVjbGFyYXRpb24gYW5kIGRlZmF1bHQgdmFsdWVlcyBmb3Igbm93IHByb3BlcnRpZXMgdGhhdCBhcmUgYm94ZWQgYnkgZGVmaW5lSXRlcmFibGVQcm9wZXJ0aWVzICovXG4gIGl0ZXJhYmxlPzogeyBbazogc3RyaW5nXTogSXRlcmFibGVQcm9wZXJ0eVZhbHVlIH07XG4gIC8qIFNwZWNpZmljYXRpb24gb2YgdGhlIHR5cGVzIG9mIGVsZW1lbnRzIGJ5IElEIHRoYXQgYXJlIGNvbnRhaW5lZCBieSB0aGlzIHRhZyAqL1xuICBpZHM/OiB7IFtpZDogc3RyaW5nXTogVGFnQ3JlYXRvckZ1bmN0aW9uPGFueT47IH07XG4gIC8qIFN0YXRpYyBDU1MgcmVmZXJlbmNlZCBieSB0aGlzIHRhZyAqL1xuICBzdHlsZXM/OiBzdHJpbmc7XG59XG5cbmludGVyZmFjZSBUYWdDcmVhdG9yRm9ySURTPEkgZXh0ZW5kcyBOb25OdWxsYWJsZTxPdmVycmlkZXNbJ2lkcyddPj4ge1xuICA8Y29uc3QgSyBleHRlbmRzIGtleW9mIEk+KFxuICAgIGF0dHJzOnsgaWQ6IEsgfSAmIEV4Y2x1ZGU8UGFyYW1ldGVyczxJW0tdPlswXSwgQ2hpbGRUYWdzPixcbiAgICAuLi5jaGlsZHJlbjogQ2hpbGRUYWdzW11cbiAgKTogUmV0dXJuVHlwZTxJW0tdPlxufVxuXG50eXBlIElEUzxJIGV4dGVuZHMgT3ZlcnJpZGVzWydpZHMnXT4gPSBJIGV4dGVuZHMgTm9uTnVsbGFibGU8T3ZlcnJpZGVzWydpZHMnXT4gPyB7XG4gIGlkczoge1xuICAgIFtKIGluIGtleW9mIEldOiBSZXR1cm5UeXBlPElbSl0+O1xuICB9ICYgVGFnQ3JlYXRvckZvcklEUzxJPlxufSA6IHsgaWRzOiB7fSB9XG5cbmV4cG9ydCB0eXBlIENvbnN0cnVjdGVkID0ge1xuICBjb25zdHJ1Y3RlZDogKCkgPT4gKENoaWxkVGFncyB8IHZvaWQgfCBQcm9taXNlTGlrZTx2b2lkIHwgQ2hpbGRUYWdzPiB8IEl0ZXJhYmxlVHlwZTx2b2lkIHwgQ2hpbGRUYWdzPik7XG59XG5cbi8vIEluZmVyIHRoZSBlZmZlY3RpdmUgc2V0IG9mIGF0dHJpYnV0ZXMgZnJvbSBhbiBFeFRhZ0NyZWF0b3JcbmV4cG9ydCB0eXBlIFRhZ0NyZWF0b3JBdHRyaWJ1dGVzPFQgZXh0ZW5kcyBFeFRhZ0NyZWF0b3I8YW55Pj4gPSBUIGV4dGVuZHMgRXhUYWdDcmVhdG9yPGluZmVyIEJhc2VBdHRycz5cbiAgPyBCYXNlQXR0cnNcbiAgOiBuZXZlclxuXG4vLyBJbmZlciB0aGUgZWZmZWN0aXZlIHNldCBvZiBpdGVyYWJsZSBhdHRyaWJ1dGVzIGZyb20gdGhlIF9hbmNlc3RvcnNfIG9mIGFuIEV4VGFnQ3JlYXRvclxudHlwZSBCYXNlSXRlcmFibGVzPEJhc2U+ID1cbiAgQmFzZSBleHRlbmRzIEV4VGFnQ3JlYXRvcjxpbmZlciBfQmFzZSwgaW5mZXIgU3VwZXIsIGluZmVyIFN1cGVyRGVmcyBleHRlbmRzIE92ZXJyaWRlcywgaW5mZXIgX1N0YXRpY3M+XG4gID8gQmFzZUl0ZXJhYmxlczxTdXBlcj4gZXh0ZW5kcyBuZXZlclxuICAgID8gU3VwZXJEZWZzWydpdGVyYWJsZSddIGV4dGVuZHMgb2JqZWN0XG4gICAgICA/IFN1cGVyRGVmc1snaXRlcmFibGUnXVxuICAgICAgOiB7fVxuICAgIDogQmFzZUl0ZXJhYmxlczxTdXBlcj4gJiBTdXBlckRlZnNbJ2l0ZXJhYmxlJ11cbiAgOiBuZXZlclxuXG4vLyBXb3JrIG91dCB0aGUgdHlwZXMgb2YgYWxsIHRoZSBub24taXRlcmFibGUgcHJvcGVydGllcyBvZiBhbiBFeFRhZ0NyZWF0b3JcbnR5cGUgQ29tYmluZWROb25JdGVyYWJsZVByb3BlcnRpZXM8RCBleHRlbmRzIE92ZXJyaWRlcywgQmFzZSBleHRlbmRzIEV4VGFnQ3JlYXRvcjxhbnk+PiA9XG4gIERbJ2RlY2xhcmUnXVxuICAmIERbJ292ZXJyaWRlJ11cbiAgJiBJRFM8RFsnaWRzJ10+XG4gICYgT21pdDxUYWdDcmVhdG9yQXR0cmlidXRlczxCYXNlPiwga2V5b2YgRFsnaXRlcmFibGUnXT5cblxudHlwZSBDb21iaW5lZEl0ZXJhYmxlUHJvcGVydGllczxEIGV4dGVuZHMgT3ZlcnJpZGVzLCBCYXNlIGV4dGVuZHMgRXhUYWdDcmVhdG9yPGFueT4+ID0gQmFzZUl0ZXJhYmxlczxCYXNlPiAmIERbJ2l0ZXJhYmxlJ11cblxuZXhwb3J0IGNvbnN0IGNhbGxTdGFja1N5bWJvbCA9IFN5bWJvbCgnY2FsbFN0YWNrJyk7XG5leHBvcnQgaW50ZXJmYWNlIENvbnN0cnVjdG9yQ2FsbFN0YWNrIGV4dGVuZHMgVGFnQ3JlYXRpb25PcHRpb25zIHtcbiAgW2NhbGxTdGFja1N5bWJvbF0/OiBPdmVycmlkZXNbXTtcbiAgW2s6IHN0cmluZ106IHVua25vd25cbn1cblxuZXhwb3J0IGludGVyZmFjZSBFeHRlbmRUYWdGdW5jdGlvbiB7IChhdHRyczogQ29uc3RydWN0b3JDYWxsU3RhY2sgfCBDaGlsZFRhZ3MsIC4uLmNoaWxkcmVuOiBDaGlsZFRhZ3NbXSk6IEVsZW1lbnQgfVxuXG5pbnRlcmZhY2UgSW5zdGFuY2VVbmlxdWVJRCB7IFtVbmlxdWVJRF06IHN0cmluZyB9XG5leHBvcnQgdHlwZSBJbnN0YW5jZTxUID0gSW5zdGFuY2VVbmlxdWVJRD4gPSBJbnN0YW5jZVVuaXF1ZUlEICYgVFxuXG5leHBvcnQgaW50ZXJmYWNlIEV4dGVuZFRhZ0Z1bmN0aW9uSW5zdGFuY2UgZXh0ZW5kcyBFeHRlbmRUYWdGdW5jdGlvbiB7XG4gIHN1cGVyOiBUYWdDcmVhdG9yPEVsZW1lbnQ+O1xuICBkZWZpbml0aW9uOiBPdmVycmlkZXM7XG4gIHZhbHVlT2Y6ICgpID0+IHN0cmluZztcbiAgZXh0ZW5kZWQ6ICh0aGlzOiBUYWdDcmVhdG9yPEVsZW1lbnQ+LCBfb3ZlcnJpZGVzOiBPdmVycmlkZXMgfCAoKGluc3RhbmNlPzogSW5zdGFuY2UpID0+IE92ZXJyaWRlcykpID0+IEV4dGVuZFRhZ0Z1bmN0aW9uSW5zdGFuY2U7XG59XG5cbmludGVyZmFjZSBUYWdDb25zdHVjdG9yIHtcbiAgY29uc3RydWN0b3I6IEV4dGVuZFRhZ0Z1bmN0aW9uSW5zdGFuY2U7XG59XG5cbnR5cGUgQ29tYmluZWRUaGlzVHlwZTxEIGV4dGVuZHMgT3ZlcnJpZGVzLCBCYXNlIGV4dGVuZHMgRXhUYWdDcmVhdG9yPGFueT4+ID1cbiAgVGFnQ29uc3R1Y3RvciAmXG4gIFJlYWRXcml0ZUF0dHJpYnV0ZXM8XG4gICAgSXRlcmFibGVQcm9wZXJ0aWVzPENvbWJpbmVkSXRlcmFibGVQcm9wZXJ0aWVzPEQsIEJhc2U+PlxuICAgICYgQ29tYmluZWROb25JdGVyYWJsZVByb3BlcnRpZXM8RCwgQmFzZT4sXG4gICAgRFsnZGVjbGFyZSddXG4gICAgJiBEWydvdmVycmlkZSddXG4gICAgJiBDb21iaW5lZEl0ZXJhYmxlUHJvcGVydGllczxELCBCYXNlPlxuICAgICYgT21pdDxUYWdDcmVhdG9yQXR0cmlidXRlczxCYXNlPiwga2V5b2YgQ29tYmluZWRJdGVyYWJsZVByb3BlcnRpZXM8RCwgQmFzZT4+XG4gID5cblxudHlwZSBTdGF0aWNSZWZlcmVuY2VzPERlZmluaXRpb25zIGV4dGVuZHMgT3ZlcnJpZGVzLCBCYXNlIGV4dGVuZHMgRXhUYWdDcmVhdG9yPGFueT4+ID0gUGlja1R5cGU8XG4gIERlZmluaXRpb25zWydkZWNsYXJlJ11cbiAgJiBEZWZpbml0aW9uc1snb3ZlcnJpZGUnXVxuICAmIFRhZ0NyZWF0b3JBdHRyaWJ1dGVzPEJhc2U+LFxuICBhbnlcbj5cblxuLyogVGhlIHRhZyBjcmVhdG9yIHJldHVybmVkIGJ5IGV4dGVuZGVkKC4uLiksIG9yIGEgdHlwZSBkZXNjcmliaW5nIHdoeSB0aGUgZGVmaW5pdGlvbnMgYXJlIGludmFsaWQgKi9cbnR5cGUgRXh0ZW5kZWRUYWdSZXN1bHQ8QmFzZUNyZWF0b3IgZXh0ZW5kcyBFeFRhZ0NyZWF0b3I8YW55PiwgU3VwcGxpZWREZWZpbml0aW9ucywgRGVmaW5pdGlvbnMgZXh0ZW5kcyBPdmVycmlkZXM+ID1cbiAgQ2hlY2tDb25zdHJ1Y3RlZFJldHVybjxTdXBwbGllZERlZmluaXRpb25zLFxuICAgIENoZWNrUHJvcGVydHlDbGFzaGVzPEJhc2VDcmVhdG9yLCBEZWZpbml0aW9ucyxcbiAgICAgIEV4VGFnQ3JlYXRvcjxcbiAgICAgICAgSXRlcmFibGVQcm9wZXJ0aWVzPENvbWJpbmVkSXRlcmFibGVQcm9wZXJ0aWVzPERlZmluaXRpb25zLCBCYXNlQ3JlYXRvcj4+XG4gICAgICAgICYgQ29tYmluZWROb25JdGVyYWJsZVByb3BlcnRpZXM8RGVmaW5pdGlvbnMsIEJhc2VDcmVhdG9yPixcbiAgICAgICAgQmFzZUNyZWF0b3IsXG4gICAgICAgIERlZmluaXRpb25zLFxuICAgICAgICBTdGF0aWNSZWZlcmVuY2VzPERlZmluaXRpb25zLCBCYXNlQ3JlYXRvcj5cbiAgICAgID5cbiAgICA+XG4gID5cblxuLyogVGhlIGNvbnN0cmFpbnQgb24gdGhlIGRlZmluaXRpb25zIHBhc3NlZCB0byBleHRlbmRlZCgpLiBJdCBpcyBuZXZlciBhIHJlc3RyaWN0aW9uIChhbnkgb2JqZWN0IHNhdGlzZmllcyBpdCksIGJ1dFxuVFMgdXNlcyBpdCBhcyB0aGUgY29udGV4dHVhbCB0eXBlIG9mIHRoZSBkZWZpbml0aW9ucywgc28gdGhlIGV2ZW50IHBhcmFtZXRlciBvZiBhbiBldmVudCBoYW5kbGVyIGluIGBvdmVycmlkZWAgaXNcbnR5cGVkIChlZzogYG9ua2V5ZG93bihlKWAgZ2l2ZXMgYGVgIHRoZSB0eXBlIEtleWJvYXJkRXZlbnQpLiBUaGUgaGFuZGxlcnMgaGF2ZSBubyBgdGhpc2AgcGFyYW1ldGVyLCBzbyBgdGhpc2AgaXMgZ2l2ZW5cbmJ5IFRoaXNUeXBlPD4gYXMgZm9yIG90aGVyIG1lbWJlcnMgKCM3MSkuIFRoZSBpbmRleCBzaWduYXR1cmVzIHN0b3AgdGhpcyBiZWluZyBhIFwid2VhayB0eXBlXCIsIHdoaWNoIGFuIG9iamVjdFxud2l0aCBub25lIG9mIGl0cyAob3B0aW9uYWwpIG1lbWJlcnMgd291bGQgZmFpbCB0byBzYXRpc2Z5LiAqL1xudHlwZSBEZWZpbml0aW9uc0NvbnRleHQgPSB7XG4gIFtrOiBzdHJpbmddOiB1bmtub3duO1xuICBvdmVycmlkZT86IHsgW2s6IHN0cmluZ106IHVua25vd24gfSAmIHtcbiAgICBbSyBpbiBrZXlvZiBHbG9iYWxFdmVudEhhbmRsZXJzXT86IEV4Y2x1ZGU8R2xvYmFsRXZlbnRIYW5kbGVyc1tLXSwgbnVsbD4gZXh0ZW5kcyAoZTogaW5mZXIgRSkgPT4gaW5mZXIgUlxuICAgICAgPyAoKGU6IEUpID0+IFIpIHwgbnVsbFxuICAgICAgOiBHbG9iYWxFdmVudEhhbmRsZXJzW0tdXG4gIH1cbn1cbi8qIElmIG5vdGhpbmcgY291bGQgYmUgaW5mZXJyZWQgZm9yIHRoZSBkZWZpbml0aW9ucyAoZWc6IGBleHRlbmRlZCh7fSlgKSwgVFMgZ2l2ZXMgdGhlIGNvbnN0cmFpbnQsIHdoaWNoIGlzIHRyZWF0ZWQgYXMgbm8gZGVmaW5pdGlvbnMgKi9cbnR5cGUgU3VwcGxpZWQ8Uz4gPSBbU10gZXh0ZW5kcyBbRGVmaW5pdGlvbnNDb250ZXh0XSA/IFtEZWZpbml0aW9uc0NvbnRleHRdIGV4dGVuZHMgW1NdID8ge30gOiBTIDogUztcbnR5cGUgU3VwcGxpZWRPdmVycmlkZXM8Uz4gPSBTdXBwbGllZDxTPiBleHRlbmRzIE92ZXJyaWRlcyA/IFN1cHBsaWVkPFM+IDoge307XG5cbi8vIGB0aGlzYCBpbiB0aGlzLmV4dGVuZGVkKC4uLikgaXMgQmFzZUNyZWF0b3JcbmludGVyZmFjZSBFeHRlbmRlZFRhZyB7XG4gIDxcbiAgICBCYXNlQ3JlYXRvciBleHRlbmRzIEV4VGFnQ3JlYXRvcjxhbnk+LFxuICAgIFN1cHBsaWVkRGVmaW5pdGlvbnMgZXh0ZW5kcyBEZWZpbml0aW9uc0NvbnRleHQsXG4gICAgRGVmaW5pdGlvbnMgZXh0ZW5kcyBPdmVycmlkZXMgPSBTdXBwbGllZE92ZXJyaWRlczxTdXBwbGllZERlZmluaXRpb25zPixcbiAgICBUYWdJbnN0YW5jZSBleHRlbmRzIEluc3RhbmNlVW5pcXVlSUQgPSBJbnN0YW5jZVVuaXF1ZUlEXG4gID4odGhpczogQmFzZUNyZWF0b3IsIF86IChpbnN0OlRhZ0luc3RhbmNlKSA9PiBTdXBwbGllZERlZmluaXRpb25zICYgVGhpc1R5cGU8Q29tYmluZWRUaGlzVHlwZTxEZWZpbml0aW9ucywgQmFzZUNyZWF0b3I+PilcbiAgOiBFeHRlbmRlZFRhZ1Jlc3VsdDxCYXNlQ3JlYXRvciwgU3VwcGxpZWQ8U3VwcGxpZWREZWZpbml0aW9ucz4sIERlZmluaXRpb25zPlxuXG4gIDxcbiAgICBCYXNlQ3JlYXRvciBleHRlbmRzIEV4VGFnQ3JlYXRvcjxhbnk+LFxuICAgIFN1cHBsaWVkRGVmaW5pdGlvbnMgZXh0ZW5kcyBEZWZpbml0aW9uc0NvbnRleHQsXG4gICAgRGVmaW5pdGlvbnMgZXh0ZW5kcyBPdmVycmlkZXMgPSBTdXBwbGllZE92ZXJyaWRlczxTdXBwbGllZERlZmluaXRpb25zPlxuICA+KHRoaXM6IEJhc2VDcmVhdG9yLCBfOiBTdXBwbGllZERlZmluaXRpb25zICYgVGhpc1R5cGU8Q29tYmluZWRUaGlzVHlwZTxEZWZpbml0aW9ucywgQmFzZUNyZWF0b3I+PilcbiAgOiBFeHRlbmRlZFRhZ1Jlc3VsdDxCYXNlQ3JlYXRvciwgU3VwcGxpZWQ8U3VwcGxpZWREZWZpbml0aW9ucz4sIERlZmluaXRpb25zPlxufVxuXG50eXBlIENoZWNrSXNJdGVyYWJsZVByb3BlcnR5VmFsdWU8VCwgUHJlZml4IGV4dGVuZHMgc3RyaW5nID0gJyc+ID0ge1xuICBbSyBpbiBrZXlvZiBUXTogRXhjbHVkZTxUW0tdLCB1bmRlZmluZWQ+IGV4dGVuZHMgSXRlcmFibGVQcm9wZXJ0eVByaW1pdGl2ZVxuICA/IG5ldmVyIC8vIFRoaXMgaXNuJ3QgYSBwcm9ibGVtIGFzIGl0J3MgYW4gSXRlcmFibGVQcm9wZXJ0eVByaW1pdGl2ZVxuICA6IEV4Y2x1ZGU8VFtLXSwgdW5kZWZpbmVkPiBleHRlbmRzIEZ1bmN0aW9uXG4gICAgPyB7IFtQIGluIGAke1ByZWZpeH0ke0sgJiBzdHJpbmd9YF06IEV4Y2x1ZGU8VFtLXSwgdW5kZWZpbmVkPiB9IC8vIEl0ZXJhYmxlUHJvcGVydHlQcmltaXRpdmUgZG9lc24ndCBhbGxvdyBGdW5jdGlvbnNcbiAgICA6IEV4Y2x1ZGU8VFtLXSwgdW5kZWZpbmVkPiBleHRlbmRzIG9iamVjdCAvLyBJdGVyYWJsZVByb3BlcnR5UHJpbWl0aXZlIGFsbG93cyBvYmplY3RzIGlmIHRoZXkgYXJlIGFyZSBtYXBzIG9mIEl0ZXJhYmxlUHJvcGVydHlQcmltaXRpdmVzXG4gICAgICA/IEV4Y2x1ZGU8VFtLXSwgdW5kZWZpbmVkPiBleHRlbmRzIEFycmF5PGluZmVyIFo+IC8vIC4uLi5vciBhcnJheXMgb2YgSXRlcmFibGVQcm9wZXJ0eVByaW1pdGl2ZXNcbiAgICAgICAgPyBaIGV4dGVuZHMgSXRlcmFibGVQcm9wZXJ0eVZhbHVlID8gbmV2ZXIgOiB7IFtQIGluIGAke1ByZWZpeH0ke0sgJiBzdHJpbmd9YF06IEV4Y2x1ZGU8WltdLCB1bmRlZmluZWQ+IH0vLyBJZiBpdCdzIGFuIGFycmF5bSBjaGVjayB0aGUgYXJyYXkgbWVtYmVyIHVuaW9uIGlzIGFsc28gYXNzaWduYWJsZSB0byBJdGVyYWJsZVByb3BlcnR5UHJpbWl0aXZlXG4gICAgICAgIDogQ2hlY2tJc0l0ZXJhYmxlUHJvcGVydHlWYWx1ZTxFeGNsdWRlPFRbS10sIHVuZGVmaW5lZD4sIGAke1ByZWZpeH0ke0sgJiBzdHJpbmd9LmA+XG4gICAgICA6IHsgW1AgaW4gYCR7UHJlZml4fSR7SyAmIHN0cmluZ31gXTogRXhjbHVkZTxUW0tdLCB1bmRlZmluZWQ+IH1cbn1ba2V5b2YgVF0gZXh0ZW5kcyBpbmZlciBPXG4gID8geyBbSyBpbiBrZXlvZiBPXTogT1tLXSB9XG4gIDogbmV2ZXI7XG5cbnR5cGUgQ2hlY2tDb25zdHJ1Y3RlZFJldHVybjxTdXBwbGllZERlZmluaXRpb25zLCBSZXN1bHQ+ID1cbiAgU3VwcGxpZWREZWZpbml0aW9ucyBleHRlbmRzIHsgY29uc3RydWN0ZWQ6IGFueSB9XG4gID8gU3VwcGxpZWREZWZpbml0aW9ucyBleHRlbmRzIENvbnN0cnVjdGVkXG4gICAgPyBSZXN1bHRcbiAgICA6IHsgXCJgY29uc3RydWN0ZWRgIGRvZXMgbm90IHJldHVybiBDaGlsZFRhZ3NcIjogU3VwcGxpZWREZWZpbml0aW9uc1snY29uc3RydWN0ZWQnXSB9XG4gIDogRXhjZXNzS2V5czxTdXBwbGllZERlZmluaXRpb25zLCBPdmVycmlkZXMgJiBDb25zdHJ1Y3RlZD4gZXh0ZW5kcyBuZXZlclxuICAgID8gUmVzdWx0XG4gICAgOiBTdXBwbGllZERlZmluaXRpb25zIGV4dGVuZHMgeyBpdGVyYWJsZTogYW55IH1cbiAgICAgID8geyBcIlRoZSBleHRlbmRlZCB0YWcgZGVmaW50aW9uIGNvbnRhaW5zIG5vbi1pdGVyYWJsZSB0eXBlc1wiOiBFeGNsdWRlPENoZWNrSXNJdGVyYWJsZVByb3BlcnR5VmFsdWU8U3VwcGxpZWREZWZpbml0aW9uc1snaXRlcmFibGUnXT4sIHVuZGVmaW5lZD4gfVxuICAgICAgOiB7IFwiVGhlIGV4dGVuZGVkIHRhZyBkZWZpbnRpb24gY29udGFpbnMgdW5rbm93biBvciBpbmNvcnJlY3RseSB0eXBlZCBrZXlzXCI6IGtleW9mIEV4Y2Vzc0tleXM8U3VwcGxpZWREZWZpbml0aW9ucywgT3ZlcnJpZGVzICYgQ29uc3RydWN0ZWQ+IH1cblxuZXhwb3J0IGludGVyZmFjZSBUYWdDcmVhdGlvbk9wdGlvbnMge1xuICBkZWJ1Z2dlcj86IGJvb2xlYW5cbn1cblxudHlwZSBSZVR5cGVkRXZlbnRIYW5kbGVyczxUPiA9IHtcbiAgW0sgaW4ga2V5b2YgVF06IEsgZXh0ZW5kcyBrZXlvZiBHbG9iYWxFdmVudEhhbmRsZXJzXG4gICAgPyBFeGNsdWRlPEdsb2JhbEV2ZW50SGFuZGxlcnNbS10sIG51bGw+IGV4dGVuZHMgKGU6IGluZmVyIEUpPT5pbmZlciBSXG4gICAgICA/ICgoZTogRSk9PlIpIHwgbnVsbFxuICAgICAgOiBUW0tdXG4gICAgOiBUW0tdXG59XG5cbnR5cGUgQXN5bmNBdHRyPFg+ID0gQXN5bmNQcm92aWRlcjxYPiB8IFByb21pc2VMaWtlPEFzeW5jUHJvdmlkZXI8WD4gfCBYPlxuZXhwb3J0IHR5cGUgUG9zc2libHlBc3luYzxYPiA9IFtYXSBleHRlbmRzIFtvYmplY3RdIC8qIE5vdCBcIm5ha2VkXCIgdG8gcHJldmVudCB1bmlvbiBkaXN0cmlidXRpb24gKi9cbiAgPyBYIGV4dGVuZHMgQXN5bmNQcm92aWRlcjxpbmZlciBVPlxuICAgID8gWCBleHRlbmRzIChBc3luY1Byb3ZpZGVyPFU+ICYgVSlcbiAgICAgID8gVSB8IEFzeW5jQXR0cjxVPiAvLyBpdGVyYWJsZSBwcm9wZXJ0eVxuICAgICAgOiBYIHwgUHJvbWlzZUxpa2U8WD4gLy8gc29tZSBvdGhlciBBc3luY1Byb3ZpZGVyXG4gICAgOiBYIGV4dGVuZHMgKGFueVtdIHwgRnVuY3Rpb24pXG4gICAgICA/IFggZXh0ZW5kcyBQYXJ0aWFsPEFzeW5jRXh0cmFJdGVyYWJsZTxpbmZlciBVPj5cbiAgICAgICAgPyBYIHwgVSB8IEFzeW5jQXR0cjxVPiAvLyBpdGVyYWJsZSBhcnJheSBwcm9wZXJ0eSwgd2hpY2ggY2FuIGJlIGFzc2lnbmVkIGEgcGxhaW4gYXJyYXlcbiAgICAgICAgOiBYIHwgQXN5bmNBdHRyPFg+ICAvLyBBcnJheSBvciBGdW5jdGlvbiwgd2hpY2ggY2FuIGJlIHByb3ZpZGVkIGFzeW5jXG4gICAgICA6IHsgW0sgaW4ga2V5b2YgWF0/OiBQb3NzaWJseUFzeW5jPFhbS10+IH0gfCBQYXJ0aWFsPFg+IHwgQXN5bmNBdHRyPFBhcnRpYWw8WD4+IC8vIE90aGVyIG9iamVjdCAtIHBhcnRpYWxseSwgcG9zc2libGUgYXN5bmNcbiAgOiBYIHwgQXN5bmNBdHRyPFg+IC8vIFNvbWV0aGluZyBlbHNlIChudW1iZXIsIGV0YyksIHdoaWNoIGNhbiBiZSBwcm92aWRlZCBhc3luY1xuXG50eXBlIFJlYWRXcml0ZUF0dHJpYnV0ZXM8RSwgQmFzZSA9IEU+ID0gRSBleHRlbmRzIHsgYXR0cmlidXRlczogYW55IH1cbiAgPyAoT21pdDxFLCAnYXR0cmlidXRlcyc+ICYge1xuICAgIGdldCBhdHRyaWJ1dGVzKCk6IE5hbWVkTm9kZU1hcDtcbiAgICBzZXQgYXR0cmlidXRlcyh2OiBQb3NzaWJseUFzeW5jPE9taXQ8QmFzZSwnYXR0cmlidXRlcyc+Pik7XG4gIH0pXG4gIDogKE9taXQ8RSwgJ2F0dHJpYnV0ZXMnPilcblxuZXhwb3J0IHR5cGUgVGFnQ3JlYXRvckFyZ3M8QT4gPSBbXSB8IFtBICYgVGFnQ3JlYXRpb25PcHRpb25zXSB8IFtBICYgVGFnQ3JlYXRpb25PcHRpb25zLCAuLi5DaGlsZFRhZ3NbXV0gfCBDaGlsZFRhZ3NbXVxuLyogQSBUYWdDcmVhdG9yIGlzIGEgZnVuY3Rpb24gdGhhdCBvcHRpb25hbGx5IHRha2VzIGF0dHJpYnV0ZXMgJiBjaGlsZHJlbiwgYW5kIGNyZWF0ZXMgdGhlIHRhZ3MuXG4gIFRoZSBhdHRyaWJ1dGVzIGFyZSBQb3NzaWJseUFzeW5jLiBUaGUgcmV0dXJuIGhhcyBgY29uc3RydWN0b3JgIHNldCB0byB0aGlzIGZ1bmN0aW9uIChzaW5jZSBpdCBpbnN0YW50aWF0ZWQgaXQpXG4qL1xuZXhwb3J0IHR5cGUgVGFnQ3JlYXRvckZ1bmN0aW9uPEJhc2UgZXh0ZW5kcyBvYmplY3Q+ID0gKC4uLmFyZ3M6IFRhZ0NyZWF0b3JBcmdzPFBvc3NpYmx5QXN5bmM8QmFzZT4gJiBUaGlzVHlwZTxCYXNlPj4pID0+IFJlYWRXcml0ZUF0dHJpYnV0ZXM8QmFzZT5cblxuLyogQSBUYWdDcmVhdG9yIGlzIFRhZ0NyZWF0b3JGdW5jdGlvbiBkZWNvcmF0ZWQgd2l0aCBzb21lIGV4dHJhIG1ldGhvZHMuIFRoZSBTdXBlciAmIFN0YXRpY3MgYXJncyBhcmUgb25seVxuZXZlciBzcGVjaWZpZWQgYnkgRXh0ZW5kZWRUYWcgKGludGVybmFsbHkpLCBhbmQgc28gaXMgbm90IGV4cG9ydGVkICovXG50eXBlIEV4VGFnQ3JlYXRvcjxCYXNlIGV4dGVuZHMgb2JqZWN0LFxuICBTdXBlciBleHRlbmRzICh1bmtub3duIHwgRXhUYWdDcmVhdG9yPGFueT4pID0gdW5rbm93bixcbiAgU3VwZXJEZWZzIGV4dGVuZHMgT3ZlcnJpZGVzID0ge30sXG4gIFN0YXRpY3MgPSB7fSxcbj4gPSBUYWdDcmVhdG9yRnVuY3Rpb248UmVUeXBlZEV2ZW50SGFuZGxlcnM8QmFzZT4+ICYge1xuICAvKiBJdCBjYW4gYWxzbyBiZSBleHRlbmRlZCAqL1xuICBleHRlbmRlZDogRXh0ZW5kZWRUYWdcbiAgLyogSXQgaXMgYmFzZWQgb24gYSBcInN1cGVyXCIgVGFnQ3JlYXRvciAqL1xuICBzdXBlcjogU3VwZXJcbiAgLyogSXQgaGFzIGEgZnVuY3Rpb24gdGhhdCBleHBvc2VzIHRoZSBkaWZmZXJlbmNlcyBiZXR3ZWVuIHRoZSB0YWdzIGl0IGNyZWF0ZXMgYW5kIGl0cyBzdXBlciAqL1xuICBkZWZpbml0aW9uPzogT3ZlcnJpZGVzICYgSW5zdGFuY2VVbmlxdWVJRDsgLyogQ29udGFpbnMgdGhlIGRlZmluaXRpb25zICYgVW5pcXVlSUQgZm9yIGFuIGV4dGVuZGVkIHRhZy4gdW5kZWZpbmVkIGZvciBiYXNlIHRhZ3MgKi9cbiAgLyogSXQgaGFzIGEgbmFtZSAoc2V0IHRvIGEgY2xhc3Mgb3IgZGVmaW5pdGlvbiBsb2NhdGlvbiksIHdoaWNoIGlzIGhlbHBmdWwgd2hlbiBkZWJ1Z2dpbmcgKi9cbiAgcmVhZG9ubHkgbmFtZTogc3RyaW5nO1xuICAvKiBDYW4gdGVzdCBpZiBhbiBlbGVtZW50IHdhcyBjcmVhdGVkIGJ5IHRoaXMgZnVuY3Rpb24gb3IgYSBiYXNlIHRhZyBmdW5jdGlvbi4gRGVjbGFyZWQgYXMgYSB0eXBlIHByZWRpY2F0ZVxuICBzbyBgaW5zdGFuY2VvZmAgbmFycm93cyB0byB0aGUgdHlwZSBvZiBlbGVtZW50IHRoaXMgZnVuY3Rpb24gY3JlYXRlcyAoVFMgNS4zKykgKi9cbiAgW1N5bWJvbC5oYXNJbnN0YW5jZV0oZWx0OiBhbnkpOiBlbHQgaXMgUmVhZFdyaXRlQXR0cmlidXRlczxSZVR5cGVkRXZlbnRIYW5kbGVyczxCYXNlPj47XG59ICYgSW5zdGFuY2VVbmlxdWVJRCAmXG4vLyBgU3RhdGljc2AgaGVyZSBpcyB0aGF0IHNhbWUgYXMgU3RhdGljUmVmZXJlbmNlczxTdXBlciwgU3VwZXJEZWZzPiwgYnV0IHRoZSBjaXJjdWxhciByZWZlcmVuY2UgYnJlYWtzIFRTXG4vLyBzbyB3ZSBjb21wdXRlIHRoZSBTdGF0aWNzIG91dHNpZGUgdGhpcyB0eXBlIGRlY2xhcmF0aW9uIGFzIHBhc3MgdGhlbSBhcyBhIHJlc3VsdFxuU3RhdGljc1xuXG5leHBvcnQgdHlwZSBUYWdDcmVhdG9yPEJhc2UgZXh0ZW5kcyBvYmplY3Q+ID0gRXhUYWdDcmVhdG9yPEJhc2UsIG5ldmVyLCBuZXZlciwge30+XG4iLCAiaW1wb3J0IHsgaXNQcm9taXNlTGlrZSB9IGZyb20gJy4vZGVmZXJyZWQuanMnO1xuaW1wb3J0IHsgSWdub3JlLCBhc3luY0l0ZXJhdG9yLCBkZWZpbmVJdGVyYWJsZVByb3BlcnR5LCBpc0FzeW5jSXRlciB9IGZyb20gJy4vaXRlcmF0b3JzLmpzJztcbmltcG9ydCB0eXBlIHsgSXRlcmFibGVCYWNrbG9nIH0gZnJvbSAnLi9pdGVyYXRvcnMuanMnO1xuaW1wb3J0IHsgV2hlblBhcmFtZXRlcnMsIFdoZW5SZXR1cm4sIHdoZW5VbnRpbFJlbW92ZWQgfSBmcm9tICcuL3doZW4uanMnO1xuaW1wb3J0IHsgREVCVUcsIGNvbnNvbGUsIHRpbWVPdXRXYXJuIH0gZnJvbSAnLi9kZWJ1Zy5qcyc7XG5pbXBvcnQgeyB0eXBlIEZlZWQsIGFzRmVlZCwgY3VycmVudEZlZWQsIGVuZEZlZWQsIGlzRmVlZGluZywgc3RhcnRGZWVkLCBzdG9wRmVlZCB9IGZyb20gJy4vZmVlZHMuanMnO1xuaW1wb3J0IHsgaXNOb2RlLCBpc0VsZW1lbnQsIGlzSFRNTEVsZW1lbnQgfSBmcm9tICcuL2RvbS5qcyc7XG5pbXBvcnQgdHlwZSB7IENoaWxkVGFncywgQ29uc3RydWN0ZWQsIEluc3RhbmNlLCBPdmVycmlkZXMsIFRhZ0NyZWF0aW9uT3B0aW9ucywgVGFnQ3JlYXRvciwgVGFnQ3JlYXRvckZ1bmN0aW9uLCBFeHRlbmRUYWdGdW5jdGlvbkluc3RhbmNlLCBFeHRlbmRUYWdGdW5jdGlvbiB9IGZyb20gJy4vdGFncy5qcyc7XG5pbXBvcnQgeyBjYWxsU3RhY2tTeW1ib2wgfSBmcm9tICcuL3RhZ3MuanMnO1xuXG4vKiBFeHBvcnQgdXNlZnVsIHN0dWZmIGZvciB1c2VycyBvZiB0aGUgYnVuZGxlZCBjb2RlICovXG5leHBvcnQgeyBSZWFkeSB9IGZyb20gJy4vd2hlbi5qcyc7XG5cbi8qIHdoZW4oY29udGFpbmVyLCAuLi5zb3VyY2VzKTogdGhlIHJlc3VsdCBzdG9wcyB3aGVuIHRoZSBjb250YWluZXIgaXMgcmVtb3ZlZCBmcm9tIHRoZSBkb2N1bWVudCwgYXMgYGVsdC53aGVuKC4uLilgXG4gIGRvZXMuIFRoZSBjb250YWluZXIgY2FuIGJlIGFueSBlbGVtZW50LCBpbmNsdWRpbmcgb25lIEFJLVVJIGRpZG4ndCBjcmVhdGUgKCM3NCkgKi9cbmV4cG9ydCBmdW5jdGlvbiB3aGVuPFMgZXh0ZW5kcyBXaGVuUGFyYW1ldGVycz4oY29udGFpbmVyOiBFbGVtZW50LCAuLi5zb3VyY2VzOiBTKTogV2hlblJldHVybjxTPiB7XG4gIHJldHVybiB3aGVuVW50aWxSZW1vdmVkKHNoYXJlZE11dGF0aW9uVHJhY2tlcihjb250YWluZXIub3duZXJEb2N1bWVudCksIGNvbnRhaW5lciwgLi4uc291cmNlcyk7XG59XG5leHBvcnQgdHlwZSB7IENoaWxkVGFncywgSW5zdGFuY2UsIFRhZ0NyZWF0b3IsIFRhZ0NyZWF0b3JGdW5jdGlvbiB9IGZyb20gJy4vdGFncy5qcydcbmV4cG9ydCAqIGFzIEl0ZXJhdG9ycyBmcm9tICcuL2l0ZXJhdG9ycy5qcyc7XG5cbmV4cG9ydCBjb25zdCBVbmlxdWVJRCA9IFN5bWJvbChcIlVuaXF1ZSBJRFwiKTtcbmNvbnN0IHRyYWNrTm9kZXMgPSBTeW1ib2woXCJ0cmFja05vZGVzXCIpO1xuY29uc3QgdHJhY2tMZWdhY3kgPSBTeW1ib2woXCJvblJlbW92YWxGcm9tRE9NXCIpO1xuXG4vKiBTdXBwb3J0IGZvciBIVE1MIGF0dHJpYnV0ZSBuYW1lcyBpbiBjcmVhdGVFbGVtZW50IChodG0sIEpTWCkgKCM1OSkuIEFJLVVJIGFzc2lnbnMgZWxlbWVudCBwcm9wZXJ0aWVzLCBzb1xuICBgY2xhc3NgLCBgZm9yYCwgYHRhYmluZGV4YCwgYGRhdGEtKmAgZXRjLiAod2hpY2ggYXJlbid0IHByb3BlcnR5IG5hbWVzKSB3b3VsZCBvdGhlcndpc2UgYmUgaWdub3JlZC4gRWFjaCBiYXNlXG4gIHRhZyBjcmVhdG9yIGhhcyBhbiBgaHRtbEF0dHJpYnV0ZUluZm9gLCBkZXNjcmliaW5nIHRoZSBlbGVtZW50cyBpdCBjcmVhdGVzLiAqL1xuY29uc3QgaHRtbEF0dHJpYnV0ZUluZm8gPSBTeW1ib2woXCJodG1sQXR0cmlidXRlSW5mb1wiKTtcbnR5cGUgSHRtbEF0dHJpYnV0ZUluZm8gPSB7XG4gIG5hbWVzcGFjZWQ6IGJvb2xlYW47XG4gIHNhbXBsZSgpOiBFbGVtZW50OyAvLyBBbiBlbGVtZW50IG9mIHRoZSB0eXBlIHRoZSB0YWcgY3JlYXRvciBtYWtlcywgdXNlZCB0byB0ZXN0IGZvciBwcm9wZXJ0eSBuYW1lc1xuICBjYXNlTWFwKCk6IE1hcDxzdHJpbmcsIHN0cmluZz47IC8vIExvd2VyLWNhc2UgcHJvcGVydHkgbmFtZXMgdGhhdCBkaWZmZXIgZnJvbSB0aGUgcHJvcGVydHkgbmFtZSwgZWcuIHRhYmluZGV4IC0+IHRhYkluZGV4XG59O1xuY29uc3QgaHRtbEF0dHJpYnV0ZUFsaWFzZXM6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7IGNsYXNzOiAnY2xhc3NOYW1lJywgZm9yOiAnaHRtbEZvcicgfTtcblxuLyogVHJhbnNsYXRlIEhUTUwgYXR0cmlidXRlIG5hbWVzIGluIGBhdHRyc2AgaW50byB0aGUgcHJvcGVydHkgbmFtZXMgdGhlIHRhZyBjcmVhdG9yIGV4cGVjdHMuIE5hbWVzIHRoYXQgZG9uJ3RcbiAgY29ycmVzcG9uZCB0byBhIHByb3BlcnR5IChzdWNoIGFzIGRhdGEtKiBhbmQgYXJpYS0qKSBhcmUgcmV0dXJuZWQgc2VwYXJhdGVseSwgdG8gYmUgc2V0IHdpdGggc2V0QXR0cmlidXRlICovXG5mdW5jdGlvbiBmcm9tSHRtbEF0dHJpYnV0ZXMoY3JlYXRvcjogYW55LCBhdHRyczogUmVjb3JkPHN0cmluZywgYW55Pik6IFtwcm9wczogUmVjb3JkPHN0cmluZywgYW55PiwgYXR0cmlidXRlczogW3N0cmluZywgc3RyaW5nXVtdIHwgdW5kZWZpbmVkXSB7XG4gIGxldCBiYXNlID0gY3JlYXRvcjtcbiAgd2hpbGUgKGJhc2UgJiYgIShodG1sQXR0cmlidXRlSW5mbyBpbiBiYXNlKSkgYmFzZSA9IGJhc2Uuc3VwZXI7XG4gIGNvbnN0IGluZm86IEh0bWxBdHRyaWJ1dGVJbmZvIHwgdW5kZWZpbmVkID0gYmFzZT8uW2h0bWxBdHRyaWJ1dGVJbmZvXTtcbiAgaWYgKCFpbmZvKSByZXR1cm4gW2F0dHJzLCB1bmRlZmluZWRdO1xuXG4gIC8vIFRydWUgaWYgYGtgIGlzIGRlY2xhcmVkIGJ5IGFuIGV4dGVuZGVkIHRhZ1xuICBjb25zdCBpc0RlY2xhcmVkID0gKGs6IHN0cmluZykgPT4ge1xuICAgIGZvciAobGV0IGYgPSBjcmVhdG9yOyBmPy5kZWZpbml0aW9uOyBmID0gZi5zdXBlcikge1xuICAgICAgY29uc3QgZCA9IGYuZGVmaW5pdGlvbjtcbiAgICAgIGlmICgoZC5kZWNsYXJlICYmIGsgaW4gZC5kZWNsYXJlKSB8fCAoZC5pdGVyYWJsZSAmJiBrIGluIGQuaXRlcmFibGUpIHx8IChkLm92ZXJyaWRlICYmIGsgaW4gZC5vdmVycmlkZSkpIHJldHVybiB0cnVlO1xuICAgIH1cbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cblxuICBsZXQgcHJvcHM6IFJlY29yZDxzdHJpbmcsIGFueT4gfCB1bmRlZmluZWQ7XG4gIGxldCBhdHRyaWJ1dGVzOiBbc3RyaW5nLCBzdHJpbmddW10gfCB1bmRlZmluZWQ7XG4gIGZvciAoY29uc3QgayBvZiBPYmplY3Qua2V5cyhhdHRycykpIHtcbiAgICBpZiAoayBpbiBpbmZvLnNhbXBsZSgpIHx8IGlzRGVjbGFyZWQoaykpIGNvbnRpbnVlO1xuXG4gICAgY29uc3QgdiA9IGF0dHJzW2tdO1xuICAgIGNvbnN0IGlzU3RhdGljID0gdiA9PT0gbnVsbCB8fCB2ID09PSB1bmRlZmluZWQgfHwgWydzdHJpbmcnLCAnbnVtYmVyJywgJ2Jvb2xlYW4nLCAnYmlnaW50J10uaW5jbHVkZXModHlwZW9mIHYpO1xuICAgIGxldCBwcm9wOiBzdHJpbmcgfCB1bmRlZmluZWQ7XG4gICAgbGV0IGFzQXR0cmlidXRlID0gZmFsc2U7XG4gICAgaWYgKGsgPT09ICdjbGFzcycgJiYgaW5mby5uYW1lc3BhY2VkKSB7XG4gICAgICBhc0F0dHJpYnV0ZSA9IHRydWU7IC8vIE5hbWVzcGFjZWQgZWxlbWVudHMgKGVnLiBTVkcpIGhhdmUgYSByZWFkLW9ubHkgY2xhc3NOYW1lXG4gICAgfSBlbHNlIGlmIChrIGluIGh0bWxBdHRyaWJ1dGVBbGlhc2VzKSB7XG4gICAgICBwcm9wID0gaHRtbEF0dHJpYnV0ZUFsaWFzZXNba107XG4gICAgfSBlbHNlIGlmIChrID09PSBrLnRvTG93ZXJDYXNlKCkpIHtcbiAgICAgIGlmICghay5zdGFydHNXaXRoKCdkYXRhLScpICYmICFrLnN0YXJ0c1dpdGgoJ2FyaWEtJykpXG4gICAgICAgIHByb3AgPSBpbmZvLmNhc2VNYXAoKS5nZXQoay5yZXBsYWNlQWxsKCctJywgJycpKTtcbiAgICAgIGlmICghcHJvcCAmJiBrLmluY2x1ZGVzKCctJykpXG4gICAgICAgIGFzQXR0cmlidXRlID0gdHJ1ZTtcbiAgICB9XG5cbiAgICBpZiAoYXNBdHRyaWJ1dGUgJiYgIWlzU3RhdGljKSB7XG4gICAgICAvLyBXZSBjYW4ndCB1c2Ugc2V0QXR0cmlidXRlIGZvciBQcm9taXNlcywgYXN5bmMgaXRlcmFibGVzLCBldGMuIHNvIGxlYXZlIGl0IGFzIGl0IGlzXG4gICAgICBpZiAoREVCVUcpIGNvbnNvbGUud2FybihgY3JlYXRlRWxlbWVudDogYXR0cmlidXRlIFwiJHtrfVwiIGlzIG5vdCBhIHByb3BlcnR5LCBzbyBpdCBuZWVkcyBhIHN0YXRpYyB2YWx1ZWApO1xuICAgICAgY29udGludWU7XG4gICAgfVxuXG4gICAgaWYgKHByb3AgfHwgYXNBdHRyaWJ1dGUpIHtcbiAgICAgIHByb3BzID8/PSB7IC4uLmF0dHJzIH07XG4gICAgICBkZWxldGUgcHJvcHNba107XG4gICAgICBpZiAocHJvcCkge1xuICAgICAgICBwcm9wc1twcm9wXSA9IHY7XG4gICAgICB9IGVsc2UgaWYgKHYgIT09IGZhbHNlICYmIHYgIT09IG51bGwgJiYgdiAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICAgIChhdHRyaWJ1dGVzID8/PSBbXSkucHVzaChbaywgdiA9PT0gdHJ1ZSA/ICcnIDogU3RyaW5nKHYpXSk7XG4gICAgICB9XG4gICAgfVxuICB9XG4gIHJldHVybiBbcHJvcHMgPz8gYXR0cnMsIGF0dHJpYnV0ZXNdO1xufVxuY29uc3QgYWl1aUV4dGVuZGVkVGFnU3R5bGVzID0gXCItLWFpLXVpLWV4dGVuZGVkLXRhZy1zdHlsZXNcIjtcblxuY29uc3QgbG9nTm9kZSA9IERFQlVHXG4/ICgobjogYW55KSA9PiBpc05vZGUobilcbiAgPyAnb3V0ZXJIVE1MJyBpbiBuID8gbi5vdXRlckhUTUwgOiBgJHtuLnRleHRDb250ZW50fSAke24ubm9kZU5hbWV9YFxuICA6IFN0cmluZyhuKSlcbjogKG46IE5vZGUpID0+IHVuZGVmaW5lZDtcblxuLyogQSBob2xkZXIgZm9yIGNvbW1vblByb3BlcnRpZXMgc3BlY2lmaWVkIHdoZW4gYHRhZyguLi5wKWAgaXMgaW52b2tlZCwgd2hpY2ggYXJlIGFsd2F5c1xuICBhcHBsaWVkIChtaXhlZCBpbikgd2hlbiBhbiBlbGVtZW50IGlzIGNyZWF0ZWQgKi9cbmV4cG9ydCBpbnRlcmZhY2UgVGFnRnVuY3Rpb25PcHRpb25zPE90aGVyTWVtYmVycyBleHRlbmRzIFJlY29yZDxzdHJpbmcgfCBzeW1ib2wsIGFueT4gPSB7fT4ge1xuICAvKiogTWVtYmVycyBhZGRlZCB0byBldmVyeSBlbGVtZW50IGNyZWF0ZWQgYnkgdGhlc2UgdGFnIGZ1bmN0aW9ucy4gV2l0aGluIGl0cyBtZXRob2RzIGFuZCBhY2Nlc3NvcnMsIGB0aGlzYCBpcyB0aGUgZWxlbWVudCAqL1xuICBjb21tb25Qcm9wZXJ0aWVzPzogKE90aGVyTWVtYmVycyAmIFRoaXNUeXBlPEVsZW1lbnQgJiBQb0VsZW1lbnRNZXRob2RzICYgT3RoZXJNZW1iZXJzPikgfCB1bmRlZmluZWRcbiAgZG9jdW1lbnQ/OiBEb2N1bWVudFxuICBFcnJvclRhZz86IFRhZ0NyZWF0b3JGdW5jdGlvbjxFbGVtZW50ICYgeyBlcnJvcjogYW55IH0+XG4gIC8qKiBIb3cgdmFsdWVzIGFzc2lnbmVkIHRvIGBpdGVyYWJsZWAgcHJvcGVydGllcyBhcmUgaGVsZCB1bnRpbCBhIGNvbnN1bWVyIHJlYWRzIHRoZW0uIERlZmF1bHQ6ICdsYXRlc3QnLiBTZWUgZ3VpZGUvcHJvdG90eXBlLm1kICovXG4gIGl0ZXJhYmxlQmFja2xvZz86IEl0ZXJhYmxlQmFja2xvZ1xuICAvKiogU2hhcmUgb25lIERPTSByZW1vdmFsIHRyYWNrZXIgKGFuZCBNdXRhdGlvbk9ic2VydmVyKSB3aXRoIGV2ZXJ5IG90aGVyIHRhZygpIGNhbGwgZm9yIHRoZSBzYW1lIGRvY3VtZW50IHRoYXQgYWxzbyBzZXRzIHRoaXMgb3B0aW9uLiBEZWZhdWx0OiB0cnVlLiBTZWUgZ3VpZGUvYXBpLXJlZmVyZW5jZS5tZCAqL1xuICBzaGFyZWRSZW1vdmFsVHJhY2tpbmc/OiBib29sZWFuXG4gIC8qKiBXaGVuIERFQlVHIGlzIG9mZiwgdGVybWluYXRlIHRoZSBzb3VyY2Ugb2YgZHluYW1pYyBjb250ZW50IHJlbW92ZWQgZnJvbSB0aGUgRE9NIHdpdGggYSBzaW5nbGUgc2hhcmVkIEVycm9yLCByYXRoZXIgdGhhbiBjcmVhdGluZyBvbmUgZWFjaCB0aW1lLiBEZWZhdWx0OiB0cnVlLiBTZWUgZ3VpZGUvYXBpLXJlZmVyZW5jZS5tZCAqL1xuICBzaGFyZWRSZW1vdmFsRXJyb3I/OiBib29sZWFuXG4gIC8qKiBSZXBvcnQgZXJyb3JzIHRoYXQgZW5kIGR5bmFtaWMgY29udGVudCAoY2hpbGRyZW4gYW5kIGF0dHJpYnV0ZXMpIHdpdGggY29uc29sZS5lcnJvciwgZXZlbiB3aGVuIERFQlVHIGlzIG9mZi4gRGVmYXVsdDogZmFsc2UuIFNlZSBndWlkZS9hcGktcmVmZXJlbmNlLm1kICovXG4gIGxvZ0R5bmFtaWNFcnJvcnM/OiBib29sZWFuXG4gIC8qKiBBc3NpZ25pbmcgYSB2YWx1ZSwgcHJvbWlzZSBvciBzdHJlYW0gdG8gYW4gYXR0cmlidXRlIG9yIGl0ZXJhYmxlIHByb3BlcnR5IHN0b3BzIGFueSBzdHJlYW0gKG9yIHByb21pc2UpIGFzc2lnbmVkIHRvIGl0IGVhcmxpZXIsIHNvIHRoZSBtb3N0IHJlY2VudCBhc3NpZ25tZW50IHdpbnMuIERlZmF1bHQ6IHRydWUuIFNlZSBndWlkZS9hcGktcmVmZXJlbmNlLm1kICovXG4gIGxhdGVzdEFzc2lnbm1lbnRXaW5zPzogYm9vbGVhblxuICAvKiogQGRlcHJlY2F0ZWQgLSBsZWdhY3kgc3VwcG9ydCAqL1xuICBlbmFibGVPblJlbW92ZWRGcm9tRE9NPzogYm9vbGVhblxufVxuXG4vKiBUaGUgdmFsdWVzIHVzZWQgZm9yIG9wdGlvbnMgbm90IHNwZWNpZmllZCB3aGVuIHRhZygpIGlzIGNhbGxlZC4gQSBzcGVjaWZpZWQgdmFsdWUgYWx3YXlzIG92ZXJyaWRlcyB0aGVzZS4gU2VlIGd1aWRlL2FwaS1yZWZlcmVuY2UubWQgKi9cbmNvbnN0IGRlZmF1bHRUYWdGdW5jdGlvbk9wdGlvbnMgPSBPYmplY3QuZnJlZXplKHtcbiAgaXRlcmFibGVCYWNrbG9nOiAnbGF0ZXN0JyxcbiAgc2hhcmVkUmVtb3ZhbFRyYWNraW5nOiB0cnVlLFxuICBzaGFyZWRSZW1vdmFsRXJyb3I6IHRydWUsXG4gIGxhdGVzdEFzc2lnbm1lbnRXaW5zOiB0cnVlXG59IGFzIGNvbnN0IHNhdGlzZmllcyBQYXJ0aWFsPFRhZ0Z1bmN0aW9uT3B0aW9ucz4pO1xuXG4vKiBNZW1iZXJzIGFwcGxpZWQgdG8gRVZFUlkgdGFnIGNyZWF0ZWQsIGV2ZW4gYmFzZSB0YWdzICovXG5pbnRlcmZhY2UgUG9FbGVtZW50TWV0aG9kcyB7XG4gIGdldCBpZHMoKToge30gJiAodW5kZWZpbmVkIHwgKChhdHRyczogb2JqZWN0LCAuLi5jaGlsZHJlbjogQ2hpbGRUYWdzW10pID0+IFJldHVyblR5cGU8VGFnQ3JlYXRvckZ1bmN0aW9uPGFueT4+KSlcbiAgd2hlbjxUIGV4dGVuZHMgRWxlbWVudCAmIFBvRWxlbWVudE1ldGhvZHMsIFMgZXh0ZW5kcyBXaGVuUGFyYW1ldGVyczxFeGNsdWRlPGtleW9mIFRbJ2lkcyddLCBudW1iZXIgfCBzeW1ib2w+Pj4odGhpczogVCwgLi4ud2hhdDogUyk6IFdoZW5SZXR1cm48Uz47XG4gIC8vIFRoaXMgaXMgYSB2ZXJ5IGluY29tcGxldGUgdHlwZS4gSW4gcHJhY3RpY2UsIHNldChrLCBhdHRycykgcmVxdWlyZXMgYSBkZWVwbHkgcGFydGlhbCBzZXQgb2ZcbiAgLy8gYXR0cmlidXRlcywgaW4gZXhhY3RseSB0aGUgc2FtZSB3YXkgYXMgYSBUYWdGdW5jdGlvbidzIGZpcnN0IG9iamVjdCBwYXJhbWV0ZXJcbiAgc2V0IGF0dHJpYnV0ZXMoYXR0cnM6IG9iamVjdCk7XG4gIGdldCBhdHRyaWJ1dGVzKCk6IE5hbWVkTm9kZU1hcFxufVxuXG4vLyBTdXBwb3J0IGZvciBodHRwczovL3d3dy5ucG1qcy5jb20vcGFja2FnZS9odG0gKG9yIGltcG9ydCBodG0gZnJvbSAnaHR0cHM6Ly9jZG4uanNkZWxpdnIubmV0L25wbS9odG0vbWluaS9pbmRleC5tanMnKVxuLy8gTm90ZTogc2FtZSBzaWduYXR1cmUgYXMgUmVhY3QuY3JlYXRlRWxlbWVudFxudHlwZSBDcmVhdGVFbGVtZW50Tm9kZVR5cGUgPSBUYWdDcmVhdG9yRnVuY3Rpb248YW55PiB8IE5vZGUgfCBrZXlvZiBIVE1MRWxlbWVudFRhZ05hbWVNYXBcbnR5cGUgQ3JlYXRlRWxlbWVudEZyYWdtZW50ID0gQ3JlYXRlRWxlbWVudFsnY3JlYXRlRWxlbWVudCddO1xuZXhwb3J0IGludGVyZmFjZSBDcmVhdGVFbGVtZW50IHtcbiAgLy8gU3VwcG9ydCBmb3IgaHRtLCBKU1gsIGV0Y1xuICBjcmVhdGVFbGVtZW50PE4gZXh0ZW5kcyAoQ3JlYXRlRWxlbWVudE5vZGVUeXBlIHwgQ3JlYXRlRWxlbWVudEZyYWdtZW50KT4oXG4gICAgLy8gXCJuYW1lXCIgY2FuIGEgSFRNTCB0YWcgc3RyaW5nLCBhbiBleGlzdGluZyBub2RlIChqdXN0IHJldHVybnMgaXRzZWxmKSwgb3IgYSB0YWcgZnVuY3Rpb25cbiAgICBuYW1lOiBOLFxuICAgIC8vIFRoZSBhdHRyaWJ1dGVzIHVzZWQgdG8gaW5pdGlhbGlzZSB0aGUgbm9kZSAoaWYgYSBzdHJpbmcgb3IgZnVuY3Rpb24gLSBpZ25vcmUgaWYgaXQncyBhbHJlYWR5IGEgbm9kZSlcbiAgICBhdHRyczogYW55LFxuICAgIC8vIFRoZSBjaGlsZHJlblxuICAgIC4uLmNoaWxkcmVuOiBDaGlsZFRhZ3NbXSk6IE4gZXh0ZW5kcyBDcmVhdGVFbGVtZW50RnJhZ21lbnQgPyBOb2RlW10gOiBOb2RlO1xuICB9XG5cbi8qIFRoZSBpbnRlcmZhY2UgdGhhdCBjcmVhdGVzIGEgc2V0IG9mIFRhZ0NyZWF0b3JzIGZvciB0aGUgc3BlY2lmaWVkIERPTSB0YWdzICovXG5leHBvcnQgaW50ZXJmYWNlIFRhZ0xvYWRlciB7XG4gIC8qKiBCdWlsZHMgRE9NIG5vZGVzIGZyb20gQ2hpbGRUYWdzLCB1c2luZyB0aGUgZG9jdW1lbnQgYW5kIG9wdGlvbnMgb2YgdGhlIG1vc3QgcmVjZW50IGNhbGwgdG8gdGFnKCkgd2l0aG91dCBhIG5hbWVzcGFjZSAqL1xuICBub2RlcyguLi5jOiBDaGlsZFRhZ3NbXSk6IEl0ZXJhYmxlSXRlcmF0b3I8Q2hpbGROb2RlLCB2b2lkLCB1bmtub3duPjtcbiAgVW5pcXVlSUQ6IHR5cGVvZiBVbmlxdWVJRFxuXG4gIC8qXG4gICBTaWduYXR1cmVzIGZvciB0aGUgdGFnIGxvYWRlci4gQWxsIHBhcmFtcyBhcmUgb3B0aW9uYWwgaW4gYW55IGNvbWJpbmF0aW9uLFxuICAgYnV0IG11c3QgYmUgaW4gb3JkZXI6XG4gICAgICB0YWcoXG4gICAgICAgICAgP25hbWVTcGFjZT86IHN0cmluZywgIC8vIGFic2VudCBuYW1lU3BhY2UgaW1wbGllcyBIVE1MXG4gICAgICAgICAgP3RhZ3M/OiBzdHJpbmdbXSwgICAgIC8vIGFic2VudCB0YWdzIGRlZmF1bHRzIHRvIGFsbCBjb21tb24gSFRNTCB0YWdzXG4gICAgICAgICAgP2NvbW1vblByb3BlcnRpZXM/OiBUYWdGdW5jdGlvbk9wdGlvbnM8UT4gLy8gYWJzZW50IGltcGxpZXMgbm9uZSBhcmUgZGVmaW5lZFxuICAgICAgKVxuXG4gICAgICBlZzpcbiAgICAgICAgdGFncygpICAvLyByZXR1cm5zIFRhZ0NyZWF0b3JzIGZvciBhbGwgSFRNTCB0YWdzXG4gICAgICAgIHRhZ3MoWydkaXYnLCdidXR0b24nXSwgeyBteVRoaW5nKCkge30gfSlcbiAgICAgICAgdGFncygnaHR0cDovL25hbWVzcGFjZScsWydGb3JlaWduJ10sIHsgaXNGb3JlaWduOiB0cnVlIH0pXG4gICovXG5cbiAgPFRhZ3MgZXh0ZW5kcyBrZXlvZiBIVE1MRWxlbWVudFRhZ05hbWVNYXA+KCk6IHsgW2sgaW4gTG93ZXJjYXNlPFRhZ3M+XTogVGFnQ3JlYXRvcjxQb0VsZW1lbnRNZXRob2RzICYgSFRNTEVsZW1lbnRUYWdOYW1lTWFwW2tdPiB9ICYgQ3JlYXRlRWxlbWVudFxuICA8VGFncyBleHRlbmRzIGtleW9mIEhUTUxFbGVtZW50VGFnTmFtZU1hcD4odGFnczogVGFnc1tdKTogeyBbayBpbiBMb3dlcmNhc2U8VGFncz5dOiBUYWdDcmVhdG9yPFBvRWxlbWVudE1ldGhvZHMgJiBIVE1MRWxlbWVudFRhZ05hbWVNYXBba10+IH0gJiBDcmVhdGVFbGVtZW50XG4gIDxUYWdzIGV4dGVuZHMga2V5b2YgSFRNTEVsZW1lbnRUYWdOYW1lTWFwLCBRIGV4dGVuZHMgb2JqZWN0PihvcHRpb25zOiBUYWdGdW5jdGlvbk9wdGlvbnM8UT4pOiB7IFtrIGluIExvd2VyY2FzZTxUYWdzPl06IFRhZ0NyZWF0b3I8USAmIFBvRWxlbWVudE1ldGhvZHMgJiBIVE1MRWxlbWVudFRhZ05hbWVNYXBba10+IH0gJiBDcmVhdGVFbGVtZW50XG4gIDxUYWdzIGV4dGVuZHMga2V5b2YgSFRNTEVsZW1lbnRUYWdOYW1lTWFwLCBRIGV4dGVuZHMgb2JqZWN0Pih0YWdzOiBUYWdzW10sIG9wdGlvbnM6IFRhZ0Z1bmN0aW9uT3B0aW9uczxRPik6IHsgW2sgaW4gTG93ZXJjYXNlPFRhZ3M+XTogVGFnQ3JlYXRvcjxRICYgUG9FbGVtZW50TWV0aG9kcyAmIEhUTUxFbGVtZW50VGFnTmFtZU1hcFtrXT4gfSAmIENyZWF0ZUVsZW1lbnRcbiAgPFRhZ3MgZXh0ZW5kcyBzdHJpbmcsIFEgZXh0ZW5kcyBvYmplY3Q+KG5hbWVTcGFjZTogbnVsbCB8IHVuZGVmaW5lZCB8ICcnLCB0YWdzOiBUYWdzW10sIG9wdGlvbnM/OiBUYWdGdW5jdGlvbk9wdGlvbnM8UT4pOiB7IFtrIGluIFRhZ3NdOiBUYWdDcmVhdG9yPFEgJiBQb0VsZW1lbnRNZXRob2RzICYgSFRNTEVsZW1lbnQ+IH0gJiBDcmVhdGVFbGVtZW50XG4gIDxUYWdzIGV4dGVuZHMgc3RyaW5nLCBRIGV4dGVuZHMgb2JqZWN0PihuYW1lU3BhY2U6IHN0cmluZywgdGFnczogVGFnc1tdLCBvcHRpb25zPzogVGFnRnVuY3Rpb25PcHRpb25zPFE+KTogeyBbayBpbiBUYWdzXTogVGFnQ3JlYXRvcjxRICYgUG9FbGVtZW50TWV0aG9kcyAmIEVsZW1lbnQ+IH0gJiBSZWNvcmQ8c3RyaW5nLCBUYWdDcmVhdG9yPFEgJiBQb0VsZW1lbnRNZXRob2RzICYgRWxlbWVudD4+ICYgQ3JlYXRlRWxlbWVudFxufVxuXG5sZXQgaWRDb3VudCA9IChNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiAxZTkgKyAxZTkpKSB8IDA7XG5jb25zdCBzdGFuZGFuZFRhZ3MgPSBbXG4gIFwiYVwiLCBcImFiYnJcIiwgXCJhZGRyZXNzXCIsIFwiYXJlYVwiLCBcImFydGljbGVcIiwgXCJhc2lkZVwiLCBcImF1ZGlvXCIsIFwiYlwiLCBcImJhc2VcIiwgXCJiZGlcIiwgXCJiZG9cIiwgXCJibG9ja3F1b3RlXCIsIFwiYm9keVwiLCBcImJyXCIsIFwiYnV0dG9uXCIsXG4gIFwiY2FudmFzXCIsIFwiY2FwdGlvblwiLCBcImNpdGVcIiwgXCJjb2RlXCIsIFwiY29sXCIsIFwiY29sZ3JvdXBcIiwgXCJkYXRhXCIsIFwiZGF0YWxpc3RcIiwgXCJkZFwiLCBcImRlbFwiLCBcImRldGFpbHNcIiwgXCJkZm5cIiwgXCJkaWFsb2dcIiwgXCJkaXZcIixcbiAgXCJkbFwiLCBcImR0XCIsIFwiZW1cIiwgXCJlbWJlZFwiLCBcImZpZWxkc2V0XCIsIFwiZmlnY2FwdGlvblwiLCBcImZpZ3VyZVwiLCBcImZvb3RlclwiLCBcImZvcm1cIiwgXCJoMVwiLCBcImgyXCIsIFwiaDNcIiwgXCJoNFwiLCBcImg1XCIsIFwiaDZcIiwgXCJoZWFkXCIsXG4gIFwiaGVhZGVyXCIsIFwiaGdyb3VwXCIsIFwiaHJcIiwgXCJodG1sXCIsIFwiaVwiLCBcImlmcmFtZVwiLCBcImltZ1wiLCBcImlucHV0XCIsIFwiaW5zXCIsIFwia2JkXCIsIFwibGFiZWxcIiwgXCJsZWdlbmRcIiwgXCJsaVwiLCBcImxpbmtcIiwgXCJtYWluXCIsIFwibWFwXCIsXG4gIFwibWFya1wiLCBcIm1lbnVcIiwgXCJtZXRhXCIsIFwibWV0ZXJcIiwgXCJuYXZcIiwgXCJub3NjcmlwdFwiLCBcIm9iamVjdFwiLCBcIm9sXCIsIFwib3B0Z3JvdXBcIiwgXCJvcHRpb25cIiwgXCJvdXRwdXRcIiwgXCJwXCIsIFwicGljdHVyZVwiLCBcInByZVwiLFxuICBcInByb2dyZXNzXCIsIFwicVwiLCBcInJwXCIsIFwicnRcIiwgXCJydWJ5XCIsIFwic1wiLCBcInNhbXBcIiwgXCJzY3JpcHRcIiwgXCJzZWFyY2hcIiwgXCJzZWN0aW9uXCIsIFwic2VsZWN0XCIsIFwic2xvdFwiLCBcInNtYWxsXCIsIFwic291cmNlXCIsIFwic3BhblwiLFxuICBcInN0cm9uZ1wiLCBcInN0eWxlXCIsIFwic3ViXCIsIFwic3VtbWFyeVwiLCBcInN1cFwiLCBcInRhYmxlXCIsIFwidGJvZHlcIiwgXCJ0ZFwiLCBcInRlbXBsYXRlXCIsIFwidGV4dGFyZWFcIiwgXCJ0Zm9vdFwiLCBcInRoXCIsIFwidGhlYWRcIiwgXCJ0aW1lXCIsXG4gIFwidGl0bGVcIiwgXCJ0clwiLCBcInRyYWNrXCIsIFwidVwiLCBcInVsXCIsIFwidmFyXCIsIFwidmlkZW9cIiwgXCJ3YnJcIlxuXSBhcyBjb25zdDtcblxuZnVuY3Rpb24gaWRzSW5hY2Nlc3NpYmxlKCk6IG5ldmVyIHtcbiAgdGhyb3cgbmV3IEVycm9yKFwiPGVsdD4uaWRzIGlzIGEgcmVhZC1vbmx5IG1hcCBvZiBFbGVtZW50c1wiKVxufVxuXG4vKiBTeW1ib2xzIHVzZWQgdG8gaG9sZCBJRHMgdGhhdCBjbGFzaCB3aXRoIGZ1bmN0aW9uIHByb3RvdHlwZSBuYW1lcywgc28gdGhhdCB0aGUgUHJveHkgZm9yIGlkcyBjYW4gYmUgbWFkZSBjYWxsYWJsZSAqL1xuY29uc3Qgc2FmZUZ1bmN0aW9uU3ltYm9scyA9IFsuLi5PYmplY3Qua2V5cyhPYmplY3QuZ2V0T3duUHJvcGVydHlEZXNjcmlwdG9ycyhGdW5jdGlvbi5wcm90b3R5cGUpKV0ucmVkdWNlKChhLGIpID0+IHtcbiAgYVtiXSA9IFN5bWJvbChiKTtcbiAgcmV0dXJuIGE7XG59LHt9IGFzIFJlY29yZDxzdHJpbmcsIHN5bWJvbD4pO1xuZnVuY3Rpb24ga2V5Rm9yKGlkOiBzdHJpbmcgfCBzeW1ib2wpIHsgcmV0dXJuIGlkIGluIHNhZmVGdW5jdGlvblN5bWJvbHMgPyBzYWZlRnVuY3Rpb25TeW1ib2xzW2lkIGFzIGtleW9mIHR5cGVvZiBzYWZlRnVuY3Rpb25TeW1ib2xzXSA6IGlkIH07XG5cbmZ1bmN0aW9uIGlzQ2hpbGRUYWcoeDogYW55KTogeCBpcyBDaGlsZFRhZ3Mge1xuICByZXR1cm4gdHlwZW9mIHggPT09ICdzdHJpbmcnXG4gICAgfHwgdHlwZW9mIHggPT09ICdudW1iZXInXG4gICAgfHwgdHlwZW9mIHggPT09ICdib29sZWFuJ1xuICAgIHx8IGlzTm9kZSh4KVxuICAgIHx8IHggPT09IG51bGxcbiAgICB8fCB4ID09PSB1bmRlZmluZWRcbiAgICAvLyBDYW4ndCBhY3R1YWxseSB0ZXN0IGZvciB0aGUgY29udGFpbmVkIHR5cGUsIHNvIHdlIGFzc3VtZSBpdCdzIGEgQ2hpbGRUYWcgYW5kIGxldCBpdCBmYWlsIGF0IHJ1bnRpbWVcbiAgICB8fCBBcnJheS5pc0FycmF5KHgpXG4gICAgfHwgaXNQcm9taXNlTGlrZSh4KVxuICAgIHx8IGlzQXN5bmNJdGVyKHgpXG4gICAgfHwgKHR5cGVvZiB4ID09PSAnb2JqZWN0JyAmJiBTeW1ib2wuaXRlcmF0b3IgaW4geCAmJiB0eXBlb2YgeFtTeW1ib2wuaXRlcmF0b3JdID09PSAnZnVuY3Rpb24nKTtcbn1cblxuLyogdGFnICovXG5cbmV4cG9ydCBjb25zdCB0YWcgPSA8VGFnTG9hZGVyPmZ1bmN0aW9uIDxUYWdzIGV4dGVuZHMgc3RyaW5nLFxuICBUMSBleHRlbmRzIChzdHJpbmcgfCBUYWdzW10gfCBUYWdGdW5jdGlvbk9wdGlvbnM8UT4pLFxuICBUMiBleHRlbmRzIChUYWdzW10gfCBUYWdGdW5jdGlvbk9wdGlvbnM8UT4pLFxuICBRIGV4dGVuZHMgb2JqZWN0XG4+KFxuICBfMTogVDEsXG4gIF8yOiBUMixcbiAgXzM/OiBUYWdGdW5jdGlvbk9wdGlvbnM8UT5cbik6IFJlY29yZDxzdHJpbmcsIFRhZ0NyZWF0b3I8USAmIEVsZW1lbnQ+PiB7XG4gIHR5cGUgTmFtZXNwYWNlZEVsZW1lbnRCYXNlID0gVDEgZXh0ZW5kcyBzdHJpbmcgPyBUMSBleHRlbmRzICcnID8gSFRNTEVsZW1lbnQgOiBFbGVtZW50IDogSFRNTEVsZW1lbnQ7XG5cbiAgLyogV29yayBvdXQgd2hpY2ggcGFyYW1ldGVyIGlzIHdoaWNoLiBUaGVyZSBhcmUgNiB2YXJpYXRpb25zOlxuICAgIHRhZygpICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIFtdXG4gICAgdGFnKGNvbW1vblByb3BlcnRpZXMpICAgICAgICAgICAgICAgICAgICAgICAgICAgW29iamVjdF1cbiAgICB0YWcodGFnc1tdKSAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBbc3RyaW5nW11dXG4gICAgdGFnKHRhZ3NbXSwgY29tbW9uUHJvcGVydGllcykgICAgICAgICAgICAgICAgICAgW3N0cmluZ1tdLCBvYmplY3RdXG4gICAgdGFnKG5hbWVzcGFjZSB8IG51bGwsIHRhZ3NbXSkgICAgICAgICAgICAgICAgICAgW3N0cmluZyB8IG51bGwsIHN0cmluZ1tdXVxuICAgIHRhZyhuYW1lc3BhY2UgfCBudWxsLCB0YWdzW10sIGNvbW1vblByb3BlcnRpZXMpIFtzdHJpbmcgfCBudWxsLCBzdHJpbmdbXSwgb2JqZWN0XVxuICAqL1xuICBjb25zdCBbbmFtZVNwYWNlLCB0YWdzLCBzcGVjaWZpZWRPcHRpb25zXSA9ICh0eXBlb2YgXzEgPT09ICdzdHJpbmcnKSB8fCBfMSA9PT0gbnVsbFxuICAgID8gW18xLCBfMiBhcyBUYWdzW10sIF8zIGFzIFRhZ0Z1bmN0aW9uT3B0aW9uczxRPiB8IHVuZGVmaW5lZF1cbiAgICA6IEFycmF5LmlzQXJyYXkoXzEpXG4gICAgICA/IFtudWxsLCBfMSBhcyBUYWdzW10sIF8yIGFzIFRhZ0Z1bmN0aW9uT3B0aW9uczxRPiB8IHVuZGVmaW5lZF1cbiAgICAgIDogW251bGwsIHN0YW5kYW5kVGFncywgXzEgYXMgVGFnRnVuY3Rpb25PcHRpb25zPFE+IHwgdW5kZWZpbmVkXTtcblxuICAvKiBBcHBseSB0aGUgZGVmYXVsdHMgZm9yIGFueSBvcHRpb24gdGhhdCBpc24ndCBzcGVjaWZpZWQgKG9yIGlzIHNwZWNpZmllZCBhcyB1bmRlZmluZWQpICovXG4gIGNvbnN0IG9wdGlvbnM6IFRhZ0Z1bmN0aW9uT3B0aW9uczxRPiA9IHsgLi4uc3BlY2lmaWVkT3B0aW9ucyB9O1xuICBmb3IgKGNvbnN0IGsgaW4gZGVmYXVsdFRhZ0Z1bmN0aW9uT3B0aW9ucykge1xuICAgIGNvbnN0IGtleSA9IGsgYXMga2V5b2YgdHlwZW9mIGRlZmF1bHRUYWdGdW5jdGlvbk9wdGlvbnM7XG4gICAgaWYgKG9wdGlvbnNba2V5XSA9PT0gdW5kZWZpbmVkKVxuICAgICAgKG9wdGlvbnMgYXMgYW55KVtrZXldID0gZGVmYXVsdFRhZ0Z1bmN0aW9uT3B0aW9uc1trZXldO1xuICB9XG5cbiAgY29uc3QgY29tbW9uUHJvcGVydGllcyA9IG9wdGlvbnM/LmNvbW1vblByb3BlcnRpZXM7XG4gIGNvbnN0IGxhdGVzdEFzc2lnbm1lbnRXaW5zID0gQm9vbGVhbihvcHRpb25zPy5sYXRlc3RBc3NpZ25tZW50V2lucyk7XG4gIGNvbnN0IHRoaXNEb2MgPSBvcHRpb25zPy5kb2N1bWVudCA/PyBnbG9iYWxUaGlzLmRvY3VtZW50O1xuICBjb25zdCBpc1Rlc3RFbnYgPSB0aGlzRG9jLmRvY3VtZW50VVJJID09PSAnYWJvdXQ6dGVzdGluZyc7XG4gIGNvbnN0IER5bmFtaWNFbGVtZW50RXJyb3IgPSBvcHRpb25zPy5FcnJvclRhZyB8fCBmdW5jdGlvbiBEeWFtaWNFbGVtZW50RXJyb3IoeyBlcnJvciB9OiB7IGVycm9yOiBFcnJvciB8IEl0ZXJhdG9yUmVzdWx0PEVycm9yPiB9KSB7XG4gICAgcmV0dXJuIHRoaXNEb2MuY3JlYXRlQ29tbWVudChlcnJvciBpbnN0YW5jZW9mIEVycm9yID8gZXJyb3IudG9TdHJpbmcoKSA6ICdFcnJvcjpcXG4nICsgSlNPTi5zdHJpbmdpZnkoZXJyb3IsIG51bGwsIDIpKTtcbiAgfVxuXG4gIC8qIFJlcG9ydCBhbiBlcnJvciB0aGF0IGhhcyBlbmRlZCBkeW5hbWljIGNvbnRlbnQ6IGFsd2F5cyBpZiB0aGUgbG9nRHluYW1pY0Vycm9ycyBvcHRpb24gaXMgc2V0ICgjNjYpLCBvdGhlcndpc2Ugb25seVxuICAgIGlmIERFQlVHIGlzIG9uLiBgd2hlcmVgIGlzIHRoZSBlbGVtZW50IGFmZmVjdGVkIChvciB0aGUgbm9kZXMsIGlmIHRoZXkgYXJlIG5vdCBpbiBhbiBlbGVtZW50KSAqL1xuICBmdW5jdGlvbiByZXBvcnREeW5hbWljRXJyb3IobWVzc2FnZTogc3RyaW5nLCBlcnJvcjogdW5rbm93biwgd2hlcmU6IE5vZGUgfCBOb2RlW10sIC4uLmRlYnVnSW5mbzogc3RyaW5nW10pIHtcbiAgICBpZiAob3B0aW9ucz8ubG9nRHluYW1pY0Vycm9ycylcbiAgICAgIGdsb2JhbFRoaXMuY29uc29sZS5lcnJvcignKEFJLVVJKScsIG1lc3NhZ2UsIGVycm9yLCB3aGVyZSwgLi4uKERFQlVHID8gZGVidWdJbmZvIDogW10pKTtcbiAgICBlbHNlXG4gICAgICBjb25zb2xlLndhcm4obWVzc2FnZSwgZXJyb3IsIEFycmF5LmlzQXJyYXkod2hlcmUpID8gd2hlcmUubWFwKGxvZ05vZGUpLmpvaW4oJ1xcbicpIDogbG9nTm9kZSh3aGVyZSksIC4uLmRlYnVnSW5mbyk7XG4gIH1cblxuICBjb25zdCByZW1vdmVkTm9kZXMgPSBvcHRpb25zPy5zaGFyZWRSZW1vdmFsVHJhY2tpbmcgPyBzaGFyZWRNdXRhdGlvblRyYWNrZXIodGhpc0RvYykgOiBtdXRhdGlvblRyYWNrZXIodGhpc0RvYyk7XG5cbiAgZnVuY3Rpb24gRG9tUHJvbWlzZUNvbnRhaW5lcihsYWJlbD86IGFueSkge1xuICAgIHJldHVybiB0aGlzRG9jLmNyZWF0ZUNvbW1lbnQobGFiZWw/IGxhYmVsLnRvU3RyaW5nKCkgOkRFQlVHXG4gICAgICA/IG5ldyBFcnJvcihcInByb21pc2VcIikuc3RhY2s/LnJlcGxhY2UoL15FcnJvcjogLywgJycpIHx8IFwicHJvbWlzZVwiXG4gICAgICA6IFwicHJvbWlzZVwiKVxuICB9XG5cbiAgaWYgKCF0aGlzRG9jLmdldEVsZW1lbnRCeUlkKGFpdWlFeHRlbmRlZFRhZ1N0eWxlcykpIHtcbiAgICB0aGlzRG9jLmhlYWQuYXBwZW5kQ2hpbGQoT2JqZWN0LmFzc2lnbih0aGlzRG9jLmNyZWF0ZUVsZW1lbnQoXCJTVFlMRVwiKSwge2lkOiBhaXVpRXh0ZW5kZWRUYWdTdHlsZXN9ICkpO1xuICB9XG5cbiAgLyogUHJvcGVydGllcyBhcHBsaWVkIHRvIGV2ZXJ5IHRhZyB3aGljaCBjYW4gYmUgaW1wbGVtZW50ZWQgYnkgcmVmZXJlbmNlLCBzaW1pbGFyIHRvIHByb3RvdHlwZXMgKi9cbiAgY29uc3Qgd2FybmVkID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHRhZ1Byb3RvdHlwZXM6IFBvRWxlbWVudE1ldGhvZHMgPSBPYmplY3QuY3JlYXRlKFxuICAgIG51bGwsXG4gICAge1xuICAgICAgd2hlbjoge1xuICAgICAgICB3cml0YWJsZTogZmFsc2UsXG4gICAgICAgIGNvbmZpZ3VyYWJsZTogdHJ1ZSxcbiAgICAgICAgZW51bWVyYWJsZTogZmFsc2UsXG4gICAgICAgIHZhbHVlOiBmdW5jdGlvbiAoLi4ud2hhdDogV2hlblBhcmFtZXRlcnMpIHtcbiAgICAgICAgICAvLyBUaGUgcmVzdWx0IHN0b3BzIHdoZW4gdGhpcyBlbGVtZW50IGlzIHJlbW92ZWQgZnJvbSB0aGUgZG9jdW1lbnQgKCM3NClcbiAgICAgICAgICByZXR1cm4gd2hlblVudGlsUmVtb3ZlZChyZW1vdmVkTm9kZXMsIHRoaXMsIC4uLndoYXQpXG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBhdHRyaWJ1dGVzOiB7XG4gICAgICAgIC4uLk9iamVjdC5nZXRPd25Qcm9wZXJ0eURlc2NyaXB0b3IoRWxlbWVudC5wcm90b3R5cGUsICdhdHRyaWJ1dGVzJyksXG4gICAgICAgIHNldCh0aGlzOiBFbGVtZW50LCBhOiBvYmplY3QpIHtcbiAgICAgICAgICBpZiAoaXNBc3luY0l0ZXIoYSkpIHtcbiAgICAgICAgICAgIGNvbnN0IGFpID0gYXN5bmNJdGVyYXRvcihhKTtcbiAgICAgICAgICAgIGNvbnN0IHN0ZXAgPSAoKSA9PiBhaS5uZXh0KCkudGhlbihcbiAgICAgICAgICAgICAgKHsgZG9uZSwgdmFsdWUgfSkgPT4geyBhc3NpZ25Qcm9wcyh0aGlzLCB2YWx1ZSk7IGRvbmUgfHwgc3RlcCgpIH1cbiAgICAgICAgICAgICkuY2F0Y2goXG4gICAgICAgICAgICAgIGV4ID0+IGNvbnNvbGUud2FybihleClcbiAgICAgICAgICAgICk7XG4gICAgICAgICAgICBzdGVwKCk7XG4gICAgICAgICAgfVxuICAgICAgICAgIGVsc2UgYXNzaWduUHJvcHModGhpcywgYSk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBpZHM6IHtcbiAgICAgICAgLy8gLmlkcyBpcyBhIGdldHRlciB0aGF0IHdoZW4gaW52b2tlZCBmb3IgdGhlIGZpcnN0IHRpbWVcbiAgICAgICAgLy8gbGF6aWx5IGNyZWF0ZXMgYSBQcm94eSB0aGF0IHByb3ZpZGVzIGxpdmUgYWNjZXNzIHRvIGNoaWxkcmVuIGJ5IGlkXG4gICAgICAgIGNvbmZpZ3VyYWJsZTogdHJ1ZSxcbiAgICAgICAgZW51bWVyYWJsZTogdHJ1ZSxcbiAgICAgICAgc2V0OiBpZHNJbmFjY2Vzc2libGUsXG4gICAgICAgIGdldCh0aGlzOiBFbGVtZW50KSB7XG4gICAgICAgICAgLy8gTm93IHdlJ3ZlIGJlZW4gYWNjZXNzZWQsIGNyZWF0ZSB0aGUgcHJveHlcbiAgICAgICAgICBjb25zdCBpZFByb3h5ID0gbmV3IFByb3h5KCgoKT0+e30pIGFzIHVua25vd24gYXMgUmVjb3JkPHN0cmluZyB8IHN5bWJvbCwgV2Vha1JlZjxFbGVtZW50Pj4sIHtcbiAgICAgICAgICAgIGFwcGx5KHRhcmdldCwgdGhpc0FyZywgYXJncykge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIHJldHVybiB0aGlzQXJnLmNvbnN0cnVjdG9yLmRlZmluaXRpb24uaWRzW2FyZ3NbMF0uaWRdKC4uLmFyZ3MpXG4gICAgICAgICAgICAgIH0gY2F0Y2ggKGV4KSB7XG4gICAgICAgICAgICAgICAgdGhyb3cgbmV3IEVycm9yKGA8ZWx0Pi5pZHMuJHthcmdzPy5bMF0/LmlkfSBpcyBub3QgYSB0YWctY3JlYXRpbmcgZnVuY3Rpb25gLCB7IGNhdXNlOiBleCB9KTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfSxcbiAgICAgICAgICAgIGNvbnN0cnVjdDogaWRzSW5hY2Nlc3NpYmxlLFxuICAgICAgICAgICAgZGVmaW5lUHJvcGVydHk6IGlkc0luYWNjZXNzaWJsZSxcbiAgICAgICAgICAgIGRlbGV0ZVByb3BlcnR5OiBpZHNJbmFjY2Vzc2libGUsXG4gICAgICAgICAgICBzZXQ6IGlkc0luYWNjZXNzaWJsZSxcbiAgICAgICAgICAgIHNldFByb3RvdHlwZU9mOiBpZHNJbmFjY2Vzc2libGUsXG4gICAgICAgICAgICBnZXRQcm90b3R5cGVPZigpIHsgcmV0dXJuIG51bGwgfSxcbiAgICAgICAgICAgIC8vIFRoZSB0YXJnZXQgbXVzdCBzdGF5IGV4dGVuc2libGUsIGFzIGl0IGNhY2hlcyB0aGUgaWRzIGFuZCByZXBvcnRzIHRoZW0gYXMgaXRzIG93biBwcm9wZXJ0aWVzLFxuICAgICAgICAgICAgLy8gc28gUHJveHkgcnVsZXMgcmVxdWlyZSBpc0V4dGVuc2libGUoKSB0byByZXBvcnQgdGhhdC4gZGVmaW5lUHJvcGVydHkgYW5kIHNldCBzdGlsbCByZWZ1c2UgbmV3IG1lbWJlcnMuXG4gICAgICAgICAgICBpc0V4dGVuc2libGUoKSB7IHJldHVybiB0cnVlIH0sXG4gICAgICAgICAgICBwcmV2ZW50RXh0ZW5zaW9uczogaWRzSW5hY2Nlc3NpYmxlLFxuICAgICAgICAgICAgZ2V0T3duUHJvcGVydHlEZXNjcmlwdG9yKHRhcmdldCwgcCkge1xuICAgICAgICAgICAgICBpZiAodGhpcy5nZXQhKHRhcmdldCwgcCwgbnVsbCkpXG4gICAgICAgICAgICAgICAgcmV0dXJuIFJlZmxlY3QuZ2V0T3duUHJvcGVydHlEZXNjcmlwdG9yKHRhcmdldCwga2V5Rm9yKHApKTtcbiAgICAgICAgICAgIH0sXG4gICAgICAgICAgICBoYXModGFyZ2V0LCBwKSB7XG4gICAgICAgICAgICAgIGNvbnN0IHIgPSB0aGlzLmdldCEodGFyZ2V0LCBwLCBudWxsKTtcbiAgICAgICAgICAgICAgcmV0dXJuIEJvb2xlYW4ocik7XG4gICAgICAgICAgICB9LFxuICAgICAgICAgICAgb3duS2V5czogKHRhcmdldCkgPT4ge1xuICAgICAgICAgICAgICBjb25zdCBpZHMgPSBbLi4udGhpcy5xdWVyeVNlbGVjdG9yQWxsKGBbaWRdYCldLm1hcChlID0+IGUuaWQpO1xuICAgICAgICAgICAgICBjb25zdCB1bmlxdWUgPSBbLi4ubmV3IFNldChpZHMpXTtcbiAgICAgICAgICAgICAgaWYgKERFQlVHICYmIGlkcy5sZW5ndGggIT09IHVuaXF1ZS5sZW5ndGgpXG4gICAgICAgICAgICAgICAgY29uc29sZS5sb2coYEVsZW1lbnQgY29udGFpbnMgbXVsdGlwbGUsIHNoYWRvd2VkIGRlY2VuZGFudCBpZHNgLCB1bmlxdWUpO1xuICAgICAgICAgICAgICByZXR1cm4gdW5pcXVlO1xuICAgICAgICAgICAgfSxcbiAgICAgICAgICAgIGdldDogKHRhcmdldCwgcCwgcmVjZWl2ZXIpID0+IHtcbiAgICAgICAgICAgICAgaWYgKHR5cGVvZiBwID09PSAnc3RyaW5nJykge1xuICAgICAgICAgICAgICAgIGNvbnN0IHBrID0ga2V5Rm9yKHApO1xuICAgICAgICAgICAgICAgIC8vIENoZWNrIGlmIHdlJ3ZlIGNhY2hlZCB0aGlzIElEIGFscmVhZHlcbiAgICAgICAgICAgICAgICBpZiAocGsgaW4gdGFyZ2V0KSB7XG4gICAgICAgICAgICAgICAgICAvLyBDaGVjayB0aGUgZWxlbWVudCBpcyBzdGlsbCBjb250YWluZWQgd2l0aGluIHRoaXMgZWxlbWVudCB3aXRoIHRoZSBzYW1lIElEXG4gICAgICAgICAgICAgICAgICBjb25zdCByZWYgPSB0YXJnZXRbcGtdLmRlcmVmKCk7XG4gICAgICAgICAgICAgICAgICBpZiAocmVmICYmIHJlZi5pZCA9PT0gcCAmJiB0aGlzLmNvbnRhaW5zKHJlZikpXG4gICAgICAgICAgICAgICAgICAgIHJldHVybiByZWY7XG4gICAgICAgICAgICAgICAgICBkZWxldGUgdGFyZ2V0W3BrXTtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgbGV0IGU6IEVsZW1lbnQgfCB1bmRlZmluZWQ7XG4gICAgICAgICAgICAgICAgaWYgKERFQlVHKSB7XG4gICAgICAgICAgICAgICAgICBjb25zdCBubCA9IHRoaXMucXVlcnlTZWxlY3RvckFsbCgnIycgKyBDU1MuZXNjYXBlKHApKTtcbiAgICAgICAgICAgICAgICAgIGlmIChubC5sZW5ndGggPiAxKSB7XG4gICAgICAgICAgICAgICAgICAgIGlmICghd2FybmVkLmhhcyhwKSkge1xuICAgICAgICAgICAgICAgICAgICAgIHdhcm5lZC5hZGQocCk7XG4gICAgICAgICAgICAgICAgICAgICAgY29uc29sZS5sb2coYEVsZW1lbnQgY29udGFpbnMgbXVsdGlwbGUsIHNoYWRvd2VkIGRlY2VuZGFudHMgd2l0aCBJRCBcIiR7cH1cImAvKixgXFxuXFx0JHtsb2dOb2RlKHRoaXMpfWAqLyk7XG4gICAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICAgIGUgPSBubFswXTtcbiAgICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgICAgZSA9IHRoaXMucXVlcnlTZWxlY3RvcignIycgKyBDU1MuZXNjYXBlKHApKSA/PyB1bmRlZmluZWQ7XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGlmIChlKVxuICAgICAgICAgICAgICAgICAgUmVmbGVjdC5zZXQodGFyZ2V0LCBwaywgbmV3IFdlYWtSZWYoZSksIHRhcmdldCk7XG4gICAgICAgICAgICAgICAgcmV0dXJuIGU7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICAvLyAuLmFuZCByZXBsYWNlIHRoZSBnZXR0ZXIgd2l0aCB0aGUgUHJveHlcbiAgICAgICAgICBPYmplY3QuZGVmaW5lUHJvcGVydHkodGhpcywgJ2lkcycsIHtcbiAgICAgICAgICAgIGNvbmZpZ3VyYWJsZTogdHJ1ZSxcbiAgICAgICAgICAgIGVudW1lcmFibGU6IHRydWUsXG4gICAgICAgICAgICBzZXQ6IGlkc0luYWNjZXNzaWJsZSxcbiAgICAgICAgICAgIGdldCgpIHsgcmV0dXJuIGlkUHJveHkgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIC8vIC4uLmFuZCByZXR1cm4gdGhhdCBmcm9tIHRoZSBnZXR0ZXIsIHNvIHN1YnNlcXVlbnQgcHJvcGVydHlcbiAgICAgICAgICAvLyBhY2Nlc3NlcyBnbyB2aWEgdGhlIFByb3h5XG4gICAgICAgICAgcmV0dXJuIGlkUHJveHk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gICk7XG5cbiAgaWYgKG9wdGlvbnM/LmVuYWJsZU9uUmVtb3ZlZEZyb21ET00pIHtcbiAgICBPYmplY3QuZGVmaW5lUHJvcGVydHkodGFnUHJvdG90eXBlcywnb25SZW1vdmVkRnJvbURPTScse1xuICAgICAgY29uZmlndXJhYmxlOiB0cnVlLFxuICAgICAgZW51bWVyYWJsZTogZmFsc2UsXG4gICAgICBzZXQ6IGZ1bmN0aW9uKGZuPzogKCk9PnZvaWQpe1xuICAgICAgICByZW1vdmVkTm9kZXMub25SZW1vdmFsKFt0aGlzXSwgdHJhY2tMZWdhY3ksIGZuKTtcbiAgICAgIH0sXG4gICAgICBnZXQ6IGZ1bmN0aW9uKCl7XG4gICAgICAgIHJlbW92ZWROb2Rlcy5nZXRSZW1vdmFsSGFuZGxlcih0aGlzLCB0cmFja0xlZ2FjeSk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cbiAgLyogQWRkIGFueSB1c2VyIHN1cHBsaWVkIHByb3RvdHlwZXMgKi9cbiAgaWYgKGNvbW1vblByb3BlcnRpZXMpXG4gICAgZGVlcERlZmluZSh0YWdQcm90b3R5cGVzLCBjb21tb25Qcm9wZXJ0aWVzKTtcblxuICAvKiBUaGUgbm9kZXMgZm9yIGBjYCwgYnVpbHQgYXMgdGhlIGNvbnRlbnQgb2YgdGhlIGR5bmFtaWMgY2hpbGQgYHJlZ2lvbmAgKGlmIGFueSksIHNvIGFueSBkeW5hbWljIGNoaWxkcmVuIHdpdGhpblxuICAgIHRoZW0gYXJlIG5lc3RlZCBpbiBpdCAoIzY1KSAqL1xuICBmdW5jdGlvbiBub2Rlc1dpdGhpbihyZWdpb246IER5bmFtaWNSZWdpb24gfCB1bmRlZmluZWQsIGM6IENoaWxkVGFncyk6IENoaWxkTm9kZVtdIHtcbiAgICBjb25zdCBvdXRlciA9IGVuY2xvc2luZ1JlZ2lvbjtcbiAgICBlbmNsb3NpbmdSZWdpb24gPSByZWdpb247XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBbLi4ubm9kZXMoYyldO1xuICAgIH0gZmluYWxseSB7XG4gICAgICBlbmNsb3NpbmdSZWdpb24gPSBvdXRlcjtcbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiAqbm9kZXMoLi4uY2hpbGRUYWdzOiBDaGlsZFRhZ3NbXSk6IEl0ZXJhYmxlSXRlcmF0b3I8Q2hpbGROb2RlLCB2b2lkLCB1bmtub3duPiB7XG4gICAgZnVuY3Rpb24gbm90VmlhYmxlVGFnKGM6IENoaWxkVGFncykge1xuICAgICAgcmV0dXJuIChjID09PSB1bmRlZmluZWQgfHwgYyA9PT0gbnVsbCB8fCBjID09PSBJZ25vcmUpXG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBjIG9mIGNoaWxkVGFncykge1xuICAgICAgaWYgKG5vdFZpYWJsZVRhZyhjKSlcbiAgICAgICAgY29udGludWU7XG5cbiAgICAgIGlmIChpc1Byb21pc2VMaWtlKGMpKSB7XG4gICAgICAgIGxldCBnOiBDaGlsZE5vZGVbXSB8IHVuZGVmaW5lZCA9IFtEb21Qcm9taXNlQ29udGFpbmVyKCldO1xuICAgICAgICBjb25zdCBlbmNsb3NpbmcgPSBlbmNsb3NpbmdSZWdpb247XG4gICAgICAgIGMudGhlbihyZXBsYWNlbWVudCA9PiB7XG4gICAgICAgICAgY29uc3Qgb2xkID0gZztcbiAgICAgICAgICBpZiAob2xkKSB7XG4gICAgICAgICAgICBnID0gbm9kZXNXaXRoaW4oZW5jbG9zaW5nLCByZXBsYWNlbWVudCk7XG4gICAgICAgICAgICByZW1vdmVkTm9kZXMub25SZW1vdmFsKGcsIHRyYWNrTm9kZXMsICgpPT4geyBnID0gdW5kZWZpbmVkIH0pO1xuICAgICAgICAgICAgZm9yIChsZXQgaT0wOyBpIDwgb2xkLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICAgIGlmIChpID09PSAwKVxuICAgICAgICAgICAgICAgIG9sZFtpXS5yZXBsYWNlV2l0aCguLi5nKTtcbiAgICAgICAgICAgICAgZWxzZVxuICAgICAgICAgICAgICBvbGRbaV0ucmVtb3ZlKCk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBlbmNsb3Npbmc/LnJlcGxhY2VkKG9sZCwgZyk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICBpZiAoZykgeWllbGQgKmc7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICBpZiAoaXNOb2RlKGMpKSB7XG4gICAgICAgIHlpZWxkIGMgYXMgQ2hpbGROb2RlO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cblxuICAgICAgLy8gV2UgaGF2ZSBhbiBpbnRlcmVzdGluZyBjYXNlIGhlcmUgd2hlcmUgYW4gaXRlcmFibGUgU3RyaW5nIGlzIGFuIG9iamVjdCB3aXRoIGJvdGggU3ltYm9sLml0ZXJhdG9yXG4gICAgICAvLyAoaW5oZXJpdGVkIGZyb20gdGhlIFN0cmluZyBwcm90b3R5cGUpIGFuZCBTeW1ib2wuYXN5bmNJdGVyYXRvciAoYXMgaXQncyBiZWVuIGF1Z21lbnRlZCBieSBib3hlZCgpKVxuICAgICAgLy8gYnV0IHdlJ3JlIG9ubHkgaW50ZXJlc3RlZCBpbiBjYXNlcyBsaWtlIEhUTUxDb2xsZWN0aW9uLCBOb2RlTGlzdCwgYXJyYXksIGV0Yy4sIG5vdCB0aGUgZnVua3kgb25lc1xuICAgICAgLy8gSXQgdXNlZCB0byBiZSBhZnRlciB0aGUgaXNBc3luY0l0ZXIoKSB0ZXN0LCBidXQgYSBub24tQXN5bmNJdGVyYXRvciAqbWF5KiBhbHNvIGJlIGEgc3luYyBpdGVyYWJsZVxuICAgICAgLy8gRm9yIG5vdywgd2UgZXhjbHVkZSAoU3ltYm9sLmFzeW5jSXRlcmF0b3IgaW4gYykgaW4gdGhpcyBjYXNlLlxuICAgICAgaWYgKGMgJiYgdHlwZW9mIGMgPT09ICdvYmplY3QnICYmIFN5bWJvbC5pdGVyYXRvciBpbiBjICYmICEoU3ltYm9sLmFzeW5jSXRlcmF0b3IgaW4gYykgJiYgY1tTeW1ib2wuaXRlcmF0b3JdKSB7XG4gICAgICAgIGZvciAoY29uc3QgY2ggb2YgYykge1xuICAgICAgICAgIC8vIEZhc3QgcGF0aHMgZm9yIHRoZSBjb21tb25lc3QgY2hpbGRyZW4sIHdoaWNoIHlpZWxkIGV4YWN0bHkgd2hhdCBgeWllbGQgKm5vZGVzKGNoKWAgd291bGQsXG4gICAgICAgICAgLy8gd2l0aG91dCBjcmVhdGluZyBhIGdlbmVyYXRvciBwZXIgY2hpbGQuIEEgdGhlbmFibGUgTm9kZSBpcyBhIHByb21pc2UsIGFzIGFib3ZlLlxuICAgICAgICAgIGlmIChpc05vZGUoY2gpICYmICFpc1Byb21pc2VMaWtlKGNoKSlcbiAgICAgICAgICAgIHlpZWxkIGNoIGFzIENoaWxkTm9kZTtcbiAgICAgICAgICBlbHNlIGlmICh0eXBlb2YgY2ggPT09ICdzdHJpbmcnKVxuICAgICAgICAgICAgeWllbGQgdGhpc0RvYy5jcmVhdGVUZXh0Tm9kZShjaCk7XG4gICAgICAgICAgZWxzZVxuICAgICAgICAgICAgeWllbGQgKm5vZGVzKGNoKTtcbiAgICAgICAgfVxuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cblxuICAgICAgaWYgKGlzQXN5bmNJdGVyPENoaWxkVGFncz4oYykpIHtcbiAgICAgICAgY29uc3QgaW5zZXJ0aW9uU3RhY2sgPSBERUJVRyA/ICgnXFxuJyArIG5ldyBFcnJvcigpLnN0YWNrPy5yZXBsYWNlKC9eRXJyb3I6IC8sIFwiSW5zZXJ0aW9uIDpcIikpIDogJyc7XG4gICAgICAgIGxldCBhcCA9IGFzeW5jSXRlcmF0b3IoYyk7XG4gICAgICAgIGxldCBub3RZZXRNb3VudGVkID0gdHJ1ZTtcblxuICAgICAgICBjb25zdCB0ZXJtaW5hdGVTb3VyY2UgPSAoZm9yY2U6IGJvb2xlYW4gPSBmYWxzZSkgPT4ge1xuICAgICAgICAgIGlmICghYXAgfHwgIXJlcGxhY2VtZW50Lm5vZGVzKVxuICAgICAgICAgICAgcmV0dXJuIHRydWU7XG4gICAgICAgICAgaWYgKGZvcmNlIHx8IHJlcGxhY2VtZW50Lm5vZGVzLmV2ZXJ5KGUgPT4gcmVtb3ZlZE5vZGVzLmhhcyhlKSkpIHtcbiAgICAgICAgICAgIC8vIFdlJ3JlIGRvbmUgLSB0ZXJtaW5hdGUgdGhlIHNvdXJjZSBxdWlldGx5IChpZSB0aGlzIGlzIG5vdCBhbiBleGNlcHRpb24gYXMgaXQncyBleHBlY3RlZCwgYnV0IHdlJ3JlIGRvbmUpXG4gICAgICAgICAgICByZXBsYWNlbWVudC5ub2Rlcz8uZm9yRWFjaChlID0+IHJlbW92ZWROb2Rlcy5hZGQoZSkpO1xuICAgICAgICAgICAgY29uc3QgcmVhc29uID0gREVCVUcgfHwgIW9wdGlvbnM/LnNoYXJlZFJlbW92YWxFcnJvclxuICAgICAgICAgICAgICA/IG5ldyBFcnJvcihcIkVsZW1lbnQocykgaGF2ZSBiZWVuIHJlbW92ZWQgZnJvbSB0aGUgZG9jdW1lbnQ6IFwiXG4gICAgICAgICAgICAgICAgKyByZXBsYWNlbWVudC5ub2Rlcy5tYXAobG9nTm9kZSkuam9pbignXFxuJylcbiAgICAgICAgICAgICAgICArIGluc2VydGlvblN0YWNrKVxuICAgICAgICAgICAgICA6IHNoYXJlZFJlbW92YWxFcnJvcjtcbiAgICAgICAgICAgIHJlcGxhY2VtZW50Lm5vZGVzID0gbnVsbCE7XG4gICAgICAgICAgICBhcC5yZXR1cm4/LihyZWFzb24pO1xuICAgICAgICAgICAgYXAgPSBudWxsITtcbiAgICAgICAgICAgIHJldHVybiB0cnVlO1xuICAgICAgICAgIH1cbiAgICAgICAgICByZXR1cm4gZmFsc2U7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBJdCdzIHBvc3NpYmxlIHRoYXQgdGhpcyBhc3luYyBpdGVyYXRvciBpcyBhIGJveGVkIG9iamVjdCB0aGF0IGFsc28gaG9sZHMgYSB2YWx1ZVxuICAgICAgICBjb25zdCB1bmJveGVkID0gYy52YWx1ZU9mKCk7XG4gICAgICAgIGNvbnN0IGVuY2xvc2luZyA9IGVuY2xvc2luZ1JlZ2lvbjtcbiAgICAgICAgLy8gYHJlcGxhY2VtZW50YCBpcyBhbHNvIHRoZSBrZXkgZm9yIHRoaXMgZHluYW1pYyBjaGlsZCdzIHJlbW92YWwgaGFuZGxlcnMsIHNvIGl0IGRvZXNuJ3QgcmVwbGFjZSB0aG9zZSBvZlxuICAgICAgICAvLyBhbnkgb3RoZXIgZHluYW1pYyBjaGlsZCBzaG93aW5nIHRoZSBzYW1lIG5vZGVzLCBzdWNoIGFzIHRoZSBvbmUgaXQncyBuZXN0ZWQgaW4gKCM2NSlcbiAgICAgICAgY29uc3QgcmVwbGFjZW1lbnQ6IER5bmFtaWNSZWdpb24gJiBJdGVyYWJsZTxDaGlsZE5vZGU+ID0ge1xuICAgICAgICAgIG5vZGVzOiBudWxsLFxuICAgICAgICAgIC8vIEEgZHluYW1pYyBjaGlsZCBuZXN0ZWQgaW4gdGhpcyBvbmUgaGFzIHJlcGxhY2VkIHNvbWUgb2YgdGhlIG5vZGVzIHRoaXMgb25lIHNob3dzICgjNjUpXG4gICAgICAgICAgcmVwbGFjZWQob2xkOiBDaGlsZE5vZGVbXSwgbm93OiBDaGlsZE5vZGVbXSkge1xuICAgICAgICAgICAgaWYgKCF0aGlzLm5vZGVzKSByZXR1cm47XG4gICAgICAgICAgICBjb25zdCB3YXMgPSBuZXcgU2V0KG9sZCk7XG4gICAgICAgICAgICBjb25zdCBpID0gdGhpcy5ub2Rlcy5maW5kSW5kZXgoZSA9PiB3YXMuaGFzKGUpKTtcbiAgICAgICAgICAgIGlmIChpIDwgMCkgcmV0dXJuO1xuICAgICAgICAgICAgcmVtb3ZlZE5vZGVzLm9uUmVtb3ZhbChvbGQsIHJlcGxhY2VtZW50KTtcbiAgICAgICAgICAgIHRoaXMubm9kZXMgPSBbLi4udGhpcy5ub2Rlcy5zbGljZSgwLCBpKSwgLi4ubm93LCAuLi50aGlzLm5vZGVzLnNsaWNlKGkpLmZpbHRlcihlID0+ICF3YXMuaGFzKGUpKV07XG4gICAgICAgICAgICByZW1vdmVkTm9kZXMub25SZW1vdmFsKG5vdywgcmVwbGFjZW1lbnQsIHRlcm1pbmF0ZVNvdXJjZSk7XG4gICAgICAgICAgICBlbmNsb3Npbmc/LnJlcGxhY2VkKG9sZCwgbm93KTtcbiAgICAgICAgICB9LFxuICAgICAgICAgIFtTeW1ib2wuaXRlcmF0b3JdKCkge1xuICAgICAgICAgICAgcmV0dXJuIHRoaXMubm9kZXM/LltTeW1ib2wuaXRlcmF0b3JdKCkgPz8gKHsgbmV4dCgpIHsgcmV0dXJuIHsgZG9uZTogdHJ1ZSBhcyBjb25zdCwgdmFsdWU6IHVuZGVmaW5lZCB9IH0gfSBhcyBJdGVyYXRvcjxDaGlsZE5vZGU+KVxuICAgICAgICAgIH1cbiAgICAgICAgfTtcbiAgICAgICAgcmVwbGFjZW1lbnQubm9kZXMgPSAodW5ib3hlZCA9PT0gYykgPyBbXSA6IG5vZGVzV2l0aGluKHJlcGxhY2VtZW50LCB1bmJveGVkIGFzIENoaWxkVGFncyk7XG4gICAgICAgIGlmICghcmVwbGFjZW1lbnQubm9kZXMubGVuZ3RoKVxuICAgICAgICAgIHJlcGxhY2VtZW50Lm5vZGVzID0gW0RvbVByb21pc2VDb250YWluZXIoKV07XG4gICAgICAgIHJlbW92ZWROb2Rlcy5vblJlbW92YWwocmVwbGFjZW1lbnQubm9kZXMsIHJlcGxhY2VtZW50LCB0ZXJtaW5hdGVTb3VyY2UpO1xuXG4gICAgICAgIC8vIERFQlVHIHN1cHBvcnRcbiAgICAgICAgY29uc3QgZGVidWdVbm1vdW50ZWQgPSBERUJVR1xuICAgICAgICAgID8gKCgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGNyZWF0ZWRBdCA9IERhdGUubm93KCkgKyB0aW1lT3V0V2FybjtcbiAgICAgICAgICAgIGNvbnN0IGNyZWF0ZWRCeSA9IG5ldyBFcnJvcihcIkNyZWF0ZWQgYnlcIikuc3RhY2s7XG4gICAgICAgICAgICBsZXQgZiA9ICgpID0+IHtcbiAgICAgICAgICAgICAgaWYgKG5vdFlldE1vdW50ZWQgJiYgY3JlYXRlZEF0ICYmIGNyZWF0ZWRBdCA8IERhdGUubm93KCkpIHtcbiAgICAgICAgICAgICAgICBmID0gKCkgPT4geyB9O1xuICAgICAgICAgICAgICAgIGNvbnNvbGUud2FybihgQXN5bmMgZWxlbWVudCBub3QgbW91bnRlZCBhZnRlciAke3RpbWVPdXRXYXJuIC8gMTAwMH0gc2Vjb25kcy4gSWYgaXQgaXMgbmV2ZXIgbW91bnRlZCwgaXQgd2lsbCBsZWFrLmAsIGNyZWF0ZWRCeSwgcmVwbGFjZW1lbnQubm9kZXM/Lm1hcChsb2dOb2RlKSk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJldHVybiBmO1xuICAgICAgICAgIH0pKClcbiAgICAgICAgICA6IG51bGw7XG5cbiAgICAgICAgKGZ1bmN0aW9uIHN0ZXAoKSB7XG4gICAgICAgICAgYXAubmV4dCgpLnRoZW4oZXMgPT4ge1xuICAgICAgICAgICAgaWYgKCFlcy5kb25lKSB7XG4gICAgICAgICAgICAgIGlmICghcmVwbGFjZW1lbnQubm9kZXMpIHtcbiAgICAgICAgICAgICAgICBhcD8udGhyb3c/LihuZXcgRXJyb3IoXCJBbHJlYWR5IHRlcm5pbWF0ZWRcIikpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICBjb25zdCBtb3VudGVkID0gcmVwbGFjZW1lbnQubm9kZXMuZmlsdGVyKGUgPT4gZS5pc0Nvbm5lY3RlZCk7XG4gICAgICAgICAgICAgIGNvbnN0IG4gPSBub3RZZXRNb3VudGVkID8gcmVwbGFjZW1lbnQubm9kZXMgOiBtb3VudGVkO1xuICAgICAgICAgICAgICBpZiAobm90WWV0TW91bnRlZCAmJiBtb3VudGVkLmxlbmd0aCkgbm90WWV0TW91bnRlZCA9IGZhbHNlO1xuXG4gICAgICAgICAgICAgIGlmICghdGVybWluYXRlU291cmNlKCFuLmxlbmd0aCkpIHtcbiAgICAgICAgICAgICAgICBkZWJ1Z1VubW91bnRlZD8uKCk7XG4gICAgICAgICAgICAgICAgY29uc3Qgb2xkID0gcmVwbGFjZW1lbnQubm9kZXM7XG4gICAgICAgICAgICAgICAgcmVtb3ZlZE5vZGVzLm9uUmVtb3ZhbChvbGQsIHJlcGxhY2VtZW50KTtcblxuICAgICAgICAgICAgICAgIHJlcGxhY2VtZW50Lm5vZGVzID0gbm9kZXNXaXRoaW4ocmVwbGFjZW1lbnQsIHVuYm94KGVzLnZhbHVlKSk7XG4gICAgICAgICAgICAgICAgaWYgKCFyZXBsYWNlbWVudC5ub2Rlcy5sZW5ndGgpXG4gICAgICAgICAgICAgICAgICByZXBsYWNlbWVudC5ub2RlcyA9IFtEb21Qcm9taXNlQ29udGFpbmVyKCldO1xuICAgICAgICAgICAgICAgIHJlbW92ZWROb2Rlcy5vblJlbW92YWwocmVwbGFjZW1lbnQubm9kZXMsIHJlcGxhY2VtZW50LCB0ZXJtaW5hdGVTb3VyY2UpO1xuXG4gICAgICAgICAgICAgICAgY29uc3QgcmV0YWluZWQgPSBuLmxlbmd0aCA+IDEgPyBuZXcgU2V0KHJlcGxhY2VtZW50Lm5vZGVzKSA6IHVuZGVmaW5lZDtcbiAgICAgICAgICAgICAgICBmb3IgKGxldCBpPTA7IGk8bi5sZW5ndGg7IGkrKykge1xuICAgICAgICAgICAgICAgICAgaWYgKGk9PT0wKVxuICAgICAgICAgICAgICAgICAgICBuWzBdLnJlcGxhY2VXaXRoKC4uLnJlcGxhY2VtZW50Lm5vZGVzKTtcbiAgICAgICAgICAgICAgICAgIGVsc2UgaWYgKCFyZXRhaW5lZCEuaGFzKG5baV0pKVxuICAgICAgICAgICAgICAgICAgICBuW2ldLnJlbW92ZSgpO1xuICAgICAgICAgICAgICAgICAgcmVtb3ZlZE5vZGVzLmFkZChuW2ldKTtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZW5jbG9zaW5nPy5yZXBsYWNlZChvbGQsIHJlcGxhY2VtZW50Lm5vZGVzKTtcblxuICAgICAgICAgICAgICAgIHN0ZXAoKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pLmNhdGNoKChlcnJvclZhbHVlOiBhbnkpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGVycm9yID0gZXJyb3JWYWx1ZT8udmFsdWUgPz8gZXJyb3JWYWx1ZTtcbiAgICAgICAgICAgIGNvbnN0IG4gPSByZXBsYWNlbWVudC5ub2Rlcz8uZmlsdGVyKG4gPT4gQm9vbGVhbihuPy5wYXJlbnROb2RlKSk7XG4gICAgICAgICAgICBpZiAobj8ubGVuZ3RoKSB7XG4gICAgICAgICAgICAgIHJlcG9ydER5bmFtaWNFcnJvcihcIkR5bmFtaWMgY29udGVudCB0ZXJtaW5hdGlvblwiLCBlcnJvciwgblswXS5wYXJlbnROb2RlID8/IG4sIGluc2VydGlvblN0YWNrKTtcbiAgICAgICAgICAgICAgY29uc3QgZXJyb3JOb2RlID0gRHluYW1pY0VsZW1lbnRFcnJvcih7IGVycm9yIH0pO1xuICAgICAgICAgICAgICBuWzBdLnJlcGxhY2VXaXRoKGVycm9yTm9kZSk7XG4gICAgICAgICAgICAgIG4uc2xpY2UoMSkuZm9yRWFjaChlID0+IGU/LnJlbW92ZSgpKTtcbiAgICAgICAgICAgICAgZW5jbG9zaW5nPy5yZXBsYWNlZChyZXBsYWNlbWVudC5ub2RlcyEsIFtlcnJvck5vZGVdKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGVsc2UgaWYgKHJlcGxhY2VtZW50Lm5vZGVzKVxuICAgICAgICAgICAgICByZXBvcnREeW5hbWljRXJyb3IoXCJEeW5hbWljIGNvbnRlbnQgdGVybWluYXRpb24gKG5vdCBzaG93biwgYXMgaXQgaXMgbm90IGluIHRoZSBkb2N1bWVudClcIiwgZXJyb3IsIHJlcGxhY2VtZW50Lm5vZGVzLCBpbnNlcnRpb25TdGFjayk7XG4gICAgICAgICAgICBlbHNlIC8vIEFscmVhZHkgc3RvcHBlZCwgYXMgaXQgd2FzIHJlbW92ZWQgZnJvbSB0aGUgZG9jdW1lbnRcbiAgICAgICAgICAgICAgY29uc29sZS53YXJuKFwiQ2FuJ3QgcmVwb3J0IGVycm9yXCIsIGVycm9yVmFsdWUpO1xuICAgICAgICAgICAgcmVwbGFjZW1lbnQubm9kZXMgPSBudWxsITtcbiAgICAgICAgICAgIGFwID0gbnVsbCE7XG4gICAgICAgICAgfSk7XG4gICAgICAgIH0pKCk7XG5cbiAgICAgICAgaWYgKHJlcGxhY2VtZW50Lm5vZGVzKSB5aWVsZCogcmVwbGFjZW1lbnQ7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICB5aWVsZCB0aGlzRG9jLmNyZWF0ZVRleHROb2RlKGMudG9TdHJpbmcoKSk7XG4gICAgfVxuICB9XG5cbiAgaWYgKCFuYW1lU3BhY2UpIHtcbiAgICBPYmplY3QuYXNzaWduKHRhZywge1xuICAgICAgbm9kZXMsICAgIC8vIEJ1aWxkIERPTSBOb2RlW10gZnJvbSBDaGlsZFRhZ3NcbiAgICAgIFVuaXF1ZUlEXG4gICAgfSk7XG4gIH1cblxuICAvKiogSnVzdCBkZWVwIGNvcHkgYW4gb2JqZWN0ICovXG4gIGNvbnN0IHBsYWluT2JqZWN0UHJvdG90eXBlID0gT2JqZWN0LmdldFByb3RvdHlwZU9mKHt9KTtcbiAgLyogQSBwbGFpbiBvYmplY3QgKGZyb20gYW4gb2JqZWN0IGxpdGVyYWwsIEpTT04gb3IgT2JqZWN0LmNyZWF0ZShudWxsKSksIG9yIGFuIGFycmF5LCBjYW4gYmUgbWVyZ2VkIGludG8gYW5cbiAgICBleGlzdGluZyBvYmplY3QgYnkgZmllbGQgKGEgXCJkZWVwIHBhcnRpYWxcIiksIG9yIGNvcGllZC4gQW55IG90aGVyIG9iamVjdCAoYW4gaW5zdGFuY2Ugb2YgYSBjbGFzcywgYSBEYXRlLCBhIFVSTCxcbiAgICBhIE1hcC4uLikgY2FuJ3QsIGFuZCBpcyBhc3NpZ25lZCBieSByZWZlcmVuY2UuIE9iamVjdC5wcm90b3R5cGUgaXMgdGhlIG9ubHkgc3RhbmRhcmQgb2JqZWN0IHdob3NlIHByb3RvdHlwZSBpc1xuICAgIG51bGwsIHNvIHRoaXMgaXMgYWxzbyB0cnVlIG9mIHBsYWluIG9iamVjdHMgZnJvbSBhbm90aGVyIHJlYWxtICgjNjkpICovXG4gIGZ1bmN0aW9uIGlzTWVyZ2VhYmxlKHZhbHVlOiBvYmplY3QpOiBib29sZWFuIHtcbiAgICBpZiAoQXJyYXkuaXNBcnJheSh2YWx1ZSkpIHJldHVybiB0cnVlO1xuICAgIGNvbnN0IHByb3RvID0gT2JqZWN0LmdldFByb3RvdHlwZU9mKHZhbHVlKTtcbiAgICByZXR1cm4gIXByb3RvIHx8ICFPYmplY3QuZ2V0UHJvdG90eXBlT2YocHJvdG8pO1xuICB9XG4gIC8qIEFuIGV4aXN0aW5nIHZhbHVlIHRoYXQgYSBwbGFpbiBvYmplY3QgY2FuIGJlIG1lcmdlZCBpbnRvOiBhbnl0aGluZyBlbHNlIChudWxsLCB1bmRlZmluZWQsIGEgcHJpbWl0aXZlIG9yIGFcbiAgICBmdW5jdGlvbikgaXMgcmVwbGFjZWQgYnkgdGhlIHZhbHVlIGFzc2lnbmVkIHRvIGl0ICgjNjkpICovXG4gIGZ1bmN0aW9uIGNhbk1lcmdlSW50byhkZXN0OiB1bmtub3duKTogZGVzdCBpcyBvYmplY3Qge1xuICAgIHJldHVybiBkZXN0ICE9PSBudWxsICYmIHR5cGVvZiBkZXN0ID09PSAnb2JqZWN0JztcbiAgfVxuICAvKiogUm91dGluZSB0byAqZGVmaW5lKiBwcm9wZXJ0aWVzIG9uIGEgZGVzdCBvYmplY3QgZnJvbSBhIHNyYyBvYmplY3QgKiovXG4gIGZ1bmN0aW9uIGRlZXBEZWZpbmUoZDogUmVjb3JkPHN0cmluZyB8IHN5bWJvbCB8IG51bWJlciwgYW55PiwgczogYW55LCBkZWNsYXJhdGlvbj86IHRydWUpOiB2b2lkIHtcbiAgICBpZiAocyA9PT0gbnVsbCB8fCBzID09PSB1bmRlZmluZWQgfHwgdHlwZW9mIHMgIT09ICdvYmplY3QnIHx8IHMgPT09IGQpXG4gICAgICByZXR1cm47XG5cbiAgICBmb3IgKGNvbnN0IFtrLCBzcmNEZXNjXSBvZiBPYmplY3QuZW50cmllcyhPYmplY3QuZ2V0T3duUHJvcGVydHlEZXNjcmlwdG9ycyhzKSkpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGlmICgndmFsdWUnIGluIHNyY0Rlc2MpIHtcbiAgICAgICAgICBjb25zdCB2YWx1ZSA9IHNyY0Rlc2MudmFsdWU7XG5cbiAgICAgICAgICBpZiAodmFsdWUgJiYgaXNBc3luY0l0ZXI8dW5rbm93bj4odmFsdWUpKSB7XG4gICAgICAgICAgICBPYmplY3QuZGVmaW5lUHJvcGVydHkoZCwgaywgc3JjRGVzYyk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIC8vIFRoaXMgaGFzIGEgcmVhbCB2YWx1ZSwgd2hpY2ggbWlnaHQgYmUgYW4gb2JqZWN0LCBzbyB3ZSdsbCBkZWVwRGVmaW5lIGl0IHVubGVzcyBpdCdzIGFcbiAgICAgICAgICAgIC8vIFByb21pc2Ugb3IgYSBmdW5jdGlvbiwgaW4gd2hpY2ggY2FzZSB3ZSBqdXN0IGFzc2lnbiBpdFxuICAgICAgICAgICAgaWYgKHZhbHVlICYmIHR5cGVvZiB2YWx1ZSA9PT0gJ29iamVjdCcgJiYgIWlzUHJvbWlzZUxpa2UodmFsdWUpKSB7XG4gICAgICAgICAgICAgIGlmICghKGsgaW4gZCkpIHtcbiAgICAgICAgICAgICAgICAvLyBJZiB0aGlzIGlzIGEgbmV3IHZhbHVlIGluIHRoZSBkZXN0aW5hdGlvbiwganVzdCBkZWZpbmUgaXQgdG8gYmUgdGhlIHNhbWUgdmFsdWUgYXMgdGhlIHNvdXJjZVxuICAgICAgICAgICAgICAgIC8vIElmIHRoZSBzb3VyY2UgdmFsdWUgaXMgYW4gb2JqZWN0LCBhbmQgd2UncmUgZGVjbGFyaW5nIGl0ICh0aGVyZWZvcmUgaXQgc2hvdWxkIGJlIGEgbmV3IG9uZSksIHRha2VcbiAgICAgICAgICAgICAgICAvLyBhIGNvcHkgc28gYXMgdG8gbm90IHJlLXVzZSB0aGUgcmVmZXJlbmNlIGFuZCBwb2xsdXRlIHRoZSBkZWNsYXJhdGlvbi4gTm90ZTogdGhpcyBpcyBwcm9iYWJseVxuICAgICAgICAgICAgICAgIC8vIGEgYmV0dGVyIGRlZmF1bHQgZm9yIGFueSBcIm9iamVjdHNcIiBpbiBhIGRlY2xhcmF0aW9uIHRoYXQgYXJlIHBsYWluIGFuZCBub3Qgc29tZSBjbGFzcyB0eXBlXG4gICAgICAgICAgICAgICAgLy8gd2hpY2ggY2FuJ3QgYmUgY29waWVkXG4gICAgICAgICAgICAgICAgaWYgKGRlY2xhcmF0aW9uKSB7XG4gICAgICAgICAgICAgICAgICBpZiAoT2JqZWN0LmdldFByb3RvdHlwZU9mKHZhbHVlKSA9PT0gcGxhaW5PYmplY3RQcm90b3R5cGUgfHwgIU9iamVjdC5nZXRQcm90b3R5cGVPZih2YWx1ZSkpIHtcbiAgICAgICAgICAgICAgICAgICAgLy8gQSBwbGFpbiBvYmplY3QgY2FuIGJlIGRlZXAtY29waWVkIGJ5IGZpZWxkXG4gICAgICAgICAgICAgICAgICAgIGRlZXBEZWZpbmUoc3JjRGVzYy52YWx1ZSA9IHt9LCB2YWx1ZSk7XG4gICAgICAgICAgICAgICAgICB9IGVsc2UgaWYgKEFycmF5LmlzQXJyYXkodmFsdWUpKSB7XG4gICAgICAgICAgICAgICAgICAgIC8vIEFuIGFycmF5IGNhbiBiZSBkZWVwIGNvcGllZCBieSBpbmRleFxuICAgICAgICAgICAgICAgICAgICBkZWVwRGVmaW5lKHNyY0Rlc2MudmFsdWUgPSBbXSwgdmFsdWUpO1xuICAgICAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICAgICAgLy8gT3RoZXIgb2JqZWN0IGxpa2UgdGhpbmdzIChyZWdleHBzLCBkYXRlcywgY2xhc3NlcywgZXRjKSBjYW4ndCBiZSBkZWVwLWNvcGllZCByZWxpYWJseVxuICAgICAgICAgICAgICAgICAgICBjb25zb2xlLndhcm4oYERlY2xhcmVkIHByb3BldHkgJyR7a30nIGlzIG5vdCBhIHBsYWluIG9iamVjdCBhbmQgbXVzdCBiZSBhc3NpZ25lZCBieSByZWZlcmVuY2UsIHBvc3NpYmx5IHBvbGx1dGluZyBvdGhlciBpbnN0YW5jZXMgb2YgdGhpcyB0YWdgLCBkLCB2YWx1ZSk7XG4gICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIE9iamVjdC5kZWZpbmVQcm9wZXJ0eShkLCBrLCBzcmNEZXNjKTtcbiAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICBpZiAoaXNOb2RlKHZhbHVlKSkge1xuICAgICAgICAgICAgICAgICAgY29uc29sZS5pbmZvKGBIYXZpbmcgRE9NIE5vZGVzIGFzIHByb3BlcnRpZXMgb2Ygb3RoZXIgRE9NIE5vZGVzIGlzIGEgYmFkIGlkZWEgYXMgaXQgbWFrZXMgdGhlIERPTSB0cmVlIGludG8gYSBjeWNsaWMgZ3JhcGguIFlvdSBzaG91bGQgcmVmZXJlbmNlIG5vZGVzIGJ5IElEIG9yIHZpYSBhIGNvbGxlY3Rpb24gc3VjaCBhcyAuY2hpbGROb2Rlcy4gUHJvcGV0eTogJyR7a30nIHZhbHVlOiAke2xvZ05vZGUodmFsdWUpfSBkZXN0aW5hdGlvbjogJHtpc05vZGUoZCkgPyBsb2dOb2RlKGQpIDogZH1gKTtcbiAgICAgICAgICAgICAgICAgIGRba10gPSB2YWx1ZTtcbiAgICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgICAgaWYgKGRba10gIT09IHZhbHVlKSB7XG4gICAgICAgICAgICAgICAgICAgIGlmICghaXNNZXJnZWFibGUodmFsdWUpKSB7XG4gICAgICAgICAgICAgICAgICAgICAgLy8gQSBjbGFzcyBpbnN0YW5jZSAob3Igb3RoZXIgbm9uLXBsYWluIG9iamVjdCkgaXMgZGVmaW5lZCBieSByZWZlcmVuY2UgKCM2OSlcbiAgICAgICAgICAgICAgICAgICAgICBkW2tdID0gdmFsdWU7XG4gICAgICAgICAgICAgICAgICAgIH0gZWxzZSBpZiAoIWNhbk1lcmdlSW50byhkW2tdKSkge1xuICAgICAgICAgICAgICAgICAgICAgIC8vIFRoZXJlJ3Mgbm90aGluZyB0byBtZXJnZSBpbnRvIChlZzogaXQgd2FzIGRlY2xhcmVkIGFzIG51bGwpLCBzbyBkZWZpbmUgYSBjb3B5ICgjNjkpXG4gICAgICAgICAgICAgICAgICAgICAgZGVlcERlZmluZShkW2tdID0gQXJyYXkuaXNBcnJheSh2YWx1ZSkgPyBbXSA6IHt9LCB2YWx1ZSk7XG4gICAgICAgICAgICAgICAgICAgIH0gZWxzZVxuICAgICAgICAgICAgICAgICAgICAvLyBOb3RlIC0gaWYgd2UncmUgY29weWluZyB0byBhbiBhcnJheSBvZiBkaWZmZXJlbnQgbGVuZ3RoXG4gICAgICAgICAgICAgICAgICAgIC8vIHdlJ3JlIGRlY291cGxpbmcgY29tbW9uIG9iamVjdCByZWZlcmVuY2VzLCBzbyB3ZSBuZWVkIGEgY2xlYW4gb2JqZWN0IHRvXG4gICAgICAgICAgICAgICAgICAgIC8vIGFzc2lnbiBpbnRvXG4gICAgICAgICAgICAgICAgICAgIGlmIChBcnJheS5pc0FycmF5KGRba10pICYmIGRba10ubGVuZ3RoICE9PSB2YWx1ZS5sZW5ndGgpIHtcbiAgICAgICAgICAgICAgICAgICAgICBpZiAodmFsdWUuY29uc3RydWN0b3IgPT09IE9iamVjdCB8fCB2YWx1ZS5jb25zdHJ1Y3RvciA9PT0gQXJyYXkpIHtcbiAgICAgICAgICAgICAgICAgICAgICAgIGRlZXBEZWZpbmUoZFtrXSA9IG5ldyAodmFsdWUuY29uc3RydWN0b3IpLCB2YWx1ZSk7XG4gICAgICAgICAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICAgICAgICAgIC8vIFRoaXMgaXMgc29tZSBzb3J0IG9mIGNvbnN0cnVjdGVkIG9iamVjdCwgd2hpY2ggd2UgY2FuJ3QgY2xvbmUsIHNvIHdlIGhhdmUgdG8gY29weSBieSByZWZlcmVuY2VcbiAgICAgICAgICAgICAgICAgICAgICAgIGRba10gPSB2YWx1ZTtcbiAgICAgICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgICAgICAgLy8gVGhpcyBpcyBqdXN0IGEgcmVndWxhciBvYmplY3QsIHNvIHdlIGRlZXBEZWZpbmUgcmVjdXJzaXZlbHlcbiAgICAgICAgICAgICAgICAgICAgICBkZWVwRGVmaW5lKGRba10sIHZhbHVlKTtcbiAgICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgLy8gVGhpcyBpcyBqdXN0IGEgcHJpbWl0aXZlIHZhbHVlLCBvciBhIFByb21pc2VcbiAgICAgICAgICAgICAgaWYgKHNba10gIT09IHVuZGVmaW5lZClcbiAgICAgICAgICAgICAgICBkW2tdID0gc1trXTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gQ29weSB0aGUgZGVmaW5pdGlvbiBvZiB0aGUgZ2V0dGVyL3NldHRlclxuICAgICAgICAgIE9iamVjdC5kZWZpbmVQcm9wZXJ0eShkLCBrLCBzcmNEZXNjKTtcbiAgICAgICAgfVxuICAgICAgfSBjYXRjaCAoZXg6IHVua25vd24pIHtcbiAgICAgICAgY29uc29sZS53YXJuKFwiZGVlcEFzc2lnblwiLCBrLCBzW2tdLCBleCk7XG4gICAgICAgIHRocm93IGV4O1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHVuYm94PFQ+KGE6IFQpOiBUIHtcbiAgICBpZiAoYSA9PT0gbnVsbCkgcmV0dXJuIG51bGwgYXMgVDtcbiAgICBjb25zdCB2ID0gYT8udmFsdWVPZigpO1xuICAgIHJldHVybiAoQXJyYXkuaXNBcnJheSh2KSA/IEFycmF5LnByb3RvdHlwZS5tYXAuY2FsbCh2LCB1bmJveCkgOiB2KSBhcyBUO1xuICB9XG5cbiAgZnVuY3Rpb24gYXNzaWduUHJvcHMoYmFzZTogTm9kZSwgcHJvcHM6IFJlY29yZDxzdHJpbmcsIGFueT4pIHtcbiAgICAvLyBDb3B5IHByb3AgaGllcmFyY2h5IG9udG8gdGhlIGVsZW1lbnQgdmlhIHRoZSBhc3NzaWdubWVudCBvcGVyYXRvciBpbiBvcmRlciB0byBydW4gc2V0dGVyc1xuICAgIGlmICghKGNhbGxTdGFja1N5bWJvbCBpbiBwcm9wcykpIHtcbiAgICAgIChmdW5jdGlvbiBhc3NpZ24oZDogYW55LCBzOiBhbnkpOiB2b2lkIHtcbiAgICAgICAgaWYgKHMgPT09IG51bGwgfHwgcyA9PT0gdW5kZWZpbmVkIHx8IHR5cGVvZiBzICE9PSAnb2JqZWN0JylcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIC8vIHN0YXRpYyBwcm9wcyBiZWZvcmUgZ2V0dGVycy9zZXR0ZXJzXG4gICAgICAgIGNvbnN0IHNvdXJjZUVudHJpZXMgPSBPYmplY3QuZW50cmllcyhPYmplY3QuZ2V0T3duUHJvcGVydHlEZXNjcmlwdG9ycyhzKSk7XG4gICAgICAgIGlmICghQXJyYXkuaXNBcnJheShzKSkge1xuICAgICAgICAgIHNvdXJjZUVudHJpZXMuc29ydChhID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGRlc2MgPSBPYmplY3QuZ2V0T3duUHJvcGVydHlEZXNjcmlwdG9yKGQsIGFbMF0pO1xuICAgICAgICAgICAgaWYgKGRlc2MpIHtcbiAgICAgICAgICAgICAgaWYgKCd2YWx1ZScgaW4gZGVzYykgcmV0dXJuIC0xO1xuICAgICAgICAgICAgICBpZiAoJ3NldCcgaW4gZGVzYykgcmV0dXJuIDE7XG4gICAgICAgICAgICAgIGlmICgnZ2V0JyBpbiBkZXNjKSByZXR1cm4gMTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJldHVybiAwO1xuICAgICAgICAgIH0pO1xuICAgICAgICB9XG5cbiAgICAgICAgY29uc3Qgc2V0ID0gaXNUZXN0RW52IHx8ICFpc0VsZW1lbnQoZCkgfHwgaXNIVE1MRWxlbWVudChkKVxuICAgICAgICAgID8gKGs6IHN0cmluZywgdjogYW55KSA9PiB7IGRba10gPSB2IH1cbiAgICAgICAgICA6IChrOiBzdHJpbmcsIHY6IGFueSkgPT4ge1xuICAgICAgICAgICAgaWYgKCh2ID09PSBudWxsIHx8IHR5cGVvZiB2ID09PSAnbnVtYmVyJyB8fCB0eXBlb2YgdiA9PT0gJ2Jvb2xlYW4nIHx8IHR5cGVvZiB2ID09PSAnc3RyaW5nJylcbiAgICAgICAgICAgICAgJiYgKCEoayBpbiBkKSB8fCB0eXBlb2YgZFtrIGFzIGtleW9mIHR5cGVvZiBkXSAhPT0gJ3N0cmluZycpKVxuICAgICAgICAgICAgICBkLnNldEF0dHJpYnV0ZShrID09PSAnY2xhc3NOYW1lJyA/ICdjbGFzcycgOiBrLCBTdHJpbmcodikpO1xuICAgICAgICAgICAgZWxzZSAvLyBAdHMtaWdub3JlXG4gICAgICAgICAgICAgIGRba10gPSB2O1xuICAgICAgICAgIH1cblxuICAgICAgICAvLyBXaXRoIHRoZSBsYXRlc3RBc3NpZ25tZW50V2lucyBvcHRpb24sIGEgdmFsdWUgYXNzaWduZWQgdG8gZFtrXSAob3RoZXIgdGhhbiBieSB0aGUgc3RyZWFtIGZlZWRpbmcgaXQpIHN0b3BzXG4gICAgICAgIC8vIGFueSBzdHJlYW0gKG9yIHByb21pc2UpIGZlZWRpbmcgaXQgKCM2NClcbiAgICAgICAgY29uc3QgYXNzaWduZWQgPSBsYXRlc3RBc3NpZ25tZW50V2luc1xuICAgICAgICAgID8gKGs6IHN0cmluZykgPT4geyBpZiAoIWlzRmVlZGluZygpKSBzdG9wRmVlZChkLCBrKSB9XG4gICAgICAgICAgOiB1bmRlZmluZWQ7XG5cbiAgICAgICAgZm9yIChjb25zdCBbaywgc3JjRGVzY10gb2Ygc291cmNlRW50cmllcykge1xuICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICBpZiAoJ3ZhbHVlJyBpbiBzcmNEZXNjKSB7XG4gICAgICAgICAgICAgIGNvbnN0IHZhbHVlID0gc3JjRGVzYy52YWx1ZTtcbiAgICAgICAgICAgICAgaWYgKGlzQXN5bmNJdGVyPHVua25vd24+KHZhbHVlKSkge1xuICAgICAgICAgICAgICAgIGFzc2lnbkl0ZXJhYmxlKHZhbHVlLCBrKTtcbiAgICAgICAgICAgICAgfSBlbHNlIGlmIChpc1Byb21pc2VMaWtlKHZhbHVlKSkge1xuICAgICAgICAgICAgICAgIGxldCBmZWVkOiBGZWVkIHwgdW5kZWZpbmVkO1xuICAgICAgICAgICAgICAgIGlmIChsYXRlc3RBc3NpZ25tZW50V2lucyAmJiAhaXNGZWVkaW5nKCkpIHtcbiAgICAgICAgICAgICAgICAgIGZlZWQgPSB7IHNvdXJjZTogdmFsdWUsIHN0b3AoKSB7IGZlZWQgPSB1bmRlZmluZWQgfSB9O1xuICAgICAgICAgICAgICAgICAgc3RhcnRGZWVkKGQsIGssIGZlZWQpO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBjb25zdCBpc1Byb21pc2VkID0gQm9vbGVhbihmZWVkKTtcbiAgICAgICAgICAgICAgICB2YWx1ZS50aGVuKHYgPT4ge1xuICAgICAgICAgICAgICAgICAgaWYgKGlzUHJvbWlzZWQpIHtcbiAgICAgICAgICAgICAgICAgICAgLy8gQW5vdGhlciB2YWx1ZSBoYXMgYmVlbiBhc3NpZ25lZCBzaW5jZSB0aGlzIHByb21pc2Ugd2FzXG4gICAgICAgICAgICAgICAgICAgIGlmICghZmVlZCkgcmV0dXJuO1xuICAgICAgICAgICAgICAgICAgICBlbmRGZWVkKGQsIGssIGZlZWQpO1xuICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgICAgaWYgKCFyZW1vdmVkTm9kZXMuaGFzKGJhc2UpKSB7XG4gICAgICAgICAgICAgICAgICAgIGlmICh2ICYmIHR5cGVvZiB2ID09PSAnb2JqZWN0Jykge1xuICAgICAgICAgICAgICAgICAgICAgIC8vIFNwZWNpYWwgY2FzZTogdGhpcyBwcm9taXNlIHJlc29sdmVkIHRvIGFuIGFzeW5jIGl0ZXJhdG9yXG4gICAgICAgICAgICAgICAgICAgICAgaWYgKGlzQXN5bmNJdGVyPHVua25vd24+KHYpKSB7XG4gICAgICAgICAgICAgICAgICAgICAgICBhc3NpZ25JdGVyYWJsZSh2LCBrKTtcbiAgICAgICAgICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgICAgICAgICAgYXNzaWduT2JqZWN0KHYsIGspO1xuICAgICAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICAgICAgICBpZiAoc1trXSAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAgICAgICAgICAgICAgICAgc2V0KGssIHYpO1xuICAgICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgfSwgZXJyb3IgPT4gcmVwb3J0RHluYW1pY0Vycm9yKGBFeGNlcHRpb24gaW4gcHJvbWlzZWQgYXR0cmlidXRlICcke2t9J2AsIGVycm9yLCBiYXNlKSk7XG4gICAgICAgICAgICAgIH0gZWxzZSBpZiAoIWlzQXN5bmNJdGVyPHVua25vd24+KHZhbHVlKSkge1xuICAgICAgICAgICAgICAgIGFzc2lnbmVkPy4oayk7XG4gICAgICAgICAgICAgICAgLy8gVGhpcyBoYXMgYSByZWFsIHZhbHVlLCB3aGljaCBtaWdodCBiZSBhbiBvYmplY3RcbiAgICAgICAgICAgICAgICBpZiAodmFsdWUgJiYgdHlwZW9mIHZhbHVlID09PSAnb2JqZWN0JyAmJiAhaXNQcm9taXNlTGlrZSh2YWx1ZSkpXG4gICAgICAgICAgICAgICAgICBhc3NpZ25PYmplY3QodmFsdWUsIGspO1xuICAgICAgICAgICAgICAgIGVsc2Uge1xuICAgICAgICAgICAgICAgICAgaWYgKHNba10gIT09IHVuZGVmaW5lZClcbiAgICAgICAgICAgICAgICAgICAgc2V0KGssIHNba10pO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgLy8gQ29weSB0aGUgZGVmaW5pdGlvbiBvZiB0aGUgZ2V0dGVyL3NldHRlclxuICAgICAgICAgICAgICBPYmplY3QuZGVmaW5lUHJvcGVydHkoZCwgaywgc3JjRGVzYyk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSBjYXRjaCAoZXg6IHVua25vd24pIHtcbiAgICAgICAgICAgIGNvbnNvbGUud2FybihcImFzc2lnblByb3BzXCIsIGssIHNba10sIGV4KTtcbiAgICAgICAgICAgIHRocm93IGV4O1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIGZ1bmN0aW9uIGFzc2lnbkl0ZXJhYmxlKGl0ZXI6IEFzeW5jSXRlcmFibGU8dW5rbm93bj4gfCBBc3luY0l0ZXJhdG9yPHVua25vd24sIGFueSwgdW5kZWZpbmVkPiwgazogc3RyaW5nKSB7XG4gICAgICAgICAgbGV0IGZlZWQ6IEZlZWQgfCB1bmRlZmluZWQ7XG4gICAgICAgICAgaWYgKGxhdGVzdEFzc2lnbm1lbnRXaW5zICYmICFpc0ZlZWRpbmcoKSkge1xuICAgICAgICAgICAgLy8gVGhpcyBzdHJlYW0gaXMgYWxyZWFkeSBmZWVkaW5nIGRba10sIHNvIHRoZXJlJ3Mgbm90aGluZyB0byBkb1xuICAgICAgICAgICAgaWYgKGN1cnJlbnRGZWVkKGQsIGspPy5zb3VyY2UgPT09IGl0ZXIpIHJldHVybjtcbiAgICAgICAgICAgIGZlZWQgPSB7IHNvdXJjZTogaXRlciwgc3RvcCgpIHsgc3RvcCgpIH0gfTtcbiAgICAgICAgICAgIHN0YXJ0RmVlZChkLCBrLCBmZWVkKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsZXQgYXA6IEFzeW5jSXRlcmF0b3I8dW5rbm93bj4gfCBudWxsID0gYXN5bmNJdGVyYXRvcihpdGVyKTtcbiAgICAgICAgICAvLyBFYWNoIHN0cmVhbSBoYXMgaXRzIG93biByZW1vdmFsIGhhbmRsZXIsIHNvIGFub3RoZXIgc3RyZWFtIGFzc2lnbmVkIHRvIHRoZSBzYW1lIGtleSBkb2Vzbid0IHJlcGxhY2UgaXRcbiAgICAgICAgICBjb25zdCByZW1vdmFsS2V5ID0ge307XG4gICAgICAgICAgLy8gVGhlIHN0cmVhbSBoYXMgZmluaXNoZWQsIG9yIGJlZW4gc3RvcHBlZFxuICAgICAgICAgIGNvbnN0IGZpbmlzaGVkID0gKCkgPT4ge1xuICAgICAgICAgICAgYXAgPSBudWxsO1xuICAgICAgICAgICAgcmVtb3ZlZE5vZGVzLm9uUmVtb3ZhbChbYmFzZV0sIHJlbW92YWxLZXkpO1xuICAgICAgICAgICAgaWYgKGZlZWQpIGVuZEZlZWQoZCwgaywgZmVlZCk7XG4gICAgICAgICAgfVxuICAgICAgICAgIC8vIFN0b3AgdGhlIHN0cmVhbSwgYXMgYW5vdGhlciB2YWx1ZSBoYXMgYmVlbiBhc3NpZ25lZCB0byBkW2tdICgjNjQpXG4gICAgICAgICAgY29uc3Qgc3RvcCA9ICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGl0ID0gYXA7XG4gICAgICAgICAgICBpZiAoaXQpIHtcbiAgICAgICAgICAgICAgZmluaXNoZWQoKTtcbiAgICAgICAgICAgICAgaXQucmV0dXJuPy4oKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgICAgLy8gREVCVUcgc3VwcG9ydFxuICAgICAgICAgIGxldCBjcmVhdGVkQXQgPSBEYXRlLm5vdygpICsgdGltZU91dFdhcm47XG4gICAgICAgICAgY29uc3QgY3JlYXRlZEJ5ID0gREVCVUcgJiYgbmV3IEVycm9yKFwiQ3JlYXRlZCBieVwiKS5zdGFjaztcblxuICAgICAgICAgIGxldCBtb3VudGVkID0gZmFsc2U7XG4gICAgICAgICAgY29uc3QgdXBkYXRlID0gKGVzOiBJdGVyYXRvclJlc3VsdDx1bmtub3duPikgPT4ge1xuICAgICAgICAgICAgaWYgKCFhcCkgcmV0dXJuOyAvLyBTdG9wcGVkXG4gICAgICAgICAgICBpZiAoZXMuZG9uZSkge1xuICAgICAgICAgICAgICBmaW5pc2hlZCgpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgbW91bnRlZCA9IG1vdW50ZWQgfHwgYmFzZS5pc0Nvbm5lY3RlZDtcbiAgICAgICAgICAgICAgLy8gSWYgd2UgaGF2ZSBiZWVuIG1vdW50ZWQgYmVmb3JlLCBidXQgYXJlbid0IG5vdywgcmVtb3ZlIHRoZSBjb25zdW1lclxuICAgICAgICAgICAgICBpZiAocmVtb3ZlZE5vZGVzLmhhcyhiYXNlKSkge1xuICAgICAgICAgICAgICAgIC8qIFdlIGRvbid0IG5lZWQgdG8gY2xvc2UgdGhlIGl0ZXJhdG9yIGhlcmUgYXMgaXQgbXVzdCBoYXZlIGJlZW4gZG9uZSBpZiBpdCdzIGluIHJlbW92ZWROb2RlcyAqL1xuICAgICAgICAgICAgICAgIC8vIGVycm9yKFwiKG5vZGUgcmVtb3ZlZClcIik7XG4gICAgICAgICAgICAgICAgLy8gYXAucmV0dXJuPy4oKTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICBjb25zdCB2YWx1ZSA9IHVuYm94KGVzLnZhbHVlKTtcbiAgICAgICAgICAgICAgLy8gVGhlc2UgYXNzaWdubWVudHMgYXJlIG1hZGUgYnkgdGhlIHN0cmVhbSwgc28gZG9uJ3Qgc3RvcCBpdCAoIzY0KVxuICAgICAgICAgICAgICBhc0ZlZWQoKCkgPT4ge1xuICAgICAgICAgICAgICBpZiAodHlwZW9mIHZhbHVlID09PSAnb2JqZWN0JyAmJiB2YWx1ZSAhPT0gbnVsbCkge1xuICAgICAgICAgICAgICAgIC8qXG4gICAgICAgICAgICAgIFRISVMgSVMgSlVTVCBBIEhBQ0s6IGBzdHlsZWAgaGFzIHRvIGJlIHNldCBtZW1iZXIgYnkgbWVtYmVyLCBlZzpcbiAgICAgICAgICAgICAgICBlLnN0eWxlLmNvbG9yID0gJ2JsdWUnICAgICAgICAtLS0gd29ya3NcbiAgICAgICAgICAgICAgICBlLnN0eWxlID0geyBjb2xvcjogJ2JsdWUnIH0gICAtLS0gZG9lc24ndCB3b3JrXG4gICAgICAgICAgICAgIHdoZXJlYXMgaW4gZ2VuZXJhbCB3aGVuIGFzc2lnbmluZyB0byBwcm9wZXJ0eSB3ZSBsZXQgdGhlIHJlY2VpdmVyXG4gICAgICAgICAgICAgIGRvIGFueSB3b3JrIG5lY2Vzc2FyeSB0byBwYXJzZSB0aGUgb2JqZWN0LiBUaGlzIG1pZ2h0IGJlIGJldHRlciBoYW5kbGVkXG4gICAgICAgICAgICAgIGJ5IGhhdmluZyBhIHNldHRlciBmb3IgYHN0eWxlYCBpbiB0aGUgUG9FbGVtZW50TWV0aG9kcyB0aGF0IGlzIHNlbnNpdGl2ZVxuICAgICAgICAgICAgICB0byB0aGUgdHlwZSAoc3RyaW5nfG9iamVjdCkgYmVpbmcgcGFzc2VkIHNvIHdlIGNhbiBqdXN0IGRvIGEgc3RyYWlnaHRcbiAgICAgICAgICAgICAgYXNzaWdubWVudCBhbGwgdGhlIHRpbWUsIG9yIG1ha2luZyB0aGUgZGVjc2lvbiBiYXNlZCBvbiB0aGUgbG9jYXRpb24gb2YgdGhlXG4gICAgICAgICAgICAgIHByb3BlcnR5IGluIHRoZSBwcm90b3R5cGUgY2hhaW4gYW5kIGFzc3VtaW5nIGFueXRoaW5nIGJlbG93IFwiUE9cIiBtdXN0IGJlXG4gICAgICAgICAgICAgIGEgcHJpbWl0aXZlXG4gICAgICAgICAgICAgICovXG4gICAgICAgICAgICAgICAgLy8gYXNzaWduT2JqZWN0IG1lcmdlcyBhIHBsYWluIG9iamVjdCBpbnRvIHRoZSBleGlzdGluZyB2YWx1ZSBvZiBkW2tdIChpbmNsdWRpbmcgYHN0eWxlYCksIHVubGVzc1xuICAgICAgICAgICAgICAgIC8vIGRba10gaGFzIGEgc2V0dGVyLCBhbmQgYXNzaWducyBhbnl0aGluZyBlbHNlIChzdWNoIGFzIGEgY2xhc3MgaW5zdGFuY2UpIGJ5IHJlZmVyZW5jZSAoIzY5KVxuICAgICAgICAgICAgICAgIGFzc2lnbk9iamVjdCh2YWx1ZSwgayk7XG4gICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgLy8gU3JjIGlzIG5vdCBhbiBvYmplY3QgKG9yIGlzIG51bGwpIC0ganVzdCBhc3NpZ24gaXQsIHVubGVzcyBpdCdzIHVuZGVmaW5lZFxuICAgICAgICAgICAgICAgIGlmICh2YWx1ZSAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAgICAgICAgICAgc2V0KGssIHZhbHVlKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICB9KTtcblxuICAgICAgICAgICAgICBpZiAoREVCVUcgJiYgIW1vdW50ZWQgJiYgY3JlYXRlZEF0IDwgRGF0ZS5ub3coKSkge1xuICAgICAgICAgICAgICAgIGNyZWF0ZWRBdCA9IE51bWJlci5NQVhfU0FGRV9JTlRFR0VSO1xuICAgICAgICAgICAgICAgIGNvbnNvbGUud2FybihgRWxlbWVudCB3aXRoIGFzeW5jIGF0dHJpYnV0ZSAnJHtrfScgbm90IG1vdW50ZWQgYWZ0ZXIgJHt0aW1lT3V0V2Fybi8xMDAwfSBzZWNvbmRzLiBJZiBpdCBpcyBuZXZlciBtb3VudGVkLCBpdCB3aWxsIGxlYWsuXFxuRWxlbWVudCBjb250YWluczogJHtsb2dOb2RlKGJhc2UpfVxcbiR7Y3JlYXRlZEJ5fWApO1xuICAgICAgICAgICAgICB9XG5cbiAgICAgICAgICAgICAgYXA/Lm5leHQoKS50aGVuKHVwZGF0ZSkuY2F0Y2goZXJyb3IpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgICBjb25zdCBlcnJvciA9IChlcnJvclZhbHVlOiBhbnkpID0+IHtcbiAgICAgICAgICAgIGlmICghYXApIHJldHVybjsgLy8gU3RvcHBlZFxuICAgICAgICAgICAgZmluaXNoZWQoKTtcbiAgICAgICAgICAgIGlmIChlcnJvclZhbHVlKSB7XG4gICAgICAgICAgICAgIHJlcG9ydER5bmFtaWNFcnJvcihgRHluYW1pYyBhdHRyaWJ1dGUgdGVybWluYXRpb24gJyR7a30nYCwgZXJyb3JWYWx1ZSwgYmFzZSwgY3JlYXRlZEJ5IHx8ICcnKTtcbiAgICAgICAgICAgICAgYmFzZS5hcHBlbmRDaGlsZChEeW5hbWljRWxlbWVudEVycm9yKHsgZXJyb3I6IGVycm9yVmFsdWUgfSkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIGNvbnN0IHVuYm94ZWQgPSBpdGVyLnZhbHVlT2YoKTtcbiAgICAgICAgICBpZiAodW5ib3hlZCAhPT0gdW5kZWZpbmVkICYmIHVuYm94ZWQgIT09IGl0ZXIgJiYgIWlzQXN5bmNJdGVyKHVuYm94ZWQpKVxuICAgICAgICAgICAgdXBkYXRlKHsgZG9uZTogZmFsc2UsIHZhbHVlOiB1bmJveGVkIH0pO1xuICAgICAgICAgIGVsc2VcbiAgICAgICAgICAgIGFwLm5leHQoKS50aGVuKHVwZGF0ZSkuY2F0Y2goZXJyb3IpO1xuICAgICAgICAgIGlmIChhcCkgcmVtb3ZlZE5vZGVzLm9uUmVtb3ZhbChbYmFzZV0sIHJlbW92YWxLZXksIHN0b3ApO1xuICAgICAgICB9XG5cbiAgICAgICAgZnVuY3Rpb24gYXNzaWduT2JqZWN0KHZhbHVlOiBhbnksIGs6IHN0cmluZykge1xuICAgICAgICAgIGlmIChpc05vZGUodmFsdWUpKSB7XG4gICAgICAgICAgICBjb25zb2xlLmluZm8oYEhhdmluZyBET00gTm9kZXMgYXMgcHJvcGVydGllcyBvZiBvdGhlciBET00gTm9kZXMgaXMgYSBiYWQgaWRlYSBhcyBpdCBtYWtlcyB0aGUgRE9NIHRyZWUgaW50byBhIGN5Y2xpYyBncmFwaC4gWW91IHNob3VsZCByZWZlcmVuY2Ugbm9kZXMgYnkgSUQgb3IgdmlhIGEgY29sbGVjdGlvbiBzdWNoIGFzIC5jaGlsZE5vZGVzLiBQcm9wZXR5OiAnJHtrfScgdmFsdWU6ICR7bG9nTm9kZSh2YWx1ZSl9IGRlc3RpbmF0aW9uOiAke2lzTm9kZShiYXNlKSA/IGxvZ05vZGUoYmFzZSkgOiBiYXNlfWApO1xuICAgICAgICAgICAgc2V0KGssIHZhbHVlKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgLy8gTm90ZSAtIGlmIHdlJ3JlIGNvcHlpbmcgdG8gb3Vyc2VsZiAob3IgYW4gYXJyYXkgb2YgZGlmZmVyZW50IGxlbmd0aCksXG4gICAgICAgICAgICAvLyB3ZSdyZSBkZWNvdXBsaW5nIGNvbW1vbiBvYmplY3QgcmVmZXJlbmNlcywgc28gd2UgbmVlZCBhIGNsZWFuIG9iamVjdCB0b1xuICAgICAgICAgICAgLy8gYXNzaWduIGludG9cbiAgICAgICAgICAgIGlmICghKGsgaW4gZCkgfHwgZFtrXSA9PT0gdmFsdWUgfHwgIWNhbk1lcmdlSW50byhkW2tdKSB8fCAhaXNNZXJnZWFibGUodmFsdWUpIHx8IChBcnJheS5pc0FycmF5KGRba10pICYmIGRba10ubGVuZ3RoICE9PSB2YWx1ZS5sZW5ndGgpKSB7XG4gICAgICAgICAgICAgIC8vIEEgcGxhaW4gb2JqZWN0IG9yIGFycmF5IGlzIGNvcGllZC4gQSBjbGFzcyBpbnN0YW5jZSAob3Igb3RoZXIgbm9uLXBsYWluIG9iamVjdCkgaXMgYXNzaWduZWQgYnlcbiAgICAgICAgICAgICAgLy8gcmVmZXJlbmNlLCBhcyBpcyBhbnkgb2JqZWN0IGFzc2lnbmVkIG92ZXIgc29tZXRoaW5nIHRoYXQgaXNuJ3QgYW4gb2JqZWN0IChlZzogbnVsbCkgKCM2OSlcbiAgICAgICAgICAgICAgaWYgKGlzTWVyZ2VhYmxlKHZhbHVlKSkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGNvcHkgPSBBcnJheS5pc0FycmF5KHZhbHVlKSA/IFtdIDoge307XG4gICAgICAgICAgICAgICAgYXNzaWduKGNvcHksIHZhbHVlKTtcbiAgICAgICAgICAgICAgICBzZXQoaywgY29weSk7XG4gICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgLy8gVGhpcyBpcyBzb21lIHNvcnQgb2YgY29uc3RydWN0ZWQgb2JqZWN0LCB3aGljaCB3ZSBjYW4ndCBjbG9uZSwgc28gd2UgaGF2ZSB0byBjb3B5IGJ5IHJlZmVyZW5jZVxuICAgICAgICAgICAgICAgIHNldChrLCB2YWx1ZSk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIGlmIChPYmplY3QuZ2V0T3duUHJvcGVydHlEZXNjcmlwdG9yKGQsIGspPy5zZXQpXG4gICAgICAgICAgICAgICAgc2V0KGssIHZhbHVlKTtcbiAgICAgICAgICAgICAgZWxzZVxuICAgICAgICAgICAgICAgIGFzc2lnbihkW2tdLCB2YWx1ZSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9KShiYXNlLCBwcm9wcyk7XG4gICAgfVxuICB9XG5cbiAgLypcbiAgRXh0ZW5kIGEgY29tcG9uZW50IGNsYXNzIHdpdGggY3JlYXRlIGEgbmV3IGNvbXBvbmVudCBjbGFzcyBmYWN0b3J5OlxuICAgICAgY29uc3QgTmV3RGl2ID0gRGl2LmV4dGVuZGVkKHsgb3ZlcnJpZGVzIH0pXG4gICAgICAgICAgLi4ub3IuLi5cbiAgICAgIGNvbnN0IE5ld0RpYyA9IERpdi5leHRlbmRlZCgoaW5zdGFuY2U6eyBhcmJpdHJhcnktdHlwZSB9KSA9PiAoeyBvdmVycmlkZXMgfSkpXG4gICAgICAgICAuLi5sYXRlci4uLlxuICAgICAgY29uc3QgZWx0TmV3RGl2ID0gTmV3RGl2KHthdHRyc30sLi4uY2hpbGRyZW4pXG4gICovXG5cbiAgZnVuY3Rpb24gdGFnSGFzSW5zdGFuY2UodGhpczogRXh0ZW5kVGFnRnVuY3Rpb25JbnN0YW5jZSwgZTogYW55KSB7XG4gICAgZm9yIChsZXQgYyA9IGUuY29uc3RydWN0b3I7IGM7IGMgPSBjLnN1cGVyKSB7XG4gICAgICBpZiAoYyA9PT0gdGhpcylcbiAgICAgICAgcmV0dXJuIHRydWU7XG4gICAgfVxuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGV4dGVuZGVkKHRoaXM6IFRhZ0NyZWF0b3I8RWxlbWVudD4sIF9vdmVycmlkZXM6IE92ZXJyaWRlcyB8ICgoaW5zdGFuY2U/OiBJbnN0YW5jZSkgPT4gT3ZlcnJpZGVzKSkge1xuICAgIGNvbnN0IGluc3RhbmNlRGVmaW5pdGlvbiA9ICh0eXBlb2YgX292ZXJyaWRlcyAhPT0gJ2Z1bmN0aW9uJylcbiAgICAgID8gKGluc3RhbmNlOiBJbnN0YW5jZSkgPT4gT2JqZWN0LmFzc2lnbih7fSwgX292ZXJyaWRlcywgaW5zdGFuY2UpXG4gICAgICA6IF9vdmVycmlkZXNcblxuICAgIGNvbnN0IHVuaXF1ZVRhZ0lEID0gKGlkQ291bnQrKykudG9TdHJpbmcoMzYpICsgTWF0aC5yYW5kb20oKS50b1N0cmluZygzNikuc2xpY2UoMik7XG4gICAgY29uc3Qgc3RhdGljRXh0ZW5zaW9uczogT3ZlcnJpZGVzID0gaW5zdGFuY2VEZWZpbml0aW9uKHsgW1VuaXF1ZUlEXTogdW5pcXVlVGFnSUQgfSk7XG4gICAgLyogXCJTdGF0aWNhbGx5XCIgY3JlYXRlIGFueSBzdHlsZXMgcmVxdWlyZWQgYnkgdGhpcyB3aWRnZXQgKi9cbiAgICBpZiAoc3RhdGljRXh0ZW5zaW9ucy5zdHlsZXMpIHtcbiAgICAgIHRoaXNEb2MuZ2V0RWxlbWVudEJ5SWQoYWl1aUV4dGVuZGVkVGFnU3R5bGVzKT8uYXBwZW5kQ2hpbGQodGhpc0RvYy5jcmVhdGVUZXh0Tm9kZShzdGF0aWNFeHRlbnNpb25zLnN0eWxlcyArICdcXG4nKSk7XG4gICAgfVxuXG4gICAgLy8gXCJ0aGlzXCIgaXMgdGhlIHRhZyB3ZSdyZSBiZWluZyBleHRlbmRlZCBmcm9tLCBhcyBpdCdzIGFsd2F5cyBjYWxsZWQgYXM6IGAodGhpcykuZXh0ZW5kZWRgXG4gICAgLy8gSGVyZSdzIHdoZXJlIHdlIGFjdHVhbGx5IGNyZWF0ZSB0aGUgdGFnLCBieSBhY2N1bXVsYXRpbmcgYWxsIHRoZSBiYXNlIGF0dHJpYnV0ZXMgYW5kXG4gICAgLy8gKGZpbmFsbHkpIGFzc2lnbmluZyB0aG9zZSBzcGVjaWZpZWQgYnkgdGhlIGluc3RhbnRpYXRpb25cbiAgICBjb25zdCBleHRlbmRUYWdGbjogRXh0ZW5kVGFnRnVuY3Rpb24gPSAoYXR0cnMsIC4uLmNoaWxkcmVuKSA9PiB7XG4gICAgICBjb25zdCBub0F0dHJzID0gaXNDaGlsZFRhZyhhdHRycyk7XG4gICAgICBjb25zdCBuZXdDYWxsU3RhY2s6IChDb25zdHJ1Y3RlZCAmIE92ZXJyaWRlcylbXSA9IFtdO1xuICAgICAgY29uc3QgY29tYmluZWRBdHRycyA9IHsgW2NhbGxTdGFja1N5bWJvbF06IChub0F0dHJzID8gbmV3Q2FsbFN0YWNrIDogYXR0cnNbY2FsbFN0YWNrU3ltYm9sXSkgPz8gbmV3Q2FsbFN0YWNrIH1cbiAgICAgIGNvbnN0IGUgPSBub0F0dHJzID8gdGhpcyhjb21iaW5lZEF0dHJzLCBhdHRycywgLi4uY2hpbGRyZW4pIDogdGhpcyhjb21iaW5lZEF0dHJzLCAuLi5jaGlsZHJlbik7XG4gICAgICBlLmNvbnN0cnVjdG9yID0gZXh0ZW5kVGFnO1xuICAgICAgY29uc3QgdGFnRGVmaW5pdGlvbiA9IGluc3RhbmNlRGVmaW5pdGlvbih7IFtVbmlxdWVJRF06IHVuaXF1ZVRhZ0lEIH0pO1xuICAgICAgY29tYmluZWRBdHRyc1tjYWxsU3RhY2tTeW1ib2xdLnB1c2godGFnRGVmaW5pdGlvbik7XG4gICAgICBpZiAoREVCVUcpIHtcbiAgICAgICAgLy8gVmFsaWRhdGUgZGVjbGFyZSBhbmQgb3ZlcnJpZGVcbiAgICAgICAgY29uc3QgaXNBbmNlc3RyYWwgPSAoY3JlYXRvcjogVGFnQ3JlYXRvcjxFbGVtZW50Piwga2V5OiBzdHJpbmcpID0+IHtcbiAgICAgICAgICBmb3IgKGxldCBmID0gY3JlYXRvcjsgZjsgZiA9IGYuc3VwZXIpXG4gICAgICAgICAgICBpZiAoZi5kZWZpbml0aW9uPy5kZWNsYXJlICYmIGtleSBpbiBmLmRlZmluaXRpb24uZGVjbGFyZSkgcmV0dXJuIHRydWU7XG4gICAgICAgICAgcmV0dXJuIGZhbHNlO1xuICAgICAgICB9XG4gICAgICAgIGlmICh0YWdEZWZpbml0aW9uLmRlY2xhcmUpIHtcbiAgICAgICAgICBjb25zdCBjbGFzaCA9IE9iamVjdC5rZXlzKHRhZ0RlZmluaXRpb24uZGVjbGFyZSkuZmlsdGVyKGsgPT4gKGsgaW4gZSkgfHwgaXNBbmNlc3RyYWwodGhpcywgaykpO1xuICAgICAgICAgIGlmIChjbGFzaC5sZW5ndGgpIHtcbiAgICAgICAgICAgIGNvbnNvbGUubG9nKGBEZWNsYXJlZCBrZXlzICcke2NsYXNofScgaW4gJHtleHRlbmRUYWcubmFtZX0gYWxyZWFkeSBleGlzdCBpbiBiYXNlICcke3RoaXMudmFsdWVPZigpfSdgKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHRhZ0RlZmluaXRpb24ub3ZlcnJpZGUpIHtcbiAgICAgICAgICBjb25zdCBjbGFzaCA9IE9iamVjdC5rZXlzKHRhZ0RlZmluaXRpb24ub3ZlcnJpZGUpLmZpbHRlcihrID0+ICEoayBpbiBlKSAmJiAhKGNvbW1vblByb3BlcnRpZXMgJiYgayBpbiBjb21tb25Qcm9wZXJ0aWVzKSAmJiAhaXNBbmNlc3RyYWwodGhpcywgaykpO1xuICAgICAgICAgIGlmIChjbGFzaC5sZW5ndGgpIHtcbiAgICAgICAgICAgIGNvbnNvbGUubG9nKGBPdmVycmlkZGVuIGtleXMgJyR7Y2xhc2h9JyBpbiAke2V4dGVuZFRhZy5uYW1lfSBkbyBub3QgZXhpc3QgaW4gYmFzZSAnJHt0aGlzLnZhbHVlT2YoKX0nYCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgICBkZWVwRGVmaW5lKGUsIHRhZ0RlZmluaXRpb24uZGVjbGFyZSwgdHJ1ZSk7XG4gICAgICBkZWVwRGVmaW5lKGUsIHRhZ0RlZmluaXRpb24ub3ZlcnJpZGUpO1xuICAgICAgY29uc3QgcmVBc3NpZ24gPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgICAgIHRhZ0RlZmluaXRpb24uaXRlcmFibGUgJiYgT2JqZWN0LmtleXModGFnRGVmaW5pdGlvbi5pdGVyYWJsZSkuZm9yRWFjaChrID0+IHtcbiAgICAgICAgaWYgKGsgaW4gZSkge1xuICAgICAgICAgIGNvbnNvbGUubG9nKGBJZ25vcmluZyBhdHRlbXB0IHRvIHJlLWRlZmluZSBpdGVyYWJsZSBwcm9wZXJ0eSBcIiR7a31cIiBhcyBpdCBjb3VsZCBhbHJlYWR5IGhhdmUgY29uc3VtZXJzYCk7XG4gICAgICAgICAgcmVBc3NpZ24uYWRkKGspO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGRlZmluZUl0ZXJhYmxlUHJvcGVydHkoZSwgaywgdGFnRGVmaW5pdGlvbi5pdGVyYWJsZSFbayBhcyBrZXlvZiB0eXBlb2YgdGFnRGVmaW5pdGlvbi5pdGVyYWJsZV0sIG9wdGlvbnM/Lml0ZXJhYmxlQmFja2xvZywgbGF0ZXN0QXNzaWdubWVudFdpbnMpXG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgICAgaWYgKGNvbWJpbmVkQXR0cnNbY2FsbFN0YWNrU3ltYm9sXSA9PT0gbmV3Q2FsbFN0YWNrKSB7XG4gICAgICAgIGlmICghbm9BdHRycylcbiAgICAgICAgICBhc3NpZ25Qcm9wcyhlLCBhdHRycyk7XG4gICAgICAgIGZvciAoY29uc3QgYmFzZSBvZiBuZXdDYWxsU3RhY2spIHtcbiAgICAgICAgICBjb25zdCBjaGlsZHJlbiA9IGJhc2U/LmNvbnN0cnVjdGVkPy5jYWxsKGUpO1xuICAgICAgICAgIGlmIChpc0NoaWxkVGFnKGNoaWxkcmVuKSkgLy8gdGVjaG5pY2FsbHkgbm90IG5lY2Vzc2FyeSwgc2luY2UgXCJ2b2lkXCIgaXMgZ29pbmcgdG8gYmUgdW5kZWZpbmVkIGluIDk5LjklIG9mIGNhc2VzLlxuICAgICAgICAgICAgZS5hcHBlbmQoLi4ubm9kZXMoY2hpbGRyZW4pKTtcbiAgICAgICAgfVxuICAgICAgICAvLyBPbmNlIHRoZSBmdWxsIHRyZWUgb2YgYXVnbWVudGVkIERPTSBlbGVtZW50cyBoYXMgYmVlbiBjb25zdHJ1Y3RlZCwgZmlyZSBhbGwgdGhlIGl0ZXJhYmxlIHByb3BlZXJ0aWVzXG4gICAgICAgIC8vIHNvIHRoZSBmdWxsIGhpZXJhcmNoeSBnZXRzIHRvIGNvbnN1bWUgdGhlIGluaXRpYWwgc3RhdGUsIHVubGVzcyB0aGV5IGhhdmUgYmVlbiBhc3NpZ25lZFxuICAgICAgICAvLyBieSBhc3NpZ25Qcm9wcyBmcm9tIGEgZnV0dXJlXG4gICAgICAgIGNvbnN0IGNvbWJpbmVkSW5pdGlhbEl0ZXJhYmxlVmFsdWVzID0ge307XG4gICAgICAgIGxldCBoYXNJbml0aWFsVmFsdWVzID0gZmFsc2U7XG4gICAgICAgIGZvciAoY29uc3QgYmFzZSBvZiBuZXdDYWxsU3RhY2spIHtcbiAgICAgICAgICBpZiAoYmFzZS5pdGVyYWJsZSkgZm9yIChjb25zdCBrIG9mIE9iamVjdC5rZXlzKGJhc2UuaXRlcmFibGUpKSB7XG4gICAgICAgICAgICAvLyBXZSBkb24ndCBzZWxmLWFzc2lnbiBpdGVyYWJsZXMgdGhhdCB3ZXJlIHBhc3NlZCBhcyBhdHRyaWJ1dGVzIHdoZW4gdGhlIGVsZW1lbnQgd2FzIGNyZWF0ZWQ6IGFzc2lnblByb3BzXG4gICAgICAgICAgICAvLyBoYXMgYWxyZWFkeSBhc3NpZ25lZCB0aGVpciBpbml0aWFsIHZhbHVlIChvciB0aGUgZnV0dXJlIHRoYXQgd2lsbCBzdXBwbHkgaXQpLCB1bmxlc3MgdGhleSB3ZXJlIHJlLWRlZmluZWRcbiAgICAgICAgICAgIGNvbnN0IGF0dHJFeGlzdHMgPSAhbm9BdHRycyAmJiBrIGluIGF0dHJzO1xuICAgICAgICAgICAgaWYgKCFhdHRyRXhpc3RzIHx8IHJlQXNzaWduLmhhcyhrKSkge1xuICAgICAgICAgICAgICBjb25zdCB2YWx1ZSA9IGVbayBhcyBrZXlvZiB0eXBlb2YgZV0/LnZhbHVlT2YoKTtcbiAgICAgICAgICAgICAgaWYgKHZhbHVlICE9PSB1bmRlZmluZWQpIHtcbiAgICAgICAgICAgICAgICAvLyBAdHMtaWdub3JlIC0gc29tZSBwcm9wcyBvZiBlIChIVE1MRWxlbWVudCkgYXJlIHJlYWQtb25seSwgYW5kIHdlIGRvbid0IGtub3cgaWYgayBpcyBvbmUgb2YgdGhlbS5cbiAgICAgICAgICAgICAgICBjb21iaW5lZEluaXRpYWxJdGVyYWJsZVZhbHVlc1trXSA9IHZhbHVlO1xuICAgICAgICAgICAgICAgIGhhc0luaXRpYWxWYWx1ZXMgPSB0cnVlO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIC8vIFRoZXNlIGFyZW4ndCBuZXcgYXNzaWdubWVudHMsIHNvIHRoZXkgZG9uJ3Qgc3RvcCBhIHN0cmVhbSBhc3NpZ25lZCBpbiBjb25zdHJ1Y3RlZCgpICgjNjQpXG4gICAgICAgIGlmIChoYXNJbml0aWFsVmFsdWVzKVxuICAgICAgICAgIGFzRmVlZCgoKSA9PiBPYmplY3QuYXNzaWduKGUsIGNvbWJpbmVkSW5pdGlhbEl0ZXJhYmxlVmFsdWVzKSk7XG4gICAgICB9XG4gICAgICByZXR1cm4gZTtcbiAgICB9XG5cbiAgICBjb25zdCBleHRlbmRUYWc6IEV4dGVuZFRhZ0Z1bmN0aW9uSW5zdGFuY2UgPSBPYmplY3QuYXNzaWduKGV4dGVuZFRhZ0ZuLCB7XG4gICAgICBzdXBlcjogdGhpcyxcbiAgICAgIGRlZmluaXRpb246IE9iamVjdC5hc3NpZ24oc3RhdGljRXh0ZW5zaW9ucywgeyBbVW5pcXVlSURdOiB1bmlxdWVUYWdJRCB9KSxcbiAgICAgIGV4dGVuZGVkLFxuICAgICAgdmFsdWVPZjogKCkgPT4ge1xuICAgICAgICBjb25zdCBrZXlzID0gWy4uLk9iamVjdC5rZXlzKHN0YXRpY0V4dGVuc2lvbnMuZGVjbGFyZSB8fCB7fSksIC4uLk9iamVjdC5rZXlzKHN0YXRpY0V4dGVuc2lvbnMuaXRlcmFibGUgfHwge30pXTtcbiAgICAgICAgcmV0dXJuIGAke2V4dGVuZFRhZy5uYW1lfTogeyR7a2V5cy5qb2luKCcsICcpfX1cXG4gXFx1MjFBQSAke3RoaXMudmFsdWVPZigpfWBcbiAgICAgIH1cbiAgICB9KTtcbiAgICBPYmplY3QuZGVmaW5lUHJvcGVydHkoZXh0ZW5kVGFnLCBTeW1ib2wuaGFzSW5zdGFuY2UsIHtcbiAgICAgIHZhbHVlOiB0YWdIYXNJbnN0YW5jZSxcbiAgICAgIHdyaXRhYmxlOiB0cnVlLFxuICAgICAgY29uZmlndXJhYmxlOiB0cnVlXG4gICAgfSlcblxuICAgIGNvbnN0IGZ1bGxQcm90byA9IHt9O1xuICAgIChmdW5jdGlvbiB3YWxrUHJvdG8oY3JlYXRvcjogVGFnQ3JlYXRvcjxFbGVtZW50Pikge1xuICAgICAgaWYgKGNyZWF0b3I/LnN1cGVyKVxuICAgICAgICB3YWxrUHJvdG8oY3JlYXRvci5zdXBlcik7XG5cbiAgICAgIGNvbnN0IHByb3RvID0gY3JlYXRvci5kZWZpbml0aW9uO1xuICAgICAgaWYgKHByb3RvKSB7XG4gICAgICAgIGRlZXBEZWZpbmUoZnVsbFByb3RvLCBwcm90bz8ub3ZlcnJpZGUpO1xuICAgICAgICBkZWVwRGVmaW5lKGZ1bGxQcm90bywgcHJvdG8/LmRlY2xhcmUpO1xuICAgICAgfVxuICAgIH0pKHRoaXMpO1xuICAgIGRlZXBEZWZpbmUoZnVsbFByb3RvLCBzdGF0aWNFeHRlbnNpb25zLm92ZXJyaWRlKTtcbiAgICBkZWVwRGVmaW5lKGZ1bGxQcm90bywgc3RhdGljRXh0ZW5zaW9ucy5kZWNsYXJlKTtcbiAgICBPYmplY3QuZGVmaW5lUHJvcGVydGllcyhleHRlbmRUYWcsIE9iamVjdC5nZXRPd25Qcm9wZXJ0eURlc2NyaXB0b3JzKGZ1bGxQcm90bykpO1xuXG4gICAgLy8gQXR0ZW1wdCB0byBtYWtlIHVwIGEgbWVhbmluZ2Z1O2wgbmFtZSBmb3IgdGhpcyBleHRlbmRlZCB0YWdcbiAgICBjb25zdCBjcmVhdG9yTmFtZSA9IGZ1bGxQcm90b1xuICAgICAgJiYgJ2NsYXNzTmFtZScgaW4gZnVsbFByb3RvXG4gICAgICAmJiB0eXBlb2YgZnVsbFByb3RvLmNsYXNzTmFtZSA9PT0gJ3N0cmluZydcbiAgICAgID8gZnVsbFByb3RvLmNsYXNzTmFtZVxuICAgICAgOiB1bmlxdWVUYWdJRDtcbiAgICBjb25zdCBjYWxsU2l0ZSA9IERFQlVHID8gKG5ldyBFcnJvcigpLnN0YWNrPy5zcGxpdCgnXFxuJylbMl0gPz8gJycpIDogJyc7XG5cbiAgICBPYmplY3QuZGVmaW5lUHJvcGVydHkoZXh0ZW5kVGFnLCBcIm5hbWVcIiwge1xuICAgICAgdmFsdWU6IFwiPGFpLVwiICsgY3JlYXRvck5hbWUucmVwbGFjZSgvXFxzKy9nLCAnLScpICsgY2FsbFNpdGUgKyBcIj5cIlxuICAgIH0pO1xuXG4gICAgaWYgKERFQlVHKSB7XG4gICAgICBjb25zdCBleHRyYVVua25vd25Qcm9wcyA9IE9iamVjdC5rZXlzKHN0YXRpY0V4dGVuc2lvbnMpLmZpbHRlcihrID0+ICFbJ3N0eWxlcycsICdpZHMnLCAnY29uc3RydWN0ZWQnLCAnZGVjbGFyZScsICdvdmVycmlkZScsICdpdGVyYWJsZSddLmluY2x1ZGVzKGspKTtcbiAgICAgIGlmIChleHRyYVVua25vd25Qcm9wcy5sZW5ndGgpIHtcbiAgICAgICAgY29uc29sZS5sb2coYCR7ZXh0ZW5kVGFnLm5hbWV9IGRlZmluZXMgZXh0cmFuZW91cyBrZXlzICcke2V4dHJhVW5rbm93blByb3BzfScsIHdoaWNoIGFyZSB1bmtub3duYCk7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBleHRlbmRUYWc7XG4gIH1cblxuICAvLyBAdHMtaWdub3JlOiBFeHByZXNzaW9uIHByb2R1Y2VzIGEgdW5pb24gdHlwZSB0aGF0IGlzIHRvbyBjb21wbGV4IHRvIHJlcHJlc2VudC50cygyNTkwKVxuICBjb25zdCBjcmVhdGVFbGVtZW50OiBDcmVhdGVFbGVtZW50WydjcmVhdGVFbGVtZW50J10gPSBmdW5jdGlvbiAodGhpczogdW5rbm93biwgbmFtZSwgYXR0cnMsIC4uLmNoaWxkcmVuKSB7XG4gICAgLy8gVGhlIGRlZmF1bHQgKGNhY2hpbmcpIGJ1aWxkIG9mIGh0bSBjYWxscyB0aGlzIHdpdGggYHRoaXNgIHNldCB0byB0aGUgdGVtcGxhdGUncyBvcGVyYXRpb24gbGlzdCAoYW4gYXJyYXkpLlxuICAgIC8vIFNldHRpbmcgdGhpc1swXSA9IDMgbWFya3MgdGhlIGVsZW1lbnQgYXMgZHluYW1pYywgd2hpY2ggc3RvcHMgaHRtIHJlLXVzaW5nIHRoZSBzYW1lIERPTSBub2RlIGV2ZXJ5IHRpbWUgdGhlXG4gICAgLy8gdGVtcGxhdGUgaXMgZXZhbHVhdGVkIC0gZmluZSBmb3IgYSB2aXJ0dWFsIERPTSwgYnV0IGEgcmVhbCBET00gbm9kZSBjYW4gb25seSBiZSBpbiBvbmUgcGxhY2UgKCM1OCkuXG4gICAgaWYgKEFycmF5LmlzQXJyYXkodGhpcykpIHRoaXNbMF0gPSAzO1xuICAgIGlmIChpc05vZGUobmFtZSkpIHJldHVybiBuYW1lO1xuICAgIGlmIChuYW1lID09PSBiYXNlVGFnQ3JlYXRvcnMuY3JlYXRlRWxlbWVudCkgcmV0dXJuIFsuLi5ub2RlcyguLi5jaGlsZHJlbildO1xuICAgIGNvbnN0IGNyZWF0b3I6ICgoYXR0cnM6IGFueSwgY2hpbGRyZW46IENoaWxkVGFnc1tdKSA9PiBOb2RlKSB8IHVuZGVmaW5lZCA9XG4gICAgICB0eXBlb2YgbmFtZSA9PT0gJ3N0cmluZycgJiYgbmFtZSBpbiBiYXNlVGFnQ3JlYXRvcnMgPyBiYXNlVGFnQ3JlYXRvcnNbbmFtZV0gYXMgYW55XG4gICAgICA6IHR5cGVvZiBuYW1lID09PSAnZnVuY3Rpb24nID8gbmFtZSBhcyBhbnlcbiAgICAgIDogdW5kZWZpbmVkO1xuICAgIGlmICghY3JlYXRvcilcbiAgICAgIHJldHVybiBEeW5hbWljRWxlbWVudEVycm9yKHsgZXJyb3I6IG5ldyBFcnJvcihcIklsbGVnYWwgdHlwZSBpbiBjcmVhdGVFbGVtZW50OlwiICsgbmFtZSkgfSk7XG5cbiAgICAvLyBUcmFuc2xhdGUgYW55IEhUTUwgYXR0cmlidXRlIG5hbWVzICgjNTkpXG4gICAgY29uc3QgW3Byb3BzLCBhdHRyaWJ1dGVzXSA9IGF0dHJzICYmIHR5cGVvZiBhdHRycyA9PT0gJ29iamVjdCcgPyBmcm9tSHRtbEF0dHJpYnV0ZXMoY3JlYXRvciwgYXR0cnMpIDogW2F0dHJzLCB1bmRlZmluZWRdO1xuICAgIGNvbnN0IGUgPSBjcmVhdG9yKHByb3BzLCBjaGlsZHJlbik7XG4gICAgaWYgKGF0dHJpYnV0ZXMgJiYgaXNFbGVtZW50KGUpKSBmb3IgKGNvbnN0IFtrLCB2XSBvZiBhdHRyaWJ1dGVzKSBlLnNldEF0dHJpYnV0ZShrLCB2KTtcbiAgICByZXR1cm4gZTtcbiAgfVxuXG4gIC8vIEB0cy1pZ25vcmVcbiAgY29uc3QgYmFzZVRhZ0NyZWF0b3JzOiBDcmVhdGVFbGVtZW50ICYge1xuICAgIFtLIGluIGtleW9mIEhUTUxFbGVtZW50VGFnTmFtZU1hcF0/OiBUYWdDcmVhdG9yPFEgJiBIVE1MRWxlbWVudFRhZ05hbWVNYXBbS10gJiBQb0VsZW1lbnRNZXRob2RzPlxuICB9ICYge1xuICAgIFtuOiBzdHJpbmddOiBUYWdDcmVhdG9yPFEgJiBFbGVtZW50ICYgUG9FbGVtZW50TWV0aG9kcz5cbiAgfSA9IHtcbiAgICBjcmVhdGVFbGVtZW50XG4gIH1cblxuICBmdW5jdGlvbiBjcmVhdGVUYWc8SyBleHRlbmRzIGtleW9mIEhUTUxFbGVtZW50VGFnTmFtZU1hcD4oazogSyk6IFRhZ0NyZWF0b3I8USAmIEhUTUxFbGVtZW50VGFnTmFtZU1hcFtLXSAmIFBvRWxlbWVudE1ldGhvZHM+O1xuICBmdW5jdGlvbiBjcmVhdGVUYWc8RSBleHRlbmRzIEVsZW1lbnQ+KGs6IHN0cmluZyk6IFRhZ0NyZWF0b3I8USAmIEUgJiBQb0VsZW1lbnRNZXRob2RzPjtcbiAgZnVuY3Rpb24gY3JlYXRlVGFnKGs6IHN0cmluZyk6IFRhZ0NyZWF0b3I8USAmIE5hbWVzcGFjZWRFbGVtZW50QmFzZSAmIFBvRWxlbWVudE1ldGhvZHM+IHtcbiAgICBpZiAoYmFzZVRhZ0NyZWF0b3JzW2tdKVxuICAgICAgLy8gQHRzLWlnbm9yZVxuICAgICAgcmV0dXJuIGJhc2VUYWdDcmVhdG9yc1trXTtcblxuICAgIGNvbnN0IHRhZ0NyZWF0b3IgPSAoYXR0cnM6IFEgJiBQb0VsZW1lbnRNZXRob2RzICYgVGFnQ3JlYXRpb25PcHRpb25zIHwgQ2hpbGRUYWdzLCAuLi5jaGlsZHJlbjogQ2hpbGRUYWdzW10pID0+IHtcbiAgICAgIGlmIChpc0NoaWxkVGFnKGF0dHJzKSkge1xuICAgICAgICBjaGlsZHJlbi51bnNoaWZ0KGF0dHJzKTtcbiAgICAgICAgYXR0cnMgPSB7fSBhcyBhbnk7XG4gICAgICB9XG5cbiAgICAgIC8vIFRoaXMgdGVzdCBpcyBhbHdheXMgdHJ1ZSwgYnV0IG5hcnJvd3MgdGhlIHR5cGUgb2YgYXR0cnMgdG8gYXZvaWQgZnVydGhlciBlcnJvcnNcbiAgICAgIGlmICghaXNDaGlsZFRhZyhhdHRycykpIHtcbiAgICAgICAgaWYgKGF0dHJzLmRlYnVnZ2VyKSB7XG4gICAgICAgICAgZGVidWdnZXI7XG4gICAgICAgICAgZGVsZXRlIGF0dHJzLmRlYnVnZ2VyO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gQ3JlYXRlIGVsZW1lbnRcbiAgICAgICAgY29uc3QgZSA9IG5hbWVTcGFjZVxuICAgICAgICAgID8gdGhpc0RvYy5jcmVhdGVFbGVtZW50TlMobmFtZVNwYWNlIGFzIHN0cmluZywgay50b0xvd2VyQ2FzZSgpKVxuICAgICAgICAgIDogdGhpc0RvYy5jcmVhdGVFbGVtZW50KGspO1xuICAgICAgICBlLmNvbnN0cnVjdG9yID0gdGFnQ3JlYXRvcjtcblxuICAgICAgICBkZWVwRGVmaW5lKGUsIHRhZ1Byb3RvdHlwZXMpO1xuICAgICAgICBhc3NpZ25Qcm9wcyhlLCBhdHRycyk7XG5cbiAgICAgICAgLy8gQXBwZW5kIGFueSBjaGlsZHJlblxuICAgICAgICBpZiAoY2hpbGRyZW4ubGVuZ3RoKVxuICAgICAgICAgIGUuYXBwZW5kKC4uLm5vZGVzKC4uLmNoaWxkcmVuKSk7XG4gICAgICAgIHJldHVybiBlO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IGluY2x1ZGluZ0V4dGVuZGVyID0gPFRhZ0NyZWF0b3I8RWxlbWVudD4+PHVua25vd24+T2JqZWN0LmFzc2lnbih0YWdDcmVhdG9yLCB7XG4gICAgICBzdXBlcjogKCkgPT4geyB0aHJvdyBuZXcgRXJyb3IoXCJDYW4ndCBpbnZva2UgbmF0aXZlIGVsZW1lbmV0IGNvbnN0cnVjdG9ycyBkaXJlY3RseS4gVXNlIGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoKS5cIikgfSxcbiAgICAgIGV4dGVuZGVkLCAvLyBIb3cgdG8gZXh0ZW5kIHRoaXMgKGJhc2UpIHRhZ1xuICAgICAgdmFsdWVPZigpIHsgcmV0dXJuIGBUYWdDcmVhdG9yOiA8JHtuYW1lU3BhY2UgfHwgJyd9JHtuYW1lU3BhY2UgPyAnOjonIDogJyd9JHtrfT5gIH1cbiAgICB9KTtcblxuICAgIE9iamVjdC5kZWZpbmVQcm9wZXJ0eSh0YWdDcmVhdG9yLCBTeW1ib2wuaGFzSW5zdGFuY2UsIHtcbiAgICAgIHZhbHVlOiB0YWdIYXNJbnN0YW5jZSxcbiAgICAgIHdyaXRhYmxlOiB0cnVlLFxuICAgICAgY29uZmlndXJhYmxlOiB0cnVlXG4gICAgfSlcblxuICAgIE9iamVjdC5kZWZpbmVQcm9wZXJ0eSh0YWdDcmVhdG9yLCBcIm5hbWVcIiwgeyB2YWx1ZTogJzwnICsgayArICc+JyB9KTtcblxuICAgIC8vIENyZWF0ZWQgd2hlbiBmaXJzdCBuZWVkZWQgYnkgY3JlYXRlRWxlbWVudFxuICAgIGxldCBzYW1wbGU6IEVsZW1lbnQgfCB1bmRlZmluZWQ7XG4gICAgbGV0IGNhc2VNYXA6IE1hcDxzdHJpbmcsIHN0cmluZz4gfCB1bmRlZmluZWQ7XG4gICAgY29uc3QgYXR0ckluZm86IEh0bWxBdHRyaWJ1dGVJbmZvID0ge1xuICAgICAgbmFtZXNwYWNlZDogQm9vbGVhbihuYW1lU3BhY2UpLFxuICAgICAgc2FtcGxlOiAoKSA9PiBzYW1wbGUgPz89IG5hbWVTcGFjZSA/IHRoaXNEb2MuY3JlYXRlRWxlbWVudE5TKG5hbWVTcGFjZSBhcyBzdHJpbmcsIGsudG9Mb3dlckNhc2UoKSkgOiB0aGlzRG9jLmNyZWF0ZUVsZW1lbnQoayksXG4gICAgICBjYXNlTWFwKCkge1xuICAgICAgICBpZiAoIWNhc2VNYXApIHtcbiAgICAgICAgICBjYXNlTWFwID0gbmV3IE1hcCgpO1xuICAgICAgICAgIGZvciAoY29uc3QgcCBpbiBhdHRySW5mby5zYW1wbGUoKSkge1xuICAgICAgICAgICAgY29uc3QgbCA9IHAudG9Mb3dlckNhc2UoKTtcbiAgICAgICAgICAgIGlmIChsICE9PSBwICYmICFjYXNlTWFwLmhhcyhsKSkgY2FzZU1hcC5zZXQobCwgcCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIHJldHVybiBjYXNlTWFwO1xuICAgICAgfVxuICAgIH07XG4gICAgT2JqZWN0LmRlZmluZVByb3BlcnR5KHRhZ0NyZWF0b3IsIGh0bWxBdHRyaWJ1dGVJbmZvLCB7IHZhbHVlOiBhdHRySW5mbyB9KTtcbiAgICAvLyBAdHMtaWdub3JlXG4gICAgcmV0dXJuIGJhc2VUYWdDcmVhdG9yc1trXSA9IGluY2x1ZGluZ0V4dGVuZGVyO1xuICB9XG5cbiAgdGFncy5mb3JFYWNoKGNyZWF0ZVRhZyk7XG5cbiAgLy8gQHRzLWlnbm9yZVxuICByZXR1cm4gYmFzZVRhZ0NyZWF0b3JzO1xufVxuXG4vKiBBIGR5bmFtaWMgY2hpbGQgKGFuIGFzeW5jIGl0ZXJhYmxlIHVzZWQgYXMgYSBjaGlsZCkgYW5kIHRoZSBub2RlcyBpdCBjdXJyZW50bHkgc2hvd3MuIFdoZW4gdGhlIHZhbHVlIG9mIG9uZSBkeW5hbWljXG4gIGNoaWxkIGNvbnRhaW5zIGFub3RoZXIgKGRpcmVjdGx5LCBvciBvbmNlIGEgcHJvbWlzZSByZXNvbHZlcyksIHRoZSBpbm5lciBvbmUgaXMgbmVzdGVkIGluIHRoZSBvdXRlciBvbmUsIGFuZCB0ZWxscyBpdFxuICB3aGVuIGl0IHJlcGxhY2VzIGl0cyBub2RlcywgYXMgdGhleSBhcmUgYWxzbyBwYXJ0IG9mIHdoYXQgdGhlIG91dGVyIG9uZSBzaG93cyAoIzY1KSAqL1xuaW50ZXJmYWNlIER5bmFtaWNSZWdpb24ge1xuICBub2RlczogQ2hpbGROb2RlW10gfCBudWxsO1xuICByZXBsYWNlZChvbGQ6IENoaWxkTm9kZVtdLCBub3c6IENoaWxkTm9kZVtdKTogdm9pZDtcbn1cbi8qIFRoZSBkeW5hbWljIGNoaWxkIHdob3NlIG5vZGVzIGFyZSBiZWluZyBidWlsdCwgaWYgYW55ICovXG5sZXQgZW5jbG9zaW5nUmVnaW9uOiBEeW5hbWljUmVnaW9uIHwgdW5kZWZpbmVkO1xuXG4vKiBQYXNzZWQgdG8gdGhlIHNvdXJjZSBvZiBkeW5hbWljIGNvbnRlbnQgd2hlbiBpdCBpcyByZW1vdmVkIGZyb20gdGhlIERPTSwgaWYgVGFnRnVuY3Rpb25PcHRpb25zLnNoYXJlZFJlbW92YWxFcnJvciBpcyB0cnVlICh0aGUgZGVmYXVsdCkgKi9cbmNvbnN0IHNoYXJlZFJlbW92YWxFcnJvciA9IE9iamVjdC5mcmVlemUobmV3IEVycm9yKFwiRWxlbWVudChzKSBoYXZlIGJlZW4gcmVtb3ZlZCBmcm9tIHRoZSBkb2N1bWVudFwiKSk7XG5cbi8qIERPTSBub2RlIHJlbW92YWwgbG9naWMgKi9cbi8qIElkZW50aWZpZXMgYSByZW1vdmFsIGhhbmRsZXIgZm9yIGEgbm9kZS4gRWFjaCBkeW5hbWljIGNoaWxkIHVzZXMgYW4gb2JqZWN0IChpdHNlbGYpLCBzbyB0aGF0IGl0IGRvZXNuJ3QgcmVwbGFjZSB0aGVcbiAgaGFuZGxlciBvZiBhbm90aGVyIGR5bmFtaWMgY2hpbGQgc2hvd2luZyB0aGUgc2FtZSBub2RlICovXG50eXBlIFJlbW92YWxLZXkgPSBzeW1ib2wgfCBzdHJpbmcgfCBvYmplY3Q7XG50eXBlIFBpY2tCeVR5cGU8VCwgVmFsdWU+ID0ge1xuICBbUCBpbiBrZXlvZiBUIGFzIFRbUF0gZXh0ZW5kcyBWYWx1ZSB8IHVuZGVmaW5lZCA/IFAgOiBuZXZlcl06IFRbUF1cbn1cblxuLyogT25lIHRyYWNrZXIgcGVyIGRvY3VtZW50LCBzaGFyZWQgYnkgdGhlIHRhZygpIGNhbGxzIHdpdGggVGFnRnVuY3Rpb25PcHRpb25zLnNoYXJlZFJlbW92YWxUcmFja2luZyB0cnVlICh0aGUgZGVmYXVsdCkgKi9cbmNvbnN0IHNoYXJlZE11dGF0aW9uVHJhY2tlcnMgPSBuZXcgV2Vha01hcDxOb2RlLCBSZXR1cm5UeXBlPHR5cGVvZiBtdXRhdGlvblRyYWNrZXI+PigpO1xuZnVuY3Rpb24gc2hhcmVkTXV0YXRpb25UcmFja2VyKHJvb3Q6IE5vZGUpIHtcbiAgbGV0IHRyYWNrZXIgPSBzaGFyZWRNdXRhdGlvblRyYWNrZXJzLmdldChyb290KTtcbiAgaWYgKCF0cmFja2VyKVxuICAgIHNoYXJlZE11dGF0aW9uVHJhY2tlcnMuc2V0KHJvb3QsIHRyYWNrZXIgPSBtdXRhdGlvblRyYWNrZXIocm9vdCkpO1xuICByZXR1cm4gdHJhY2tlcjtcbn1cblxuZnVuY3Rpb24gbXV0YXRpb25UcmFja2VyKHJvb3Q6IE5vZGUpIHtcbiAgY29uc3QgdHJhY2tlZCA9IG5ldyBXZWFrU2V0PE5vZGU+KCk7XG4gIGNvbnN0IHJlbW92YWxzOiBXZWFrTWFwPE5vZGUsIE1hcDxSZW1vdmFsS2V5LCAodGhpczogTm9kZSk9PnZvaWQ+PiA9IG5ldyBXZWFrTWFwKCk7XG4gIGZ1bmN0aW9uIHdhbGsobm9kZXM6IE5vZGVMaXN0KSB7XG4gICAgZm9yIChjb25zdCBub2RlIG9mIG5vZGVzKSB7XG4gICAgICAvLyBJbiBjYXNlIGl0J3MgYmUgcmUtYWRkZWQvbW92ZWRcbiAgICAgIGlmICghbm9kZS5pc0Nvbm5lY3RlZCkge1xuICAgICAgICB0cmFja2VkLmFkZChub2RlKTtcbiAgICAgICAgd2Fsayhub2RlLmNoaWxkTm9kZXMpO1xuICAgICAgICAvLyBNb2Rlcm4gb25SZW1vdmVkRnJvbURPTSBzdXBwb3J0XG4gICAgICAgIGNvbnN0IHJlbW92YWxTZXQgPSByZW1vdmFscy5nZXQobm9kZSk7XG4gICAgICAgIGlmIChyZW1vdmFsU2V0KSB7XG4gICAgICAgICAgcmVtb3ZhbHMuZGVsZXRlKG5vZGUpO1xuICAgICAgICAgIGZvciAoY29uc3QgW25hbWUsIHhdIG9mIHJlbW92YWxTZXQ/LmVudHJpZXMoKSkgdHJ5IHsgeC5jYWxsKG5vZGUpIH0gY2F0Y2ggKGV4KSB7XG4gICAgICAgICAgICBjb25zb2xlLmluZm8oXCJJZ25vcmVkIGV4Y2VwdGlvbiBoYW5kbGluZyBub2RlIHJlbW92YWxcIiwgbmFtZSwgeCwgbG9nTm9kZShub2RlKSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG4gIG5ldyBNdXRhdGlvbk9ic2VydmVyKChtdXRhdGlvbnMpID0+IHtcbiAgICBtdXRhdGlvbnMuZm9yRWFjaChmdW5jdGlvbiAobSkge1xuICAgICAgaWYgKG0udHlwZSA9PT0gJ2NoaWxkTGlzdCcgJiYgbS5yZW1vdmVkTm9kZXMubGVuZ3RoKVxuICAgICAgICB3YWxrKG0ucmVtb3ZlZE5vZGVzKVxuICAgIH0pO1xuICB9KS5vYnNlcnZlKHJvb3QsIHsgc3VidHJlZTogdHJ1ZSwgY2hpbGRMaXN0OiB0cnVlIH0pO1xuXG4gIHJldHVybiB7XG4gICAgaGFzKGU6Tm9kZSkge1xuICAgICAgcmV0dXJuICF0cmFja2VkLmhhcyhlKSA/IGZhbHNlXG4gICAgICA6IGUuaXNDb25uZWN0ZWQgPyAodHJhY2tlZC5kZWxldGUoZSksIGZhbHNlKVxuICAgICAgOiB0cnVlO1xuICAgIH0sXG4gICAgYWRkKGU6Tm9kZSkgeyByZXR1cm4gdHJhY2tlZC5hZGQoZSkgfSxcbiAgICBnZXRSZW1vdmFsSGFuZGxlcihlOiBOb2RlLCBuYW1lOiBSZW1vdmFsS2V5KSB7XG4gICAgICByZXR1cm4gcmVtb3ZhbHMuZ2V0KGUpPy5nZXQobmFtZSk7XG4gICAgfSxcbiAgICBvblJlbW92YWwoZTogTm9kZVtdLCBuYW1lOiBSZW1vdmFsS2V5LCBoYW5kbGVyPzogKHRoaXM6IE5vZGUpPT52b2lkKSB7XG4gICAgICBpZiAoaGFuZGxlcikge1xuICAgICAgICBlLmZvckVhY2goZSA9PiB7XG4gICAgICAgICAgY29uc3QgbWFwID0gcmVtb3ZhbHMuZ2V0KGUpID8/IG5ldyBNYXA8UmVtb3ZhbEtleSwgKCk9PnZvaWQ+KCk7XG4gICAgICAgICAgcmVtb3ZhbHMuc2V0KGUsIG1hcCk7XG4gICAgICAgICAgbWFwLnNldChuYW1lLCBoYW5kbGVyKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgICBlbHNlIHtcbiAgICAgICAgZS5mb3JFYWNoKGUgPT4ge1xuICAgICAgICAgIGNvbnN0IG1hcCA9IHJlbW92YWxzLmdldChlKTtcbiAgICAgICAgICBpZiAobWFwKSB7XG4gICAgICAgICAgICBtYXAuZGVsZXRlKG5hbWUpO1xuICAgICAgICAgICAgaWYgKCFtYXAuc2l6ZSlcbiAgICAgICAgICAgICAgcmVtb3ZhbHMuZGVsZXRlKGUpXG4gICAgICAgICAgfVxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbn1cblxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7OztBQUNPLElBQU0sUUFBUSxXQUFXLFNBQVMsT0FBTyxXQUFXLFNBQVMsUUFBUSxRQUFRLFdBQVcsT0FBTyxNQUFNLG1CQUFtQixDQUFDLEtBQUs7QUFFOUgsSUFBTSxjQUFjO0FBRTNCLElBQU0sV0FBVztBQUFBLEVBQ2YsT0FBTyxNQUFXO0FBQ2hCLFFBQUksTUFBTyxTQUFRLElBQUksZ0JBQWdCLEdBQUcsTUFBTSxJQUFJLE1BQU0sRUFBRSxPQUFPLFFBQVEsa0JBQWlCLElBQUksQ0FBQztBQUFBLEVBQ25HO0FBQUEsRUFDQSxRQUFRLE1BQVc7QUFDakIsUUFBSSxNQUFPLFNBQVEsS0FBSyxpQkFBaUIsR0FBRyxNQUFNLElBQUksTUFBTSxFQUFFLE9BQU8sUUFBUSxrQkFBaUIsSUFBSSxDQUFDO0FBQUEsRUFDckc7QUFBQSxFQUNBLFFBQVEsTUFBVztBQUNqQixRQUFJLE1BQU8sU0FBUSxLQUFLLGlCQUFpQixHQUFHLElBQUk7QUFBQSxFQUNsRDtBQUNGOzs7QUNaQSxJQUFNLFVBQVUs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QUFJLFlBQVk7QUFDZCxtQkFBUyxPQUFPLElBQUk7QUFDcEIscUJBQVcsQ0FBQyxNQUFNLENBQUMsS0FBSyxZQUFZLFFBQVEsRUFBRyxLQUFJO0FBQUUsY0FBRSxLQUFLLElBQUk7QUFBQSxVQUFFLFNBQVMsSUFBSTtBQUM3RSxxQkFBUSxLQUFLLDJDQUEyQyxNQUFNLEdBQUcsUUFBUSxJQUFJLENBQUM7QUFBQSxVQUNoRjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFDQSxNQUFJLGlCQUFpQixDQUFDLGNBQWM7QUFDbEMsY0FBVSxRQUFRLFNBQVUsR0FBRztBQUM3QixVQUFJLEVBQUUsU0FBUyxlQUFlLEVBQUUsYUFBYTtBQUMzQyxhQUFLLEVBQUUsWUFBWTtBQUFBLElBQ3ZCLENBQUM7QUFBQSxFQUNILENBQUMsRUFBRSxRQUFRLE1BQU0sRUFBRSxTQUFTLE1BQU0sV0FBVyxLQUFLLENBQUM7QUFFbkQsU0FBTztBQUFBLElBQ0wsSUFBSSxHQUFRO0FBQ1YsYUFBTyxDQUFDLFFBQVEsSUFBSSxDQUFDLElBQUksUUFDdkIsRUFBRSxlQUFlLFFBQVEsT0FBTyxDQUFDLEdBQUcsU0FDcEM7QUFBQSxJQUNKO0FBQUEsSUFDQSxJQUFJLEdBQVE7QUFBRSxhQUFPLFFBQVEsSUFBSSxDQUFDO0FBQUEsSUFBRTtBQUFBLElBQ3BDLGtCQUFrQixHQUFTLE1BQWtCO0FBQzNDLGFBQU8sU0FBUyxJQUFJLENBQUMsR0FBRyxJQUFJLElBQUk7QUFBQSxJQUNsQztBQUFBLElBQ0EsVUFBVSxHQUFXLE1BQWtCLFNBQThCO0FBQ25FLFVBQUksU0FBUztBQUNYLFVBQUUsUUFBUSxDQUFBQyxPQUFLO0FBQ2IsZ0JBQU1DLE9BQU0sU0FBUyxJQUFJRCxFQUFDLEtBQUssb0JBQUksSUFBMEI7QUFDN0QsbUJBQVMsSUFBSUEsSUFBR0MsSUFBRztBQUNuQixVQUFBQSxLQUFJLElBQUksTUFBTSxPQUFPO0FBQUEsUUFDdkIsQ0FBQztBQUFBLE1BQ0gsT0FDSztBQUNILFVBQUUsUUFBUSxDQUFBRCxPQUFLO0FBQ2IsZ0JBQU1DLE9BQU0sU0FBUyxJQUFJRCxFQUFDO0FBQzFCLGNBQUlDLE1BQUs7QUFDUCxZQUFBQSxLQUFJLE9BQU8sSUFBSTtBQUNmLGdCQUFJLENBQUNBLEtBQUk7QUFDUCx1QkFBUyxPQUFPRCxFQUFDO0FBQUEsVUFDckI7QUFBQSxRQUNGLENBQUM7QUFBQSxNQUNIO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFDRjsiLAogICJuYW1lcyI6IFsibWFwIiwgInYiLCAiYSIsICJleCIsICJkIiwgIm9uY2UiLCAiYWxyZWFkeVNoYXJlZCIsICJvbmNlIiwgIm1lcmdlZCIsICJyIiwgImlkIiwgInVuaXF1ZSIsICJuIiwgImNoaWxkcmVuIiwgImUiLCAibWFwIl0KfQo=
