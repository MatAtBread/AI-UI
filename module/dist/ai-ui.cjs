"use strict";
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
module.exports = __toCommonJS(ai_ui_exports);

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
function defineIterableProperty(obj, name, v, backlog = "distinct") {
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
          let stack = DEBUG ? new Error() : void 0;
          if (DEBUG)
            _console.info(new Error(`Iterable "${name.toString()}" has been assigned to consume another iterator. Did you mean to declare it?`));
          consume.call(v2, (y) => {
            if (v2 !== piped) {
              throw new Error(`Piped iterable "${name.toString()}" has been replaced by another iterator`, { cause: stack });
            }
            push(y?.valueOf());
          }).catch((ex) => _console.info(ex)).finally(() => v2 === piped && (piped = void 0));
          return;
        } else {
          if (piped && DEBUG) {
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
          return Promise.resolve(ai?.throw?.(ex) ?? ai?.return?.(ex)).then(done, done);
        },
        return(v) {
          if (!consumers.has(this))
            throw new Error("AsyncIterator protocol error");
          consumers.delete(this);
          if (consumers.size)
            return Promise.resolve({ done: true, value: v });
          return Promise.resolve(ai?.return?.(v)).then(done, done);
        }
      };
    }
  };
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
function whenEvent(container, what) {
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
function when(container, ...sources) {
  if (!sources || sources.length === 0) {
    return chainAsync(whenEvent(container, "change"));
  }
  const iterators = sources.filter((what) => typeof what !== "string" || what[0] !== "@").map((what) => typeof what === "string" ? whenEvent(container, what) : isElement(what) ? whenEvent(what, "change") : isPromiseLike(what) ? once2(what) : what);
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
    return chainAsync(iterableHelpers(ai));
  }
  const merged = iterators.length > 1 ? merge(...iterators) : iterators.length === 1 ? iterators[0] : doneImmediately();
  return chainAsync(iterableHelpers(merged));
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
  const [nameSpace, tags, options] = typeof _1 === "string" || _1 === null ? [_1, _2, _3] : Array.isArray(_1) ? [null, _1, _2] : [null, standandTags, _1];
  const commonProperties = options?.commonProperties;
  const thisDoc = options?.document ?? globalThis.document;
  const isTestEnv = thisDoc.documentURI === "about:testing";
  const DynamicElementError = options?.ErrorTag || function DyamicElementError({ error }) {
    return thisDoc.createComment(error instanceof Error ? error.toString() : "Error:\n" + JSON.stringify(error, null, 2));
  };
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
          return when(this, ...what);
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
  function* nodes(...childTags) {
    function notViableTag(c) {
      return c === void 0 || c === null || c === Ignore;
    }
    for (const c of childTags) {
      if (notViableTag(c))
        continue;
      if (isPromiseLike(c)) {
        let g = [DomPromiseContainer()];
        c.then((replacement) => {
          const old = g;
          if (old) {
            g = [...nodes(replacement)];
            removedNodes.onRemoval(g, trackNodes, () => {
              g = void 0;
            });
            for (let i = 0; i < old.length; i++) {
              if (i === 0)
                old[i].replaceWith(...g);
              else
                old[i].remove();
            }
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
        const replacement = {
          nodes: unboxed === c ? [] : [...nodes(unboxed)],
          [Symbol.iterator]() {
            return this.nodes?.[Symbol.iterator]() ?? { next() {
              return { done: true, value: void 0 };
            } };
          }
        };
        if (!replacement.nodes.length)
          replacement.nodes = [DomPromiseContainer()];
        removedNodes.onRemoval(replacement.nodes, trackNodes, terminateSource);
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
                removedNodes.onRemoval(replacement.nodes, trackNodes);
                replacement.nodes = [...nodes(unbox(es.value))];
                if (!replacement.nodes.length)
                  replacement.nodes = [DomPromiseContainer()];
                removedNodes.onRemoval(replacement.nodes, trackNodes, terminateSource);
                const retained = n.length > 1 ? new Set(replacement.nodes) : void 0;
                for (let i = 0; i < n.length; i++) {
                  if (i === 0)
                    n[0].replaceWith(...replacement.nodes);
                  else if (!retained.has(n[i]))
                    n[i].remove();
                  removedNodes.add(n[i]);
                }
                step();
              }
            }
          }).catch((errorValue) => {
            const n = replacement.nodes?.filter((n2) => Boolean(n2?.parentNode));
            if (n?.length) {
              n[0].replaceWith(DynamicElementError({ error: errorValue?.value ?? errorValue }));
              n.slice(1).forEach((e) => e?.remove());
            } else _console.warn("Can't report error", errorValue, replacement.nodes?.map(logNode));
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
                    if (Array.isArray(d[k]) && d[k].length !== value.length) {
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
        for (const [k, srcDesc] of sourceEntries) {
          try {
            if ("value" in srcDesc) {
              const value = srcDesc.value;
              if (isAsyncIter(value)) {
                assignIterable(value, k);
              } else if (isPromiseLike(value)) {
                value.then((v) => {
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
                }, (error) => _console.log(`Exception in promised attribute '${k}'`, error, logNode(d)));
              } else if (!isAsyncIter(value)) {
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
          let ap = asyncIterator(iter);
          let createdAt = Date.now() + timeOutWarn;
          const createdBy = DEBUG && new Error("Created by").stack;
          let mounted = false;
          const update = (es) => {
            if (!es.done) {
              mounted = mounted || base.isConnected;
              if (removedNodes.has(base)) {
                return;
              }
              const value = unbox(es.value);
              if (typeof value === "object" && value !== null) {
                const destDesc = Object.getOwnPropertyDescriptor(d, k);
                if (k === "style" || !destDesc?.set)
                  assign(d[k], value);
                else
                  set(k, value);
              } else {
                if (value !== void 0)
                  set(k, value);
              }
              if (DEBUG && !mounted && createdAt < Date.now()) {
                createdAt = Number.MAX_SAFE_INTEGER;
                _console.warn(`Element with async attribute '${k}' not mounted after ${timeOutWarn / 1e3} seconds. If it is never mounted, it will leak.
Element contains: ${logNode(base)}
${createdBy}`);
              }
              ap.next().then(update).catch(error);
            }
          };
          const error = (errorValue) => {
            if (errorValue) {
              _console.warn("Dynamic attribute termination", errorValue, k, logNode(d), createdBy, logNode(base));
              base.appendChild(DynamicElementError({ error: errorValue }));
            }
          };
          const unboxed = iter.valueOf();
          if (unboxed !== void 0 && unboxed !== iter && !isAsyncIter(unboxed))
            update({ done: false, value: unboxed });
          else
            ap.next().then(update).catch(error);
          removedNodes.onRemoval([base], k, () => {
            ap.return?.();
            ap = null;
          });
        }
        function assignObject(value, k) {
          if (isNode(value)) {
            _console.info(`Having DOM Nodes as properties of other DOM Nodes is a bad idea as it makes the DOM tree into a cyclic graph. You should reference nodes by ID or via a collection such as .childNodes. Propety: '${k}' value: ${logNode(value)} destination: ${isNode(base) ? logNode(base) : base}`);
            set(k, value);
          } else {
            if (!(k in d) || d[k] === value || Array.isArray(d[k]) && d[k].length !== value.length) {
              if (value.constructor === Object || value.constructor === Array) {
                const copy = new value.constructor();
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
          defineIterableProperty(e, k, tagDefinition.iterable[k], options?.iterableBacklog);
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
          Object.assign(e, combinedInitialIterableValues);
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
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vc3JjL2FpLXVpLnRzIiwgIi4uL3NyYy9kZWJ1Zy50cyIsICIuLi9zcmMvZGVmZXJyZWQudHMiLCAiLi4vc3JjL2l0ZXJhdG9ycy50cyIsICIuLi9zcmMvZG9tLnRzIiwgIi4uL3NyYy93aGVuLnRzIiwgIi4uL3NyYy90YWdzLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJpbXBvcnQgeyBpc1Byb21pc2VMaWtlIH0gZnJvbSAnLi9kZWZlcnJlZC5qcyc7XG5pbXBvcnQgeyBJZ25vcmUsIGFzeW5jSXRlcmF0b3IsIGRlZmluZUl0ZXJhYmxlUHJvcGVydHksIGlzQXN5bmNJdGVyIH0gZnJvbSAnLi9pdGVyYXRvcnMuanMnO1xuaW1wb3J0IHR5cGUgeyBJdGVyYWJsZUJhY2tsb2cgfSBmcm9tICcuL2l0ZXJhdG9ycy5qcyc7XG5pbXBvcnQgeyBXaGVuUGFyYW1ldGVycywgV2hlblJldHVybiwgd2hlbiB9IGZyb20gJy4vd2hlbi5qcyc7XG5pbXBvcnQgeyBERUJVRywgY29uc29sZSwgdGltZU91dFdhcm4gfSBmcm9tICcuL2RlYnVnLmpzJztcbmltcG9ydCB7IGlzTm9kZSwgaXNFbGVtZW50LCBpc0hUTUxFbGVtZW50IH0gZnJvbSAnLi9kb20uanMnO1xuaW1wb3J0IHR5cGUgeyBDaGlsZFRhZ3MsIENvbnN0cnVjdGVkLCBJbnN0YW5jZSwgT3ZlcnJpZGVzLCBUYWdDcmVhdGlvbk9wdGlvbnMsIFRhZ0NyZWF0b3IsIFRhZ0NyZWF0b3JGdW5jdGlvbiwgRXh0ZW5kVGFnRnVuY3Rpb25JbnN0YW5jZSwgRXh0ZW5kVGFnRnVuY3Rpb24gfSBmcm9tICcuL3RhZ3MuanMnO1xuaW1wb3J0IHsgY2FsbFN0YWNrU3ltYm9sIH0gZnJvbSAnLi90YWdzLmpzJztcblxuLyogRXhwb3J0IHVzZWZ1bCBzdHVmZiBmb3IgdXNlcnMgb2YgdGhlIGJ1bmRsZWQgY29kZSAqL1xuZXhwb3J0IHsgd2hlbiwgUmVhZHkgfSBmcm9tICcuL3doZW4uanMnO1xuZXhwb3J0IHR5cGUgeyBDaGlsZFRhZ3MsIEluc3RhbmNlLCBUYWdDcmVhdG9yLCBUYWdDcmVhdG9yRnVuY3Rpb24gfSBmcm9tICcuL3RhZ3MuanMnXG5leHBvcnQgKiBhcyBJdGVyYXRvcnMgZnJvbSAnLi9pdGVyYXRvcnMuanMnO1xuXG5leHBvcnQgY29uc3QgVW5pcXVlSUQgPSBTeW1ib2woXCJVbmlxdWUgSURcIik7XG5jb25zdCB0cmFja05vZGVzID0gU3ltYm9sKFwidHJhY2tOb2Rlc1wiKTtcbmNvbnN0IHRyYWNrTGVnYWN5ID0gU3ltYm9sKFwib25SZW1vdmFsRnJvbURPTVwiKTtcblxuLyogU3VwcG9ydCBmb3IgSFRNTCBhdHRyaWJ1dGUgbmFtZXMgaW4gY3JlYXRlRWxlbWVudCAoaHRtLCBKU1gpICgjNTkpLiBBSS1VSSBhc3NpZ25zIGVsZW1lbnQgcHJvcGVydGllcywgc29cbiAgYGNsYXNzYCwgYGZvcmAsIGB0YWJpbmRleGAsIGBkYXRhLSpgIGV0Yy4gKHdoaWNoIGFyZW4ndCBwcm9wZXJ0eSBuYW1lcykgd291bGQgb3RoZXJ3aXNlIGJlIGlnbm9yZWQuIEVhY2ggYmFzZVxuICB0YWcgY3JlYXRvciBoYXMgYW4gYGh0bWxBdHRyaWJ1dGVJbmZvYCwgZGVzY3JpYmluZyB0aGUgZWxlbWVudHMgaXQgY3JlYXRlcy4gKi9cbmNvbnN0IGh0bWxBdHRyaWJ1dGVJbmZvID0gU3ltYm9sKFwiaHRtbEF0dHJpYnV0ZUluZm9cIik7XG50eXBlIEh0bWxBdHRyaWJ1dGVJbmZvID0ge1xuICBuYW1lc3BhY2VkOiBib29sZWFuO1xuICBzYW1wbGUoKTogRWxlbWVudDsgLy8gQW4gZWxlbWVudCBvZiB0aGUgdHlwZSB0aGUgdGFnIGNyZWF0b3IgbWFrZXMsIHVzZWQgdG8gdGVzdCBmb3IgcHJvcGVydHkgbmFtZXNcbiAgY2FzZU1hcCgpOiBNYXA8c3RyaW5nLCBzdHJpbmc+OyAvLyBMb3dlci1jYXNlIHByb3BlcnR5IG5hbWVzIHRoYXQgZGlmZmVyIGZyb20gdGhlIHByb3BlcnR5IG5hbWUsIGVnLiB0YWJpbmRleCAtPiB0YWJJbmRleFxufTtcbmNvbnN0IGh0bWxBdHRyaWJ1dGVBbGlhc2VzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0geyBjbGFzczogJ2NsYXNzTmFtZScsIGZvcjogJ2h0bWxGb3InIH07XG5cbi8qIFRyYW5zbGF0ZSBIVE1MIGF0dHJpYnV0ZSBuYW1lcyBpbiBgYXR0cnNgIGludG8gdGhlIHByb3BlcnR5IG5hbWVzIHRoZSB0YWcgY3JlYXRvciBleHBlY3RzLiBOYW1lcyB0aGF0IGRvbid0XG4gIGNvcnJlc3BvbmQgdG8gYSBwcm9wZXJ0eSAoc3VjaCBhcyBkYXRhLSogYW5kIGFyaWEtKikgYXJlIHJldHVybmVkIHNlcGFyYXRlbHksIHRvIGJlIHNldCB3aXRoIHNldEF0dHJpYnV0ZSAqL1xuZnVuY3Rpb24gZnJvbUh0bWxBdHRyaWJ1dGVzKGNyZWF0b3I6IGFueSwgYXR0cnM6IFJlY29yZDxzdHJpbmcsIGFueT4pOiBbcHJvcHM6IFJlY29yZDxzdHJpbmcsIGFueT4sIGF0dHJpYnV0ZXM6IFtzdHJpbmcsIHN0cmluZ11bXSB8IHVuZGVmaW5lZF0ge1xuICBsZXQgYmFzZSA9IGNyZWF0b3I7XG4gIHdoaWxlIChiYXNlICYmICEoaHRtbEF0dHJpYnV0ZUluZm8gaW4gYmFzZSkpIGJhc2UgPSBiYXNlLnN1cGVyO1xuICBjb25zdCBpbmZvOiBIdG1sQXR0cmlidXRlSW5mbyB8IHVuZGVmaW5lZCA9IGJhc2U/LltodG1sQXR0cmlidXRlSW5mb107XG4gIGlmICghaW5mbykgcmV0dXJuIFthdHRycywgdW5kZWZpbmVkXTtcblxuICAvLyBUcnVlIGlmIGBrYCBpcyBkZWNsYXJlZCBieSBhbiBleHRlbmRlZCB0YWdcbiAgY29uc3QgaXNEZWNsYXJlZCA9IChrOiBzdHJpbmcpID0+IHtcbiAgICBmb3IgKGxldCBmID0gY3JlYXRvcjsgZj8uZGVmaW5pdGlvbjsgZiA9IGYuc3VwZXIpIHtcbiAgICAgIGNvbnN0IGQgPSBmLmRlZmluaXRpb247XG4gICAgICBpZiAoKGQuZGVjbGFyZSAmJiBrIGluIGQuZGVjbGFyZSkgfHwgKGQuaXRlcmFibGUgJiYgayBpbiBkLml0ZXJhYmxlKSB8fCAoZC5vdmVycmlkZSAmJiBrIGluIGQub3ZlcnJpZGUpKSByZXR1cm4gdHJ1ZTtcbiAgICB9XG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG5cbiAgbGV0IHByb3BzOiBSZWNvcmQ8c3RyaW5nLCBhbnk+IHwgdW5kZWZpbmVkO1xuICBsZXQgYXR0cmlidXRlczogW3N0cmluZywgc3RyaW5nXVtdIHwgdW5kZWZpbmVkO1xuICBmb3IgKGNvbnN0IGsgb2YgT2JqZWN0LmtleXMoYXR0cnMpKSB7XG4gICAgaWYgKGsgaW4gaW5mby5zYW1wbGUoKSB8fCBpc0RlY2xhcmVkKGspKSBjb250aW51ZTtcblxuICAgIGNvbnN0IHYgPSBhdHRyc1trXTtcbiAgICBjb25zdCBpc1N0YXRpYyA9IHYgPT09IG51bGwgfHwgdiA9PT0gdW5kZWZpbmVkIHx8IFsnc3RyaW5nJywgJ251bWJlcicsICdib29sZWFuJywgJ2JpZ2ludCddLmluY2x1ZGVzKHR5cGVvZiB2KTtcbiAgICBsZXQgcHJvcDogc3RyaW5nIHwgdW5kZWZpbmVkO1xuICAgIGxldCBhc0F0dHJpYnV0ZSA9IGZhbHNlO1xuICAgIGlmIChrID09PSAnY2xhc3MnICYmIGluZm8ubmFtZXNwYWNlZCkge1xuICAgICAgYXNBdHRyaWJ1dGUgPSB0cnVlOyAvLyBOYW1lc3BhY2VkIGVsZW1lbnRzIChlZy4gU1ZHKSBoYXZlIGEgcmVhZC1vbmx5IGNsYXNzTmFtZVxuICAgIH0gZWxzZSBpZiAoayBpbiBodG1sQXR0cmlidXRlQWxpYXNlcykge1xuICAgICAgcHJvcCA9IGh0bWxBdHRyaWJ1dGVBbGlhc2VzW2tdO1xuICAgIH0gZWxzZSBpZiAoayA9PT0gay50b0xvd2VyQ2FzZSgpKSB7XG4gICAgICBpZiAoIWsuc3RhcnRzV2l0aCgnZGF0YS0nKSAmJiAhay5zdGFydHNXaXRoKCdhcmlhLScpKVxuICAgICAgICBwcm9wID0gaW5mby5jYXNlTWFwKCkuZ2V0KGsucmVwbGFjZUFsbCgnLScsICcnKSk7XG4gICAgICBpZiAoIXByb3AgJiYgay5pbmNsdWRlcygnLScpKVxuICAgICAgICBhc0F0dHJpYnV0ZSA9IHRydWU7XG4gICAgfVxuXG4gICAgaWYgKGFzQXR0cmlidXRlICYmICFpc1N0YXRpYykge1xuICAgICAgLy8gV2UgY2FuJ3QgdXNlIHNldEF0dHJpYnV0ZSBmb3IgUHJvbWlzZXMsIGFzeW5jIGl0ZXJhYmxlcywgZXRjLiBzbyBsZWF2ZSBpdCBhcyBpdCBpc1xuICAgICAgaWYgKERFQlVHKSBjb25zb2xlLndhcm4oYGNyZWF0ZUVsZW1lbnQ6IGF0dHJpYnV0ZSBcIiR7a31cIiBpcyBub3QgYSBwcm9wZXJ0eSwgc28gaXQgbmVlZHMgYSBzdGF0aWMgdmFsdWVgKTtcbiAgICAgIGNvbnRpbnVlO1xuICAgIH1cblxuICAgIGlmIChwcm9wIHx8IGFzQXR0cmlidXRlKSB7XG4gICAgICBwcm9wcyA/Pz0geyAuLi5hdHRycyB9O1xuICAgICAgZGVsZXRlIHByb3BzW2tdO1xuICAgICAgaWYgKHByb3ApIHtcbiAgICAgICAgcHJvcHNbcHJvcF0gPSB2O1xuICAgICAgfSBlbHNlIGlmICh2ICE9PSBmYWxzZSAmJiB2ICE9PSBudWxsICYmIHYgIT09IHVuZGVmaW5lZCkge1xuICAgICAgICAoYXR0cmlidXRlcyA/Pz0gW10pLnB1c2goW2ssIHYgPT09IHRydWUgPyAnJyA6IFN0cmluZyh2KV0pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuICByZXR1cm4gW3Byb3BzID8/IGF0dHJzLCBhdHRyaWJ1dGVzXTtcbn1cbmNvbnN0IGFpdWlFeHRlbmRlZFRhZ1N0eWxlcyA9IFwiLS1haS11aS1leHRlbmRlZC10YWctc3R5bGVzXCI7XG5cbmNvbnN0IGxvZ05vZGUgPSBERUJVR1xuPyAoKG46IGFueSkgPT4gaXNOb2RlKG4pXG4gID8gJ291dGVySFRNTCcgaW4gbiA/IG4ub3V0ZXJIVE1MIDogYCR7bi50ZXh0Q29udGVudH0gJHtuLm5vZGVOYW1lfWBcbiAgOiBTdHJpbmcobikpXG46IChuOiBOb2RlKSA9PiB1bmRlZmluZWQ7XG5cbi8qIEEgaG9sZGVyIGZvciBjb21tb25Qcm9wZXJ0aWVzIHNwZWNpZmllZCB3aGVuIGB0YWcoLi4ucClgIGlzIGludm9rZWQsIHdoaWNoIGFyZSBhbHdheXNcbiAgYXBwbGllZCAobWl4ZWQgaW4pIHdoZW4gYW4gZWxlbWVudCBpcyBjcmVhdGVkICovXG5leHBvcnQgaW50ZXJmYWNlIFRhZ0Z1bmN0aW9uT3B0aW9uczxPdGhlck1lbWJlcnMgZXh0ZW5kcyBSZWNvcmQ8c3RyaW5nIHwgc3ltYm9sLCBhbnk+ID0ge30+IHtcbiAgLyoqIE1lbWJlcnMgYWRkZWQgdG8gZXZlcnkgZWxlbWVudCBjcmVhdGVkIGJ5IHRoZXNlIHRhZyBmdW5jdGlvbnMuIFdpdGhpbiBpdHMgbWV0aG9kcyBhbmQgYWNjZXNzb3JzLCBgdGhpc2AgaXMgdGhlIGVsZW1lbnQgKi9cbiAgY29tbW9uUHJvcGVydGllcz86IChPdGhlck1lbWJlcnMgJiBUaGlzVHlwZTxFbGVtZW50ICYgUG9FbGVtZW50TWV0aG9kcyAmIE90aGVyTWVtYmVycz4pIHwgdW5kZWZpbmVkXG4gIGRvY3VtZW50PzogRG9jdW1lbnRcbiAgRXJyb3JUYWc/OiBUYWdDcmVhdG9yRnVuY3Rpb248RWxlbWVudCAmIHsgZXJyb3I6IGFueSB9PlxuICAvKiogSG93IHZhbHVlcyBhc3NpZ25lZCB0byBgaXRlcmFibGVgIHByb3BlcnRpZXMgYXJlIGhlbGQgdW50aWwgYSBjb25zdW1lciByZWFkcyB0aGVtLiBTZWUgZ3VpZGUvcHJvdG90eXBlLm1kICovXG4gIGl0ZXJhYmxlQmFja2xvZz86IEl0ZXJhYmxlQmFja2xvZ1xuICAvKiogU2hhcmUgb25lIERPTSByZW1vdmFsIHRyYWNrZXIgKGFuZCBNdXRhdGlvbk9ic2VydmVyKSB3aXRoIGV2ZXJ5IG90aGVyIHRhZygpIGNhbGwgZm9yIHRoZSBzYW1lIGRvY3VtZW50IHRoYXQgYWxzbyBzZXRzIHRoaXMgb3B0aW9uLiBTZWUgZ3VpZGUvYXBpLXJlZmVyZW5jZS5tZCAqL1xuICBzaGFyZWRSZW1vdmFsVHJhY2tpbmc/OiBib29sZWFuXG4gIC8qKiBXaGVuIERFQlVHIGlzIG9mZiwgdGVybWluYXRlIHRoZSBzb3VyY2Ugb2YgZHluYW1pYyBjb250ZW50IHJlbW92ZWQgZnJvbSB0aGUgRE9NIHdpdGggYSBzaW5nbGUgc2hhcmVkIEVycm9yLCByYXRoZXIgdGhhbiBjcmVhdGluZyBvbmUgZWFjaCB0aW1lLiBTZWUgZ3VpZGUvYXBpLXJlZmVyZW5jZS5tZCAqL1xuICBzaGFyZWRSZW1vdmFsRXJyb3I/OiBib29sZWFuXG4gIC8qKiBAZGVwcmVjYXRlZCAtIGxlZ2FjeSBzdXBwb3J0ICovXG4gIGVuYWJsZU9uUmVtb3ZlZEZyb21ET00/OiBib29sZWFuXG59XG5cbi8qIE1lbWJlcnMgYXBwbGllZCB0byBFVkVSWSB0YWcgY3JlYXRlZCwgZXZlbiBiYXNlIHRhZ3MgKi9cbmludGVyZmFjZSBQb0VsZW1lbnRNZXRob2RzIHtcbiAgZ2V0IGlkcygpOiB7fSAmICh1bmRlZmluZWQgfCAoKGF0dHJzOiBvYmplY3QsIC4uLmNoaWxkcmVuOiBDaGlsZFRhZ3NbXSkgPT4gUmV0dXJuVHlwZTxUYWdDcmVhdG9yRnVuY3Rpb248YW55Pj4pKVxuICB3aGVuPFQgZXh0ZW5kcyBFbGVtZW50ICYgUG9FbGVtZW50TWV0aG9kcywgUyBleHRlbmRzIFdoZW5QYXJhbWV0ZXJzPEV4Y2x1ZGU8a2V5b2YgVFsnaWRzJ10sIG51bWJlciB8IHN5bWJvbD4+Pih0aGlzOiBULCAuLi53aGF0OiBTKTogV2hlblJldHVybjxTPjtcbiAgLy8gVGhpcyBpcyBhIHZlcnkgaW5jb21wbGV0ZSB0eXBlLiBJbiBwcmFjdGljZSwgc2V0KGssIGF0dHJzKSByZXF1aXJlcyBhIGRlZXBseSBwYXJ0aWFsIHNldCBvZlxuICAvLyBhdHRyaWJ1dGVzLCBpbiBleGFjdGx5IHRoZSBzYW1lIHdheSBhcyBhIFRhZ0Z1bmN0aW9uJ3MgZmlyc3Qgb2JqZWN0IHBhcmFtZXRlclxuICBzZXQgYXR0cmlidXRlcyhhdHRyczogb2JqZWN0KTtcbiAgZ2V0IGF0dHJpYnV0ZXMoKTogTmFtZWROb2RlTWFwXG59XG5cbi8vIFN1cHBvcnQgZm9yIGh0dHBzOi8vd3d3Lm5wbWpzLmNvbS9wYWNrYWdlL2h0bSAob3IgaW1wb3J0IGh0bSBmcm9tICdodHRwczovL2Nkbi5qc2RlbGl2ci5uZXQvbnBtL2h0bS9taW5pL2luZGV4Lm1qcycpXG4vLyBOb3RlOiBzYW1lIHNpZ25hdHVyZSBhcyBSZWFjdC5jcmVhdGVFbGVtZW50XG50eXBlIENyZWF0ZUVsZW1lbnROb2RlVHlwZSA9IFRhZ0NyZWF0b3JGdW5jdGlvbjxhbnk+IHwgTm9kZSB8IGtleW9mIEhUTUxFbGVtZW50VGFnTmFtZU1hcFxudHlwZSBDcmVhdGVFbGVtZW50RnJhZ21lbnQgPSBDcmVhdGVFbGVtZW50WydjcmVhdGVFbGVtZW50J107XG5leHBvcnQgaW50ZXJmYWNlIENyZWF0ZUVsZW1lbnQge1xuICAvLyBTdXBwb3J0IGZvciBodG0sIEpTWCwgZXRjXG4gIGNyZWF0ZUVsZW1lbnQ8TiBleHRlbmRzIChDcmVhdGVFbGVtZW50Tm9kZVR5cGUgfCBDcmVhdGVFbGVtZW50RnJhZ21lbnQpPihcbiAgICAvLyBcIm5hbWVcIiBjYW4gYSBIVE1MIHRhZyBzdHJpbmcsIGFuIGV4aXN0aW5nIG5vZGUgKGp1c3QgcmV0dXJucyBpdHNlbGYpLCBvciBhIHRhZyBmdW5jdGlvblxuICAgIG5hbWU6IE4sXG4gICAgLy8gVGhlIGF0dHJpYnV0ZXMgdXNlZCB0byBpbml0aWFsaXNlIHRoZSBub2RlIChpZiBhIHN0cmluZyBvciBmdW5jdGlvbiAtIGlnbm9yZSBpZiBpdCdzIGFscmVhZHkgYSBub2RlKVxuICAgIGF0dHJzOiBhbnksXG4gICAgLy8gVGhlIGNoaWxkcmVuXG4gICAgLi4uY2hpbGRyZW46IENoaWxkVGFnc1tdKTogTiBleHRlbmRzIENyZWF0ZUVsZW1lbnRGcmFnbWVudCA/IE5vZGVbXSA6IE5vZGU7XG4gIH1cblxuLyogVGhlIGludGVyZmFjZSB0aGF0IGNyZWF0ZXMgYSBzZXQgb2YgVGFnQ3JlYXRvcnMgZm9yIHRoZSBzcGVjaWZpZWQgRE9NIHRhZ3MgKi9cbmV4cG9ydCBpbnRlcmZhY2UgVGFnTG9hZGVyIHtcbiAgLyoqIEJ1aWxkcyBET00gbm9kZXMgZnJvbSBDaGlsZFRhZ3MsIHVzaW5nIHRoZSBkb2N1bWVudCBhbmQgb3B0aW9ucyBvZiB0aGUgbW9zdCByZWNlbnQgY2FsbCB0byB0YWcoKSB3aXRob3V0IGEgbmFtZXNwYWNlICovXG4gIG5vZGVzKC4uLmM6IENoaWxkVGFnc1tdKTogSXRlcmFibGVJdGVyYXRvcjxDaGlsZE5vZGUsIHZvaWQsIHVua25vd24+O1xuICBVbmlxdWVJRDogdHlwZW9mIFVuaXF1ZUlEXG5cbiAgLypcbiAgIFNpZ25hdHVyZXMgZm9yIHRoZSB0YWcgbG9hZGVyLiBBbGwgcGFyYW1zIGFyZSBvcHRpb25hbCBpbiBhbnkgY29tYmluYXRpb24sXG4gICBidXQgbXVzdCBiZSBpbiBvcmRlcjpcbiAgICAgIHRhZyhcbiAgICAgICAgICA/bmFtZVNwYWNlPzogc3RyaW5nLCAgLy8gYWJzZW50IG5hbWVTcGFjZSBpbXBsaWVzIEhUTUxcbiAgICAgICAgICA/dGFncz86IHN0cmluZ1tdLCAgICAgLy8gYWJzZW50IHRhZ3MgZGVmYXVsdHMgdG8gYWxsIGNvbW1vbiBIVE1MIHRhZ3NcbiAgICAgICAgICA/Y29tbW9uUHJvcGVydGllcz86IFRhZ0Z1bmN0aW9uT3B0aW9uczxRPiAvLyBhYnNlbnQgaW1wbGllcyBub25lIGFyZSBkZWZpbmVkXG4gICAgICApXG5cbiAgICAgIGVnOlxuICAgICAgICB0YWdzKCkgIC8vIHJldHVybnMgVGFnQ3JlYXRvcnMgZm9yIGFsbCBIVE1MIHRhZ3NcbiAgICAgICAgdGFncyhbJ2RpdicsJ2J1dHRvbiddLCB7IG15VGhpbmcoKSB7fSB9KVxuICAgICAgICB0YWdzKCdodHRwOi8vbmFtZXNwYWNlJyxbJ0ZvcmVpZ24nXSwgeyBpc0ZvcmVpZ246IHRydWUgfSlcbiAgKi9cblxuICA8VGFncyBleHRlbmRzIGtleW9mIEhUTUxFbGVtZW50VGFnTmFtZU1hcD4oKTogeyBbayBpbiBMb3dlcmNhc2U8VGFncz5dOiBUYWdDcmVhdG9yPFBvRWxlbWVudE1ldGhvZHMgJiBIVE1MRWxlbWVudFRhZ05hbWVNYXBba10+IH0gJiBDcmVhdGVFbGVtZW50XG4gIDxUYWdzIGV4dGVuZHMga2V5b2YgSFRNTEVsZW1lbnRUYWdOYW1lTWFwPih0YWdzOiBUYWdzW10pOiB7IFtrIGluIExvd2VyY2FzZTxUYWdzPl06IFRhZ0NyZWF0b3I8UG9FbGVtZW50TWV0aG9kcyAmIEhUTUxFbGVtZW50VGFnTmFtZU1hcFtrXT4gfSAmIENyZWF0ZUVsZW1lbnRcbiAgPFRhZ3MgZXh0ZW5kcyBrZXlvZiBIVE1MRWxlbWVudFRhZ05hbWVNYXAsIFEgZXh0ZW5kcyBvYmplY3Q+KG9wdGlvbnM6IFRhZ0Z1bmN0aW9uT3B0aW9uczxRPik6IHsgW2sgaW4gTG93ZXJjYXNlPFRhZ3M+XTogVGFnQ3JlYXRvcjxRICYgUG9FbGVtZW50TWV0aG9kcyAmIEhUTUxFbGVtZW50VGFnTmFtZU1hcFtrXT4gfSAmIENyZWF0ZUVsZW1lbnRcbiAgPFRhZ3MgZXh0ZW5kcyBrZXlvZiBIVE1MRWxlbWVudFRhZ05hbWVNYXAsIFEgZXh0ZW5kcyBvYmplY3Q+KHRhZ3M6IFRhZ3NbXSwgb3B0aW9uczogVGFnRnVuY3Rpb25PcHRpb25zPFE+KTogeyBbayBpbiBMb3dlcmNhc2U8VGFncz5dOiBUYWdDcmVhdG9yPFEgJiBQb0VsZW1lbnRNZXRob2RzICYgSFRNTEVsZW1lbnRUYWdOYW1lTWFwW2tdPiB9ICYgQ3JlYXRlRWxlbWVudFxuICA8VGFncyBleHRlbmRzIHN0cmluZywgUSBleHRlbmRzIG9iamVjdD4obmFtZVNwYWNlOiBudWxsIHwgdW5kZWZpbmVkIHwgJycsIHRhZ3M6IFRhZ3NbXSwgb3B0aW9ucz86IFRhZ0Z1bmN0aW9uT3B0aW9uczxRPik6IHsgW2sgaW4gVGFnc106IFRhZ0NyZWF0b3I8USAmIFBvRWxlbWVudE1ldGhvZHMgJiBIVE1MRWxlbWVudD4gfSAmIENyZWF0ZUVsZW1lbnRcbiAgPFRhZ3MgZXh0ZW5kcyBzdHJpbmcsIFEgZXh0ZW5kcyBvYmplY3Q+KG5hbWVTcGFjZTogc3RyaW5nLCB0YWdzOiBUYWdzW10sIG9wdGlvbnM/OiBUYWdGdW5jdGlvbk9wdGlvbnM8UT4pOiB7IFtrIGluIFRhZ3NdOiBUYWdDcmVhdG9yPFEgJiBQb0VsZW1lbnRNZXRob2RzICYgRWxlbWVudD4gfSAmIFJlY29yZDxzdHJpbmcsIFRhZ0NyZWF0b3I8USAmIFBvRWxlbWVudE1ldGhvZHMgJiBFbGVtZW50Pj4gJiBDcmVhdGVFbGVtZW50XG59XG5cbmxldCBpZENvdW50ID0gKE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIDFlOSArIDFlOSkpIHwgMDtcbmNvbnN0IHN0YW5kYW5kVGFncyA9IFtcbiAgXCJhXCIsIFwiYWJiclwiLCBcImFkZHJlc3NcIiwgXCJhcmVhXCIsIFwiYXJ0aWNsZVwiLCBcImFzaWRlXCIsIFwiYXVkaW9cIiwgXCJiXCIsIFwiYmFzZVwiLCBcImJkaVwiLCBcImJkb1wiLCBcImJsb2NrcXVvdGVcIiwgXCJib2R5XCIsIFwiYnJcIiwgXCJidXR0b25cIixcbiAgXCJjYW52YXNcIiwgXCJjYXB0aW9uXCIsIFwiY2l0ZVwiLCBcImNvZGVcIiwgXCJjb2xcIiwgXCJjb2xncm91cFwiLCBcImRhdGFcIiwgXCJkYXRhbGlzdFwiLCBcImRkXCIsIFwiZGVsXCIsIFwiZGV0YWlsc1wiLCBcImRmblwiLCBcImRpYWxvZ1wiLCBcImRpdlwiLFxuICBcImRsXCIsIFwiZHRcIiwgXCJlbVwiLCBcImVtYmVkXCIsIFwiZmllbGRzZXRcIiwgXCJmaWdjYXB0aW9uXCIsIFwiZmlndXJlXCIsIFwiZm9vdGVyXCIsIFwiZm9ybVwiLCBcImgxXCIsIFwiaDJcIiwgXCJoM1wiLCBcImg0XCIsIFwiaDVcIiwgXCJoNlwiLCBcImhlYWRcIixcbiAgXCJoZWFkZXJcIiwgXCJoZ3JvdXBcIiwgXCJoclwiLCBcImh0bWxcIiwgXCJpXCIsIFwiaWZyYW1lXCIsIFwiaW1nXCIsIFwiaW5wdXRcIiwgXCJpbnNcIiwgXCJrYmRcIiwgXCJsYWJlbFwiLCBcImxlZ2VuZFwiLCBcImxpXCIsIFwibGlua1wiLCBcIm1haW5cIiwgXCJtYXBcIixcbiAgXCJtYXJrXCIsIFwibWVudVwiLCBcIm1ldGFcIiwgXCJtZXRlclwiLCBcIm5hdlwiLCBcIm5vc2NyaXB0XCIsIFwib2JqZWN0XCIsIFwib2xcIiwgXCJvcHRncm91cFwiLCBcIm9wdGlvblwiLCBcIm91dHB1dFwiLCBcInBcIiwgXCJwaWN0dXJlXCIsIFwicHJlXCIsXG4gIFwicHJvZ3Jlc3NcIiwgXCJxXCIsIFwicnBcIiwgXCJydFwiLCBcInJ1YnlcIiwgXCJzXCIsIFwic2FtcFwiLCBcInNjcmlwdFwiLCBcInNlYXJjaFwiLCBcInNlY3Rpb25cIiwgXCJzZWxlY3RcIiwgXCJzbG90XCIsIFwic21hbGxcIiwgXCJzb3VyY2VcIiwgXCJzcGFuXCIsXG4gIFwic3Ryb25nXCIsIFwic3R5bGVcIiwgXCJzdWJcIiwgXCJzdW1tYXJ5XCIsIFwic3VwXCIsIFwidGFibGVcIiwgXCJ0Ym9keVwiLCBcInRkXCIsIFwidGVtcGxhdGVcIiwgXCJ0ZXh0YXJlYVwiLCBcInRmb290XCIsIFwidGhcIiwgXCJ0aGVhZFwiLCBcInRpbWVcIixcbiAgXCJ0aXRsZVwiLCBcInRyXCIsIFwidHJhY2tcIiwgXCJ1XCIsIFwidWxcIiwgXCJ2YXJcIiwgXCJ2aWRlb1wiLCBcIndiclwiXG5dIGFzIGNvbnN0O1xuXG5mdW5jdGlvbiBpZHNJbmFjY2Vzc2libGUoKTogbmV2ZXIge1xuICB0aHJvdyBuZXcgRXJyb3IoXCI8ZWx0Pi5pZHMgaXMgYSByZWFkLW9ubHkgbWFwIG9mIEVsZW1lbnRzXCIpXG59XG5cbi8qIFN5bWJvbHMgdXNlZCB0byBob2xkIElEcyB0aGF0IGNsYXNoIHdpdGggZnVuY3Rpb24gcHJvdG90eXBlIG5hbWVzLCBzbyB0aGF0IHRoZSBQcm94eSBmb3IgaWRzIGNhbiBiZSBtYWRlIGNhbGxhYmxlICovXG5jb25zdCBzYWZlRnVuY3Rpb25TeW1ib2xzID0gWy4uLk9iamVjdC5rZXlzKE9iamVjdC5nZXRPd25Qcm9wZXJ0eURlc2NyaXB0b3JzKEZ1bmN0aW9uLnByb3RvdHlwZSkpXS5yZWR1Y2UoKGEsYikgPT4ge1xuICBhW2JdID0gU3ltYm9sKGIpO1xuICByZXR1cm4gYTtcbn0se30gYXMgUmVjb3JkPHN0cmluZywgc3ltYm9sPik7XG5mdW5jdGlvbiBrZXlGb3IoaWQ6IHN0cmluZyB8IHN5bWJvbCkgeyByZXR1cm4gaWQgaW4gc2FmZUZ1bmN0aW9uU3ltYm9scyA/IHNhZmVGdW5jdGlvblN5bWJvbHNbaWQgYXMga2V5b2YgdHlwZW9mIHNhZmVGdW5jdGlvblN5bWJvbHNdIDogaWQgfTtcblxuZnVuY3Rpb24gaXNDaGlsZFRhZyh4OiBhbnkpOiB4IGlzIENoaWxkVGFncyB7XG4gIHJldHVybiB0eXBlb2YgeCA9PT0gJ3N0cmluZydcbiAgICB8fCB0eXBlb2YgeCA9PT0gJ251bWJlcidcbiAgICB8fCB0eXBlb2YgeCA9PT0gJ2Jvb2xlYW4nXG4gICAgfHwgaXNOb2RlKHgpXG4gICAgfHwgeCA9PT0gbnVsbFxuICAgIHx8IHggPT09IHVuZGVmaW5lZFxuICAgIC8vIENhbid0IGFjdHVhbGx5IHRlc3QgZm9yIHRoZSBjb250YWluZWQgdHlwZSwgc28gd2UgYXNzdW1lIGl0J3MgYSBDaGlsZFRhZyBhbmQgbGV0IGl0IGZhaWwgYXQgcnVudGltZVxuICAgIHx8IEFycmF5LmlzQXJyYXkoeClcbiAgICB8fCBpc1Byb21pc2VMaWtlKHgpXG4gICAgfHwgaXNBc3luY0l0ZXIoeClcbiAgICB8fCAodHlwZW9mIHggPT09ICdvYmplY3QnICYmIFN5bWJvbC5pdGVyYXRvciBpbiB4ICYmIHR5cGVvZiB4W1N5bWJvbC5pdGVyYXRvcl0gPT09ICdmdW5jdGlvbicpO1xufVxuXG4vKiB0YWcgKi9cblxuZXhwb3J0IGNvbnN0IHRhZyA9IDxUYWdMb2FkZXI+ZnVuY3Rpb24gPFRhZ3MgZXh0ZW5kcyBzdHJpbmcsXG4gIFQxIGV4dGVuZHMgKHN0cmluZyB8IFRhZ3NbXSB8IFRhZ0Z1bmN0aW9uT3B0aW9uczxRPiksXG4gIFQyIGV4dGVuZHMgKFRhZ3NbXSB8IFRhZ0Z1bmN0aW9uT3B0aW9uczxRPiksXG4gIFEgZXh0ZW5kcyBvYmplY3Rcbj4oXG4gIF8xOiBUMSxcbiAgXzI6IFQyLFxuICBfMz86IFRhZ0Z1bmN0aW9uT3B0aW9uczxRPlxuKTogUmVjb3JkPHN0cmluZywgVGFnQ3JlYXRvcjxRICYgRWxlbWVudD4+IHtcbiAgdHlwZSBOYW1lc3BhY2VkRWxlbWVudEJhc2UgPSBUMSBleHRlbmRzIHN0cmluZyA/IFQxIGV4dGVuZHMgJycgPyBIVE1MRWxlbWVudCA6IEVsZW1lbnQgOiBIVE1MRWxlbWVudDtcblxuICAvKiBXb3JrIG91dCB3aGljaCBwYXJhbWV0ZXIgaXMgd2hpY2guIFRoZXJlIGFyZSA2IHZhcmlhdGlvbnM6XG4gICAgdGFnKCkgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgW11cbiAgICB0YWcoY29tbW9uUHJvcGVydGllcykgICAgICAgICAgICAgICAgICAgICAgICAgICBbb2JqZWN0XVxuICAgIHRhZyh0YWdzW10pICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIFtzdHJpbmdbXV1cbiAgICB0YWcodGFnc1tdLCBjb21tb25Qcm9wZXJ0aWVzKSAgICAgICAgICAgICAgICAgICBbc3RyaW5nW10sIG9iamVjdF1cbiAgICB0YWcobmFtZXNwYWNlIHwgbnVsbCwgdGFnc1tdKSAgICAgICAgICAgICAgICAgICBbc3RyaW5nIHwgbnVsbCwgc3RyaW5nW11dXG4gICAgdGFnKG5hbWVzcGFjZSB8IG51bGwsIHRhZ3NbXSwgY29tbW9uUHJvcGVydGllcykgW3N0cmluZyB8IG51bGwsIHN0cmluZ1tdLCBvYmplY3RdXG4gICovXG4gIGNvbnN0IFtuYW1lU3BhY2UsIHRhZ3MsIG9wdGlvbnNdID0gKHR5cGVvZiBfMSA9PT0gJ3N0cmluZycpIHx8IF8xID09PSBudWxsXG4gICAgPyBbXzEsIF8yIGFzIFRhZ3NbXSwgXzMgYXMgVGFnRnVuY3Rpb25PcHRpb25zPFE+IHwgdW5kZWZpbmVkXVxuICAgIDogQXJyYXkuaXNBcnJheShfMSlcbiAgICAgID8gW251bGwsIF8xIGFzIFRhZ3NbXSwgXzIgYXMgVGFnRnVuY3Rpb25PcHRpb25zPFE+IHwgdW5kZWZpbmVkXVxuICAgICAgOiBbbnVsbCwgc3RhbmRhbmRUYWdzLCBfMSBhcyBUYWdGdW5jdGlvbk9wdGlvbnM8UT4gfCB1bmRlZmluZWRdO1xuXG4gIGNvbnN0IGNvbW1vblByb3BlcnRpZXMgPSBvcHRpb25zPy5jb21tb25Qcm9wZXJ0aWVzO1xuICBjb25zdCB0aGlzRG9jID0gb3B0aW9ucz8uZG9jdW1lbnQgPz8gZ2xvYmFsVGhpcy5kb2N1bWVudDtcbiAgY29uc3QgaXNUZXN0RW52ID0gdGhpc0RvYy5kb2N1bWVudFVSSSA9PT0gJ2Fib3V0OnRlc3RpbmcnO1xuICBjb25zdCBEeW5hbWljRWxlbWVudEVycm9yID0gb3B0aW9ucz8uRXJyb3JUYWcgfHwgZnVuY3Rpb24gRHlhbWljRWxlbWVudEVycm9yKHsgZXJyb3IgfTogeyBlcnJvcjogRXJyb3IgfCBJdGVyYXRvclJlc3VsdDxFcnJvcj4gfSkge1xuICAgIHJldHVybiB0aGlzRG9jLmNyZWF0ZUNvbW1lbnQoZXJyb3IgaW5zdGFuY2VvZiBFcnJvciA/IGVycm9yLnRvU3RyaW5nKCkgOiAnRXJyb3I6XFxuJyArIEpTT04uc3RyaW5naWZ5KGVycm9yLCBudWxsLCAyKSk7XG4gIH1cblxuICBjb25zdCByZW1vdmVkTm9kZXMgPSBvcHRpb25zPy5zaGFyZWRSZW1vdmFsVHJhY2tpbmcgPyBzaGFyZWRNdXRhdGlvblRyYWNrZXIodGhpc0RvYykgOiBtdXRhdGlvblRyYWNrZXIodGhpc0RvYyk7XG5cbiAgZnVuY3Rpb24gRG9tUHJvbWlzZUNvbnRhaW5lcihsYWJlbD86IGFueSkge1xuICAgIHJldHVybiB0aGlzRG9jLmNyZWF0ZUNvbW1lbnQobGFiZWw/IGxhYmVsLnRvU3RyaW5nKCkgOkRFQlVHXG4gICAgICA/IG5ldyBFcnJvcihcInByb21pc2VcIikuc3RhY2s/LnJlcGxhY2UoL15FcnJvcjogLywgJycpIHx8IFwicHJvbWlzZVwiXG4gICAgICA6IFwicHJvbWlzZVwiKVxuICB9XG5cbiAgaWYgKCF0aGlzRG9jLmdldEVsZW1lbnRCeUlkKGFpdWlFeHRlbmRlZFRhZ1N0eWxlcykpIHtcbiAgICB0aGlzRG9jLmhlYWQuYXBwZW5kQ2hpbGQoT2JqZWN0LmFzc2lnbih0aGlzRG9jLmNyZWF0ZUVsZW1lbnQoXCJTVFlMRVwiKSwge2lkOiBhaXVpRXh0ZW5kZWRUYWdTdHlsZXN9ICkpO1xuICB9XG5cbiAgLyogUHJvcGVydGllcyBhcHBsaWVkIHRvIGV2ZXJ5IHRhZyB3aGljaCBjYW4gYmUgaW1wbGVtZW50ZWQgYnkgcmVmZXJlbmNlLCBzaW1pbGFyIHRvIHByb3RvdHlwZXMgKi9cbiAgY29uc3Qgd2FybmVkID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHRhZ1Byb3RvdHlwZXM6IFBvRWxlbWVudE1ldGhvZHMgPSBPYmplY3QuY3JlYXRlKFxuICAgIG51bGwsXG4gICAge1xuICAgICAgd2hlbjoge1xuICAgICAgICB3cml0YWJsZTogZmFsc2UsXG4gICAgICAgIGNvbmZpZ3VyYWJsZTogdHJ1ZSxcbiAgICAgICAgZW51bWVyYWJsZTogZmFsc2UsXG4gICAgICAgIHZhbHVlOiBmdW5jdGlvbiAoLi4ud2hhdDogV2hlblBhcmFtZXRlcnMpIHtcbiAgICAgICAgICByZXR1cm4gd2hlbih0aGlzLCAuLi53aGF0KVxuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgYXR0cmlidXRlczoge1xuICAgICAgICAuLi5PYmplY3QuZ2V0T3duUHJvcGVydHlEZXNjcmlwdG9yKEVsZW1lbnQucHJvdG90eXBlLCAnYXR0cmlidXRlcycpLFxuICAgICAgICBzZXQodGhpczogRWxlbWVudCwgYTogb2JqZWN0KSB7XG4gICAgICAgICAgaWYgKGlzQXN5bmNJdGVyKGEpKSB7XG4gICAgICAgICAgICBjb25zdCBhaSA9IGFzeW5jSXRlcmF0b3IoYSk7XG4gICAgICAgICAgICBjb25zdCBzdGVwID0gKCkgPT4gYWkubmV4dCgpLnRoZW4oXG4gICAgICAgICAgICAgICh7IGRvbmUsIHZhbHVlIH0pID0+IHsgYXNzaWduUHJvcHModGhpcywgdmFsdWUpOyBkb25lIHx8IHN0ZXAoKSB9XG4gICAgICAgICAgICApLmNhdGNoKFxuICAgICAgICAgICAgICBleCA9PiBjb25zb2xlLndhcm4oZXgpXG4gICAgICAgICAgICApO1xuICAgICAgICAgICAgc3RlcCgpO1xuICAgICAgICAgIH1cbiAgICAgICAgICBlbHNlIGFzc2lnblByb3BzKHRoaXMsIGEpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgaWRzOiB7XG4gICAgICAgIC8vIC5pZHMgaXMgYSBnZXR0ZXIgdGhhdCB3aGVuIGludm9rZWQgZm9yIHRoZSBmaXJzdCB0aW1lXG4gICAgICAgIC8vIGxhemlseSBjcmVhdGVzIGEgUHJveHkgdGhhdCBwcm92aWRlcyBsaXZlIGFjY2VzcyB0byBjaGlsZHJlbiBieSBpZFxuICAgICAgICBjb25maWd1cmFibGU6IHRydWUsXG4gICAgICAgIGVudW1lcmFibGU6IHRydWUsXG4gICAgICAgIHNldDogaWRzSW5hY2Nlc3NpYmxlLFxuICAgICAgICBnZXQodGhpczogRWxlbWVudCkge1xuICAgICAgICAgIC8vIE5vdyB3ZSd2ZSBiZWVuIGFjY2Vzc2VkLCBjcmVhdGUgdGhlIHByb3h5XG4gICAgICAgICAgY29uc3QgaWRQcm94eSA9IG5ldyBQcm94eSgoKCk9Pnt9KSBhcyB1bmtub3duIGFzIFJlY29yZDxzdHJpbmcgfCBzeW1ib2wsIFdlYWtSZWY8RWxlbWVudD4+LCB7XG4gICAgICAgICAgICBhcHBseSh0YXJnZXQsIHRoaXNBcmcsIGFyZ3MpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICByZXR1cm4gdGhpc0FyZy5jb25zdHJ1Y3Rvci5kZWZpbml0aW9uLmlkc1thcmdzWzBdLmlkXSguLi5hcmdzKVxuICAgICAgICAgICAgICB9IGNhdGNoIChleCkge1xuICAgICAgICAgICAgICAgIHRocm93IG5ldyBFcnJvcihgPGVsdD4uaWRzLiR7YXJncz8uWzBdPy5pZH0gaXMgbm90IGEgdGFnLWNyZWF0aW5nIGZ1bmN0aW9uYCwgeyBjYXVzZTogZXggfSk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH0sXG4gICAgICAgICAgICBjb25zdHJ1Y3Q6IGlkc0luYWNjZXNzaWJsZSxcbiAgICAgICAgICAgIGRlZmluZVByb3BlcnR5OiBpZHNJbmFjY2Vzc2libGUsXG4gICAgICAgICAgICBkZWxldGVQcm9wZXJ0eTogaWRzSW5hY2Nlc3NpYmxlLFxuICAgICAgICAgICAgc2V0OiBpZHNJbmFjY2Vzc2libGUsXG4gICAgICAgICAgICBzZXRQcm90b3R5cGVPZjogaWRzSW5hY2Nlc3NpYmxlLFxuICAgICAgICAgICAgZ2V0UHJvdG90eXBlT2YoKSB7IHJldHVybiBudWxsIH0sXG4gICAgICAgICAgICAvLyBUaGUgdGFyZ2V0IG11c3Qgc3RheSBleHRlbnNpYmxlLCBhcyBpdCBjYWNoZXMgdGhlIGlkcyBhbmQgcmVwb3J0cyB0aGVtIGFzIGl0cyBvd24gcHJvcGVydGllcyxcbiAgICAgICAgICAgIC8vIHNvIFByb3h5IHJ1bGVzIHJlcXVpcmUgaXNFeHRlbnNpYmxlKCkgdG8gcmVwb3J0IHRoYXQuIGRlZmluZVByb3BlcnR5IGFuZCBzZXQgc3RpbGwgcmVmdXNlIG5ldyBtZW1iZXJzLlxuICAgICAgICAgICAgaXNFeHRlbnNpYmxlKCkgeyByZXR1cm4gdHJ1ZSB9LFxuICAgICAgICAgICAgcHJldmVudEV4dGVuc2lvbnM6IGlkc0luYWNjZXNzaWJsZSxcbiAgICAgICAgICAgIGdldE93blByb3BlcnR5RGVzY3JpcHRvcih0YXJnZXQsIHApIHtcbiAgICAgICAgICAgICAgaWYgKHRoaXMuZ2V0ISh0YXJnZXQsIHAsIG51bGwpKVxuICAgICAgICAgICAgICAgIHJldHVybiBSZWZsZWN0LmdldE93blByb3BlcnR5RGVzY3JpcHRvcih0YXJnZXQsIGtleUZvcihwKSk7XG4gICAgICAgICAgICB9LFxuICAgICAgICAgICAgaGFzKHRhcmdldCwgcCkge1xuICAgICAgICAgICAgICBjb25zdCByID0gdGhpcy5nZXQhKHRhcmdldCwgcCwgbnVsbCk7XG4gICAgICAgICAgICAgIHJldHVybiBCb29sZWFuKHIpO1xuICAgICAgICAgICAgfSxcbiAgICAgICAgICAgIG93bktleXM6ICh0YXJnZXQpID0+IHtcbiAgICAgICAgICAgICAgY29uc3QgaWRzID0gWy4uLnRoaXMucXVlcnlTZWxlY3RvckFsbChgW2lkXWApXS5tYXAoZSA9PiBlLmlkKTtcbiAgICAgICAgICAgICAgY29uc3QgdW5pcXVlID0gWy4uLm5ldyBTZXQoaWRzKV07XG4gICAgICAgICAgICAgIGlmIChERUJVRyAmJiBpZHMubGVuZ3RoICE9PSB1bmlxdWUubGVuZ3RoKVxuICAgICAgICAgICAgICAgIGNvbnNvbGUubG9nKGBFbGVtZW50IGNvbnRhaW5zIG11bHRpcGxlLCBzaGFkb3dlZCBkZWNlbmRhbnQgaWRzYCwgdW5pcXVlKTtcbiAgICAgICAgICAgICAgcmV0dXJuIHVuaXF1ZTtcbiAgICAgICAgICAgIH0sXG4gICAgICAgICAgICBnZXQ6ICh0YXJnZXQsIHAsIHJlY2VpdmVyKSA9PiB7XG4gICAgICAgICAgICAgIGlmICh0eXBlb2YgcCA9PT0gJ3N0cmluZycpIHtcbiAgICAgICAgICAgICAgICBjb25zdCBwayA9IGtleUZvcihwKTtcbiAgICAgICAgICAgICAgICAvLyBDaGVjayBpZiB3ZSd2ZSBjYWNoZWQgdGhpcyBJRCBhbHJlYWR5XG4gICAgICAgICAgICAgICAgaWYgKHBrIGluIHRhcmdldCkge1xuICAgICAgICAgICAgICAgICAgLy8gQ2hlY2sgdGhlIGVsZW1lbnQgaXMgc3RpbGwgY29udGFpbmVkIHdpdGhpbiB0aGlzIGVsZW1lbnQgd2l0aCB0aGUgc2FtZSBJRFxuICAgICAgICAgICAgICAgICAgY29uc3QgcmVmID0gdGFyZ2V0W3BrXS5kZXJlZigpO1xuICAgICAgICAgICAgICAgICAgaWYgKHJlZiAmJiByZWYuaWQgPT09IHAgJiYgdGhpcy5jb250YWlucyhyZWYpKVxuICAgICAgICAgICAgICAgICAgICByZXR1cm4gcmVmO1xuICAgICAgICAgICAgICAgICAgZGVsZXRlIHRhcmdldFtwa107XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGxldCBlOiBFbGVtZW50IHwgdW5kZWZpbmVkO1xuICAgICAgICAgICAgICAgIGlmIChERUJVRykge1xuICAgICAgICAgICAgICAgICAgY29uc3QgbmwgPSB0aGlzLnF1ZXJ5U2VsZWN0b3JBbGwoJyMnICsgQ1NTLmVzY2FwZShwKSk7XG4gICAgICAgICAgICAgICAgICBpZiAobmwubGVuZ3RoID4gMSkge1xuICAgICAgICAgICAgICAgICAgICBpZiAoIXdhcm5lZC5oYXMocCkpIHtcbiAgICAgICAgICAgICAgICAgICAgICB3YXJuZWQuYWRkKHApO1xuICAgICAgICAgICAgICAgICAgICAgIGNvbnNvbGUubG9nKGBFbGVtZW50IGNvbnRhaW5zIG11bHRpcGxlLCBzaGFkb3dlZCBkZWNlbmRhbnRzIHdpdGggSUQgXCIke3B9XCJgLyosYFxcblxcdCR7bG9nTm9kZSh0aGlzKX1gKi8pO1xuICAgICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgICBlID0gbmxbMF07XG4gICAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICAgIGUgPSB0aGlzLnF1ZXJ5U2VsZWN0b3IoJyMnICsgQ1NTLmVzY2FwZShwKSkgPz8gdW5kZWZpbmVkO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBpZiAoZSlcbiAgICAgICAgICAgICAgICAgIFJlZmxlY3Quc2V0KHRhcmdldCwgcGssIG5ldyBXZWFrUmVmKGUpLCB0YXJnZXQpO1xuICAgICAgICAgICAgICAgIHJldHVybiBlO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgLy8gLi5hbmQgcmVwbGFjZSB0aGUgZ2V0dGVyIHdpdGggdGhlIFByb3h5XG4gICAgICAgICAgT2JqZWN0LmRlZmluZVByb3BlcnR5KHRoaXMsICdpZHMnLCB7XG4gICAgICAgICAgICBjb25maWd1cmFibGU6IHRydWUsXG4gICAgICAgICAgICBlbnVtZXJhYmxlOiB0cnVlLFxuICAgICAgICAgICAgc2V0OiBpZHNJbmFjY2Vzc2libGUsXG4gICAgICAgICAgICBnZXQoKSB7IHJldHVybiBpZFByb3h5IH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICAvLyAuLi5hbmQgcmV0dXJuIHRoYXQgZnJvbSB0aGUgZ2V0dGVyLCBzbyBzdWJzZXF1ZW50IHByb3BlcnR5XG4gICAgICAgICAgLy8gYWNjZXNzZXMgZ28gdmlhIHRoZSBQcm94eVxuICAgICAgICAgIHJldHVybiBpZFByb3h5O1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICApO1xuXG4gIGlmIChvcHRpb25zPy5lbmFibGVPblJlbW92ZWRGcm9tRE9NKSB7XG4gICAgT2JqZWN0LmRlZmluZVByb3BlcnR5KHRhZ1Byb3RvdHlwZXMsJ29uUmVtb3ZlZEZyb21ET00nLHtcbiAgICAgIGNvbmZpZ3VyYWJsZTogdHJ1ZSxcbiAgICAgIGVudW1lcmFibGU6IGZhbHNlLFxuICAgICAgc2V0OiBmdW5jdGlvbihmbj86ICgpPT52b2lkKXtcbiAgICAgICAgcmVtb3ZlZE5vZGVzLm9uUmVtb3ZhbChbdGhpc10sIHRyYWNrTGVnYWN5LCBmbik7XG4gICAgICB9LFxuICAgICAgZ2V0OiBmdW5jdGlvbigpe1xuICAgICAgICByZW1vdmVkTm9kZXMuZ2V0UmVtb3ZhbEhhbmRsZXIodGhpcywgdHJhY2tMZWdhY3kpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG4gIC8qIEFkZCBhbnkgdXNlciBzdXBwbGllZCBwcm90b3R5cGVzICovXG4gIGlmIChjb21tb25Qcm9wZXJ0aWVzKVxuICAgIGRlZXBEZWZpbmUodGFnUHJvdG90eXBlcywgY29tbW9uUHJvcGVydGllcyk7XG5cbiAgZnVuY3Rpb24gKm5vZGVzKC4uLmNoaWxkVGFnczogQ2hpbGRUYWdzW10pOiBJdGVyYWJsZUl0ZXJhdG9yPENoaWxkTm9kZSwgdm9pZCwgdW5rbm93bj4ge1xuICAgIGZ1bmN0aW9uIG5vdFZpYWJsZVRhZyhjOiBDaGlsZFRhZ3MpIHtcbiAgICAgIHJldHVybiAoYyA9PT0gdW5kZWZpbmVkIHx8IGMgPT09IG51bGwgfHwgYyA9PT0gSWdub3JlKVxuICAgIH1cblxuICAgIGZvciAoY29uc3QgYyBvZiBjaGlsZFRhZ3MpIHtcbiAgICAgIGlmIChub3RWaWFibGVUYWcoYykpXG4gICAgICAgIGNvbnRpbnVlO1xuXG4gICAgICBpZiAoaXNQcm9taXNlTGlrZShjKSkge1xuICAgICAgICBsZXQgZzogQ2hpbGROb2RlW10gfCB1bmRlZmluZWQgPSBbRG9tUHJvbWlzZUNvbnRhaW5lcigpXTtcbiAgICAgICAgYy50aGVuKHJlcGxhY2VtZW50ID0+IHtcbiAgICAgICAgICBjb25zdCBvbGQgPSBnO1xuICAgICAgICAgIGlmIChvbGQpIHtcbiAgICAgICAgICAgIGcgPSBbLi4ubm9kZXMocmVwbGFjZW1lbnQpXTtcbiAgICAgICAgICAgIHJlbW92ZWROb2Rlcy5vblJlbW92YWwoZywgdHJhY2tOb2RlcywgKCk9PiB7IGcgPSB1bmRlZmluZWQgfSk7XG4gICAgICAgICAgICBmb3IgKGxldCBpPTA7IGkgPCBvbGQubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgICAgaWYgKGkgPT09IDApXG4gICAgICAgICAgICAgICAgb2xkW2ldLnJlcGxhY2VXaXRoKC4uLmcpO1xuICAgICAgICAgICAgICBlbHNlXG4gICAgICAgICAgICAgIG9sZFtpXS5yZW1vdmUoKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIGlmIChnKSB5aWVsZCAqZztcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIGlmIChpc05vZGUoYykpIHtcbiAgICAgICAgeWllbGQgYyBhcyBDaGlsZE5vZGU7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICAvLyBXZSBoYXZlIGFuIGludGVyZXN0aW5nIGNhc2UgaGVyZSB3aGVyZSBhbiBpdGVyYWJsZSBTdHJpbmcgaXMgYW4gb2JqZWN0IHdpdGggYm90aCBTeW1ib2wuaXRlcmF0b3JcbiAgICAgIC8vIChpbmhlcml0ZWQgZnJvbSB0aGUgU3RyaW5nIHByb3RvdHlwZSkgYW5kIFN5bWJvbC5hc3luY0l0ZXJhdG9yIChhcyBpdCdzIGJlZW4gYXVnbWVudGVkIGJ5IGJveGVkKCkpXG4gICAgICAvLyBidXQgd2UncmUgb25seSBpbnRlcmVzdGVkIGluIGNhc2VzIGxpa2UgSFRNTENvbGxlY3Rpb24sIE5vZGVMaXN0LCBhcnJheSwgZXRjLiwgbm90IHRoZSBmdW5reSBvbmVzXG4gICAgICAvLyBJdCB1c2VkIHRvIGJlIGFmdGVyIHRoZSBpc0FzeW5jSXRlcigpIHRlc3QsIGJ1dCBhIG5vbi1Bc3luY0l0ZXJhdG9yICptYXkqIGFsc28gYmUgYSBzeW5jIGl0ZXJhYmxlXG4gICAgICAvLyBGb3Igbm93LCB3ZSBleGNsdWRlIChTeW1ib2wuYXN5bmNJdGVyYXRvciBpbiBjKSBpbiB0aGlzIGNhc2UuXG4gICAgICBpZiAoYyAmJiB0eXBlb2YgYyA9PT0gJ29iamVjdCcgJiYgU3ltYm9sLml0ZXJhdG9yIGluIGMgJiYgIShTeW1ib2wuYXN5bmNJdGVyYXRvciBpbiBjKSAmJiBjW1N5bWJvbC5pdGVyYXRvcl0pIHtcbiAgICAgICAgZm9yIChjb25zdCBjaCBvZiBjKSB7XG4gICAgICAgICAgLy8gRmFzdCBwYXRocyBmb3IgdGhlIGNvbW1vbmVzdCBjaGlsZHJlbiwgd2hpY2ggeWllbGQgZXhhY3RseSB3aGF0IGB5aWVsZCAqbm9kZXMoY2gpYCB3b3VsZCxcbiAgICAgICAgICAvLyB3aXRob3V0IGNyZWF0aW5nIGEgZ2VuZXJhdG9yIHBlciBjaGlsZC4gQSB0aGVuYWJsZSBOb2RlIGlzIGEgcHJvbWlzZSwgYXMgYWJvdmUuXG4gICAgICAgICAgaWYgKGlzTm9kZShjaCkgJiYgIWlzUHJvbWlzZUxpa2UoY2gpKVxuICAgICAgICAgICAgeWllbGQgY2ggYXMgQ2hpbGROb2RlO1xuICAgICAgICAgIGVsc2UgaWYgKHR5cGVvZiBjaCA9PT0gJ3N0cmluZycpXG4gICAgICAgICAgICB5aWVsZCB0aGlzRG9jLmNyZWF0ZVRleHROb2RlKGNoKTtcbiAgICAgICAgICBlbHNlXG4gICAgICAgICAgICB5aWVsZCAqbm9kZXMoY2gpO1xuICAgICAgICB9XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICBpZiAoaXNBc3luY0l0ZXI8Q2hpbGRUYWdzPihjKSkge1xuICAgICAgICBjb25zdCBpbnNlcnRpb25TdGFjayA9IERFQlVHID8gKCdcXG4nICsgbmV3IEVycm9yKCkuc3RhY2s/LnJlcGxhY2UoL15FcnJvcjogLywgXCJJbnNlcnRpb24gOlwiKSkgOiAnJztcbiAgICAgICAgbGV0IGFwID0gYXN5bmNJdGVyYXRvcihjKTtcbiAgICAgICAgbGV0IG5vdFlldE1vdW50ZWQgPSB0cnVlO1xuXG4gICAgICAgIGNvbnN0IHRlcm1pbmF0ZVNvdXJjZSA9IChmb3JjZTogYm9vbGVhbiA9IGZhbHNlKSA9PiB7XG4gICAgICAgICAgaWYgKCFhcCB8fCAhcmVwbGFjZW1lbnQubm9kZXMpXG4gICAgICAgICAgICByZXR1cm4gdHJ1ZTtcbiAgICAgICAgICBpZiAoZm9yY2UgfHwgcmVwbGFjZW1lbnQubm9kZXMuZXZlcnkoZSA9PiByZW1vdmVkTm9kZXMuaGFzKGUpKSkge1xuICAgICAgICAgICAgLy8gV2UncmUgZG9uZSAtIHRlcm1pbmF0ZSB0aGUgc291cmNlIHF1aWV0bHkgKGllIHRoaXMgaXMgbm90IGFuIGV4Y2VwdGlvbiBhcyBpdCdzIGV4cGVjdGVkLCBidXQgd2UncmUgZG9uZSlcbiAgICAgICAgICAgIHJlcGxhY2VtZW50Lm5vZGVzPy5mb3JFYWNoKGUgPT4gcmVtb3ZlZE5vZGVzLmFkZChlKSk7XG4gICAgICAgICAgICBjb25zdCByZWFzb24gPSBERUJVRyB8fCAhb3B0aW9ucz8uc2hhcmVkUmVtb3ZhbEVycm9yXG4gICAgICAgICAgICAgID8gbmV3IEVycm9yKFwiRWxlbWVudChzKSBoYXZlIGJlZW4gcmVtb3ZlZCBmcm9tIHRoZSBkb2N1bWVudDogXCJcbiAgICAgICAgICAgICAgICArIHJlcGxhY2VtZW50Lm5vZGVzLm1hcChsb2dOb2RlKS5qb2luKCdcXG4nKVxuICAgICAgICAgICAgICAgICsgaW5zZXJ0aW9uU3RhY2spXG4gICAgICAgICAgICAgIDogc2hhcmVkUmVtb3ZhbEVycm9yO1xuICAgICAgICAgICAgcmVwbGFjZW1lbnQubm9kZXMgPSBudWxsITtcbiAgICAgICAgICAgIGFwLnJldHVybj8uKHJlYXNvbik7XG4gICAgICAgICAgICBhcCA9IG51bGwhO1xuICAgICAgICAgICAgcmV0dXJuIHRydWU7XG4gICAgICAgICAgfVxuICAgICAgICAgIHJldHVybiBmYWxzZTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEl0J3MgcG9zc2libGUgdGhhdCB0aGlzIGFzeW5jIGl0ZXJhdG9yIGlzIGEgYm94ZWQgb2JqZWN0IHRoYXQgYWxzbyBob2xkcyBhIHZhbHVlXG4gICAgICAgIGNvbnN0IHVuYm94ZWQgPSBjLnZhbHVlT2YoKTtcbiAgICAgICAgY29uc3QgcmVwbGFjZW1lbnQgPSB7XG4gICAgICAgICAgbm9kZXM6ICgodW5ib3hlZCA9PT0gYykgPyBbXSA6IFsuLi5ub2Rlcyh1bmJveGVkIGFzIENoaWxkVGFncyldKSBhcyBDaGlsZE5vZGVbXSB8IHVuZGVmaW5lZCxcbiAgICAgICAgICBbU3ltYm9sLml0ZXJhdG9yXSgpIHtcbiAgICAgICAgICAgIHJldHVybiB0aGlzLm5vZGVzPy5bU3ltYm9sLml0ZXJhdG9yXSgpID8/ICh7IG5leHQoKSB7IHJldHVybiB7IGRvbmU6IHRydWUgYXMgY29uc3QsIHZhbHVlOiB1bmRlZmluZWQgfSB9IH0gYXMgSXRlcmF0b3I8Q2hpbGROb2RlPilcbiAgICAgICAgICB9XG4gICAgICAgIH07XG4gICAgICAgIGlmICghcmVwbGFjZW1lbnQubm9kZXMhLmxlbmd0aClcbiAgICAgICAgICByZXBsYWNlbWVudC5ub2RlcyA9IFtEb21Qcm9taXNlQ29udGFpbmVyKCldO1xuICAgICAgICByZW1vdmVkTm9kZXMub25SZW1vdmFsKHJlcGxhY2VtZW50Lm5vZGVzISx0cmFja05vZGVzLHRlcm1pbmF0ZVNvdXJjZSk7XG5cbiAgICAgICAgLy8gREVCVUcgc3VwcG9ydFxuICAgICAgICBjb25zdCBkZWJ1Z1VubW91bnRlZCA9IERFQlVHXG4gICAgICAgICAgPyAoKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgY3JlYXRlZEF0ID0gRGF0ZS5ub3coKSArIHRpbWVPdXRXYXJuO1xuICAgICAgICAgICAgY29uc3QgY3JlYXRlZEJ5ID0gbmV3IEVycm9yKFwiQ3JlYXRlZCBieVwiKS5zdGFjaztcbiAgICAgICAgICAgIGxldCBmID0gKCkgPT4ge1xuICAgICAgICAgICAgICBpZiAobm90WWV0TW91bnRlZCAmJiBjcmVhdGVkQXQgJiYgY3JlYXRlZEF0IDwgRGF0ZS5ub3coKSkge1xuICAgICAgICAgICAgICAgIGYgPSAoKSA9PiB7IH07XG4gICAgICAgICAgICAgICAgY29uc29sZS53YXJuKGBBc3luYyBlbGVtZW50IG5vdCBtb3VudGVkIGFmdGVyICR7dGltZU91dFdhcm4gLyAxMDAwfSBzZWNvbmRzLiBJZiBpdCBpcyBuZXZlciBtb3VudGVkLCBpdCB3aWxsIGxlYWsuYCwgY3JlYXRlZEJ5LCByZXBsYWNlbWVudC5ub2Rlcz8ubWFwKGxvZ05vZGUpKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmV0dXJuIGY7XG4gICAgICAgICAgfSkoKVxuICAgICAgICAgIDogbnVsbDtcblxuICAgICAgICAoZnVuY3Rpb24gc3RlcCgpIHtcbiAgICAgICAgICBhcC5uZXh0KCkudGhlbihlcyA9PiB7XG4gICAgICAgICAgICBpZiAoIWVzLmRvbmUpIHtcbiAgICAgICAgICAgICAgaWYgKCFyZXBsYWNlbWVudC5ub2Rlcykge1xuICAgICAgICAgICAgICAgIGFwPy50aHJvdz8uKG5ldyBFcnJvcihcIkFscmVhZHkgdGVybmltYXRlZFwiKSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgIGNvbnN0IG1vdW50ZWQgPSByZXBsYWNlbWVudC5ub2Rlcy5maWx0ZXIoZSA9PiBlLmlzQ29ubmVjdGVkKTtcbiAgICAgICAgICAgICAgY29uc3QgbiA9IG5vdFlldE1vdW50ZWQgPyByZXBsYWNlbWVudC5ub2RlcyA6IG1vdW50ZWQ7XG4gICAgICAgICAgICAgIGlmIChub3RZZXRNb3VudGVkICYmIG1vdW50ZWQubGVuZ3RoKSBub3RZZXRNb3VudGVkID0gZmFsc2U7XG5cbiAgICAgICAgICAgICAgaWYgKCF0ZXJtaW5hdGVTb3VyY2UoIW4ubGVuZ3RoKSkge1xuICAgICAgICAgICAgICAgIGRlYnVnVW5tb3VudGVkPy4oKTtcbiAgICAgICAgICAgICAgICByZW1vdmVkTm9kZXMub25SZW1vdmFsKHJlcGxhY2VtZW50Lm5vZGVzLCB0cmFja05vZGVzKTtcblxuICAgICAgICAgICAgICAgIHJlcGxhY2VtZW50Lm5vZGVzID0gWy4uLm5vZGVzKHVuYm94KGVzLnZhbHVlKSldO1xuICAgICAgICAgICAgICAgIGlmICghcmVwbGFjZW1lbnQubm9kZXMubGVuZ3RoKVxuICAgICAgICAgICAgICAgICAgcmVwbGFjZW1lbnQubm9kZXMgPSBbRG9tUHJvbWlzZUNvbnRhaW5lcigpXTtcbiAgICAgICAgICAgICAgICByZW1vdmVkTm9kZXMub25SZW1vdmFsKHJlcGxhY2VtZW50Lm5vZGVzLCB0cmFja05vZGVzLHRlcm1pbmF0ZVNvdXJjZSk7XG5cbiAgICAgICAgICAgICAgICBjb25zdCByZXRhaW5lZCA9IG4ubGVuZ3RoID4gMSA/IG5ldyBTZXQocmVwbGFjZW1lbnQubm9kZXMpIDogdW5kZWZpbmVkO1xuICAgICAgICAgICAgICAgIGZvciAobGV0IGk9MDsgaTxuLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICAgICAgICBpZiAoaT09PTApXG4gICAgICAgICAgICAgICAgICAgIG5bMF0ucmVwbGFjZVdpdGgoLi4ucmVwbGFjZW1lbnQubm9kZXMpO1xuICAgICAgICAgICAgICAgICAgZWxzZSBpZiAoIXJldGFpbmVkIS5oYXMobltpXSkpXG4gICAgICAgICAgICAgICAgICAgIG5baV0ucmVtb3ZlKCk7XG4gICAgICAgICAgICAgICAgICByZW1vdmVkTm9kZXMuYWRkKG5baV0pO1xuICAgICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICAgIHN0ZXAoKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pLmNhdGNoKChlcnJvclZhbHVlOiBhbnkpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IG4gPSByZXBsYWNlbWVudC5ub2Rlcz8uZmlsdGVyKG4gPT4gQm9vbGVhbihuPy5wYXJlbnROb2RlKSk7XG4gICAgICAgICAgICBpZiAobj8ubGVuZ3RoKSB7XG4gICAgICAgICAgICAgIG5bMF0ucmVwbGFjZVdpdGgoRHluYW1pY0VsZW1lbnRFcnJvcih7IGVycm9yOiBlcnJvclZhbHVlPy52YWx1ZSA/PyBlcnJvclZhbHVlIH0pKTtcbiAgICAgICAgICAgICAgbi5zbGljZSgxKS5mb3JFYWNoKGUgPT4gZT8ucmVtb3ZlKCkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgZWxzZSBjb25zb2xlLndhcm4oXCJDYW4ndCByZXBvcnQgZXJyb3JcIiwgZXJyb3JWYWx1ZSwgcmVwbGFjZW1lbnQubm9kZXM/Lm1hcChsb2dOb2RlKSk7XG4gICAgICAgICAgICByZXBsYWNlbWVudC5ub2RlcyA9IG51bGwhO1xuICAgICAgICAgICAgYXAgPSBudWxsITtcbiAgICAgICAgICB9KTtcbiAgICAgICAgfSkoKTtcblxuICAgICAgICBpZiAocmVwbGFjZW1lbnQubm9kZXMpIHlpZWxkKiByZXBsYWNlbWVudDtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIHlpZWxkIHRoaXNEb2MuY3JlYXRlVGV4dE5vZGUoYy50b1N0cmluZygpKTtcbiAgICB9XG4gIH1cblxuICBpZiAoIW5hbWVTcGFjZSkge1xuICAgIE9iamVjdC5hc3NpZ24odGFnLCB7XG4gICAgICBub2RlcywgICAgLy8gQnVpbGQgRE9NIE5vZGVbXSBmcm9tIENoaWxkVGFnc1xuICAgICAgVW5pcXVlSURcbiAgICB9KTtcbiAgfVxuXG4gIC8qKiBKdXN0IGRlZXAgY29weSBhbiBvYmplY3QgKi9cbiAgY29uc3QgcGxhaW5PYmplY3RQcm90b3R5cGUgPSBPYmplY3QuZ2V0UHJvdG90eXBlT2Yoe30pO1xuICAvKiogUm91dGluZSB0byAqZGVmaW5lKiBwcm9wZXJ0aWVzIG9uIGEgZGVzdCBvYmplY3QgZnJvbSBhIHNyYyBvYmplY3QgKiovXG4gIGZ1bmN0aW9uIGRlZXBEZWZpbmUoZDogUmVjb3JkPHN0cmluZyB8IHN5bWJvbCB8IG51bWJlciwgYW55PiwgczogYW55LCBkZWNsYXJhdGlvbj86IHRydWUpOiB2b2lkIHtcbiAgICBpZiAocyA9PT0gbnVsbCB8fCBzID09PSB1bmRlZmluZWQgfHwgdHlwZW9mIHMgIT09ICdvYmplY3QnIHx8IHMgPT09IGQpXG4gICAgICByZXR1cm47XG5cbiAgICBmb3IgKGNvbnN0IFtrLCBzcmNEZXNjXSBvZiBPYmplY3QuZW50cmllcyhPYmplY3QuZ2V0T3duUHJvcGVydHlEZXNjcmlwdG9ycyhzKSkpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGlmICgndmFsdWUnIGluIHNyY0Rlc2MpIHtcbiAgICAgICAgICBjb25zdCB2YWx1ZSA9IHNyY0Rlc2MudmFsdWU7XG5cbiAgICAgICAgICBpZiAodmFsdWUgJiYgaXNBc3luY0l0ZXI8dW5rbm93bj4odmFsdWUpKSB7XG4gICAgICAgICAgICBPYmplY3QuZGVmaW5lUHJvcGVydHkoZCwgaywgc3JjRGVzYyk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIC8vIFRoaXMgaGFzIGEgcmVhbCB2YWx1ZSwgd2hpY2ggbWlnaHQgYmUgYW4gb2JqZWN0LCBzbyB3ZSdsbCBkZWVwRGVmaW5lIGl0IHVubGVzcyBpdCdzIGFcbiAgICAgICAgICAgIC8vIFByb21pc2Ugb3IgYSBmdW5jdGlvbiwgaW4gd2hpY2ggY2FzZSB3ZSBqdXN0IGFzc2lnbiBpdFxuICAgICAgICAgICAgaWYgKHZhbHVlICYmIHR5cGVvZiB2YWx1ZSA9PT0gJ29iamVjdCcgJiYgIWlzUHJvbWlzZUxpa2UodmFsdWUpKSB7XG4gICAgICAgICAgICAgIGlmICghKGsgaW4gZCkpIHtcbiAgICAgICAgICAgICAgICAvLyBJZiB0aGlzIGlzIGEgbmV3IHZhbHVlIGluIHRoZSBkZXN0aW5hdGlvbiwganVzdCBkZWZpbmUgaXQgdG8gYmUgdGhlIHNhbWUgdmFsdWUgYXMgdGhlIHNvdXJjZVxuICAgICAgICAgICAgICAgIC8vIElmIHRoZSBzb3VyY2UgdmFsdWUgaXMgYW4gb2JqZWN0LCBhbmQgd2UncmUgZGVjbGFyaW5nIGl0ICh0aGVyZWZvcmUgaXQgc2hvdWxkIGJlIGEgbmV3IG9uZSksIHRha2VcbiAgICAgICAgICAgICAgICAvLyBhIGNvcHkgc28gYXMgdG8gbm90IHJlLXVzZSB0aGUgcmVmZXJlbmNlIGFuZCBwb2xsdXRlIHRoZSBkZWNsYXJhdGlvbi4gTm90ZTogdGhpcyBpcyBwcm9iYWJseVxuICAgICAgICAgICAgICAgIC8vIGEgYmV0dGVyIGRlZmF1bHQgZm9yIGFueSBcIm9iamVjdHNcIiBpbiBhIGRlY2xhcmF0aW9uIHRoYXQgYXJlIHBsYWluIGFuZCBub3Qgc29tZSBjbGFzcyB0eXBlXG4gICAgICAgICAgICAgICAgLy8gd2hpY2ggY2FuJ3QgYmUgY29waWVkXG4gICAgICAgICAgICAgICAgaWYgKGRlY2xhcmF0aW9uKSB7XG4gICAgICAgICAgICAgICAgICBpZiAoT2JqZWN0LmdldFByb3RvdHlwZU9mKHZhbHVlKSA9PT0gcGxhaW5PYmplY3RQcm90b3R5cGUgfHwgIU9iamVjdC5nZXRQcm90b3R5cGVPZih2YWx1ZSkpIHtcbiAgICAgICAgICAgICAgICAgICAgLy8gQSBwbGFpbiBvYmplY3QgY2FuIGJlIGRlZXAtY29waWVkIGJ5IGZpZWxkXG4gICAgICAgICAgICAgICAgICAgIGRlZXBEZWZpbmUoc3JjRGVzYy52YWx1ZSA9IHt9LCB2YWx1ZSk7XG4gICAgICAgICAgICAgICAgICB9IGVsc2UgaWYgKEFycmF5LmlzQXJyYXkodmFsdWUpKSB7XG4gICAgICAgICAgICAgICAgICAgIC8vIEFuIGFycmF5IGNhbiBiZSBkZWVwIGNvcGllZCBieSBpbmRleFxuICAgICAgICAgICAgICAgICAgICBkZWVwRGVmaW5lKHNyY0Rlc2MudmFsdWUgPSBbXSwgdmFsdWUpO1xuICAgICAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICAgICAgLy8gT3RoZXIgb2JqZWN0IGxpa2UgdGhpbmdzIChyZWdleHBzLCBkYXRlcywgY2xhc3NlcywgZXRjKSBjYW4ndCBiZSBkZWVwLWNvcGllZCByZWxpYWJseVxuICAgICAgICAgICAgICAgICAgICBjb25zb2xlLndhcm4oYERlY2xhcmVkIHByb3BldHkgJyR7a30nIGlzIG5vdCBhIHBsYWluIG9iamVjdCBhbmQgbXVzdCBiZSBhc3NpZ25lZCBieSByZWZlcmVuY2UsIHBvc3NpYmx5IHBvbGx1dGluZyBvdGhlciBpbnN0YW5jZXMgb2YgdGhpcyB0YWdgLCBkLCB2YWx1ZSk7XG4gICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIE9iamVjdC5kZWZpbmVQcm9wZXJ0eShkLCBrLCBzcmNEZXNjKTtcbiAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICBpZiAoaXNOb2RlKHZhbHVlKSkge1xuICAgICAgICAgICAgICAgICAgY29uc29sZS5pbmZvKGBIYXZpbmcgRE9NIE5vZGVzIGFzIHByb3BlcnRpZXMgb2Ygb3RoZXIgRE9NIE5vZGVzIGlzIGEgYmFkIGlkZWEgYXMgaXQgbWFrZXMgdGhlIERPTSB0cmVlIGludG8gYSBjeWNsaWMgZ3JhcGguIFlvdSBzaG91bGQgcmVmZXJlbmNlIG5vZGVzIGJ5IElEIG9yIHZpYSBhIGNvbGxlY3Rpb24gc3VjaCBhcyAuY2hpbGROb2Rlcy4gUHJvcGV0eTogJyR7a30nIHZhbHVlOiAke2xvZ05vZGUodmFsdWUpfSBkZXN0aW5hdGlvbjogJHtpc05vZGUoZCkgPyBsb2dOb2RlKGQpIDogZH1gKTtcbiAgICAgICAgICAgICAgICAgIGRba10gPSB2YWx1ZTtcbiAgICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgICAgaWYgKGRba10gIT09IHZhbHVlKSB7XG4gICAgICAgICAgICAgICAgICAgIC8vIE5vdGUgLSBpZiB3ZSdyZSBjb3B5aW5nIHRvIGFuIGFycmF5IG9mIGRpZmZlcmVudCBsZW5ndGhcbiAgICAgICAgICAgICAgICAgICAgLy8gd2UncmUgZGVjb3VwbGluZyBjb21tb24gb2JqZWN0IHJlZmVyZW5jZXMsIHNvIHdlIG5lZWQgYSBjbGVhbiBvYmplY3QgdG9cbiAgICAgICAgICAgICAgICAgICAgLy8gYXNzaWduIGludG9cbiAgICAgICAgICAgICAgICAgICAgaWYgKEFycmF5LmlzQXJyYXkoZFtrXSkgJiYgZFtrXS5sZW5ndGggIT09IHZhbHVlLmxlbmd0aCkge1xuICAgICAgICAgICAgICAgICAgICAgIGlmICh2YWx1ZS5jb25zdHJ1Y3RvciA9PT0gT2JqZWN0IHx8IHZhbHVlLmNvbnN0cnVjdG9yID09PSBBcnJheSkge1xuICAgICAgICAgICAgICAgICAgICAgICAgZGVlcERlZmluZShkW2tdID0gbmV3ICh2YWx1ZS5jb25zdHJ1Y3RvciksIHZhbHVlKTtcbiAgICAgICAgICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgICAgICAgICAgLy8gVGhpcyBpcyBzb21lIHNvcnQgb2YgY29uc3RydWN0ZWQgb2JqZWN0LCB3aGljaCB3ZSBjYW4ndCBjbG9uZSwgc28gd2UgaGF2ZSB0byBjb3B5IGJ5IHJlZmVyZW5jZVxuICAgICAgICAgICAgICAgICAgICAgICAgZFtrXSA9IHZhbHVlO1xuICAgICAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICAgICAgICAvLyBUaGlzIGlzIGp1c3QgYSByZWd1bGFyIG9iamVjdCwgc28gd2UgZGVlcERlZmluZSByZWN1cnNpdmVseVxuICAgICAgICAgICAgICAgICAgICAgIGRlZXBEZWZpbmUoZFtrXSwgdmFsdWUpO1xuICAgICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAvLyBUaGlzIGlzIGp1c3QgYSBwcmltaXRpdmUgdmFsdWUsIG9yIGEgUHJvbWlzZVxuICAgICAgICAgICAgICBpZiAoc1trXSAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAgICAgICAgIGRba10gPSBzW2tdO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBDb3B5IHRoZSBkZWZpbml0aW9uIG9mIHRoZSBnZXR0ZXIvc2V0dGVyXG4gICAgICAgICAgT2JqZWN0LmRlZmluZVByb3BlcnR5KGQsIGssIHNyY0Rlc2MpO1xuICAgICAgICB9XG4gICAgICB9IGNhdGNoIChleDogdW5rbm93bikge1xuICAgICAgICBjb25zb2xlLndhcm4oXCJkZWVwQXNzaWduXCIsIGssIHNba10sIGV4KTtcbiAgICAgICAgdGhyb3cgZXg7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gdW5ib3g8VD4oYTogVCk6IFQge1xuICAgIGlmIChhID09PSBudWxsKSByZXR1cm4gbnVsbCBhcyBUO1xuICAgIGNvbnN0IHYgPSBhPy52YWx1ZU9mKCk7XG4gICAgcmV0dXJuIChBcnJheS5pc0FycmF5KHYpID8gQXJyYXkucHJvdG90eXBlLm1hcC5jYWxsKHYsIHVuYm94KSA6IHYpIGFzIFQ7XG4gIH1cblxuICBmdW5jdGlvbiBhc3NpZ25Qcm9wcyhiYXNlOiBOb2RlLCBwcm9wczogUmVjb3JkPHN0cmluZywgYW55Pikge1xuICAgIC8vIENvcHkgcHJvcCBoaWVyYXJjaHkgb250byB0aGUgZWxlbWVudCB2aWEgdGhlIGFzc3NpZ25tZW50IG9wZXJhdG9yIGluIG9yZGVyIHRvIHJ1biBzZXR0ZXJzXG4gICAgaWYgKCEoY2FsbFN0YWNrU3ltYm9sIGluIHByb3BzKSkge1xuICAgICAgKGZ1bmN0aW9uIGFzc2lnbihkOiBhbnksIHM6IGFueSk6IHZvaWQge1xuICAgICAgICBpZiAocyA9PT0gbnVsbCB8fCBzID09PSB1bmRlZmluZWQgfHwgdHlwZW9mIHMgIT09ICdvYmplY3QnKVxuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgLy8gc3RhdGljIHByb3BzIGJlZm9yZSBnZXR0ZXJzL3NldHRlcnNcbiAgICAgICAgY29uc3Qgc291cmNlRW50cmllcyA9IE9iamVjdC5lbnRyaWVzKE9iamVjdC5nZXRPd25Qcm9wZXJ0eURlc2NyaXB0b3JzKHMpKTtcbiAgICAgICAgaWYgKCFBcnJheS5pc0FycmF5KHMpKSB7XG4gICAgICAgICAgc291cmNlRW50cmllcy5zb3J0KGEgPT4ge1xuICAgICAgICAgICAgY29uc3QgZGVzYyA9IE9iamVjdC5nZXRPd25Qcm9wZXJ0eURlc2NyaXB0b3IoZCwgYVswXSk7XG4gICAgICAgICAgICBpZiAoZGVzYykge1xuICAgICAgICAgICAgICBpZiAoJ3ZhbHVlJyBpbiBkZXNjKSByZXR1cm4gLTE7XG4gICAgICAgICAgICAgIGlmICgnc2V0JyBpbiBkZXNjKSByZXR1cm4gMTtcbiAgICAgICAgICAgICAgaWYgKCdnZXQnIGluIGRlc2MpIHJldHVybiAxO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmV0dXJuIDA7XG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cblxuICAgICAgICBjb25zdCBzZXQgPSBpc1Rlc3RFbnYgfHwgIWlzRWxlbWVudChkKSB8fCBpc0hUTUxFbGVtZW50KGQpXG4gICAgICAgICAgPyAoazogc3RyaW5nLCB2OiBhbnkpID0+IHsgZFtrXSA9IHYgfVxuICAgICAgICAgIDogKGs6IHN0cmluZywgdjogYW55KSA9PiB7XG4gICAgICAgICAgICBpZiAoKHYgPT09IG51bGwgfHwgdHlwZW9mIHYgPT09ICdudW1iZXInIHx8IHR5cGVvZiB2ID09PSAnYm9vbGVhbicgfHwgdHlwZW9mIHYgPT09ICdzdHJpbmcnKVxuICAgICAgICAgICAgICAmJiAoIShrIGluIGQpIHx8IHR5cGVvZiBkW2sgYXMga2V5b2YgdHlwZW9mIGRdICE9PSAnc3RyaW5nJykpXG4gICAgICAgICAgICAgIGQuc2V0QXR0cmlidXRlKGsgPT09ICdjbGFzc05hbWUnID8gJ2NsYXNzJyA6IGssIFN0cmluZyh2KSk7XG4gICAgICAgICAgICBlbHNlIC8vIEB0cy1pZ25vcmVcbiAgICAgICAgICAgICAgZFtrXSA9IHY7XG4gICAgICAgICAgfVxuXG4gICAgICAgIGZvciAoY29uc3QgW2ssIHNyY0Rlc2NdIG9mIHNvdXJjZUVudHJpZXMpIHtcbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgaWYgKCd2YWx1ZScgaW4gc3JjRGVzYykge1xuICAgICAgICAgICAgICBjb25zdCB2YWx1ZSA9IHNyY0Rlc2MudmFsdWU7XG4gICAgICAgICAgICAgIGlmIChpc0FzeW5jSXRlcjx1bmtub3duPih2YWx1ZSkpIHtcbiAgICAgICAgICAgICAgICBhc3NpZ25JdGVyYWJsZSh2YWx1ZSwgayk7XG4gICAgICAgICAgICAgIH0gZWxzZSBpZiAoaXNQcm9taXNlTGlrZSh2YWx1ZSkpIHtcbiAgICAgICAgICAgICAgICB2YWx1ZS50aGVuKHYgPT4ge1xuICAgICAgICAgICAgICAgICAgaWYgKCFyZW1vdmVkTm9kZXMuaGFzKGJhc2UpKSB7XG4gICAgICAgICAgICAgICAgICAgIGlmICh2ICYmIHR5cGVvZiB2ID09PSAnb2JqZWN0Jykge1xuICAgICAgICAgICAgICAgICAgICAgIC8vIFNwZWNpYWwgY2FzZTogdGhpcyBwcm9taXNlIHJlc29sdmVkIHRvIGFuIGFzeW5jIGl0ZXJhdG9yXG4gICAgICAgICAgICAgICAgICAgICAgaWYgKGlzQXN5bmNJdGVyPHVua25vd24+KHYpKSB7XG4gICAgICAgICAgICAgICAgICAgICAgICBhc3NpZ25JdGVyYWJsZSh2LCBrKTtcbiAgICAgICAgICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgICAgICAgICAgYXNzaWduT2JqZWN0KHYsIGspO1xuICAgICAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICAgICAgICBpZiAoc1trXSAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAgICAgICAgICAgICAgICAgc2V0KGssIHYpO1xuICAgICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgfSwgZXJyb3IgPT4gY29uc29sZS5sb2coYEV4Y2VwdGlvbiBpbiBwcm9taXNlZCBhdHRyaWJ1dGUgJyR7a30nYCwgZXJyb3IsIGxvZ05vZGUoZCkpKTtcbiAgICAgICAgICAgICAgfSBlbHNlIGlmICghaXNBc3luY0l0ZXI8dW5rbm93bj4odmFsdWUpKSB7XG4gICAgICAgICAgICAgICAgLy8gVGhpcyBoYXMgYSByZWFsIHZhbHVlLCB3aGljaCBtaWdodCBiZSBhbiBvYmplY3RcbiAgICAgICAgICAgICAgICBpZiAodmFsdWUgJiYgdHlwZW9mIHZhbHVlID09PSAnb2JqZWN0JyAmJiAhaXNQcm9taXNlTGlrZSh2YWx1ZSkpXG4gICAgICAgICAgICAgICAgICBhc3NpZ25PYmplY3QodmFsdWUsIGspO1xuICAgICAgICAgICAgICAgIGVsc2Uge1xuICAgICAgICAgICAgICAgICAgaWYgKHNba10gIT09IHVuZGVmaW5lZClcbiAgICAgICAgICAgICAgICAgICAgc2V0KGssIHNba10pO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgLy8gQ29weSB0aGUgZGVmaW5pdGlvbiBvZiB0aGUgZ2V0dGVyL3NldHRlclxuICAgICAgICAgICAgICBPYmplY3QuZGVmaW5lUHJvcGVydHkoZCwgaywgc3JjRGVzYyk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSBjYXRjaCAoZXg6IHVua25vd24pIHtcbiAgICAgICAgICAgIGNvbnNvbGUud2FybihcImFzc2lnblByb3BzXCIsIGssIHNba10sIGV4KTtcbiAgICAgICAgICAgIHRocm93IGV4O1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIGZ1bmN0aW9uIGFzc2lnbkl0ZXJhYmxlKGl0ZXI6IEFzeW5jSXRlcmFibGU8dW5rbm93bj4gfCBBc3luY0l0ZXJhdG9yPHVua25vd24sIGFueSwgdW5kZWZpbmVkPiwgazogc3RyaW5nKSB7XG4gICAgICAgICAgbGV0IGFwID0gYXN5bmNJdGVyYXRvcihpdGVyKTtcbiAgICAgICAgICAvLyBERUJVRyBzdXBwb3J0XG4gICAgICAgICAgbGV0IGNyZWF0ZWRBdCA9IERhdGUubm93KCkgKyB0aW1lT3V0V2FybjtcbiAgICAgICAgICBjb25zdCBjcmVhdGVkQnkgPSBERUJVRyAmJiBuZXcgRXJyb3IoXCJDcmVhdGVkIGJ5XCIpLnN0YWNrO1xuXG4gICAgICAgICAgbGV0IG1vdW50ZWQgPSBmYWxzZTtcbiAgICAgICAgICBjb25zdCB1cGRhdGUgPSAoZXM6IEl0ZXJhdG9yUmVzdWx0PHVua25vd24+KSA9PiB7XG4gICAgICAgICAgICBpZiAoIWVzLmRvbmUpIHtcbiAgICAgICAgICAgICAgbW91bnRlZCA9IG1vdW50ZWQgfHwgYmFzZS5pc0Nvbm5lY3RlZDtcbiAgICAgICAgICAgICAgLy8gSWYgd2UgaGF2ZSBiZWVuIG1vdW50ZWQgYmVmb3JlLCBidXQgYXJlbid0IG5vdywgcmVtb3ZlIHRoZSBjb25zdW1lclxuICAgICAgICAgICAgICBpZiAocmVtb3ZlZE5vZGVzLmhhcyhiYXNlKSkge1xuICAgICAgICAgICAgICAgIC8qIFdlIGRvbid0IG5lZWQgdG8gY2xvc2UgdGhlIGl0ZXJhdG9yIGhlcmUgYXMgaXQgbXVzdCBoYXZlIGJlZW4gZG9uZSBpZiBpdCdzIGluIHJlbW92ZWROb2RlcyAqL1xuICAgICAgICAgICAgICAgIC8vIGVycm9yKFwiKG5vZGUgcmVtb3ZlZClcIik7XG4gICAgICAgICAgICAgICAgLy8gYXAucmV0dXJuPy4oKTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICBjb25zdCB2YWx1ZSA9IHVuYm94KGVzLnZhbHVlKTtcbiAgICAgICAgICAgICAgaWYgKHR5cGVvZiB2YWx1ZSA9PT0gJ29iamVjdCcgJiYgdmFsdWUgIT09IG51bGwpIHtcbiAgICAgICAgICAgICAgICAvKlxuICAgICAgICAgICAgICBUSElTIElTIEpVU1QgQSBIQUNLOiBgc3R5bGVgIGhhcyB0byBiZSBzZXQgbWVtYmVyIGJ5IG1lbWJlciwgZWc6XG4gICAgICAgICAgICAgICAgZS5zdHlsZS5jb2xvciA9ICdibHVlJyAgICAgICAgLS0tIHdvcmtzXG4gICAgICAgICAgICAgICAgZS5zdHlsZSA9IHsgY29sb3I6ICdibHVlJyB9ICAgLS0tIGRvZXNuJ3Qgd29ya1xuICAgICAgICAgICAgICB3aGVyZWFzIGluIGdlbmVyYWwgd2hlbiBhc3NpZ25pbmcgdG8gcHJvcGVydHkgd2UgbGV0IHRoZSByZWNlaXZlclxuICAgICAgICAgICAgICBkbyBhbnkgd29yayBuZWNlc3NhcnkgdG8gcGFyc2UgdGhlIG9iamVjdC4gVGhpcyBtaWdodCBiZSBiZXR0ZXIgaGFuZGxlZFxuICAgICAgICAgICAgICBieSBoYXZpbmcgYSBzZXR0ZXIgZm9yIGBzdHlsZWAgaW4gdGhlIFBvRWxlbWVudE1ldGhvZHMgdGhhdCBpcyBzZW5zaXRpdmVcbiAgICAgICAgICAgICAgdG8gdGhlIHR5cGUgKHN0cmluZ3xvYmplY3QpIGJlaW5nIHBhc3NlZCBzbyB3ZSBjYW4ganVzdCBkbyBhIHN0cmFpZ2h0XG4gICAgICAgICAgICAgIGFzc2lnbm1lbnQgYWxsIHRoZSB0aW1lLCBvciBtYWtpbmcgdGhlIGRlY3Npb24gYmFzZWQgb24gdGhlIGxvY2F0aW9uIG9mIHRoZVxuICAgICAgICAgICAgICBwcm9wZXJ0eSBpbiB0aGUgcHJvdG90eXBlIGNoYWluIGFuZCBhc3N1bWluZyBhbnl0aGluZyBiZWxvdyBcIlBPXCIgbXVzdCBiZVxuICAgICAgICAgICAgICBhIHByaW1pdGl2ZVxuICAgICAgICAgICAgICAqL1xuICAgICAgICAgICAgICAgIGNvbnN0IGRlc3REZXNjID0gT2JqZWN0LmdldE93blByb3BlcnR5RGVzY3JpcHRvcihkLCBrKTtcbiAgICAgICAgICAgICAgICBpZiAoayA9PT0gJ3N0eWxlJyB8fCAhZGVzdERlc2M/LnNldClcbiAgICAgICAgICAgICAgICAgIGFzc2lnbihkW2tdLCB2YWx1ZSk7XG4gICAgICAgICAgICAgICAgZWxzZVxuICAgICAgICAgICAgICAgICAgc2V0KGssIHZhbHVlKTtcbiAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICAvLyBTcmMgaXMgbm90IGFuIG9iamVjdCAob3IgaXMgbnVsbCkgLSBqdXN0IGFzc2lnbiBpdCwgdW5sZXNzIGl0J3MgdW5kZWZpbmVkXG4gICAgICAgICAgICAgICAgaWYgKHZhbHVlICE9PSB1bmRlZmluZWQpXG4gICAgICAgICAgICAgICAgICBzZXQoaywgdmFsdWUpO1xuICAgICAgICAgICAgICB9XG5cbiAgICAgICAgICAgICAgaWYgKERFQlVHICYmICFtb3VudGVkICYmIGNyZWF0ZWRBdCA8IERhdGUubm93KCkpIHtcbiAgICAgICAgICAgICAgICBjcmVhdGVkQXQgPSBOdW1iZXIuTUFYX1NBRkVfSU5URUdFUjtcbiAgICAgICAgICAgICAgICBjb25zb2xlLndhcm4oYEVsZW1lbnQgd2l0aCBhc3luYyBhdHRyaWJ1dGUgJyR7a30nIG5vdCBtb3VudGVkIGFmdGVyICR7dGltZU91dFdhcm4vMTAwMH0gc2Vjb25kcy4gSWYgaXQgaXMgbmV2ZXIgbW91bnRlZCwgaXQgd2lsbCBsZWFrLlxcbkVsZW1lbnQgY29udGFpbnM6ICR7bG9nTm9kZShiYXNlKX1cXG4ke2NyZWF0ZWRCeX1gKTtcbiAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgIGFwLm5leHQoKS50aGVuKHVwZGF0ZSkuY2F0Y2goZXJyb3IpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgICBjb25zdCBlcnJvciA9IChlcnJvclZhbHVlOiBhbnkpID0+IHtcbiAgICAgICAgICAgIGlmIChlcnJvclZhbHVlKSB7XG4gICAgICAgICAgICAgIGNvbnNvbGUud2FybihcIkR5bmFtaWMgYXR0cmlidXRlIHRlcm1pbmF0aW9uXCIsIGVycm9yVmFsdWUsIGssIGxvZ05vZGUoZCksIGNyZWF0ZWRCeSwgbG9nTm9kZShiYXNlKSk7XG4gICAgICAgICAgICAgIGJhc2UuYXBwZW5kQ2hpbGQoRHluYW1pY0VsZW1lbnRFcnJvcih7IGVycm9yOiBlcnJvclZhbHVlIH0pKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBjb25zdCB1bmJveGVkID0gaXRlci52YWx1ZU9mKCk7XG4gICAgICAgICAgaWYgKHVuYm94ZWQgIT09IHVuZGVmaW5lZCAmJiB1bmJveGVkICE9PSBpdGVyICYmICFpc0FzeW5jSXRlcih1bmJveGVkKSlcbiAgICAgICAgICAgIHVwZGF0ZSh7IGRvbmU6IGZhbHNlLCB2YWx1ZTogdW5ib3hlZCB9KTtcbiAgICAgICAgICBlbHNlXG4gICAgICAgICAgICBhcC5uZXh0KCkudGhlbih1cGRhdGUpLmNhdGNoKGVycm9yKTtcbiAgICAgICAgICByZW1vdmVkTm9kZXMub25SZW1vdmFsKFtiYXNlXSwgaywgKCkgPT4gIHsgYXAucmV0dXJuPy4oKTsgKGFwIGFzIGFueSkgPSBudWxsOyB9KTtcbiAgICAgICAgfVxuXG4gICAgICAgIGZ1bmN0aW9uIGFzc2lnbk9iamVjdCh2YWx1ZTogYW55LCBrOiBzdHJpbmcpIHtcbiAgICAgICAgICBpZiAoaXNOb2RlKHZhbHVlKSkge1xuICAgICAgICAgICAgY29uc29sZS5pbmZvKGBIYXZpbmcgRE9NIE5vZGVzIGFzIHByb3BlcnRpZXMgb2Ygb3RoZXIgRE9NIE5vZGVzIGlzIGEgYmFkIGlkZWEgYXMgaXQgbWFrZXMgdGhlIERPTSB0cmVlIGludG8gYSBjeWNsaWMgZ3JhcGguIFlvdSBzaG91bGQgcmVmZXJlbmNlIG5vZGVzIGJ5IElEIG9yIHZpYSBhIGNvbGxlY3Rpb24gc3VjaCBhcyAuY2hpbGROb2Rlcy4gUHJvcGV0eTogJyR7a30nIHZhbHVlOiAke2xvZ05vZGUodmFsdWUpfSBkZXN0aW5hdGlvbjogJHtpc05vZGUoYmFzZSkgPyBsb2dOb2RlKGJhc2UpIDogYmFzZX1gKTtcbiAgICAgICAgICAgIHNldChrLCB2YWx1ZSk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIC8vIE5vdGUgLSBpZiB3ZSdyZSBjb3B5aW5nIHRvIG91cnNlbGYgKG9yIGFuIGFycmF5IG9mIGRpZmZlcmVudCBsZW5ndGgpLFxuICAgICAgICAgICAgLy8gd2UncmUgZGVjb3VwbGluZyBjb21tb24gb2JqZWN0IHJlZmVyZW5jZXMsIHNvIHdlIG5lZWQgYSBjbGVhbiBvYmplY3QgdG9cbiAgICAgICAgICAgIC8vIGFzc2lnbiBpbnRvXG4gICAgICAgICAgICBpZiAoIShrIGluIGQpIHx8IGRba10gPT09IHZhbHVlIHx8IChBcnJheS5pc0FycmF5KGRba10pICYmIGRba10ubGVuZ3RoICE9PSB2YWx1ZS5sZW5ndGgpKSB7XG4gICAgICAgICAgICAgIGlmICh2YWx1ZS5jb25zdHJ1Y3RvciA9PT0gT2JqZWN0IHx8IHZhbHVlLmNvbnN0cnVjdG9yID09PSBBcnJheSkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGNvcHkgPSBuZXcgKHZhbHVlLmNvbnN0cnVjdG9yKTtcbiAgICAgICAgICAgICAgICBhc3NpZ24oY29weSwgdmFsdWUpO1xuICAgICAgICAgICAgICAgIHNldChrLCBjb3B5KTtcbiAgICAgICAgICAgICAgICAvL2Fzc2lnbihkW2tdLCB2YWx1ZSk7XG4gICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgLy8gVGhpcyBpcyBzb21lIHNvcnQgb2YgY29uc3RydWN0ZWQgb2JqZWN0LCB3aGljaCB3ZSBjYW4ndCBjbG9uZSwgc28gd2UgaGF2ZSB0byBjb3B5IGJ5IHJlZmVyZW5jZVxuICAgICAgICAgICAgICAgIHNldChrLCB2YWx1ZSk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIGlmIChPYmplY3QuZ2V0T3duUHJvcGVydHlEZXNjcmlwdG9yKGQsIGspPy5zZXQpXG4gICAgICAgICAgICAgICAgc2V0KGssIHZhbHVlKTtcbiAgICAgICAgICAgICAgZWxzZVxuICAgICAgICAgICAgICAgIGFzc2lnbihkW2tdLCB2YWx1ZSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9KShiYXNlLCBwcm9wcyk7XG4gICAgfVxuICB9XG5cbiAgLypcbiAgRXh0ZW5kIGEgY29tcG9uZW50IGNsYXNzIHdpdGggY3JlYXRlIGEgbmV3IGNvbXBvbmVudCBjbGFzcyBmYWN0b3J5OlxuICAgICAgY29uc3QgTmV3RGl2ID0gRGl2LmV4dGVuZGVkKHsgb3ZlcnJpZGVzIH0pXG4gICAgICAgICAgLi4ub3IuLi5cbiAgICAgIGNvbnN0IE5ld0RpYyA9IERpdi5leHRlbmRlZCgoaW5zdGFuY2U6eyBhcmJpdHJhcnktdHlwZSB9KSA9PiAoeyBvdmVycmlkZXMgfSkpXG4gICAgICAgICAuLi5sYXRlci4uLlxuICAgICAgY29uc3QgZWx0TmV3RGl2ID0gTmV3RGl2KHthdHRyc30sLi4uY2hpbGRyZW4pXG4gICovXG5cbiAgZnVuY3Rpb24gdGFnSGFzSW5zdGFuY2UodGhpczogRXh0ZW5kVGFnRnVuY3Rpb25JbnN0YW5jZSwgZTogYW55KSB7XG4gICAgZm9yIChsZXQgYyA9IGUuY29uc3RydWN0b3I7IGM7IGMgPSBjLnN1cGVyKSB7XG4gICAgICBpZiAoYyA9PT0gdGhpcylcbiAgICAgICAgcmV0dXJuIHRydWU7XG4gICAgfVxuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGV4dGVuZGVkKHRoaXM6IFRhZ0NyZWF0b3I8RWxlbWVudD4sIF9vdmVycmlkZXM6IE92ZXJyaWRlcyB8ICgoaW5zdGFuY2U/OiBJbnN0YW5jZSkgPT4gT3ZlcnJpZGVzKSkge1xuICAgIGNvbnN0IGluc3RhbmNlRGVmaW5pdGlvbiA9ICh0eXBlb2YgX292ZXJyaWRlcyAhPT0gJ2Z1bmN0aW9uJylcbiAgICAgID8gKGluc3RhbmNlOiBJbnN0YW5jZSkgPT4gT2JqZWN0LmFzc2lnbih7fSwgX292ZXJyaWRlcywgaW5zdGFuY2UpXG4gICAgICA6IF9vdmVycmlkZXNcblxuICAgIGNvbnN0IHVuaXF1ZVRhZ0lEID0gKGlkQ291bnQrKykudG9TdHJpbmcoMzYpICsgTWF0aC5yYW5kb20oKS50b1N0cmluZygzNikuc2xpY2UoMik7XG4gICAgY29uc3Qgc3RhdGljRXh0ZW5zaW9uczogT3ZlcnJpZGVzID0gaW5zdGFuY2VEZWZpbml0aW9uKHsgW1VuaXF1ZUlEXTogdW5pcXVlVGFnSUQgfSk7XG4gICAgLyogXCJTdGF0aWNhbGx5XCIgY3JlYXRlIGFueSBzdHlsZXMgcmVxdWlyZWQgYnkgdGhpcyB3aWRnZXQgKi9cbiAgICBpZiAoc3RhdGljRXh0ZW5zaW9ucy5zdHlsZXMpIHtcbiAgICAgIHRoaXNEb2MuZ2V0RWxlbWVudEJ5SWQoYWl1aUV4dGVuZGVkVGFnU3R5bGVzKT8uYXBwZW5kQ2hpbGQodGhpc0RvYy5jcmVhdGVUZXh0Tm9kZShzdGF0aWNFeHRlbnNpb25zLnN0eWxlcyArICdcXG4nKSk7XG4gICAgfVxuXG4gICAgLy8gXCJ0aGlzXCIgaXMgdGhlIHRhZyB3ZSdyZSBiZWluZyBleHRlbmRlZCBmcm9tLCBhcyBpdCdzIGFsd2F5cyBjYWxsZWQgYXM6IGAodGhpcykuZXh0ZW5kZWRgXG4gICAgLy8gSGVyZSdzIHdoZXJlIHdlIGFjdHVhbGx5IGNyZWF0ZSB0aGUgdGFnLCBieSBhY2N1bXVsYXRpbmcgYWxsIHRoZSBiYXNlIGF0dHJpYnV0ZXMgYW5kXG4gICAgLy8gKGZpbmFsbHkpIGFzc2lnbmluZyB0aG9zZSBzcGVjaWZpZWQgYnkgdGhlIGluc3RhbnRpYXRpb25cbiAgICBjb25zdCBleHRlbmRUYWdGbjogRXh0ZW5kVGFnRnVuY3Rpb24gPSAoYXR0cnMsIC4uLmNoaWxkcmVuKSA9PiB7XG4gICAgICBjb25zdCBub0F0dHJzID0gaXNDaGlsZFRhZyhhdHRycyk7XG4gICAgICBjb25zdCBuZXdDYWxsU3RhY2s6IChDb25zdHJ1Y3RlZCAmIE92ZXJyaWRlcylbXSA9IFtdO1xuICAgICAgY29uc3QgY29tYmluZWRBdHRycyA9IHsgW2NhbGxTdGFja1N5bWJvbF06IChub0F0dHJzID8gbmV3Q2FsbFN0YWNrIDogYXR0cnNbY2FsbFN0YWNrU3ltYm9sXSkgPz8gbmV3Q2FsbFN0YWNrIH1cbiAgICAgIGNvbnN0IGUgPSBub0F0dHJzID8gdGhpcyhjb21iaW5lZEF0dHJzLCBhdHRycywgLi4uY2hpbGRyZW4pIDogdGhpcyhjb21iaW5lZEF0dHJzLCAuLi5jaGlsZHJlbik7XG4gICAgICBlLmNvbnN0cnVjdG9yID0gZXh0ZW5kVGFnO1xuICAgICAgY29uc3QgdGFnRGVmaW5pdGlvbiA9IGluc3RhbmNlRGVmaW5pdGlvbih7IFtVbmlxdWVJRF06IHVuaXF1ZVRhZ0lEIH0pO1xuICAgICAgY29tYmluZWRBdHRyc1tjYWxsU3RhY2tTeW1ib2xdLnB1c2godGFnRGVmaW5pdGlvbik7XG4gICAgICBpZiAoREVCVUcpIHtcbiAgICAgICAgLy8gVmFsaWRhdGUgZGVjbGFyZSBhbmQgb3ZlcnJpZGVcbiAgICAgICAgY29uc3QgaXNBbmNlc3RyYWwgPSAoY3JlYXRvcjogVGFnQ3JlYXRvcjxFbGVtZW50Piwga2V5OiBzdHJpbmcpID0+IHtcbiAgICAgICAgICBmb3IgKGxldCBmID0gY3JlYXRvcjsgZjsgZiA9IGYuc3VwZXIpXG4gICAgICAgICAgICBpZiAoZi5kZWZpbml0aW9uPy5kZWNsYXJlICYmIGtleSBpbiBmLmRlZmluaXRpb24uZGVjbGFyZSkgcmV0dXJuIHRydWU7XG4gICAgICAgICAgcmV0dXJuIGZhbHNlO1xuICAgICAgICB9XG4gICAgICAgIGlmICh0YWdEZWZpbml0aW9uLmRlY2xhcmUpIHtcbiAgICAgICAgICBjb25zdCBjbGFzaCA9IE9iamVjdC5rZXlzKHRhZ0RlZmluaXRpb24uZGVjbGFyZSkuZmlsdGVyKGsgPT4gKGsgaW4gZSkgfHwgaXNBbmNlc3RyYWwodGhpcywgaykpO1xuICAgICAgICAgIGlmIChjbGFzaC5sZW5ndGgpIHtcbiAgICAgICAgICAgIGNvbnNvbGUubG9nKGBEZWNsYXJlZCBrZXlzICcke2NsYXNofScgaW4gJHtleHRlbmRUYWcubmFtZX0gYWxyZWFkeSBleGlzdCBpbiBiYXNlICcke3RoaXMudmFsdWVPZigpfSdgKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHRhZ0RlZmluaXRpb24ub3ZlcnJpZGUpIHtcbiAgICAgICAgICBjb25zdCBjbGFzaCA9IE9iamVjdC5rZXlzKHRhZ0RlZmluaXRpb24ub3ZlcnJpZGUpLmZpbHRlcihrID0+ICEoayBpbiBlKSAmJiAhKGNvbW1vblByb3BlcnRpZXMgJiYgayBpbiBjb21tb25Qcm9wZXJ0aWVzKSAmJiAhaXNBbmNlc3RyYWwodGhpcywgaykpO1xuICAgICAgICAgIGlmIChjbGFzaC5sZW5ndGgpIHtcbiAgICAgICAgICAgIGNvbnNvbGUubG9nKGBPdmVycmlkZGVuIGtleXMgJyR7Y2xhc2h9JyBpbiAke2V4dGVuZFRhZy5uYW1lfSBkbyBub3QgZXhpc3QgaW4gYmFzZSAnJHt0aGlzLnZhbHVlT2YoKX0nYCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgICBkZWVwRGVmaW5lKGUsIHRhZ0RlZmluaXRpb24uZGVjbGFyZSwgdHJ1ZSk7XG4gICAgICBkZWVwRGVmaW5lKGUsIHRhZ0RlZmluaXRpb24ub3ZlcnJpZGUpO1xuICAgICAgY29uc3QgcmVBc3NpZ24gPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgICAgIHRhZ0RlZmluaXRpb24uaXRlcmFibGUgJiYgT2JqZWN0LmtleXModGFnRGVmaW5pdGlvbi5pdGVyYWJsZSkuZm9yRWFjaChrID0+IHtcbiAgICAgICAgaWYgKGsgaW4gZSkge1xuICAgICAgICAgIGNvbnNvbGUubG9nKGBJZ25vcmluZyBhdHRlbXB0IHRvIHJlLWRlZmluZSBpdGVyYWJsZSBwcm9wZXJ0eSBcIiR7a31cIiBhcyBpdCBjb3VsZCBhbHJlYWR5IGhhdmUgY29uc3VtZXJzYCk7XG4gICAgICAgICAgcmVBc3NpZ24uYWRkKGspO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGRlZmluZUl0ZXJhYmxlUHJvcGVydHkoZSwgaywgdGFnRGVmaW5pdGlvbi5pdGVyYWJsZSFbayBhcyBrZXlvZiB0eXBlb2YgdGFnRGVmaW5pdGlvbi5pdGVyYWJsZV0sIG9wdGlvbnM/Lml0ZXJhYmxlQmFja2xvZylcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgICBpZiAoY29tYmluZWRBdHRyc1tjYWxsU3RhY2tTeW1ib2xdID09PSBuZXdDYWxsU3RhY2spIHtcbiAgICAgICAgaWYgKCFub0F0dHJzKVxuICAgICAgICAgIGFzc2lnblByb3BzKGUsIGF0dHJzKTtcbiAgICAgICAgZm9yIChjb25zdCBiYXNlIG9mIG5ld0NhbGxTdGFjaykge1xuICAgICAgICAgIGNvbnN0IGNoaWxkcmVuID0gYmFzZT8uY29uc3RydWN0ZWQ/LmNhbGwoZSk7XG4gICAgICAgICAgaWYgKGlzQ2hpbGRUYWcoY2hpbGRyZW4pKSAvLyB0ZWNobmljYWxseSBub3QgbmVjZXNzYXJ5LCBzaW5jZSBcInZvaWRcIiBpcyBnb2luZyB0byBiZSB1bmRlZmluZWQgaW4gOTkuOSUgb2YgY2FzZXMuXG4gICAgICAgICAgICBlLmFwcGVuZCguLi5ub2RlcyhjaGlsZHJlbikpO1xuICAgICAgICB9XG4gICAgICAgIC8vIE9uY2UgdGhlIGZ1bGwgdHJlZSBvZiBhdWdtZW50ZWQgRE9NIGVsZW1lbnRzIGhhcyBiZWVuIGNvbnN0cnVjdGVkLCBmaXJlIGFsbCB0aGUgaXRlcmFibGUgcHJvcGVlcnRpZXNcbiAgICAgICAgLy8gc28gdGhlIGZ1bGwgaGllcmFyY2h5IGdldHMgdG8gY29uc3VtZSB0aGUgaW5pdGlhbCBzdGF0ZSwgdW5sZXNzIHRoZXkgaGF2ZSBiZWVuIGFzc2lnbmVkXG4gICAgICAgIC8vIGJ5IGFzc2lnblByb3BzIGZyb20gYSBmdXR1cmVcbiAgICAgICAgY29uc3QgY29tYmluZWRJbml0aWFsSXRlcmFibGVWYWx1ZXMgPSB7fTtcbiAgICAgICAgbGV0IGhhc0luaXRpYWxWYWx1ZXMgPSBmYWxzZTtcbiAgICAgICAgZm9yIChjb25zdCBiYXNlIG9mIG5ld0NhbGxTdGFjaykge1xuICAgICAgICAgIGlmIChiYXNlLml0ZXJhYmxlKSBmb3IgKGNvbnN0IGsgb2YgT2JqZWN0LmtleXMoYmFzZS5pdGVyYWJsZSkpIHtcbiAgICAgICAgICAgIC8vIFdlIGRvbid0IHNlbGYtYXNzaWduIGl0ZXJhYmxlcyB0aGF0IHdlcmUgcGFzc2VkIGFzIGF0dHJpYnV0ZXMgd2hlbiB0aGUgZWxlbWVudCB3YXMgY3JlYXRlZDogYXNzaWduUHJvcHNcbiAgICAgICAgICAgIC8vIGhhcyBhbHJlYWR5IGFzc2lnbmVkIHRoZWlyIGluaXRpYWwgdmFsdWUgKG9yIHRoZSBmdXR1cmUgdGhhdCB3aWxsIHN1cHBseSBpdCksIHVubGVzcyB0aGV5IHdlcmUgcmUtZGVmaW5lZFxuICAgICAgICAgICAgY29uc3QgYXR0ckV4aXN0cyA9ICFub0F0dHJzICYmIGsgaW4gYXR0cnM7XG4gICAgICAgICAgICBpZiAoIWF0dHJFeGlzdHMgfHwgcmVBc3NpZ24uaGFzKGspKSB7XG4gICAgICAgICAgICAgIGNvbnN0IHZhbHVlID0gZVtrIGFzIGtleW9mIHR5cGVvZiBlXT8udmFsdWVPZigpO1xuICAgICAgICAgICAgICBpZiAodmFsdWUgIT09IHVuZGVmaW5lZCkge1xuICAgICAgICAgICAgICAgIC8vIEB0cy1pZ25vcmUgLSBzb21lIHByb3BzIG9mIGUgKEhUTUxFbGVtZW50KSBhcmUgcmVhZC1vbmx5LCBhbmQgd2UgZG9uJ3Qga25vdyBpZiBrIGlzIG9uZSBvZiB0aGVtLlxuICAgICAgICAgICAgICAgIGNvbWJpbmVkSW5pdGlhbEl0ZXJhYmxlVmFsdWVzW2tdID0gdmFsdWU7XG4gICAgICAgICAgICAgICAgaGFzSW5pdGlhbFZhbHVlcyA9IHRydWU7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgaWYgKGhhc0luaXRpYWxWYWx1ZXMpXG4gICAgICAgICAgT2JqZWN0LmFzc2lnbihlLCBjb21iaW5lZEluaXRpYWxJdGVyYWJsZVZhbHVlcyk7XG4gICAgICB9XG4gICAgICByZXR1cm4gZTtcbiAgICB9XG5cbiAgICBjb25zdCBleHRlbmRUYWc6IEV4dGVuZFRhZ0Z1bmN0aW9uSW5zdGFuY2UgPSBPYmplY3QuYXNzaWduKGV4dGVuZFRhZ0ZuLCB7XG4gICAgICBzdXBlcjogdGhpcyxcbiAgICAgIGRlZmluaXRpb246IE9iamVjdC5hc3NpZ24oc3RhdGljRXh0ZW5zaW9ucywgeyBbVW5pcXVlSURdOiB1bmlxdWVUYWdJRCB9KSxcbiAgICAgIGV4dGVuZGVkLFxuICAgICAgdmFsdWVPZjogKCkgPT4ge1xuICAgICAgICBjb25zdCBrZXlzID0gWy4uLk9iamVjdC5rZXlzKHN0YXRpY0V4dGVuc2lvbnMuZGVjbGFyZSB8fCB7fSksIC4uLk9iamVjdC5rZXlzKHN0YXRpY0V4dGVuc2lvbnMuaXRlcmFibGUgfHwge30pXTtcbiAgICAgICAgcmV0dXJuIGAke2V4dGVuZFRhZy5uYW1lfTogeyR7a2V5cy5qb2luKCcsICcpfX1cXG4gXFx1MjFBQSAke3RoaXMudmFsdWVPZigpfWBcbiAgICAgIH1cbiAgICB9KTtcbiAgICBPYmplY3QuZGVmaW5lUHJvcGVydHkoZXh0ZW5kVGFnLCBTeW1ib2wuaGFzSW5zdGFuY2UsIHtcbiAgICAgIHZhbHVlOiB0YWdIYXNJbnN0YW5jZSxcbiAgICAgIHdyaXRhYmxlOiB0cnVlLFxuICAgICAgY29uZmlndXJhYmxlOiB0cnVlXG4gICAgfSlcblxuICAgIGNvbnN0IGZ1bGxQcm90byA9IHt9O1xuICAgIChmdW5jdGlvbiB3YWxrUHJvdG8oY3JlYXRvcjogVGFnQ3JlYXRvcjxFbGVtZW50Pikge1xuICAgICAgaWYgKGNyZWF0b3I/LnN1cGVyKVxuICAgICAgICB3YWxrUHJvdG8oY3JlYXRvci5zdXBlcik7XG5cbiAgICAgIGNvbnN0IHByb3RvID0gY3JlYXRvci5kZWZpbml0aW9uO1xuICAgICAgaWYgKHByb3RvKSB7XG4gICAgICAgIGRlZXBEZWZpbmUoZnVsbFByb3RvLCBwcm90bz8ub3ZlcnJpZGUpO1xuICAgICAgICBkZWVwRGVmaW5lKGZ1bGxQcm90bywgcHJvdG8/LmRlY2xhcmUpO1xuICAgICAgfVxuICAgIH0pKHRoaXMpO1xuICAgIGRlZXBEZWZpbmUoZnVsbFByb3RvLCBzdGF0aWNFeHRlbnNpb25zLm92ZXJyaWRlKTtcbiAgICBkZWVwRGVmaW5lKGZ1bGxQcm90bywgc3RhdGljRXh0ZW5zaW9ucy5kZWNsYXJlKTtcbiAgICBPYmplY3QuZGVmaW5lUHJvcGVydGllcyhleHRlbmRUYWcsIE9iamVjdC5nZXRPd25Qcm9wZXJ0eURlc2NyaXB0b3JzKGZ1bGxQcm90bykpO1xuXG4gICAgLy8gQXR0ZW1wdCB0byBtYWtlIHVwIGEgbWVhbmluZ2Z1O2wgbmFtZSBmb3IgdGhpcyBleHRlbmRlZCB0YWdcbiAgICBjb25zdCBjcmVhdG9yTmFtZSA9IGZ1bGxQcm90b1xuICAgICAgJiYgJ2NsYXNzTmFtZScgaW4gZnVsbFByb3RvXG4gICAgICAmJiB0eXBlb2YgZnVsbFByb3RvLmNsYXNzTmFtZSA9PT0gJ3N0cmluZydcbiAgICAgID8gZnVsbFByb3RvLmNsYXNzTmFtZVxuICAgICAgOiB1bmlxdWVUYWdJRDtcbiAgICBjb25zdCBjYWxsU2l0ZSA9IERFQlVHID8gKG5ldyBFcnJvcigpLnN0YWNrPy5zcGxpdCgnXFxuJylbMl0gPz8gJycpIDogJyc7XG5cbiAgICBPYmplY3QuZGVmaW5lUHJvcGVydHkoZXh0ZW5kVGFnLCBcIm5hbWVcIiwge1xuICAgICAgdmFsdWU6IFwiPGFpLVwiICsgY3JlYXRvck5hbWUucmVwbGFjZSgvXFxzKy9nLCAnLScpICsgY2FsbFNpdGUgKyBcIj5cIlxuICAgIH0pO1xuXG4gICAgaWYgKERFQlVHKSB7XG4gICAgICBjb25zdCBleHRyYVVua25vd25Qcm9wcyA9IE9iamVjdC5rZXlzKHN0YXRpY0V4dGVuc2lvbnMpLmZpbHRlcihrID0+ICFbJ3N0eWxlcycsICdpZHMnLCAnY29uc3RydWN0ZWQnLCAnZGVjbGFyZScsICdvdmVycmlkZScsICdpdGVyYWJsZSddLmluY2x1ZGVzKGspKTtcbiAgICAgIGlmIChleHRyYVVua25vd25Qcm9wcy5sZW5ndGgpIHtcbiAgICAgICAgY29uc29sZS5sb2coYCR7ZXh0ZW5kVGFnLm5hbWV9IGRlZmluZXMgZXh0cmFuZW91cyBrZXlzICcke2V4dHJhVW5rbm93blByb3BzfScsIHdoaWNoIGFyZSB1bmtub3duYCk7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBleHRlbmRUYWc7XG4gIH1cblxuICAvLyBAdHMtaWdub3JlOiBFeHByZXNzaW9uIHByb2R1Y2VzIGEgdW5pb24gdHlwZSB0aGF0IGlzIHRvbyBjb21wbGV4IHRvIHJlcHJlc2VudC50cygyNTkwKVxuICBjb25zdCBjcmVhdGVFbGVtZW50OiBDcmVhdGVFbGVtZW50WydjcmVhdGVFbGVtZW50J10gPSBmdW5jdGlvbiAodGhpczogdW5rbm93biwgbmFtZSwgYXR0cnMsIC4uLmNoaWxkcmVuKSB7XG4gICAgLy8gVGhlIGRlZmF1bHQgKGNhY2hpbmcpIGJ1aWxkIG9mIGh0bSBjYWxscyB0aGlzIHdpdGggYHRoaXNgIHNldCB0byB0aGUgdGVtcGxhdGUncyBvcGVyYXRpb24gbGlzdCAoYW4gYXJyYXkpLlxuICAgIC8vIFNldHRpbmcgdGhpc1swXSA9IDMgbWFya3MgdGhlIGVsZW1lbnQgYXMgZHluYW1pYywgd2hpY2ggc3RvcHMgaHRtIHJlLXVzaW5nIHRoZSBzYW1lIERPTSBub2RlIGV2ZXJ5IHRpbWUgdGhlXG4gICAgLy8gdGVtcGxhdGUgaXMgZXZhbHVhdGVkIC0gZmluZSBmb3IgYSB2aXJ0dWFsIERPTSwgYnV0IGEgcmVhbCBET00gbm9kZSBjYW4gb25seSBiZSBpbiBvbmUgcGxhY2UgKCM1OCkuXG4gICAgaWYgKEFycmF5LmlzQXJyYXkodGhpcykpIHRoaXNbMF0gPSAzO1xuICAgIGlmIChpc05vZGUobmFtZSkpIHJldHVybiBuYW1lO1xuICAgIGlmIChuYW1lID09PSBiYXNlVGFnQ3JlYXRvcnMuY3JlYXRlRWxlbWVudCkgcmV0dXJuIFsuLi5ub2RlcyguLi5jaGlsZHJlbildO1xuICAgIGNvbnN0IGNyZWF0b3I6ICgoYXR0cnM6IGFueSwgY2hpbGRyZW46IENoaWxkVGFnc1tdKSA9PiBOb2RlKSB8IHVuZGVmaW5lZCA9XG4gICAgICB0eXBlb2YgbmFtZSA9PT0gJ3N0cmluZycgJiYgbmFtZSBpbiBiYXNlVGFnQ3JlYXRvcnMgPyBiYXNlVGFnQ3JlYXRvcnNbbmFtZV0gYXMgYW55XG4gICAgICA6IHR5cGVvZiBuYW1lID09PSAnZnVuY3Rpb24nID8gbmFtZSBhcyBhbnlcbiAgICAgIDogdW5kZWZpbmVkO1xuICAgIGlmICghY3JlYXRvcilcbiAgICAgIHJldHVybiBEeW5hbWljRWxlbWVudEVycm9yKHsgZXJyb3I6IG5ldyBFcnJvcihcIklsbGVnYWwgdHlwZSBpbiBjcmVhdGVFbGVtZW50OlwiICsgbmFtZSkgfSk7XG5cbiAgICAvLyBUcmFuc2xhdGUgYW55IEhUTUwgYXR0cmlidXRlIG5hbWVzICgjNTkpXG4gICAgY29uc3QgW3Byb3BzLCBhdHRyaWJ1dGVzXSA9IGF0dHJzICYmIHR5cGVvZiBhdHRycyA9PT0gJ29iamVjdCcgPyBmcm9tSHRtbEF0dHJpYnV0ZXMoY3JlYXRvciwgYXR0cnMpIDogW2F0dHJzLCB1bmRlZmluZWRdO1xuICAgIGNvbnN0IGUgPSBjcmVhdG9yKHByb3BzLCBjaGlsZHJlbik7XG4gICAgaWYgKGF0dHJpYnV0ZXMgJiYgaXNFbGVtZW50KGUpKSBmb3IgKGNvbnN0IFtrLCB2XSBvZiBhdHRyaWJ1dGVzKSBlLnNldEF0dHJpYnV0ZShrLCB2KTtcbiAgICByZXR1cm4gZTtcbiAgfVxuXG4gIC8vIEB0cy1pZ25vcmVcbiAgY29uc3QgYmFzZVRhZ0NyZWF0b3JzOiBDcmVhdGVFbGVtZW50ICYge1xuICAgIFtLIGluIGtleW9mIEhUTUxFbGVtZW50VGFnTmFtZU1hcF0/OiBUYWdDcmVhdG9yPFEgJiBIVE1MRWxlbWVudFRhZ05hbWVNYXBbS10gJiBQb0VsZW1lbnRNZXRob2RzPlxuICB9ICYge1xuICAgIFtuOiBzdHJpbmddOiBUYWdDcmVhdG9yPFEgJiBFbGVtZW50ICYgUG9FbGVtZW50TWV0aG9kcz5cbiAgfSA9IHtcbiAgICBjcmVhdGVFbGVtZW50XG4gIH1cblxuICBmdW5jdGlvbiBjcmVhdGVUYWc8SyBleHRlbmRzIGtleW9mIEhUTUxFbGVtZW50VGFnTmFtZU1hcD4oazogSyk6IFRhZ0NyZWF0b3I8USAmIEhUTUxFbGVtZW50VGFnTmFtZU1hcFtLXSAmIFBvRWxlbWVudE1ldGhvZHM+O1xuICBmdW5jdGlvbiBjcmVhdGVUYWc8RSBleHRlbmRzIEVsZW1lbnQ+KGs6IHN0cmluZyk6IFRhZ0NyZWF0b3I8USAmIEUgJiBQb0VsZW1lbnRNZXRob2RzPjtcbiAgZnVuY3Rpb24gY3JlYXRlVGFnKGs6IHN0cmluZyk6IFRhZ0NyZWF0b3I8USAmIE5hbWVzcGFjZWRFbGVtZW50QmFzZSAmIFBvRWxlbWVudE1ldGhvZHM+IHtcbiAgICBpZiAoYmFzZVRhZ0NyZWF0b3JzW2tdKVxuICAgICAgLy8gQHRzLWlnbm9yZVxuICAgICAgcmV0dXJuIGJhc2VUYWdDcmVhdG9yc1trXTtcblxuICAgIGNvbnN0IHRhZ0NyZWF0b3IgPSAoYXR0cnM6IFEgJiBQb0VsZW1lbnRNZXRob2RzICYgVGFnQ3JlYXRpb25PcHRpb25zIHwgQ2hpbGRUYWdzLCAuLi5jaGlsZHJlbjogQ2hpbGRUYWdzW10pID0+IHtcbiAgICAgIGlmIChpc0NoaWxkVGFnKGF0dHJzKSkge1xuICAgICAgICBjaGlsZHJlbi51bnNoaWZ0KGF0dHJzKTtcbiAgICAgICAgYXR0cnMgPSB7fSBhcyBhbnk7XG4gICAgICB9XG5cbiAgICAgIC8vIFRoaXMgdGVzdCBpcyBhbHdheXMgdHJ1ZSwgYnV0IG5hcnJvd3MgdGhlIHR5cGUgb2YgYXR0cnMgdG8gYXZvaWQgZnVydGhlciBlcnJvcnNcbiAgICAgIGlmICghaXNDaGlsZFRhZyhhdHRycykpIHtcbiAgICAgICAgaWYgKGF0dHJzLmRlYnVnZ2VyKSB7XG4gICAgICAgICAgZGVidWdnZXI7XG4gICAgICAgICAgZGVsZXRlIGF0dHJzLmRlYnVnZ2VyO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gQ3JlYXRlIGVsZW1lbnRcbiAgICAgICAgY29uc3QgZSA9IG5hbWVTcGFjZVxuICAgICAgICAgID8gdGhpc0RvYy5jcmVhdGVFbGVtZW50TlMobmFtZVNwYWNlIGFzIHN0cmluZywgay50b0xvd2VyQ2FzZSgpKVxuICAgICAgICAgIDogdGhpc0RvYy5jcmVhdGVFbGVtZW50KGspO1xuICAgICAgICBlLmNvbnN0cnVjdG9yID0gdGFnQ3JlYXRvcjtcblxuICAgICAgICBkZWVwRGVmaW5lKGUsIHRhZ1Byb3RvdHlwZXMpO1xuICAgICAgICBhc3NpZ25Qcm9wcyhlLCBhdHRycyk7XG5cbiAgICAgICAgLy8gQXBwZW5kIGFueSBjaGlsZHJlblxuICAgICAgICBpZiAoY2hpbGRyZW4ubGVuZ3RoKVxuICAgICAgICAgIGUuYXBwZW5kKC4uLm5vZGVzKC4uLmNoaWxkcmVuKSk7XG4gICAgICAgIHJldHVybiBlO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IGluY2x1ZGluZ0V4dGVuZGVyID0gPFRhZ0NyZWF0b3I8RWxlbWVudD4+PHVua25vd24+T2JqZWN0LmFzc2lnbih0YWdDcmVhdG9yLCB7XG4gICAgICBzdXBlcjogKCkgPT4geyB0aHJvdyBuZXcgRXJyb3IoXCJDYW4ndCBpbnZva2UgbmF0aXZlIGVsZW1lbmV0IGNvbnN0cnVjdG9ycyBkaXJlY3RseS4gVXNlIGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoKS5cIikgfSxcbiAgICAgIGV4dGVuZGVkLCAvLyBIb3cgdG8gZXh0ZW5kIHRoaXMgKGJhc2UpIHRhZ1xuICAgICAgdmFsdWVPZigpIHsgcmV0dXJuIGBUYWdDcmVhdG9yOiA8JHtuYW1lU3BhY2UgfHwgJyd9JHtuYW1lU3BhY2UgPyAnOjonIDogJyd9JHtrfT5gIH1cbiAgICB9KTtcblxuICAgIE9iamVjdC5kZWZpbmVQcm9wZXJ0eSh0YWdDcmVhdG9yLCBTeW1ib2wuaGFzSW5zdGFuY2UsIHtcbiAgICAgIHZhbHVlOiB0YWdIYXNJbnN0YW5jZSxcbiAgICAgIHdyaXRhYmxlOiB0cnVlLFxuICAgICAgY29uZmlndXJhYmxlOiB0cnVlXG4gICAgfSlcblxuICAgIE9iamVjdC5kZWZpbmVQcm9wZXJ0eSh0YWdDcmVhdG9yLCBcIm5hbWVcIiwgeyB2YWx1ZTogJzwnICsgayArICc+JyB9KTtcblxuICAgIC8vIENyZWF0ZWQgd2hlbiBmaXJzdCBuZWVkZWQgYnkgY3JlYXRlRWxlbWVudFxuICAgIGxldCBzYW1wbGU6IEVsZW1lbnQgfCB1bmRlZmluZWQ7XG4gICAgbGV0IGNhc2VNYXA6IE1hcDxzdHJpbmcsIHN0cmluZz4gfCB1bmRlZmluZWQ7XG4gICAgY29uc3QgYXR0ckluZm86IEh0bWxBdHRyaWJ1dGVJbmZvID0ge1xuICAgICAgbmFtZXNwYWNlZDogQm9vbGVhbihuYW1lU3BhY2UpLFxuICAgICAgc2FtcGxlOiAoKSA9PiBzYW1wbGUgPz89IG5hbWVTcGFjZSA/IHRoaXNEb2MuY3JlYXRlRWxlbWVudE5TKG5hbWVTcGFjZSBhcyBzdHJpbmcsIGsudG9Mb3dlckNhc2UoKSkgOiB0aGlzRG9jLmNyZWF0ZUVsZW1lbnQoayksXG4gICAgICBjYXNlTWFwKCkge1xuICAgICAgICBpZiAoIWNhc2VNYXApIHtcbiAgICAgICAgICBjYXNlTWFwID0gbmV3IE1hcCgpO1xuICAgICAgICAgIGZvciAoY29uc3QgcCBpbiBhdHRySW5mby5zYW1wbGUoKSkge1xuICAgICAgICAgICAgY29uc3QgbCA9IHAudG9Mb3dlckNhc2UoKTtcbiAgICAgICAgICAgIGlmIChsICE9PSBwICYmICFjYXNlTWFwLmhhcyhsKSkgY2FzZU1hcC5zZXQobCwgcCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIHJldHVybiBjYXNlTWFwO1xuICAgICAgfVxuICAgIH07XG4gICAgT2JqZWN0LmRlZmluZVByb3BlcnR5KHRhZ0NyZWF0b3IsIGh0bWxBdHRyaWJ1dGVJbmZvLCB7IHZhbHVlOiBhdHRySW5mbyB9KTtcbiAgICAvLyBAdHMtaWdub3JlXG4gICAgcmV0dXJuIGJhc2VUYWdDcmVhdG9yc1trXSA9IGluY2x1ZGluZ0V4dGVuZGVyO1xuICB9XG5cbiAgdGFncy5mb3JFYWNoKGNyZWF0ZVRhZyk7XG5cbiAgLy8gQHRzLWlnbm9yZVxuICByZXR1cm4gYmFzZVRhZ0NyZWF0b3JzO1xufVxuXG4vKiBQYXNzZWQgdG8gdGhlIHNvdXJjZSBvZiBkeW5hbWljIGNvbnRlbnQgd2hlbiBpdCBpcyByZW1vdmVkIGZyb20gdGhlIERPTSwgaWYgVGFnRnVuY3Rpb25PcHRpb25zLnNoYXJlZFJlbW92YWxFcnJvciBpcyBzZXQgKi9cbmNvbnN0IHNoYXJlZFJlbW92YWxFcnJvciA9IE9iamVjdC5mcmVlemUobmV3IEVycm9yKFwiRWxlbWVudChzKSBoYXZlIGJlZW4gcmVtb3ZlZCBmcm9tIHRoZSBkb2N1bWVudFwiKSk7XG5cbi8qIERPTSBub2RlIHJlbW92YWwgbG9naWMgKi9cbnR5cGUgUGlja0J5VHlwZTxULCBWYWx1ZT4gPSB7XG4gIFtQIGluIGtleW9mIFQgYXMgVFtQXSBleHRlbmRzIFZhbHVlIHwgdW5kZWZpbmVkID8gUCA6IG5ldmVyXTogVFtQXVxufVxuXG4vKiBPbmUgdHJhY2tlciBwZXIgZG9jdW1lbnQsIHNoYXJlZCBieSB0aGUgdGFnKCkgY2FsbHMgdGhhdCBzZXQgVGFnRnVuY3Rpb25PcHRpb25zLnNoYXJlZFJlbW92YWxUcmFja2luZyAqL1xuY29uc3Qgc2hhcmVkTXV0YXRpb25UcmFja2VycyA9IG5ldyBXZWFrTWFwPE5vZGUsIFJldHVyblR5cGU8dHlwZW9mIG11dGF0aW9uVHJhY2tlcj4+KCk7XG5mdW5jdGlvbiBzaGFyZWRNdXRhdGlvblRyYWNrZXIocm9vdDogTm9kZSkge1xuICBsZXQgdHJhY2tlciA9IHNoYXJlZE11dGF0aW9uVHJhY2tlcnMuZ2V0KHJvb3QpO1xuICBpZiAoIXRyYWNrZXIpXG4gICAgc2hhcmVkTXV0YXRpb25UcmFja2Vycy5zZXQocm9vdCwgdHJhY2tlciA9IG11dGF0aW9uVHJhY2tlcihyb290KSk7XG4gIHJldHVybiB0cmFja2VyO1xufVxuXG5mdW5jdGlvbiBtdXRhdGlvblRyYWNrZXIocm9vdDogTm9kZSkge1xuICBjb25zdCB0cmFja2VkID0gbmV3IFdlYWtTZXQ8Tm9kZT4oKTtcbiAgY29uc3QgcmVtb3ZhbHM6IFdlYWtNYXA8Tm9kZSwgTWFwPFN5bWJvbCB8IHN0cmluZywgKHRoaXM6IE5vZGUpPT52b2lkPj4gPSBuZXcgV2Vha01hcCgpO1xuICBmdW5jdGlvbiB3YWxrKG5vZGVzOiBOb2RlTGlzdCkge1xuICAgIGZvciAoY29uc3Qgbm9kZSBvZiBub2Rlcykge1xuICAgICAgLy8gSW4gY2FzZSBpdCdzIGJlIHJlLWFkZGVkL21vdmVkXG4gICAgICBpZiAoIW5vZGUuaXNDb25uZWN0ZWQpIHtcbiAgICAgICAgdHJhY2tlZC5hZGQobm9kZSk7XG4gICAgICAgIHdhbGsobm9kZS5jaGlsZE5vZGVzKTtcbiAgICAgICAgLy8gTW9kZXJuIG9uUmVtb3ZlZEZyb21ET00gc3VwcG9ydFxuICAgICAgICBjb25zdCByZW1vdmFsU2V0ID0gcmVtb3ZhbHMuZ2V0KG5vZGUpO1xuICAgICAgICBpZiAocmVtb3ZhbFNldCkge1xuICAgICAgICAgIHJlbW92YWxzLmRlbGV0ZShub2RlKTtcbiAgICAgICAgICBmb3IgKGNvbnN0IFtuYW1lLCB4XSBvZiByZW1vdmFsU2V0Py5lbnRyaWVzKCkpIHRyeSB7IHguY2FsbChub2RlKSB9IGNhdGNoIChleCkge1xuICAgICAgICAgICAgY29uc29sZS5pbmZvKFwiSWdub3JlZCBleGNlcHRpb24gaGFuZGxpbmcgbm9kZSByZW1vdmFsXCIsIG5hbWUsIHgsIGxvZ05vZGUobm9kZSkpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuICBuZXcgTXV0YXRpb25PYnNlcnZlcigobXV0YXRpb25zKSA9PiB7XG4gICAgbXV0YXRpb25zLmZvckVhY2goZnVuY3Rpb24gKG0pIHtcbiAgICAgIGlmIChtLnR5cGUgPT09ICdjaGlsZExpc3QnICYmIG0ucmVtb3ZlZE5vZGVzLmxlbmd0aClcbiAgICAgICAgd2FsayhtLnJlbW92ZWROb2RlcylcbiAgICB9KTtcbiAgfSkub2JzZXJ2ZShyb290LCB7IHN1YnRyZWU6IHRydWUsIGNoaWxkTGlzdDogdHJ1ZSB9KTtcblxuICByZXR1cm4ge1xuICAgIGhhcyhlOk5vZGUpIHtcbiAgICAgIHJldHVybiAhdHJhY2tlZC5oYXMoZSkgPyBmYWxzZVxuICAgICAgOiBlLmlzQ29ubmVjdGVkID8gKHRyYWNrZWQuZGVsZXRlKGUpLCBmYWxzZSlcbiAgICAgIDogdHJ1ZTtcbiAgICB9LFxuICAgIGFkZChlOk5vZGUpIHsgcmV0dXJuIHRyYWNrZWQuYWRkKGUpIH0sXG4gICAgZ2V0UmVtb3ZhbEhhbmRsZXIoZTogTm9kZSwgbmFtZTogU3ltYm9sKSB7XG4gICAgICByZXR1cm4gcmVtb3ZhbHMuZ2V0KGUpPy5nZXQobmFtZSk7XG4gICAgfSxcbiAgICBvblJlbW92YWwoZTogTm9kZVtdLCBuYW1lOiBTeW1ib2wgfCBzdHJpbmcsIGhhbmRsZXI/OiAodGhpczogTm9kZSk9PnZvaWQpIHtcbiAgICAgIGlmIChoYW5kbGVyKSB7XG4gICAgICAgIGUuZm9yRWFjaChlID0+IHtcbiAgICAgICAgICBjb25zdCBtYXAgPSByZW1vdmFscy5nZXQoZSkgPz8gbmV3IE1hcDxTeW1ib2wgfCBzdHJpbmcsICgpPT52b2lkPigpO1xuICAgICAgICAgIHJlbW92YWxzLnNldChlLCBtYXApO1xuICAgICAgICAgIG1hcC5zZXQobmFtZSwgaGFuZGxlcik7XG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgICAgZWxzZSB7XG4gICAgICAgIGUuZm9yRWFjaChlID0+IHtcbiAgICAgICAgICBjb25zdCBtYXAgPSByZW1vdmFscy5nZXQoZSk7XG4gICAgICAgICAgaWYgKG1hcCkge1xuICAgICAgICAgICAgbWFwLmRlbGV0ZShuYW1lKTtcbiAgICAgICAgICAgIGlmICghbWFwLnNpemUpXG4gICAgICAgICAgICAgIHJlbW92YWxzLmRlbGV0ZShlKVxuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuICB9XG59XG5cbiIsICIvLyBAdHMtaWdub3JlXG5leHBvcnQgY29uc3QgREVCVUcgPSBnbG9iYWxUaGlzLkRFQlVHID09ICcqJyB8fCBnbG9iYWxUaGlzLkRFQlVHID09IHRydWUgfHwgQm9vbGVhbihnbG9iYWxUaGlzLkRFQlVHPy5tYXRjaCgvKF58XFxXKUFJLVVJKFxcV3wkKS8pKSB8fCBmYWxzZTtcbmV4cG9ydCB7IF9jb25zb2xlIGFzIGNvbnNvbGUgfTtcbmV4cG9ydCBjb25zdCB0aW1lT3V0V2FybiA9IDUwMDA7XG5cbmNvbnN0IF9jb25zb2xlID0ge1xuICBsb2coLi4uYXJnczogYW55KSB7XG4gICAgaWYgKERFQlVHKSBjb25zb2xlLmxvZygnKEFJLVVJKSBMT0c6JywgLi4uYXJncywgbmV3IEVycm9yKCkuc3RhY2s/LnJlcGxhY2UoL0Vycm9yXFxuXFxzKi4qXFxuLywnXFxuJykpXG4gIH0sXG4gIHdhcm4oLi4uYXJnczogYW55KSB7XG4gICAgaWYgKERFQlVHKSBjb25zb2xlLndhcm4oJyhBSS1VSSkgV0FSTjonLCAuLi5hcmdzLCBuZXcgRXJyb3IoKS5zdGFjaz8ucmVwbGFjZSgvRXJyb3JcXG5cXHMqLipcXG4vLCdcXG4nKSlcbiAgfSxcbiAgaW5mbyguLi5hcmdzOiBhbnkpIHtcbiAgICBpZiAoREVCVUcpIGNvbnNvbGUuaW5mbygnKEFJLVVJKSBJTkZPOicsIC4uLmFyZ3MpXG4gIH1cbn1cblxuIiwgImltcG9ydCB7IERFQlVHLCBjb25zb2xlIH0gZnJvbSBcIi4vZGVidWcuanNcIjtcblxuLy8gQ3JlYXRlIGEgZGVmZXJyZWQgUHJvbWlzZSwgd2hpY2ggY2FuIGJlIGFzeW5jaHJvbm91c2x5L2V4dGVybmFsbHkgcmVzb2x2ZWQgb3IgcmVqZWN0ZWQuXG5jb25zdCBkZWJ1Z0lkID0gU3ltYm9sKFwiZGVmZXJyZWRQcm9taXNlSURcIik7XG5cbmV4cG9ydCB0eXBlIERlZmVycmVkUHJvbWlzZTxUPiA9IFByb21pc2U8VD4gJiB7XG4gIHJlc29sdmU6ICh2YWx1ZTogVCB8IFByb21pc2VMaWtlPFQ+KSA9PiB2b2lkO1xuICByZWplY3Q6ICh2YWx1ZTogYW55KSA9PiB2b2lkO1xuICBbZGVidWdJZF0/OiBudW1iZXJcbn1cblxuLy8gVXNlZCB0byBzdXBwcmVzcyBUUyBlcnJvciBhYm91dCB1c2UgYmVmb3JlIGluaXRpYWxpc2F0aW9uXG5jb25zdCBub3RoaW5nID0gKHY6IGFueSk9Pnt9O1xubGV0IGlkID0gMTtcbmV4cG9ydCBmdW5jdGlvbiBkZWZlcnJlZDxUPigpOiBEZWZlcnJlZFByb21pc2U8VD4ge1xuICBsZXQgcmVzb2x2ZTogKHZhbHVlOiBUIHwgUHJvbWlzZUxpa2U8VD4pID0+IHZvaWQgPSBub3RoaW5nO1xuICBsZXQgcmVqZWN0OiAodmFsdWU6IGFueSkgPT4gdm9pZCA9IG5vdGhpbmc7XG4gIGNvbnN0IHByb21pc2UgPSBuZXcgUHJvbWlzZTxUPigoLi4ucikgPT4gW3Jlc29sdmUsIHJlamVjdF0gPSByKSBhcyBEZWZlcnJlZFByb21pc2U8VD47XG4gIHByb21pc2UucmVzb2x2ZSA9IHJlc29sdmU7XG4gIHByb21pc2UucmVqZWN0ID0gcmVqZWN0O1xuICBpZiAoREVCVUcpIHtcbiAgICBwcm9taXNlW2RlYnVnSWRdID0gaWQrKztcbiAgICBjb25zdCBpbml0TG9jYXRpb24gPSBuZXcgRXJyb3IoKS5zdGFjaztcbiAgICBwcm9taXNlLmNhdGNoKGV4ID0+IChleCBpbnN0YW5jZW9mIEVycm9yIHx8IGV4Py52YWx1ZSBpbnN0YW5jZW9mIEVycm9yKSA/IGNvbnNvbGUubG9nKFwiRGVmZXJyZWQgcmVqZWN0aW9uXCIsIGV4LCBcImFsbG9jYXRlZCBhdCBcIiwgaW5pdExvY2F0aW9uKSA6IHVuZGVmaW5lZCk7XG4gIH1cbiAgcmV0dXJuIHByb21pc2U7XG59XG5cbi8vIFRydWUgaWYgYGV4cHIgaW4geGAgaXMgdmFsaWRcbmV4cG9ydCBmdW5jdGlvbiBpc09iamVjdExpa2UoeDogYW55KTogeCBpcyBGdW5jdGlvbiB8IHt9IHtcbiAgcmV0dXJuIHggJiYgdHlwZW9mIHggPT09ICdvYmplY3QnIHx8IHR5cGVvZiB4ID09PSAnZnVuY3Rpb24nXG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc1Byb21pc2VMaWtlPFQ+KHg6IGFueSk6IHggaXMgUHJvbWlzZUxpa2U8VD4ge1xuICByZXR1cm4gaXNPYmplY3RMaWtlKHgpICYmICgndGhlbicgaW4geCkgJiYgdHlwZW9mIHgudGhlbiA9PT0gJ2Z1bmN0aW9uJztcbn1cbiIsICJpbXBvcnQgeyBERUJVRywgY29uc29sZSB9IGZyb20gXCIuL2RlYnVnLmpzXCJcbmltcG9ydCB7IERlZmVycmVkUHJvbWlzZSwgZGVmZXJyZWQsIGlzT2JqZWN0TGlrZSwgaXNQcm9taXNlTGlrZSB9IGZyb20gXCIuL2RlZmVycmVkLmpzXCJcblxuLyogSXRlcmFibGVQcm9wZXJ0aWVzIGNhbid0IGJlIGNvcnJlY3RseSB0eXBlZCBpbiBUUyByaWdodCBub3csIGVpdGhlciB0aGUgZGVjbGFyYXRpb25cbiAgd29ya3MgZm9yIHJldHJpZXZhbCAodGhlIGdldHRlciksIG9yIGl0IHdvcmtzIGZvciBhc3NpZ25tZW50cyAodGhlIHNldHRlciksIGJ1dCB0aGVyZSdzXG4gIG5vIFRTIHN5bnRheCB0aGF0IHBlcm1pdHMgY29ycmVjdCB0eXBlLWNoZWNraW5nIGF0IHByZXNlbnQuXG5cbiAgSWRlYWxseSwgaXQgd291bGQgYmU6XG5cbiAgdHlwZSBJdGVyYWJsZVByb3BlcnRpZXM8SVA+ID0ge1xuICAgIGdldCBbSyBpbiBrZXlvZiBJUF0oKTogQXN5bmNFeHRyYUl0ZXJhYmxlPElQW0tdPiAmIElQW0tdXG4gICAgc2V0IFtLIGluIGtleW9mIElQXSh2OiBJUFtLXSlcbiAgfVxuICBTZWUgaHR0cHM6Ly9naXRodWIuY29tL21pY3Jvc29mdC9UeXBlU2NyaXB0L2lzc3Vlcy80MzgyNlxuXG4gIFdlIGNob29zZSB0aGUgZm9sbG93aW5nIHR5cGUgZGVzY3JpcHRpb24gdG8gYXZvaWQgdGhlIGlzc3VlcyBhYm92ZS4gQmVjYXVzZSB0aGUgQXN5bmNFeHRyYUl0ZXJhYmxlXG4gIGlzIFBhcnRpYWwgaXQgY2FuIGJlIG9taXR0ZWQgZnJvbSBhc3NpZ25tZW50czpcbiAgICB0aGlzLnByb3AgPSB2YWx1ZTsgIC8vIFZhbGlkLCBhcyBsb25nIGFzIHZhbHVzIGhhcyB0aGUgc2FtZSB0eXBlIGFzIHRoZSBwcm9wXG4gIC4uLmFuZCB3aGVuIHJldHJpZXZlZCBpdCB3aWxsIGJlIHRoZSB2YWx1ZSB0eXBlLCBhbmQgb3B0aW9uYWxseSB0aGUgYXN5bmMgaXRlcmF0b3I6XG4gICAgRGl2KHRoaXMucHJvcCkgOyAvLyB0aGUgdmFsdWVcbiAgICB0aGlzLnByb3AubWFwISguLi4uKSAgLy8gdGhlIGl0ZXJhdG9yIChub3RlIHRoZSB0cmFpbGluZyAnIScgdG8gYXNzZXJ0IG5vbi1udWxsIHZhbHVlKVxuXG4gIFRoaXMgcmVsaWVzIG9uIGEgaGFjayB0byBgd3JhcEFzeW5jSGVscGVyYCBpbiBpdGVyYXRvcnMudHMgd2hpY2ggKmFjY2VwdHMqIGEgUGFydGlhbDxBc3luY0l0ZXJhdG9yPlxuICBidXQgY2FzdHMgaXQgdG8gYSBBc3luY0l0ZXJhdG9yIGJlZm9yZSB1c2UuXG5cbiAgVGhlIGl0ZXJhYmlsaXR5IG9mIHByb3BlcnRpZXMgb2YgYW4gb2JqZWN0IGlzIGRldGVybWluZWQgYnkgdGhlIHByZXNlbmNlIGFuZCB2YWx1ZSBvZiB0aGUgYEl0ZXJhYmlsaXR5YCBzeW1ib2wuXG4gIEJ5IGRlZmF1bHQsIHRoZSBjdXJyZW50IGltcGxlbWVudGF0aW9uIGRvZXMgYSBkZWVwIG1hcHBpbmcsIHNvIGFuIGl0ZXJhYmxlIHByb3BlcnR5ICdvYmonIGlzIGl0c2VsZlxuICBpdGVyYWJsZSwgYXMgYXJlIGl0J3MgbWVtYmVycy4gVGhlIG9ubHkgZGVmaW5lZCB2YWx1ZSBhdCBwcmVzZW50IGlzIFwic2hhbGxvd1wiLCBpbiB3aGljaCBjYXNlICdvYmonIHJlbWFpbnNcbiAgaXRlcmFibGUsIGJ1dCBpdCdzIG1lbWJldHJzIGFyZSBqdXN0IFBPSlMgdmFsdWVzLlxuKi9cblxuLy8gQmFzZSB0eXBlcyB0aGF0IGNhbiBiZSBtYWRlIGRlZmluZWQgYXMgaXRlcmFibGU6IGJhc2ljYWxseSBhbnl0aGluZ1xuZXhwb3J0IHR5cGUgSXRlcmFibGVQcm9wZXJ0eVByaW1pdGl2ZSA9IChzdHJpbmcgfCBudW1iZXIgfCBiaWdpbnQgfCBib29sZWFuIHwgdW5kZWZpbmVkIHwgbnVsbCB8IG9iamVjdCB8IEZ1bmN0aW9uIHwgc3ltYm9sKVxuLy8gV2Ugc2hvdWxkIGV4Y2x1ZGUgQXN5bmNJdGVyYWJsZSBmcm9tIHRoZSB0eXBlcyB0aGF0IGNhbiBiZSBhc3NpZ25lZCB0byBpdGVyYWJsZXMgKGFuZCB0aGVyZWZvcmUgcGFzc2VkIHRvIGRlZmluZUl0ZXJhYmxlUHJvcGVydHkpXG5leHBvcnQgdHlwZSBJdGVyYWJsZVByb3BlcnR5VmFsdWUgPSBJdGVyYWJsZVByb3BlcnR5UHJpbWl0aXZlIC8vIEV4Y2x1ZGU8SXRlcmFibGVQcm9wZXJ0eVByaW1pdGl2ZSwgQXN5bmNJdGVyYXRvcjxhbnk+IHwgQXN5bmNJdGVyYWJsZTxhbnk+PlxuXG5leHBvcnQgY29uc3QgSXRlcmFiaWxpdHkgPSBTeW1ib2woXCJJdGVyYWJpbGl0eVwiKTtcbmV4cG9ydCBpbnRlcmZhY2UgSXRlcmFiaWxpdHk8RGVwdGggZXh0ZW5kcyAnc2hhbGxvdycgPSAnc2hhbGxvdyc+IHsgW0l0ZXJhYmlsaXR5XTogRGVwdGggfVxuXG5kZWNsYXJlIGdsb2JhbCB7XG4gIC8vIFRoaXMgaXMgcGF0Y2ggdG8gdGhlIHN0ZCBsaWIgZGVmaW5pdGlvbiBvZiBBcnJheTxUPi4gSSBkb24ndCBrbm93IHdoeSBpdCdzIGFic2VudCxcbiAgLy8gYXMgdGhpcyBpcyB0aGUgaW1wbGVtZW50YXRpb24gaW4gYWxsIEphdmFTY3JpcHQgZW5naW5lcy4gSXQgaXMgcHJvYmFibHkgYSByZXN1bHRcbiAgLy8gb2YgaXRzIGFic2VuY2UgaW4gaHR0cHM6Ly9kZXZlbG9wZXIubW96aWxsYS5vcmcvZW4tVVMvZG9jcy9XZWIvSmF2YVNjcmlwdC9SZWZlcmVuY2UvR2xvYmFsX09iamVjdHMvQXJyYXkvdmFsdWVzLFxuICAvLyB3aGljaCBpbmhlcml0cyBmcm9tIHRoZSBPYmplY3QucHJvdG90eXBlLCB3aGljaCBtYWtlcyBubyBjbGFpbSBmb3IgdGhlIHJldHVybiB0eXBlXG4gIC8vIHNpbmNlIGl0IGNvdWxkIGJlIG92ZXJyaWRkZW0uIEhvd2V2ZXIsIGluIHRoYXQgY2FzZSwgYSBUUyBkZWZuIHNob3VsZCBhbHNvIG92ZXJyaWRlIGl0XG4gIC8vIGxpa2UgTnVtYmVyLCBTdHJpbmcsIEJvb2xlYW4gZXRjIGRvLlxuICBpbnRlcmZhY2UgQXJyYXk8VD4ge1xuICAgIHZhbHVlT2YoKTogQXJyYXk8VD47XG4gIH1cbiAgLy8gQXMgYWJvdmUsIHRoZSByZXR1cm4gdHlwZSBjb3VsZCBiZSBUIHJhdGhlciB0aGFuIE9iamVjdCwgc2luY2UgdGhpcyBpcyB0aGUgZGVmYXVsdCBpbXBsLFxuICAvLyBidXQgaXQncyBub3QsIGZvciBzb21lIHJlYXNvbi5cbiAgaW50ZXJmYWNlIE9iamVjdCB7XG4gICAgdmFsdWVPZjxUPih0aGlzOiBUKTogSXNJdGVyYWJsZVByb3BlcnR5PFQsIE9iamVjdD5cbiAgfVxufVxuXG4vKlxuICAgICAgQmVjYXVzZSBUUyBkb2Vzbid0IGltcGxlbWVudCBzZXBhcmF0ZSB0eXBlcyBmb3IgcmVhZC93cml0ZSwgb3IgY29tcHV0ZWQgZ2V0dGVyL3NldHRlciBuYW1lcyAod2hpY2ggRE8gYWxsb3dcbiAgICAgIGRpZmZlcmVudCB0eXBlcyBmb3IgYXNzaWdubWVudCBhbmQgZXZhbHVhdGlvbiksIGl0IGlzIG5vdCBwb3NzaWJsZSB0byBkZWZpbmUgdHlwZSBmb3IgYXJyYXkgbWVtYmVycyB0aGF0IHBlcm1pdFxuICAgICAgZGVyZWZlcmVuY2luZyBvZiBub24tY2xhc2hpbmggYXJyYXkga2V5cyBzdWNoIGFzIGBqb2luYCBvciBgc29ydGAgYW5kIEFzeW5jSXRlcmF0b3IgbWV0aG9kcyB3aGljaCBhbHNvIGFsbG93c1xuICAgICAgc2ltcGxlIGFzc2lnbm1lbnQgb2YgdGhlIGZvcm0gYHRoaXMuaXRlcmFibGVBcnJheU1lbWJlciA9IFsuLi5dYC5cblxuICAgICAgVGhlIENPUlJFQ1QgdHlwZSBmb3IgdGhlc2UgZmllbGRzIHdvdWxkIGJlIChpZiBUUyBoYWQgc3ludGF4IGZvciBpdCk6XG4gICAgICBnZXQgW0tdICgpOiBPbWl0PEFycmF5PEUgJiBBc3luY0V4dHJhSXRlcmFibGU8RT4sIE5vbkFjY2Vzc2libGVJdGVyYWJsZUFycmF5S2V5cz4gJiBBc3luY0V4dHJhSXRlcmFibGU8RVtdPlxuICAgICAgc2V0IFtLXSAoKTogQXJyYXk8RT4gfCBBc3luY0V4dHJhSXRlcmFibGU8RVtdPlxuKi9cbnR5cGUgTm9uQWNjZXNzaWJsZUl0ZXJhYmxlQXJyYXlLZXlzID0ga2V5b2YgQXJyYXk8YW55PiAmIGtleW9mIEFzeW5jSXRlcmFibGVIZWxwZXJzXG5cbmV4cG9ydCB0eXBlIEl0ZXJhYmxlVHlwZTxUPiA9IFtUXSBleHRlbmRzIFtpbmZlciBVXSA/IFUgJiBQYXJ0aWFsPEFzeW5jRXh0cmFJdGVyYWJsZTxVPj4gOiBuZXZlcjtcblxuZXhwb3J0IHR5cGUgSXRlcmFibGVQcm9wZXJ0aWVzPFQ+ID0gW1RdIGV4dGVuZHMgW2luZmVyIElQXSA/XG4gIFtJUF0gZXh0ZW5kcyBbUGFydGlhbDxBc3luY0V4dHJhSXRlcmFibGU8dW5rbm93bj4+XSB8IFtJdGVyYWJpbGl0eTwnc2hhbGxvdyc+XSA/IElQXG4gIDogW0lQXSBleHRlbmRzIFtvYmplY3RdID9cbiAgICBJUCBleHRlbmRzIEFycmF5PGluZmVyIEU+ID8gT21pdDxJdGVyYWJsZVByb3BlcnRpZXM8RT5bXSwgTm9uQWNjZXNzaWJsZUl0ZXJhYmxlQXJyYXlLZXlzPiAmIFBhcnRpYWw8QXN5bmNFeHRyYUl0ZXJhYmxlPEVbXT4+XG4gIDogeyBbSyBpbiBrZXlvZiBJUF06IEl0ZXJhYmxlUHJvcGVydGllczxJUFtLXT4gJiBJdGVyYWJsZVR5cGU8SVBbS10+IH1cbiAgOiBJdGVyYWJsZVR5cGU8SVA+XG4gIDogbmV2ZXI7XG5cbmV4cG9ydCB0eXBlIElzSXRlcmFibGVQcm9wZXJ0eTxRLCBSID0gbmV2ZXI+ID0gW1FdIGV4dGVuZHMgW1BhcnRpYWw8QXN5bmNFeHRyYUl0ZXJhYmxlPGluZmVyIFY+Pl0gPyBWIDogUlxuXG4vKiBUaGluZ3MgdG8gc3VwcGxpZW1lbnQgdGhlIEpTIGJhc2UgQXN5bmNJdGVyYWJsZSAqL1xuZXhwb3J0IGludGVyZmFjZSBRdWV1ZUl0ZXJhdGFibGVJdGVyYXRvcjxUPiBleHRlbmRzIEFzeW5jSXRlcmFibGVJdGVyYXRvcjxUPiwgQXN5bmNJdGVyYWJsZUhlbHBlcnMge1xuICBwdXNoKHZhbHVlOiBUKTogYm9vbGVhbjtcbiAgcmVhZG9ubHkgbGVuZ3RoOiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgQXN5bmNFeHRyYUl0ZXJhYmxlPFQ+IGV4dGVuZHMgQXN5bmNJdGVyYWJsZTxUPiwgQXN5bmNJdGVyYWJsZUhlbHBlcnMgeyB9XG5cbi8vIE5COiBUaGlzIGFsc28gKGluY29ycmVjdGx5KSBwYXNzZXMgc3luYyBpdGVyYXRvcnMsIGFzIHRoZSBwcm90b2NvbCBuYW1lcyBhcmUgdGhlIHNhbWVcbmZ1bmN0aW9uIGlzQXN5bmNJdGVyYXRvcjxUID0gdW5rbm93bj4obzogYW55IHwgQXN5bmNJdGVyYXRvcjxUPik6IG8gaXMgQXN5bmNJdGVyYXRvcjxUPiB7XG4gIHJldHVybiBpc09iamVjdExpa2UobykgJiYgJ25leHQnIGluIG8gJiYgdHlwZW9mIG8/Lm5leHQgPT09ICdmdW5jdGlvbidcbn1cbmZ1bmN0aW9uIGlzQXN5bmNJdGVyYWJsZTxUID0gdW5rbm93bj4obzogYW55IHwgQXN5bmNJdGVyYWJsZTxUPik6IG8gaXMgQXN5bmNJdGVyYWJsZTxUPiB7XG4gIHJldHVybiBpc09iamVjdExpa2UobykgJiYgKFN5bWJvbC5hc3luY0l0ZXJhdG9yIGluIG8pICYmIHR5cGVvZiBvW1N5bWJvbC5hc3luY0l0ZXJhdG9yXSA9PT0gJ2Z1bmN0aW9uJ1xufVxuZXhwb3J0IGZ1bmN0aW9uIGlzQXN5bmNJdGVyPFQgPSB1bmtub3duPihvOiBhbnkgfCBBc3luY0l0ZXJhYmxlPFQ+IHwgQXN5bmNJdGVyYXRvcjxUPik6IG8gaXMgQXN5bmNJdGVyYWJsZTxUPiB8IEFzeW5jSXRlcmF0b3I8VD4ge1xuICByZXR1cm4gaXNBc3luY0l0ZXJhYmxlKG8pIHx8IGlzQXN5bmNJdGVyYXRvcihvKVxufVxuXG5leHBvcnQgdHlwZSBBc3luY1Byb3ZpZGVyPFQ+ID0gQXN5bmNJdGVyYXRvcjxUPiB8IEFzeW5jSXRlcmFibGU8VD4gfCBBc3luY0l0ZXJhYmxlSXRlcmF0b3I8VD5cblxuZXhwb3J0IGZ1bmN0aW9uIGFzeW5jSXRlcmF0b3I8VD4obzogQXN5bmNQcm92aWRlcjxUPikge1xuICBpZiAoaXNBc3luY0l0ZXJhYmxlKG8pKSByZXR1cm4gb1tTeW1ib2wuYXN5bmNJdGVyYXRvcl0oKTtcbiAgaWYgKGlzQXN5bmNJdGVyYXRvcihvKSkgcmV0dXJuIG87XG4gIHRocm93IG5ldyBFcnJvcihcIk5vdCBhbiBhc3luYyBwcm92aWRlclwiKTtcbn1cblxudHlwZSBBc3luY0l0ZXJhYmxlSGVscGVycyA9IHR5cGVvZiBhc3luY0V4dHJhcztcbmV4cG9ydCBjb25zdCBhc3luY0V4dHJhcyA9IHtcbiAgZmlsdGVyTWFwPFUgZXh0ZW5kcyBQYXJ0aWFsSXRlcmFibGUsIFI+KHRoaXM6IFUsXG4gICAgZm46IE1hcHBlcjxIZWxwZXJBc3luY0l0ZXJhYmxlPFU+LCBSPixcbiAgICBpbml0aWFsVmFsdWU6IE5vSW5mZXI8Uj4gfCB0eXBlb2YgSWdub3JlID0gSWdub3JlXG4gICkge1xuICAgIHJldHVybiBmaWx0ZXJNYXAodGhpcywgZm4sIGluaXRpYWxWYWx1ZSlcbiAgfSxcbiAgbWFwLFxuICBmaWx0ZXIsXG4gIHVuaXF1ZSxcbiAgd2FpdEZvcixcbiAgbXVsdGksXG4gIGluaXRpYWxseSxcbiAgY29uc3VtZSxcbiAgbWVyZ2U8VCwgQSBleHRlbmRzIFBhcnRpYWw8QXN5bmNJdGVyYWJsZTxhbnk+PltdPih0aGlzOiBQYXJ0aWFsSXRlcmFibGU8VD4sIC4uLm06IEEpIHtcbiAgICByZXR1cm4gbWVyZ2UodGhpcywgLi4ubSk7XG4gIH0sXG4gIGNvbWJpbmU8VCBleHRlbmRzIFBhcnRpYWw8QXN5bmNJdGVyYWJsZTxUPj4sIFMgZXh0ZW5kcyBDb21iaW5lZEl0ZXJhYmxlLCBPIGV4dGVuZHMgQ29tYmluZU9wdGlvbnM8UyAmIHsgX3RoaXM6IFQgfT4+KHRoaXM6IFBhcnRpYWxJdGVyYWJsZTxUPiwgb3RoZXJzOiBTLCBvcHRzOiBPID0ge30gYXMgTykge1xuICAgIGNvbnN0IHNvdXJjZXMgPSBPYmplY3QuYXNzaWduKHsgJ190aGlzJzogdGhpcyB9LCBvdGhlcnMpO1xuICAgIHJldHVybiBjb21iaW5lKHNvdXJjZXMsIG9wdHMpO1xuICB9XG59O1xuXG5jb25zdCBleHRyYUtleXMgPSBbLi4uT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhhc3luY0V4dHJhcyksIC4uLk9iamVjdC5rZXlzKGFzeW5jRXh0cmFzKV0gYXMgKGtleW9mIHR5cGVvZiBhc3luY0V4dHJhcylbXTtcblxuLy8gTGlrZSBPYmplY3QuYXNzaWduLCBidXQgdGhlIGFzc2lnbmVkIHByb3BlcnRpZXMgYXJlIG5vdCBlbnVtZXJhYmxlXG5jb25zdCBpdGVyYXRvckNhbGxTaXRlID0gU3ltYm9sKFwiSXRlcmF0b3JDYWxsU2l0ZVwiKTtcbmZ1bmN0aW9uIGFzc2lnbkhpZGRlbjxEIGV4dGVuZHMgb2JqZWN0LCBTIGV4dGVuZHMgb2JqZWN0PihkOiBELCBzOiBTKSB7XG4gIGNvbnN0IGtleXMgPSBbLi4uT2JqZWN0LmdldE93blByb3BlcnR5TmFtZXMocyksIC4uLk9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMocyldO1xuICBmb3IgKGNvbnN0IGsgb2Yga2V5cykge1xuICAgIE9iamVjdC5kZWZpbmVQcm9wZXJ0eShkLCBrLCB7IC4uLk9iamVjdC5nZXRPd25Qcm9wZXJ0eURlc2NyaXB0b3IocywgayksIGVudW1lcmFibGU6IGZhbHNlIH0pO1xuICB9XG4gIGlmIChERUJVRykge1xuICAgIGlmICghKGl0ZXJhdG9yQ2FsbFNpdGUgaW4gZCkpIE9iamVjdC5kZWZpbmVQcm9wZXJ0eShkLCBpdGVyYXRvckNhbGxTaXRlLCB7IHZhbHVlOiBuZXcgRXJyb3IoKS5zdGFjayB9KVxuICB9XG4gIHJldHVybiBkIGFzIEQgJiBTO1xufVxuXG5jb25zdCBfcGVuZGluZyA9IFN5bWJvbCgncGVuZGluZycpO1xuY29uc3QgX2l0ZW1zID0gU3ltYm9sKCdpdGVtcycpO1xuZnVuY3Rpb24gaW50ZXJuYWxRdWV1ZUl0ZXJhdGFibGVJdGVyYXRvcjxUPihzdG9wID0gKCkgPT4geyB9KSB7XG4gIGNvbnN0IHEgPSB7XG4gICAgW19wZW5kaW5nXTogW10gYXMgRGVmZXJyZWRQcm9taXNlPEl0ZXJhdG9yUmVzdWx0PFQ+PltdIHwgbnVsbCxcbiAgICBbX2l0ZW1zXTogW10gYXMgSXRlcmF0b3JSZXN1bHQ8VD5bXSB8IG51bGwsXG5cbiAgICBbU3ltYm9sLmFzeW5jSXRlcmF0b3JdKCkge1xuICAgICAgcmV0dXJuIHEgYXMgQXN5bmNJdGVyYWJsZUl0ZXJhdG9yPFQ+O1xuICAgIH0sXG5cbiAgICBuZXh0KCkge1xuICAgICAgaWYgKHFbX2l0ZW1zXT8ubGVuZ3RoKSB7XG4gICAgICAgIHJldHVybiBQcm9taXNlLnJlc29sdmUocVtfaXRlbXNdLnNoaWZ0KCkhKTtcbiAgICAgIH1cblxuICAgICAgaWYgKCFxW19wZW5kaW5nXSlcbiAgICAgICAgcmV0dXJuIFByb21pc2UucmVzb2x2ZSh7IGRvbmU6IHRydWUgYXMgY29uc3QsIHZhbHVlOiB1bmRlZmluZWQgfSk7XG5cbiAgICAgIGNvbnN0IHZhbHVlID0gZGVmZXJyZWQ8SXRlcmF0b3JSZXN1bHQ8VD4+KCk7XG4gICAgICAvLyBXZSBpbnN0YWxsIGEgY2F0Y2ggaGFuZGxlciBhcyB0aGUgcHJvbWlzZSBtaWdodCBsZWdpdGltYXRlbHkgcmVqZWN0IGJlZm9yZSBhbnl0aGluZyB3YWl0cyBmb3IgaXQsXG4gICAgICAvLyBhbmQgdGhpcyBzdXBwcmVzc2VzIHRoZSB1bmNhdWdodCBleGNlcHRpb24gd2FybmluZy5cbiAgICAgIHZhbHVlLmNhdGNoKGV4ID0+IHsgfSk7XG4gICAgICBxW19wZW5kaW5nXS51bnNoaWZ0KHZhbHVlKTtcbiAgICAgIHJldHVybiB2YWx1ZTtcbiAgICB9LFxuXG4gICAgcmV0dXJuKHY/OiB1bmtub3duKSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IHsgZG9uZTogdHJ1ZSBhcyBjb25zdCwgdmFsdWU6IHVuZGVmaW5lZCB9O1xuICAgICAgaWYgKHFbX3BlbmRpbmddKSB7XG4gICAgICAgIHRyeSB7IHN0b3AoKSB9IGNhdGNoIChleCkgeyB9XG4gICAgICAgIHdoaWxlIChxW19wZW5kaW5nXS5sZW5ndGgpXG4gICAgICAgICAgcVtfcGVuZGluZ10ucG9wKCkhLnJlc29sdmUodmFsdWUpO1xuICAgICAgICBxW19pdGVtc10gPSBxW19wZW5kaW5nXSA9IG51bGw7XG4gICAgICB9XG4gICAgICByZXR1cm4gUHJvbWlzZS5yZXNvbHZlKHZhbHVlKTtcbiAgICB9LFxuXG4gICAgdGhyb3coLi4uYXJnczogYW55W10pIHtcbiAgICAgIGNvbnN0IHZhbHVlID0geyBkb25lOiB0cnVlIGFzIGNvbnN0LCB2YWx1ZTogYXJnc1swXSB9O1xuICAgICAgaWYgKHFbX3BlbmRpbmddKSB7XG4gICAgICAgIHRyeSB7IHN0b3AoKSB9IGNhdGNoIChleCkgeyB9XG4gICAgICAgIHdoaWxlIChxW19wZW5kaW5nXS5sZW5ndGgpXG4gICAgICAgICAgcVtfcGVuZGluZ10ucG9wKCkhLnJlamVjdCh2YWx1ZS52YWx1ZSk7XG4gICAgICAgIHFbX2l0ZW1zXSA9IHFbX3BlbmRpbmddID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIHJldHVybiBQcm9taXNlLnJlc29sdmUodmFsdWUpO1xuICAgIH0sXG5cbiAgICBnZXQgbGVuZ3RoKCkge1xuICAgICAgaWYgKCFxW19pdGVtc10pIHJldHVybiAtMTsgLy8gVGhlIHF1ZXVlIGhhcyBubyBjb25zdW1lcnMgYW5kIGhhcyB0ZXJtaW5hdGVkLlxuICAgICAgcmV0dXJuIHFbX2l0ZW1zXS5sZW5ndGg7XG4gICAgfSxcblxuICAgIHB1c2godmFsdWU6IFQpIHtcbiAgICAgIGlmICghcVtfcGVuZGluZ10pXG4gICAgICAgIHJldHVybiBmYWxzZTtcblxuICAgICAgaWYgKHFbX3BlbmRpbmddLmxlbmd0aCkge1xuICAgICAgICBxW19wZW5kaW5nXS5wb3AoKSEucmVzb2x2ZSh7IGRvbmU6IGZhbHNlLCB2YWx1ZSB9KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGlmICghcVtfaXRlbXNdKSB7XG4gICAgICAgICAgY29uc29sZS5sb2coJ0Rpc2NhcmRpbmcgcXVldWUgcHVzaCBhcyB0aGVyZSBhcmUgbm8gY29uc3VtZXJzJyk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcVtfaXRlbXNdLnB1c2goeyBkb25lOiBmYWxzZSwgdmFsdWUgfSlcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfVxuICB9O1xuICByZXR1cm4gd2l0aEhlbHBlcnMocSk7XG59XG5cbi8qIEhvdyB2YWx1ZXMgcHVzaGVkIHRvIGEgZGVib3VuY2VkIHF1ZXVlIGFyZSBoZWxkIHdoaWxlIG5vIGNvbnN1bWVyIGlzIHdhaXRpbmcgZm9yIHRoZW06XG4gICAgJ2Rpc3RpbmN0JyAoZGVmYXVsdCk6IGV2ZXJ5IHZhbHVlIG5vdCBhbHJlYWR5IGhlbGQgaXMgcXVldWVkLCBzbyBhIGxhdGUgY29uc3VtZXIgcmVjZWl2ZXMgZWFjaCBvZiB0aGVtIGluIHR1cm5cbiAgICAnbGF0ZXN0Jzogb25seSB0aGUgbW9zdCByZWNlbnRseSBwdXNoZWQgdmFsdWUgaXMgaGVsZCwgc28gYSBsYXRlIGNvbnN1bWVyIHJlY2VpdmVzIGp1c3QgdGhlIGN1cnJlbnQgdmFsdWVcbiovXG5leHBvcnQgdHlwZSBJdGVyYWJsZUJhY2tsb2cgPSAnZGlzdGluY3QnIHwgJ2xhdGVzdCc7XG5cbmNvbnN0IF9pbmZsaWdodCA9IFN5bWJvbCgnaW5mbGlnaHQnKTtcbmNvbnN0IF9xdWV1ZWQgPSBTeW1ib2woJ3F1ZXVlZCcpO1xuZnVuY3Rpb24gaW50ZXJuYWxEZWJvdW5jZVF1ZXVlSXRlcmF0YWJsZUl0ZXJhdG9yPFQ+KHN0b3AgPSAoKSA9PiB7IH0sIGJhY2tsb2c6IEl0ZXJhYmxlQmFja2xvZyA9ICdkaXN0aW5jdCcpIHtcbiAgY29uc3QgcSA9IGludGVybmFsUXVldWVJdGVyYXRhYmxlSXRlcmF0b3I8VD4oc3RvcCkgYXMgUmV0dXJuVHlwZTx0eXBlb2YgaW50ZXJuYWxRdWV1ZUl0ZXJhdGFibGVJdGVyYXRvcjxUPj4gJiB7IFtfaW5mbGlnaHRdOiBTZXQ8VD4sIFtfcXVldWVkXTogU2V0PFQ+IH07XG4gIHFbX2luZmxpZ2h0XSA9IG5ldyBTZXQ8VD4oKTtcbiAgLy8gQW4gaW5kZXggb2YgdGhlIHZhbHVlcyBpbiBxW19pdGVtc10sIHNvIGRlLWR1cGxpY2F0aW9uIGRvZXNuJ3QgbmVlZCB0byBzY2FuIHRoZSBxdWV1ZS5cbiAgLy8gTmFOIGlzIG5ldmVyIGFkZGVkLCBhcyBgTmFOICE9PSBOYU5gLCBzbyBOYU5zIGFyZSBuZXZlciBkZS1kdXBsaWNhdGVkIChhcyB3aXRoIHRoZSBvcmlnaW5hbCBgPT09YCBzY2FuKVxuICBxW19xdWV1ZWRdID0gbmV3IFNldDxUPigpO1xuXG4gIGNvbnN0IG5leHQgPSBxLm5leHQ7XG4gIHEubmV4dCA9IGZ1bmN0aW9uICgpIHtcbiAgICBpZiAocVtfaXRlbXNdPy5sZW5ndGgpXG4gICAgICBxW19xdWV1ZWRdLmRlbGV0ZShxW19pdGVtc11bMF0udmFsdWUpO1xuICAgIHJldHVybiBuZXh0KCk7XG4gIH1cblxuICBxLnB1c2ggPSBmdW5jdGlvbiAodmFsdWU6IFQpIHtcbiAgICBpZiAoIXFbX3BlbmRpbmddKVxuICAgICAgcmV0dXJuIGZhbHNlO1xuXG4gICAgLy8gRGVib3VuY2VcbiAgICBpZiAocVtfaW5mbGlnaHRdLmhhcyh2YWx1ZSkpXG4gICAgICByZXR1cm4gdHJ1ZTtcblxuICAgIGlmIChxW19wZW5kaW5nXS5sZW5ndGgpIHtcbiAgICAgIHFbX2luZmxpZ2h0XS5hZGQodmFsdWUpO1xuICAgICAgY29uc3QgcCA9IHFbX3BlbmRpbmddLnBvcCgpITtcbiAgICAgIHAuZmluYWxseSgoKSA9PiBxW19pbmZsaWdodF0uZGVsZXRlKHZhbHVlKSk7XG4gICAgICBwLnJlc29sdmUoeyBkb25lOiBmYWxzZSwgdmFsdWUgfSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGlmICghcVtfaXRlbXNdKSB7XG4gICAgICAgIGNvbnNvbGUubG9nKCdEaXNjYXJkaW5nIHF1ZXVlIHB1c2ggYXMgdGhlcmUgYXJlIG5vIGNvbnN1bWVycycpO1xuICAgICAgfSBlbHNlIGlmIChiYWNrbG9nID09PSAnbGF0ZXN0Jykge1xuICAgICAgICBxW19pdGVtc10ubGVuZ3RoID0gMDtcbiAgICAgICAgcVtfcXVldWVkXS5jbGVhcigpO1xuICAgICAgICBxW19pdGVtc10ucHVzaCh7IGRvbmU6IGZhbHNlLCB2YWx1ZSB9KTtcbiAgICAgICAgaWYgKHZhbHVlID09PSB2YWx1ZSkgcVtfcXVldWVkXS5hZGQodmFsdWUpO1xuICAgICAgfSBlbHNlIGlmICh2YWx1ZSAhPT0gdmFsdWUgfHwgIXFbX3F1ZXVlZF0uaGFzKHZhbHVlKSkge1xuICAgICAgICBxW19pdGVtc10ucHVzaCh7IGRvbmU6IGZhbHNlLCB2YWx1ZSB9KTtcbiAgICAgICAgaWYgKHZhbHVlID09PSB2YWx1ZSkgcVtfcXVldWVkXS5hZGQodmFsdWUpO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuICByZXR1cm4gcTtcbn1cblxuLy8gUmUtZXhwb3J0IHRvIGhpZGUgdGhlIGludGVybmFsc1xuZXhwb3J0IGNvbnN0IHF1ZXVlSXRlcmF0YWJsZUl0ZXJhdG9yOiA8VD4oc3RvcD86ICgpID0+IHZvaWQpID0+IFF1ZXVlSXRlcmF0YWJsZUl0ZXJhdG9yPFQ+ID0gaW50ZXJuYWxRdWV1ZUl0ZXJhdGFibGVJdGVyYXRvcjtcbmV4cG9ydCBjb25zdCBkZWJvdW5jZVF1ZXVlSXRlcmF0YWJsZUl0ZXJhdG9yOiA8VD4oc3RvcD86ICgpID0+IHZvaWQsIGJhY2tsb2c/OiBJdGVyYWJsZUJhY2tsb2cpID0+IFF1ZXVlSXRlcmF0YWJsZUl0ZXJhdG9yPFQ+ID0gaW50ZXJuYWxEZWJvdW5jZVF1ZXVlSXRlcmF0YWJsZUl0ZXJhdG9yO1xuXG5kZWNsYXJlIGdsb2JhbCB7XG4gIGludGVyZmFjZSBPYmplY3RDb25zdHJ1Y3RvciB7XG4gICAgZGVmaW5lUHJvcGVydGllczxULCBNIGV4dGVuZHMgeyBbSzogc3RyaW5nIHwgc3ltYm9sXTogVHlwZWRQcm9wZXJ0eURlc2NyaXB0b3I8YW55PiB9PihvOiBULCBwcm9wZXJ0aWVzOiBNICYgVGhpc1R5cGU8YW55Pik6IFQgJiB7XG4gICAgICBbSyBpbiBrZXlvZiBNXTogTVtLXSBleHRlbmRzIFR5cGVkUHJvcGVydHlEZXNjcmlwdG9yPGluZmVyIFQ+ID8gVCA6IG5ldmVyXG4gICAgfTtcbiAgfVxufVxuXG4vKiBEZWZpbmUgYSBcIml0ZXJhYmxlIHByb3BlcnR5XCIgb24gYG9iamAuXG4gICBUaGlzIGlzIGEgcHJvcGVydHkgdGhhdCBob2xkcyBhIGJveGVkICh3aXRoaW4gYW4gT2JqZWN0KCkgY2FsbCkgdmFsdWUsIGFuZCBpcyBhbHNvIGFuIEFzeW5jSXRlcmFibGVJdGVyYXRvci4gd2hpY2hcbiAgIHlpZWxkcyB3aGVuIHRoZSBwcm9wZXJ0eSBpcyBzZXQuXG4gICBUaGlzIHJvdXRpbmUgY3JlYXRlcyB0aGUgZ2V0dGVyL3NldHRlciBmb3IgdGhlIHNwZWNpZmllZCBwcm9wZXJ0eSwgYW5kIG1hbmFnZXMgdGhlIGFhc3NvY2lhdGVkIGFzeW5jIGl0ZXJhdG9yLlxuKi9cblxuY29uc3QgX3Byb3hpZWRBc3luY0l0ZXJhdG9yID0gU3ltYm9sKCdfcHJveGllZEFzeW5jSXRlcmF0b3InKTtcbmV4cG9ydCBmdW5jdGlvbiBkZWZpbmVJdGVyYWJsZVByb3BlcnR5PFQgZXh0ZW5kcyBvYmplY3QsIGNvbnN0IE4gZXh0ZW5kcyBzdHJpbmcgfCBzeW1ib2wsIFYgZXh0ZW5kcyBJdGVyYWJsZVByb3BlcnR5VmFsdWU+KG9iajogVCwgbmFtZTogTiwgdjogViwgYmFja2xvZzogSXRlcmFibGVCYWNrbG9nID0gJ2Rpc3RpbmN0Jyk6IFQgJiBJdGVyYWJsZVByb3BlcnRpZXM8eyBbayBpbiBOXTogViB9PiB7XG4gIC8vIFRoZSBxdWV1ZSBvZiBhc3NpZ25lZCB2YWx1ZXMsIGFuZCB0aGUgbXVsdGktY29uc3VtZXIgaXRlcmFibGUgdGhhdCByZWFkcyBpdC4gV2UgZG9uJ3QgY3JlYXRlIHRoZXNlIHVudGlsXG4gIC8vIGEgdmFsdWUgaXMgYXNzaWduZWQgb3IgYSBjb25zdW1lciBzdGFydHMgaXRlcmF0aW5nLiBXaGVuIHRoZSBsYXN0IGNvbnN1bWVyIGxlYXZlcywgYG11bHRpYCBjbG9zZXMgdGhlIHF1ZXVlXG4gIC8vIHRvIHJlbGVhc2UgaXQsIHNvIHdlIGNyZWF0ZSBhIG5ldyBwYWlyIGZvciB0aGUgbmV4dCBhc3NpZ25tZW50IG9yIGNvbnN1bWVyLlxuICBsZXQgcXVldWU6IFF1ZXVlSXRlcmF0YWJsZUl0ZXJhdG9yPFY+IHwgdW5kZWZpbmVkO1xuICBsZXQgY29uc3VtZXJzOiBBc3luY0V4dHJhSXRlcmFibGU8Vj4gfCB1bmRlZmluZWQ7XG4gIGZ1bmN0aW9uIHNvdXJjZSgpIHtcbiAgICBpZiAoIXF1ZXVlIHx8IHF1ZXVlLmxlbmd0aCA8IDAgLyogY2xvc2VkICovKSB7XG4gICAgICBxdWV1ZSA9IGRlYm91bmNlUXVldWVJdGVyYXRhYmxlSXRlcmF0b3I8Vj4odW5kZWZpbmVkLCBiYWNrbG9nKTtcbiAgICAgIGNvbnN1bWVycyA9IHF1ZXVlLm11bHRpKCk7XG4gICAgfVxuICAgIHJldHVybiBjb25zdW1lcnMhO1xuICB9XG4gIGNvbnN0IHB1c2ggPSAodjogVikgPT4gKHNvdXJjZSgpLCBxdWV1ZSEucHVzaCh2KSk7XG5cbiAgLy8gVGhlIGhlbHBlcnMgKG1hcCwgZmlsdGVyLi4uKSBvbmx5IGludm9rZSBbU3ltYm9sLmFzeW5jSXRlcmF0b3JdIHdoZW4gdGhleSBhcmUgdGhlbXNlbHZlcyBpdGVyYXRlZCxcbiAgLy8gc28gbm90aGluZyBpcyBjcmVhdGVkIGJ5IGEgcHJvcGVydHkgdGhhdCBpcyBuZXZlciBjb25zdW1lZFxuICBjb25zdCBleHRyYXMgPSB7IFtTeW1ib2wuYXN5bmNJdGVyYXRvcl0oKSB7IHJldHVybiBzb3VyY2UoKVtTeW1ib2wuYXN5bmNJdGVyYXRvcl0oKSB9IH0gYXMgQXN5bmNFeHRyYUl0ZXJhYmxlPFY+ICYgeyBbSXRlcmFiaWxpdHldPzogJ3NoYWxsb3cnIH07XG4gIGV4dHJhS2V5cy5mb3JFYWNoKChrKSA9PiAvLyBAdHMtaWdub3JlXG4gICAgZXh0cmFzW2tdID0gYXN5bmNFeHRyYXNba10pXG4gIGlmICh0eXBlb2YgdiA9PT0gJ29iamVjdCcgJiYgdiAmJiBJdGVyYWJpbGl0eSBpbiB2ICYmIHZbSXRlcmFiaWxpdHldID09PSAnc2hhbGxvdycpIHtcbiAgICBleHRyYXNbSXRlcmFiaWxpdHldID0gdltJdGVyYWJpbGl0eV07XG4gIH1cblxuICBsZXQgYSA9IGJveCh2LCBleHRyYXMpO1xuICBsZXQgcGlwZWQ6IEFzeW5jSXRlcmFibGU8Vj4gfCB1bmRlZmluZWQgPSB1bmRlZmluZWQ7XG5cbiAgT2JqZWN0LmRlZmluZVByb3BlcnR5KG9iaiwgbmFtZSwge1xuICAgIGdldCgpOiBWIHsgcmV0dXJuIGEgfSxcbiAgICBzZXQodjogViB8IEFzeW5jRXh0cmFJdGVyYWJsZTxWPikge1xuICAgICAgaWYgKHYgIT09IGEpIHtcbiAgICAgICAgaWYgKGlzQXN5bmNJdGVyYWJsZSh2KSkge1xuICAgICAgICAgIC8vIEFzc2lnbmluZyBtdWx0aXBsZSBhc3luYyBpdGVyYXRvcnMgdG8gYSBzaW5nbGUgaXRlcmFibGUgaXMgcHJvYmFibHkgYVxuICAgICAgICAgIC8vIGJhZCBpZGVhIGZyb20gYSByZWFzb25pbmcgcG9pbnQgb2YgdmlldywgYW5kIG11bHRpcGxlIGltcGxlbWVudGF0aW9uc1xuICAgICAgICAgIC8vIGFyZSBwb3NzaWJsZTpcbiAgICAgICAgICAvLyAgKiBtZXJnZT9cbiAgICAgICAgICAvLyAgKiBpZ25vcmUgc3Vic2VxdWVudCBhc3NpZ25tZW50cz9cbiAgICAgICAgICAvLyAgKiB0ZXJtaW5hdGUgdGhlIGZpcnN0IHRoZW4gY29uc3VtZSB0aGUgc2Vjb25kP1xuICAgICAgICAgIC8vIFRoZSBzb2x1dGlvbiBoZXJlIChvbmUgb2YgbWFueSBwb3NzaWJpbGl0aWVzKSBpcyB0aGUgbGV0dGVyOiBvbmx5IHRvIGFsbG93XG4gICAgICAgICAgLy8gbW9zdCByZWNlbnQgYXNzaWdubWVudCB0byB3b3JrLCB0ZXJtaW5hdGluZyBhbnkgcHJlY2VlZGluZyBpdGVyYXRvciB3aGVuIGl0IG5leHRcbiAgICAgICAgICAvLyB5aWVsZHMgYW5kIGZpbmRzIHRoaXMgY29uc3VtZXIgaGFzIGJlZW4gcmUtYXNzaWduZWQuXG5cbiAgICAgICAgICAvLyBJZiB0aGUgaXRlcmF0b3IgaGFzIGJlZW4gcmVhc3NpZ25lZCB3aXRoIG5vIGNoYW5nZSwganVzdCBpZ25vcmUgaXQsIGFzIHdlJ3JlIGFscmVhZHkgY29uc3VtaW5nIGl0XG4gICAgICAgICAgaWYgKHBpcGVkID09PSB2KVxuICAgICAgICAgICAgcmV0dXJuO1xuXG4gICAgICAgICAgcGlwZWQgPSB2IGFzIEFzeW5jSXRlcmFibGU8Vj47XG4gICAgICAgICAgbGV0IHN0YWNrID0gREVCVUcgPyBuZXcgRXJyb3IoKSA6IHVuZGVmaW5lZDtcbiAgICAgICAgICBpZiAoREVCVUcpXG4gICAgICAgICAgICBjb25zb2xlLmluZm8obmV3IEVycm9yKGBJdGVyYWJsZSBcIiR7bmFtZS50b1N0cmluZygpfVwiIGhhcyBiZWVuIGFzc2lnbmVkIHRvIGNvbnN1bWUgYW5vdGhlciBpdGVyYXRvci4gRGlkIHlvdSBtZWFuIHRvIGRlY2xhcmUgaXQ/YCkpO1xuICAgICAgICAgIGNvbnN1bWUuY2FsbCh2IGFzIEFzeW5jSXRlcmFibGU8Vj4sIHkgPT4ge1xuICAgICAgICAgICAgaWYgKHYgIT09IHBpcGVkKSB7XG4gICAgICAgICAgICAgIC8vIFdlJ3JlIGJlaW5nIHBpcGVkIGZyb20gc29tZXRoaW5nIGVsc2UuIFdlIHdhbnQgdG8gc3RvcCB0aGF0IG9uZSBhbmQgZ2V0IHBpcGVkIGZyb20gdGhpcyBvbmVcbiAgICAgICAgICAgICAgdGhyb3cgbmV3IEVycm9yKGBQaXBlZCBpdGVyYWJsZSBcIiR7bmFtZS50b1N0cmluZygpfVwiIGhhcyBiZWVuIHJlcGxhY2VkIGJ5IGFub3RoZXIgaXRlcmF0b3JgLCB7IGNhdXNlOiBzdGFjayB9KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHB1c2goeT8udmFsdWVPZigpIGFzIFYpXG4gICAgICAgICAgfSkuY2F0Y2goZXggPT4gY29uc29sZS5pbmZvKGV4KSlcbiAgICAgICAgICAgIC5maW5hbGx5KCgpID0+ICh2ID09PSBwaXBlZCkgJiYgKHBpcGVkID0gdW5kZWZpbmVkKSk7XG5cbiAgICAgICAgICAvLyBFYXJseSByZXR1cm4gYXMgd2UncmUgZ29pbmcgdG8gcGlwZSB2YWx1ZXMgaW4gbGF0ZXJcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgaWYgKHBpcGVkICYmIERFQlVHKSB7XG4gICAgICAgICAgICBjb25zb2xlLmxvZyhgSXRlcmFibGUgXCIke25hbWUudG9TdHJpbmcoKX1cIiBpcyBhbHJlYWR5IHBpcGVkIGZyb20gYW5vdGhlciBpdGVyYXRvciwgYW5kIG1pZ2h0IGJlIG92ZXJyd2l0dGVuIGxhdGVyYCk7XG4gICAgICAgICAgfVxuICAgICAgICAgIGEgPSBib3godiwgZXh0cmFzKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgcHVzaCh2Py52YWx1ZU9mKCkgYXMgVik7XG4gICAgfSxcbiAgICBlbnVtZXJhYmxlOiB0cnVlXG4gIH0pO1xuICByZXR1cm4gb2JqIGFzIGFueTtcblxuICBmdW5jdGlvbiBib3g8Vj4oYTogViwgcGRzOiBBc3luY0V4dHJhSXRlcmFibGU8Vj4pOiBWICYgQXN5bmNFeHRyYUl0ZXJhYmxlPFY+IHtcbiAgICBpZiAoYSA9PT0gbnVsbCB8fCBhID09PSB1bmRlZmluZWQpIHtcbiAgICAgIHJldHVybiBhc3NpZ25IaWRkZW4oT2JqZWN0LmNyZWF0ZShudWxsLCB7XG4gICAgICAgIHZhbHVlT2Y6IHsgdmFsdWUoKSB7IHJldHVybiBhIH0sIHdyaXRhYmxlOiB0cnVlLCBjb25maWd1cmFibGU6IHRydWUgfSxcbiAgICAgICAgdG9KU09OOiB7IHZhbHVlKCkgeyByZXR1cm4gYSB9LCB3cml0YWJsZTogdHJ1ZSwgY29uZmlndXJhYmxlOiB0cnVlIH1cbiAgICAgIH0pLCBwZHMpO1xuICAgIH1cbiAgICBzd2l0Y2ggKHR5cGVvZiBhKSB7XG4gICAgICBjYXNlICdiaWdpbnQnOlxuICAgICAgY2FzZSAnYm9vbGVhbic6XG4gICAgICBjYXNlICdudW1iZXInOlxuICAgICAgY2FzZSAnc3RyaW5nJzpcbiAgICAgICAgLy8gQm94ZXMgdHlwZXMsIGluY2x1ZGluZyBCaWdJbnRcbiAgICAgICAgcmV0dXJuIGFzc2lnbkhpZGRlbihPYmplY3QoYSksIE9iamVjdC5hc3NpZ24ocGRzLCB7XG4gICAgICAgICAgdG9KU09OKCkgeyByZXR1cm4gYS52YWx1ZU9mKCkgfVxuICAgICAgICB9KSk7XG4gICAgICBjYXNlICdmdW5jdGlvbic6XG4gICAgICBjYXNlICdvYmplY3QnOlxuICAgICAgICAvLyBXZSBib3ggb2JqZWN0cyBieSBjcmVhdGluZyBhIFByb3h5IGZvciB0aGUgb2JqZWN0IHRoYXQgcHVzaGVzIG9uIGdldC9zZXQvZGVsZXRlLCBhbmQgbWFwcyB0aGUgc3VwcGxpZWQgYXN5bmMgaXRlcmF0b3IgdG8gcHVzaCB0aGUgc3BlY2lmaWVkIGtleVxuICAgICAgICAvLyBUaGUgcHJveGllcyBhcmUgcmVjdXJzaXZlLCBzbyB0aGF0IGlmIGFuIG9iamVjdCBjb250YWlucyBvYmplY3RzLCB0aGV5IHRvbyBhcmUgcHJveGllZC4gT2JqZWN0cyBjb250YWluaW5nIHByaW1pdGl2ZXMgcmVtYWluIHByb3hpZWQgdG9cbiAgICAgICAgLy8gaGFuZGxlIHRoZSBnZXQvc2V0L3NlbGV0ZSBpbiBwbGFjZSBvZiB0aGUgdXN1YWwgcHJpbWl0aXZlIGJveGluZyB2aWEgT2JqZWN0KHByaW1pdGl2ZVZhbHVlKVxuICAgICAgICAvLyBAdHMtaWdub3JlXG4gICAgICAgIHJldHVybiBib3hPYmplY3QoYSwgcGRzKTtcblxuICAgIH1cbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdJdGVyYWJsZSBwcm9wZXJ0aWVzIGNhbm5vdCBiZSBvZiB0eXBlIFwiJyArIHR5cGVvZiBhICsgJ1wiJyk7XG4gIH1cblxuICB0eXBlIFdpdGhQYXRoID0geyBbX3Byb3hpZWRBc3luY0l0ZXJhdG9yXTogeyBhOiBWLCBwYXRoOiBzdHJpbmcgfCBudWxsIH0gfTtcbiAgdHlwZSBQb3NzaWJseVdpdGhQYXRoID0gViB8IFdpdGhQYXRoO1xuICBmdW5jdGlvbiBpc1Byb3hpZWRBc3luY0l0ZXJhdG9yKG86IFBvc3NpYmx5V2l0aFBhdGgpOiBvIGlzIFdpdGhQYXRoIHtcbiAgICByZXR1cm4gaXNPYmplY3RMaWtlKG8pICYmIF9wcm94aWVkQXN5bmNJdGVyYXRvciBpbiBvO1xuICB9XG4gIGZ1bmN0aW9uIGRlc3RydWN0dXJlKG86IGFueSwgcGF0aDogc3RyaW5nKSB7XG4gICAgY29uc3QgZmllbGRzID0gcGF0aC5zcGxpdCgnLicpLnNsaWNlKDEpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgZmllbGRzLmxlbmd0aCAmJiAoKG8gPSBvPy5bZmllbGRzW2ldXSkgIT09IHVuZGVmaW5lZCk7IGkrKyk7XG4gICAgcmV0dXJuIG87XG4gIH1cbiAgZnVuY3Rpb24gYm94T2JqZWN0KGE6IFYsIHBkczogQXN5bmNFeHRyYUl0ZXJhYmxlPFBvc3NpYmx5V2l0aFBhdGg+KSB7XG4gICAgbGV0IHdpdGhQYXRoOiBBc3luY0V4dHJhSXRlcmFibGU8V2l0aFBhdGhbdHlwZW9mIF9wcm94aWVkQXN5bmNJdGVyYXRvcl0+O1xuICAgIGxldCB3aXRob3V0UGF0aDogQXN5bmNFeHRyYUl0ZXJhYmxlPFY+O1xuICAgIHJldHVybiBuZXcgUHJveHkoYSBhcyBvYmplY3QsIGhhbmRsZXIoKSkgYXMgViAmIEFzeW5jRXh0cmFJdGVyYWJsZTxWPjtcblxuICAgIGZ1bmN0aW9uIGhhbmRsZXIocGF0aCA9ICcnKTogUHJveHlIYW5kbGVyPG9iamVjdD4ge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgLy8gQSBib3hlZCBvYmplY3QgaGFzIGl0cyBvd24ga2V5cywgYW5kIHRoZSBrZXlzIG9mIGFuIEFzeW5jRXh0cmFJdGVyYWJsZVxuICAgICAgICBoYXModGFyZ2V0LCBrZXkpIHtcbiAgICAgICAgICByZXR1cm4ga2V5ID09PSBfcHJveGllZEFzeW5jSXRlcmF0b3IgfHwga2V5ID09PSBTeW1ib2wudG9QcmltaXRpdmUgfHwga2V5IGluIHRhcmdldCB8fCBrZXkgaW4gcGRzO1xuICAgICAgICB9LFxuICAgICAgICAvLyBXaGVuIGEga2V5IGlzIHNldCBpbiB0aGUgdGFyZ2V0LCBwdXNoIHRoZSBjaGFuZ2VcbiAgICAgICAgc2V0KHRhcmdldCwga2V5LCB2YWx1ZSwgcmVjZWl2ZXIpIHtcbiAgICAgICAgICBpZiAoT2JqZWN0Lmhhc093bihwZHMsIGtleSkpIHtcbiAgICAgICAgICAgIHRocm93IG5ldyBFcnJvcihgQ2Fubm90IHNldCAke25hbWUudG9TdHJpbmcoKX0ke3BhdGh9LiR7a2V5LnRvU3RyaW5nKCl9IGFzIGl0IGlzIHBhcnQgb2YgYXN5bmNJdGVyYXRvcmApO1xuICAgICAgICAgIH1cbiAgICAgICAgICBpZiAoUmVmbGVjdC5nZXQodGFyZ2V0LCBrZXksIHJlY2VpdmVyKSAhPT0gdmFsdWUpIHtcbiAgICAgICAgICAgIHB1c2goeyBbX3Byb3hpZWRBc3luY0l0ZXJhdG9yXTogeyBhLCBwYXRoIH0gfSBhcyBhbnkpO1xuICAgICAgICAgIH1cbiAgICAgICAgICByZXR1cm4gUmVmbGVjdC5zZXQodGFyZ2V0LCBrZXksIHZhbHVlLCByZWNlaXZlcik7XG4gICAgICAgIH0sXG4gICAgICAgIGRlbGV0ZVByb3BlcnR5KHRhcmdldCwga2V5KSB7XG4gICAgICAgICAgaWYgKFJlZmxlY3QuZGVsZXRlUHJvcGVydHkodGFyZ2V0LCBrZXkpKSB7XG4gICAgICAgICAgICBwdXNoKHsgW19wcm94aWVkQXN5bmNJdGVyYXRvcl06IHsgYSwgcGF0aCB9IH0gYXMgYW55KTtcbiAgICAgICAgICAgIHJldHVybiB0cnVlO1xuICAgICAgICAgIH1cbiAgICAgICAgICByZXR1cm4gZmFsc2U7XG4gICAgICAgIH0sXG4gICAgICAgIC8vIFdoZW4gZ2V0dGluZyB0aGUgdmFsdWUgb2YgYSBib3hlZCBvYmplY3QgbWVtYmVyLCBwcmVmZXIgYXN5bmNFeHRyYUl0ZXJhYmxlIG92ZXIgdGFyZ2V0IGtleXNcbiAgICAgICAgZ2V0KHRhcmdldCwga2V5LCByZWNlaXZlcikge1xuICAgICAgICAgIC8vIElmIHRoZSBrZXkgaXMgYW4gYXN5bmNFeHRyYUl0ZXJhYmxlIG1lbWJlciwgY3JlYXRlIHRoZSBtYXBwZWQgcXVldWUgdG8gZ2VuZXJhdGUgaXRcbiAgICAgICAgICBpZiAoT2JqZWN0Lmhhc093bihwZHMsIGtleSkpIHtcbiAgICAgICAgICAgIGlmICghcGF0aC5sZW5ndGgpIHtcbiAgICAgICAgICAgICAgd2l0aG91dFBhdGggPz89IGZpbHRlck1hcChwZHMsIG8gPT4gaXNQcm94aWVkQXN5bmNJdGVyYXRvcihvKSA/IG9bX3Byb3hpZWRBc3luY0l0ZXJhdG9yXS5hIDogbyk7XG4gICAgICAgICAgICAgIHJldHVybiB3aXRob3V0UGF0aFtrZXkgYXMga2V5b2YgdHlwZW9mIHBkc107XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICB3aXRoUGF0aCA/Pz0gZmlsdGVyTWFwKHBkcywgbyA9PiBpc1Byb3hpZWRBc3luY0l0ZXJhdG9yKG8pID8gb1tfcHJveGllZEFzeW5jSXRlcmF0b3JdIDogeyBhOiBvLCBwYXRoOiBudWxsIH0pO1xuXG4gICAgICAgICAgICAgIGxldCBhaSA9IGZpbHRlck1hcCh3aXRoUGF0aCwgKG8sIHApID0+IHtcbiAgICAgICAgICAgICAgICBjb25zdCB2ID0gZGVzdHJ1Y3R1cmUoby5hLCBwYXRoKTtcbiAgICAgICAgICAgICAgICByZXR1cm4gcCAhPT0gdiB8fCBvLnBhdGggPT09IG51bGwgfHwgby5wYXRoLnN0YXJ0c1dpdGgocGF0aCkgPyB2IDogSWdub3JlO1xuICAgICAgICAgICAgICB9LCBJZ25vcmUsIGRlc3RydWN0dXJlKGEsIHBhdGgpKTtcbiAgICAgICAgICAgICAgcmV0dXJuIGFpW2tleSBhcyBrZXlvZiB0eXBlb2YgYWldO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIElmIHRoZSBrZXkgaXMgYSB0YXJnZXQgcHJvcGVydHksIGNyZWF0ZSB0aGUgcHJveHkgdG8gaGFuZGxlIGl0XG4gICAgICAgICAgaWYgKGtleSA9PT0gJ3ZhbHVlT2YnIHx8IChrZXkgPT09ICd0b0pTT04nICYmICEoJ3RvSlNPTicgaW4gdGFyZ2V0KSkpXG4gICAgICAgICAgICByZXR1cm4gKCkgPT4gZGVzdHJ1Y3R1cmUoYSwgcGF0aCk7XG4gICAgICAgICAgaWYgKGtleSA9PT0gU3ltYm9sLnRvUHJpbWl0aXZlKSB7XG4gICAgICAgICAgICAvLyBTcGVjaWFsIGNhc2UsIHNpbmNlIFN5bWJvbC50b1ByaW1pdGl2ZSBpcyBpbiBoYSgpLCB3ZSBuZWVkIHRvIGltcGxlbWVudCBpdFxuICAgICAgICAgICAgcmV0dXJuIGZ1bmN0aW9uIChoaW50PzogJ3N0cmluZycgfCAnbnVtYmVyJyB8ICdkZWZhdWx0Jykge1xuICAgICAgICAgICAgICBpZiAoUmVmbGVjdC5oYXModGFyZ2V0LCBrZXkpKVxuICAgICAgICAgICAgICAgIHJldHVybiBSZWZsZWN0LmdldCh0YXJnZXQsIGtleSwgdGFyZ2V0KS5jYWxsKHRhcmdldCwgaGludCk7XG4gICAgICAgICAgICAgIGlmIChoaW50ID09PSAnc3RyaW5nJykgcmV0dXJuIHRhcmdldC50b1N0cmluZygpO1xuICAgICAgICAgICAgICBpZiAoaGludCA9PT0gJ251bWJlcicpIHJldHVybiBOdW1iZXIodGFyZ2V0KTtcbiAgICAgICAgICAgICAgcmV0dXJuIHRhcmdldC52YWx1ZU9mKCk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICAgIGlmICh0eXBlb2Yga2V5ID09PSAnc3RyaW5nJykge1xuICAgICAgICAgICAgaWYgKCghKGtleSBpbiB0YXJnZXQpIHx8IE9iamVjdC5oYXNPd24odGFyZ2V0LCBrZXkpKSAmJiAhKEl0ZXJhYmlsaXR5IGluIHRhcmdldCAmJiB0YXJnZXRbSXRlcmFiaWxpdHldID09PSAnc2hhbGxvdycpKSB7XG4gICAgICAgICAgICAgIGNvbnN0IGZpZWxkID0gUmVmbGVjdC5nZXQodGFyZ2V0LCBrZXksIHJlY2VpdmVyKTtcbiAgICAgICAgICAgICAgcmV0dXJuICh0eXBlb2YgZmllbGQgPT09ICdmdW5jdGlvbicpIHx8IGlzQXN5bmNJdGVyKGZpZWxkKVxuICAgICAgICAgICAgICAgID8gZmllbGRcbiAgICAgICAgICAgICAgICA6IG5ldyBQcm94eShPYmplY3QoZmllbGQpLCBoYW5kbGVyKHBhdGggKyAnLicgKyBrZXkpKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgICAgLy8gVGhpcyBpcyBhIHN5bWJvbGljIGVudHJ5LCBvciBhIHByb3RvdHlwaWNhbCB2YWx1ZSAoc2luY2UgaXQncyBpbiB0aGUgdGFyZ2V0LCBidXQgbm90IGEgdGFyZ2V0IHByb3BlcnR5KVxuICAgICAgICAgIHJldHVybiBSZWZsZWN0LmdldCh0YXJnZXQsIGtleSwgcmVjZWl2ZXIpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG59XG5cbi8qXG4gIEV4dGVuc2lvbnMgdG8gdGhlIEFzeW5jSXRlcmFibGU6XG4qL1xuLy9jb25zdCBmb3JldmVyID0gbmV3IFByb21pc2U8YW55PigoKSA9PiB7IH0pO1xuXG4vKiBNZXJnZSBhc3luY0l0ZXJhYmxlcyBpbnRvIGEgc2luZ2xlIGFzeW5jSXRlcmFibGUgKi9cblxuLyogVFMgaGFjayB0byBleHBvc2UgdGhlIHJldHVybiBBc3luY0dlbmVyYXRvciBhIGdlbmVyYXRvciBvZiB0aGUgdW5pb24gb2YgdGhlIG1lcmdlZCB0eXBlcyAqL1xudHlwZSBDb2xsYXBzZUl0ZXJhYmxlVHlwZTxUPiA9IFRbXSBleHRlbmRzIFBhcnRpYWw8QXN5bmNJdGVyYWJsZTxpbmZlciBVPj5bXSA/IFUgOiBuZXZlcjtcbnR5cGUgQ29sbGFwc2VJdGVyYWJsZVR5cGVzPFQ+ID0gQXN5bmNJdGVyYWJsZTxDb2xsYXBzZUl0ZXJhYmxlVHlwZTxUPj47XG5cbi8qIEEga2V5ZWQgc2V0IG9mIHByb21pc2VzLCBmcm9tIHdoaWNoIHRoZSBuZXh0IHNldHRsZWQgZW50cnkgY2FuIGJlIHRha2VuLiBJdCByZXBsYWNlcyByZXBlYXRlZGx5IGNhbGxpbmdcbiAgYFByb21pc2UucmFjZShtYXAudmFsdWVzKCkpYCwgd2hpY2ggYXR0YWNoZXMgYSBuZXcgcmVhY3Rpb24gdG8gZXZlcnkgcGVuZGluZyBwcm9taXNlIG9uIGV2ZXJ5IGNhbGwsIHNvXG4gIGEgcHJvbWlzZSB0aGF0IHN0YXlzIHBlbmRpbmcgd2hpbGUgb3RoZXJzIHNldHRsZSBhY2N1bXVsYXRlcyByZWFjdGlvbnMgKGFuZCBtZW1vcnkpIHdpdGhvdXQgbGltaXQuXG4gIEhlcmUgZWFjaCBwcm9taXNlIGhhcyBleGFjdGx5IG9uZSByZWFjdGlvbi4gRW50cmllcyBzZXR0bGUgaW4gdGhlIG9yZGVyIHRoZXkgc2V0dGxlZCwgYW5kIGFuIGVudHJ5XG4gIHRoYXQgaXMgZGVsZXRlZCBvciByZXBsYWNlZCBiZWZvcmUgaXQgaXMgdGFrZW4gaXMgbmV2ZXIgcmV0dXJuZWQuXG4qL1xuZnVuY3Rpb24gc2V0dGxlZFF1ZXVlPEssIFQ+KCkge1xuICBjb25zdCBwZW5kaW5nID0gbmV3IE1hcDxLLCBQcm9taXNlTGlrZTxUPj4oKTtcbiAgY29uc3Qgc2V0dGxlZDogeyBrZXk6IEssIHByb21pc2U6IFByb21pc2VMaWtlPFQ+LCBvazogYm9vbGVhbiwgdmFsdWU6IGFueSB9W10gPSBbXTtcbiAgbGV0IHdha2U6IERlZmVycmVkUHJvbWlzZTx2b2lkPiB8IHVuZGVmaW5lZDtcblxuICBmdW5jdGlvbiBzZXR0bGUoa2V5OiBLLCBwcm9taXNlOiBQcm9taXNlTGlrZTxUPiwgb2s6IGJvb2xlYW4sIHZhbHVlOiBhbnkpIHtcbiAgICBpZiAocGVuZGluZy5nZXQoa2V5KSA9PT0gcHJvbWlzZSkge1xuICAgICAgc2V0dGxlZC5wdXNoKHsga2V5LCBwcm9taXNlLCBvaywgdmFsdWUgfSk7XG4gICAgICBjb25zdCB3ID0gd2FrZTtcbiAgICAgIHdha2UgPSB1bmRlZmluZWQ7XG4gICAgICB3Py5yZXNvbHZlKCk7XG4gICAgfVxuICB9XG5cbiAgLy8gUmVzb2x2ZSB3aXRoIHRoZSBuZXh0IGVudHJ5IHRvIHNldHRsZSwgb3IgcmVqZWN0IGlmIGl0IHJlamVjdGVkLCBhcyBQcm9taXNlLnJhY2UoKSB3b3VsZFxuICBmdW5jdGlvbiBuZXh0KCk6IFByb21pc2U8eyBrZXk6IEssIHZhbHVlOiBUIH0+IHtcbiAgICB3aGlsZSAoc2V0dGxlZC5sZW5ndGgpIHtcbiAgICAgIGNvbnN0IHMgPSBzZXR0bGVkLnNoaWZ0KCkhO1xuICAgICAgaWYgKHBlbmRpbmcuZ2V0KHMua2V5KSA9PT0gcy5wcm9taXNlKVxuICAgICAgICByZXR1cm4gcy5vayA/IFByb21pc2UucmVzb2x2ZSh7IGtleTogcy5rZXksIHZhbHVlOiBzLnZhbHVlIH0pIDogUHJvbWlzZS5yZWplY3Qocy52YWx1ZSk7XG4gICAgfVxuICAgIHdha2UgPz89IGRlZmVycmVkPHZvaWQ+KCk7XG4gICAgcmV0dXJuIHdha2UudGhlbihuZXh0KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgbmV4dCxcbiAgICBnZXQgc2l6ZSgpIHsgcmV0dXJuIHBlbmRpbmcuc2l6ZSB9LFxuICAgIGhhcyhrZXk6IEspIHsgcmV0dXJuIHBlbmRpbmcuaGFzKGtleSkgfSxcbiAgICBkZWxldGUoa2V5OiBLKSB7IHJldHVybiBwZW5kaW5nLmRlbGV0ZShrZXkpIH0sXG4gICAgc2V0KGtleTogSywgcHJvbWlzZTogUHJvbWlzZUxpa2U8VD4pIHtcbiAgICAgIHBlbmRpbmcuc2V0KGtleSwgcHJvbWlzZSk7XG4gICAgICBwcm9taXNlLnRoZW4odiA9PiBzZXR0bGUoa2V5LCBwcm9taXNlLCB0cnVlLCB2KSwgeCA9PiBzZXR0bGUoa2V5LCBwcm9taXNlLCBmYWxzZSwgeCkpO1xuICAgIH1cbiAgfVxufVxuXG5leHBvcnQgY29uc3QgbWVyZ2UgPSA8QSBleHRlbmRzIFBhcnRpYWw8QXN5bmNJdGVyYWJsZTxUWWllbGQ+IHwgQXN5bmNJdGVyYXRvcjxUWWllbGQsIFRSZXR1cm4sIFROZXh0Pj5bXSwgVFlpZWxkLCBUUmV0dXJuLCBUTmV4dD4oLi4uYWk6IEEpID0+IHtcbiAgY29uc3QgaXQgPSBuZXcgTWFwPG51bWJlciwgKHVuZGVmaW5lZCB8IEFzeW5jSXRlcmF0b3I8YW55Pik+KCk7XG4gIGNvbnN0IHByb21pc2VzID0gc2V0dGxlZFF1ZXVlPG51bWJlciwgSXRlcmF0b3JSZXN1bHQ8YW55Pj4oKTtcblxuICBsZXQgaW5pdCA9ICgpID0+IHtcbiAgICBpbml0ID0gKCkgPT4geyB9XG4gICAgZm9yIChsZXQgbiA9IDA7IG4gPCBhaS5sZW5ndGg7IG4rKykge1xuICAgICAgY29uc3QgYSA9IGFpW25dIGFzIEFzeW5jSXRlcmFibGU8VFlpZWxkPiB8IEFzeW5jSXRlcmF0b3I8VFlpZWxkLCBUUmV0dXJuLCBUTmV4dD47XG4gICAgICBjb25zdCBpdGVyID0gU3ltYm9sLmFzeW5jSXRlcmF0b3IgaW4gYSA/IGFbU3ltYm9sLmFzeW5jSXRlcmF0b3JdKCkgOiBhIGFzIEFzeW5jSXRlcmF0b3I8YW55PjtcbiAgICAgIGl0LnNldChuLCBpdGVyKTtcbiAgICAgIHByb21pc2VzLnNldChuLCBpdGVyLm5leHQoKSk7XG4gICAgfVxuICB9XG5cbiAgY29uc3QgcmVzdWx0czogKFRZaWVsZCB8IFRSZXR1cm4pW10gPSBuZXcgQXJyYXkoYWkubGVuZ3RoKTtcblxuICBjb25zdCBtZXJnZWQ6IEFzeW5jSXRlcmFibGU8QVtudW1iZXJdPiA9IHtcbiAgICBbU3ltYm9sLmFzeW5jSXRlcmF0b3JdKCkge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgX19wcm90b19fOiBtZXJnZWQsXG4gICAgICAgIG5leHQoKSB7XG4gICAgICAgICAgaW5pdCgpO1xuICAgICAgICAgIHJldHVybiBwcm9taXNlcy5zaXplXG4gICAgICAgICAgICA/IHByb21pc2VzLm5leHQoKS50aGVuKCh7IGtleSwgdmFsdWU6IHJlc3VsdCB9KSA9PiB7XG4gICAgICAgICAgICAgIGlmIChyZXN1bHQuZG9uZSkge1xuICAgICAgICAgICAgICAgIHByb21pc2VzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgICAgIGl0LmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgICAgIHJlc3VsdHNba2V5XSA9IHJlc3VsdC52YWx1ZTtcbiAgICAgICAgICAgICAgICByZXR1cm4gdGhpcy5uZXh0KCk7XG4gICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgcHJvbWlzZXMuc2V0KGtleSxcbiAgICAgICAgICAgICAgICAgIGl0LmhhcyhrZXkpXG4gICAgICAgICAgICAgICAgICAgID8gUHJvbWlzZS5yZXNvbHZlKGl0LmdldChrZXkpIS5uZXh0KCkpLmNhdGNoKGV4ID0+ICh7IGRvbmU6IHRydWUsIHZhbHVlOiBleCB9KSlcbiAgICAgICAgICAgICAgICAgICAgOiBQcm9taXNlLnJlc29sdmUoeyBkb25lOiB0cnVlLCB2YWx1ZTogdW5kZWZpbmVkIH0pKVxuICAgICAgICAgICAgICAgIHJldHVybiByZXN1bHQ7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH0pLmNhdGNoKGV4ID0+IHtcbiAgICAgICAgICAgICAgLy8gYGV4YCBpcyB0aGUgdW5kZXJseWluZyBhc3luYyBpdGVyYXRpb24gZXhjZXB0aW9uXG4gICAgICAgICAgICAgIHJldHVybiB0aGlzLnRocm93IShleCkgLy8gPz8gUHJvbWlzZS5yZWplY3QoeyBkb25lOiB0cnVlIGFzIGNvbnN0LCB2YWx1ZTogbmV3IEVycm9yKFwiSXRlcmF0b3IgbWVyZ2UgZXhjZXB0aW9uXCIpIH0pO1xuICAgICAgICAgICAgfSlcbiAgICAgICAgICAgIDogUHJvbWlzZS5yZXNvbHZlKHsgZG9uZTogdHJ1ZSBhcyBjb25zdCwgdmFsdWU6IHJlc3VsdHMgfSk7XG4gICAgICAgIH0sXG4gICAgICAgIGFzeW5jIHJldHVybihyKSB7XG4gICAgICAgICAgZm9yIChjb25zdCBrZXkgb2YgaXQua2V5cygpKSB7XG4gICAgICAgICAgICBpZiAocHJvbWlzZXMuaGFzKGtleSkpIHtcbiAgICAgICAgICAgICAgcHJvbWlzZXMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICAgIHJlc3VsdHNba2V5XSA9IGF3YWl0IGl0LmdldChrZXkpPy5yZXR1cm4/Lih7IGRvbmU6IHRydWUsIHZhbHVlOiByIH0pLnRoZW4odiA9PiB2LnZhbHVlLCBleCA9PiBleCk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICAgIHJldHVybiB7IGRvbmU6IHRydWUsIHZhbHVlOiByZXN1bHRzIH07XG4gICAgICAgIH0sXG4gICAgICAgIGFzeW5jIHRocm93KGV4OiBhbnkpIHtcbiAgICAgICAgICBmb3IgKGNvbnN0IGtleSBvZiBpdC5rZXlzKCkpIHtcbiAgICAgICAgICAgIGlmIChwcm9taXNlcy5oYXMoa2V5KSkge1xuICAgICAgICAgICAgICBwcm9taXNlcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgICAgcmVzdWx0c1trZXldID0gYXdhaXQgaXQuZ2V0KGtleSk/LnRocm93Py4oZXgpLnRoZW4odiA9PiB2LnZhbHVlLCBleCA9PiBleCk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICAgIC8vIEJlY2F1c2Ugd2UndmUgcGFzc2VkIHRoZSBleGNlcHRpb24gb24gdG8gYWxsIHRoZSBzb3VyY2VzLCB3ZSdyZSBub3cgZG9uZVxuICAgICAgICAgIHJldHVybiB7IGRvbmU6IHRydWUsIHZhbHVlOiByZXN1bHRzIH07XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH07XG4gIHJldHVybiB3aXRoSGVscGVycyhtZXJnZWQgYXMgdW5rbm93biBhcyBDb2xsYXBzZUl0ZXJhYmxlVHlwZXM8QVtudW1iZXJdPik7XG59XG5cbnR5cGUgQ29tYmluZWRJdGVyYWJsZSA9IHsgW2s6IHN0cmluZyB8IG51bWJlciB8IHN5bWJvbF06IFBhcnRpYWxJdGVyYWJsZSB9O1xudHlwZSBDb21iaW5lZEl0ZXJhYmxlVHlwZTxTIGV4dGVuZHMgQ29tYmluZWRJdGVyYWJsZT4gPSB7XG4gIFtLIGluIGtleW9mIFNdPzogU1tLXSBleHRlbmRzIFBhcnRpYWxJdGVyYWJsZTxpbmZlciBUPiA/IFQgOiBuZXZlclxufTtcbnR5cGUgUmVxdWlyZWRDb21iaW5lZEl0ZXJhYmxlUmVzdWx0PFMgZXh0ZW5kcyBDb21iaW5lZEl0ZXJhYmxlPiA9IEFzeW5jRXh0cmFJdGVyYWJsZTx7XG4gIFtLIGluIGtleW9mIFNdOiBTW0tdIGV4dGVuZHMgUGFydGlhbEl0ZXJhYmxlPGluZmVyIFQ+ID8gVCA6IG5ldmVyXG59PjtcbnR5cGUgUGFydGlhbENvbWJpbmVkSXRlcmFibGVSZXN1bHQ8UyBleHRlbmRzIENvbWJpbmVkSXRlcmFibGU+ID0gQXN5bmNFeHRyYUl0ZXJhYmxlPHtcbiAgW0sgaW4ga2V5b2YgU10/OiBTW0tdIGV4dGVuZHMgUGFydGlhbEl0ZXJhYmxlPGluZmVyIFQ+ID8gVCA6IG5ldmVyXG59PjtcbmV4cG9ydCBpbnRlcmZhY2UgQ29tYmluZU9wdGlvbnM8UyBleHRlbmRzIENvbWJpbmVkSXRlcmFibGU+IHtcbiAgaWdub3JlUGFydGlhbD86IGJvb2xlYW47IC8vIFNldCB0byBhdm9pZCB5aWVsZGluZyBpZiBzb21lIHNvdXJjZXMgYXJlIGFic2VudFxuICBpbml0aWFsbHk/OiBDb21iaW5lZEl0ZXJhYmxlVHlwZTxTPjsgLy8gb3B0aW9uYWwgaW5pdGlhbCB2YWx1ZXMgZm9yIGluZGl2aWR1YWwgZmllbGRzXG59XG50eXBlIENvbWJpbmVkSXRlcmFibGVSZXN1bHQ8UyBleHRlbmRzIENvbWJpbmVkSXRlcmFibGUsIE8gZXh0ZW5kcyBDb21iaW5lT3B0aW9uczxTPj4gPSB0cnVlIGV4dGVuZHMgT1snaWdub3JlUGFydGlhbCddID8gUmVxdWlyZWRDb21iaW5lZEl0ZXJhYmxlUmVzdWx0PFM+IDogUGFydGlhbENvbWJpbmVkSXRlcmFibGVSZXN1bHQ8Uz5cblxuZXhwb3J0IGNvbnN0IGNvbWJpbmUgPSA8UyBleHRlbmRzIENvbWJpbmVkSXRlcmFibGUsIE8gZXh0ZW5kcyBDb21iaW5lT3B0aW9uczxTPj4oc3JjOiBTLCBvcHRzID0ge30gYXMgTyk6IENvbWJpbmVkSXRlcmFibGVSZXN1bHQ8UyxPPiA9PiB7XG4gIGNvbnN0IGFjY3VtdWxhdGVkOiBDb21iaW5lZEl0ZXJhYmxlVHlwZTxTPiA9IG9wdHMuaW5pdGlhbGx5ID8gb3B0cy5pbml0aWFsbHkgOiB7fTtcbiAgY29uc3Qgc2kgPSBuZXcgTWFwPHN0cmluZyB8IG51bWJlciB8IHN5bWJvbCwgQXN5bmNJdGVyYXRvcjxhbnk+PigpO1xuICBsZXQgcGM6IFJldHVyblR5cGU8dHlwZW9mIHNldHRsZWRRdWV1ZTxzdHJpbmcgfCBudW1iZXIgfCBzeW1ib2wsIEl0ZXJhdG9yUmVzdWx0PGFueT4+PjsgLy8gSW5pdGlhbGl6ZWQgbGF6aWx5XG4gIGNvbnN0IGNpID0ge1xuICAgIFtTeW1ib2wuYXN5bmNJdGVyYXRvcl0oKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBfX3Byb3RvX186IGNpLFxuICAgICAgICBuZXh0KCk6IFByb21pc2U8SXRlcmF0b3JSZXN1bHQ8Q29tYmluZWRJdGVyYWJsZVR5cGU8Uz4+PiB7XG4gICAgICAgICAgaWYgKHBjID09PSB1bmRlZmluZWQpIHtcbiAgICAgICAgICAgIHBjID0gc2V0dGxlZFF1ZXVlKCk7XG4gICAgICAgICAgICBmb3IgKGNvbnN0IFtrLCBzaXRdIG9mIE9iamVjdC5lbnRyaWVzKHNyYykpIHtcbiAgICAgICAgICAgICAgY29uc3Qgc291cmNlID0gc2l0W1N5bWJvbC5hc3luY0l0ZXJhdG9yXSEoKTtcbiAgICAgICAgICAgICAgc2kuc2V0KGssIHNvdXJjZSk7XG4gICAgICAgICAgICAgIHBjLnNldChrLCBzb3VyY2UubmV4dCgpKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICByZXR1cm4gKGZ1bmN0aW9uIHN0ZXAoKTogUHJvbWlzZTxJdGVyYXRvclJlc3VsdDxDb21iaW5lZEl0ZXJhYmxlVHlwZTxTPj4+IHtcbiAgICAgICAgICAgIHJldHVybiBwYy5uZXh0KCkudGhlbigoeyBrZXk6IGssIHZhbHVlOiBpciB9KSA9PiB7XG4gICAgICAgICAgICAgIGlmIChpci5kb25lKSB7XG4gICAgICAgICAgICAgICAgcGMuZGVsZXRlKGspO1xuICAgICAgICAgICAgICAgIHNpLmRlbGV0ZShrKTtcbiAgICAgICAgICAgICAgICBpZiAoIXBjLnNpemUpXG4gICAgICAgICAgICAgICAgICByZXR1cm4geyBkb25lOiB0cnVlLCB2YWx1ZTogdW5kZWZpbmVkIH07XG4gICAgICAgICAgICAgICAgcmV0dXJuIHN0ZXAoKTtcbiAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICBhY2N1bXVsYXRlZFtrIGFzIGtleW9mIHR5cGVvZiBhY2N1bXVsYXRlZF0gPSBpci52YWx1ZTtcbiAgICAgICAgICAgICAgICBwYy5zZXQoaywgc2kuZ2V0KGspIS5uZXh0KCkpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgIGlmIChvcHRzLmlnbm9yZVBhcnRpYWwpIHtcbiAgICAgICAgICAgICAgICBpZiAoT2JqZWN0LmtleXMoYWNjdW11bGF0ZWQpLmxlbmd0aCA8IE9iamVjdC5rZXlzKHNyYykubGVuZ3RoKVxuICAgICAgICAgICAgICAgICAgcmV0dXJuIHN0ZXAoKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICByZXR1cm4geyBkb25lOiBmYWxzZSwgdmFsdWU6IGFjY3VtdWxhdGVkIH07XG4gICAgICAgICAgICB9KVxuICAgICAgICAgIH0pKCk7XG4gICAgICAgIH0sXG4gICAgICAgIHJldHVybih2PzogYW55KSB7XG4gICAgICAgICAgZm9yIChjb25zdCBhaSBvZiBzaS52YWx1ZXMoKSkge1xuICAgICAgICAgICAgYWkucmV0dXJuPy4odilcbiAgICAgICAgICB9O1xuICAgICAgICAgIHJldHVybiBQcm9taXNlLnJlc29sdmUoeyBkb25lOiB0cnVlLCB2YWx1ZTogdiB9KTtcbiAgICAgICAgfSxcbiAgICAgICAgdGhyb3coZXg6IGFueSkge1xuICAgICAgICAgIGZvciAoY29uc3QgYWkgb2Ygc2kudmFsdWVzKCkpXG4gICAgICAgICAgICBhaS50aHJvdz8uKGV4KVxuICAgICAgICAgIHJldHVybiBQcm9taXNlLnJlc29sdmUoeyBkb25lOiB0cnVlLCB2YWx1ZTogZXggfSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH07XG4gIHJldHVybiB3aXRoSGVscGVycyhjaSk7XG59XG5cblxuLyogQnkgZGVmYXVsdCwgdGhlIGhlbHBlcnMgYXJlIGFkZGVkIHRvIGVhY2ggYXN5bmMgaXRlcmFibGUgdGhlIGxpYnJhcnkgY3JlYXRlcyBhcyBvd24sIG5vbi1lbnVtZXJhYmxlXG4gIHByb3BlcnRpZXMsIGV4YWN0bHkgYXMgYGl0ZXJhYmxlSGVscGVycygpYCBkb2VzIGZvciBhbnkgb3RoZXIgb2JqZWN0LiBDYWxsaW5nIGBpbmhlcml0SGVscGVycyh0cnVlKWAgbWFrZXNcbiAgdGhlIGl0ZXJhYmxlcyBzdWJzZXF1ZW50bHkgY3JlYXRlZCBieSB0aGUgbGlicmFyeSAoYnkgdGhlIGhlbHBlcnMsIG1lcmdlLCBjb21iaW5lIGFuZCB0aGUgcXVldWVzKSBpbmhlcml0XG4gIHRoZSBoZWxwZXJzIGZyb20gYSBzaGFyZWQgcHJvdG90eXBlIGluc3RlYWQuIFRoaXMgaXMgcXVpY2tlciB0byBjcmVhdGUsIGJ1dCBpcyB2aXNpYmxlIHRvIGNvZGUgdGhhdCBpbnNwZWN0c1xuICBvYmplY3RzIChlZy4gYE9iamVjdC5nZXRPd25Qcm9wZXJ0eU5hbWVzKClgLCBgT2JqZWN0Lmhhc093bigpYCwgYE9iamVjdC5nZXRQcm90b3R5cGVPZigpYCkuXG4gIGBpdGVyYWJsZUhlbHBlcnMoKWAgYWx3YXlzIGFkZHMgb3duIHByb3BlcnRpZXMsIHNvIGl0IGNhbiBzdGlsbCBhdWdtZW50IGFueSBvYmplY3QgdGhhdCBpbXBsZW1lbnRzIHRoZVxuICBBc3luY0l0ZXJhYmxlIGludGVyZmFjZS4gQm94ZWQgdmFsdWVzIG9mIGl0ZXJhYmxlIHByb3BlcnRpZXMgYXJlIHVuYWZmZWN0ZWQ6IGdpdmluZyBlYWNoIHByb3BlcnR5IGl0cyBvd25cbiAgcHJvdG90eXBlIG1hZGUgcmVhZGluZyB0aGVtICh0aGUgbW9zdCBmcmVxdWVudCBvcGVyYXRpb24pIHVwIHRvIDIuN3ggc2xvd2VyIGluIFY4LlxuKi9cbmxldCBoZWxwZXJzSW5oZXJpdGVkID0gZmFsc2U7XG5sZXQgaGVscGVyc1Byb3RvdHlwZTogQXN5bmNJdGVyYWJsZUhlbHBlcnMgfCB1bmRlZmluZWQ7XG5leHBvcnQgZnVuY3Rpb24gaW5oZXJpdEhlbHBlcnMoaW5oZXJpdDogYm9vbGVhbikge1xuICBoZWxwZXJzSW5oZXJpdGVkID0gaW5oZXJpdDtcbn1cblxuLy8gQXR0YWNoIHRoZSBoZWxwZXJzIHRvIGFuIEFzeW5jSXRlcmFibGUgY3JlYXRlZCBieSB0aGlzIGxpYnJhcnlcbmZ1bmN0aW9uIHdpdGhIZWxwZXJzPEEgZXh0ZW5kcyBBc3luY0l0ZXJhYmxlPGFueT4+KGFpOiBBKTogQSAmIEFzeW5jRXh0cmFJdGVyYWJsZTxBIGV4dGVuZHMgQXN5bmNJdGVyYWJsZTxpbmZlciBUPiA/IFQgOiB1bmtub3duPiB7XG4gIGlmICghaGVscGVyc0luaGVyaXRlZClcbiAgICByZXR1cm4gaXRlcmFibGVIZWxwZXJzKGFpKTtcblxuICBjb25zdCBwcm90byA9IGhlbHBlcnNQcm90b3R5cGUgPz89IGFzc2lnbkhpZGRlbihPYmplY3QuY3JlYXRlKE9iamVjdC5wcm90b3R5cGUpLCBhc3luY0V4dHJhcyk7XG4gIE9iamVjdC5zZXRQcm90b3R5cGVPZihhaSwgcHJvdG8pO1xuICBpZiAoREVCVUcgJiYgIShpdGVyYXRvckNhbGxTaXRlIGluIGFpKSkgT2JqZWN0LmRlZmluZVByb3BlcnR5KGFpLCBpdGVyYXRvckNhbGxTaXRlLCB7IHZhbHVlOiBuZXcgRXJyb3IoKS5zdGFjayB9KTtcbiAgcmV0dXJuIGFpIGFzIEEgZXh0ZW5kcyBBc3luY0l0ZXJhYmxlPGluZmVyIFQ+ID8gQXN5bmNFeHRyYUl0ZXJhYmxlPFQ+ICYgQSA6IG5ldmVyO1xufVxuXG5mdW5jdGlvbiBpc0V4dHJhSXRlcmFibGU8VD4oaTogYW55KTogaSBpcyBBc3luY0V4dHJhSXRlcmFibGU8VD4ge1xuICByZXR1cm4gaXNBc3luY0l0ZXJhYmxlKGkpXG4gICAgJiYgZXh0cmFLZXlzLmV2ZXJ5KGsgPT4gKGsgaW4gaSkgJiYgKGkgYXMgYW55KVtrXSA9PT0gYXN5bmNFeHRyYXNba10pO1xufVxuXG4vLyBBdHRhY2ggdGhlIHByZS1kZWZpbmVkIGhlbHBlcnMgb250byBhbiBBc3luY0l0ZXJhYmxlIGFuZCByZXR1cm4gdGhlIG1vZGlmaWVkIG9iamVjdCBjb3JyZWN0bHkgdHlwZWRcbmV4cG9ydCBmdW5jdGlvbiBpdGVyYWJsZUhlbHBlcnM8QSBleHRlbmRzIEFzeW5jSXRlcmFibGU8YW55Pj4oYWk6IEEpOiBBICYgQXN5bmNFeHRyYUl0ZXJhYmxlPEEgZXh0ZW5kcyBBc3luY0l0ZXJhYmxlPGluZmVyIFQ+ID8gVCA6IHVua25vd24+IHtcbiAgaWYgKCFpc0V4dHJhSXRlcmFibGUoYWkpKSB7XG4gICAgYXNzaWduSGlkZGVuKGFpLCBhc3luY0V4dHJhcyk7XG4gIH1cbiAgcmV0dXJuIGFpIGFzIEEgZXh0ZW5kcyBBc3luY0l0ZXJhYmxlPGluZmVyIFQ+ID8gQXN5bmNFeHRyYUl0ZXJhYmxlPFQ+ICYgQSA6IG5ldmVyXG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZW5lcmF0b3JIZWxwZXJzPEcgZXh0ZW5kcyAoLi4uYXJnczogYW55W10pID0+IFIsIFIgZXh0ZW5kcyBBc3luY0dlbmVyYXRvcj4oZzogRykge1xuICByZXR1cm4gZnVuY3Rpb24gKC4uLmFyZ3M6IFBhcmFtZXRlcnM8Rz4pOiBSZXR1cm5UeXBlPEc+IHtcbiAgICBjb25zdCBhaSA9IGcoLi4uYXJncyk7XG4gICAgcmV0dXJuIGl0ZXJhYmxlSGVscGVycyhhaSkgYXMgUmV0dXJuVHlwZTxHPjtcbiAgfSBhcyAoLi4uYXJnczogUGFyYW1ldGVyczxHPikgPT4gUmV0dXJuVHlwZTxHPiAmIEFzeW5jRXh0cmFJdGVyYWJsZTxSZXR1cm5UeXBlPEc+IGV4dGVuZHMgQXN5bmNHZW5lcmF0b3I8aW5mZXIgVD4gPyBUIDogdW5rbm93bj5cbn1cblxuLyogQXN5bmNJdGVyYWJsZSBoZWxwZXJzLCB3aGljaCBjYW4gYmUgYXR0YWNoZWQgdG8gYW4gQXN5bmNJdGVyYXRvciB3aXRoIGBpdGVyYWJsZUhlbHBlcnMoYWkpYCwgYW5kIGludm9rZWQgZGlyZWN0bHkgZm9yIGZvcmVpZ24gYXN5bmNJdGVyYXRvcnMgKi9cblxuLyogdHlwZXMgdGhhdCBhY2NlcHQgUGFydGlhbHMgYXMgcG90ZW50aWFsbHUgYXN5bmMgaXRlcmF0b3JzLCBzaW5jZSB3ZSBwZXJtaXQgdGhpcyBJTiBUWVBJTkcgc29cbiAgaXRlcmFibGUgcHJvcGVydGllcyBkb24ndCBjb21wbGFpbiBvbiBldmVyeSBhY2Nlc3MgYXMgdGhleSBhcmUgZGVjbGFyZWQgYXMgViAmIFBhcnRpYWw8QXN5bmNJdGVyYWJsZTxWPj5cbiAgZHVlIHRvIHRoZSBzZXR0ZXJzIGFuZCBnZXR0ZXJzIGhhdmluZyBkaWZmZXJlbnQgdHlwZXMsIGJ1dCB1bmRlY2xhcmFibGUgaW4gVFMgZHVlIHRvIHN5bnRheCBsaW1pdGF0aW9ucyAqL1xudHlwZSBIZWxwZXJBc3luY0l0ZXJhYmxlPFEgZXh0ZW5kcyBQYXJ0aWFsPEFzeW5jSXRlcmFibGU8YW55Pj4+ID0gSGVscGVyQXN5bmNJdGVyYXRvcjxSZXF1aXJlZDxRPlt0eXBlb2YgU3ltYm9sLmFzeW5jSXRlcmF0b3JdPjtcbnR5cGUgSGVscGVyQXN5bmNJdGVyYXRvcjxGPiA9XG4gIEYgZXh0ZW5kcyAoKSA9PiBBc3luY0l0ZXJhdG9yPGluZmVyIFQ+XG4gID8gVCA6IG5ldmVyO1xuXG5hc3luYyBmdW5jdGlvbiBjb25zdW1lPFUgZXh0ZW5kcyBQYXJ0aWFsPEFzeW5jSXRlcmFibGU8YW55Pj4+KHRoaXM6IFUsIGY/OiAodTogSGVscGVyQXN5bmNJdGVyYWJsZTxVPikgPT4gdm9pZCB8IFByb21pc2VMaWtlPHZvaWQ+KTogUHJvbWlzZTx2b2lkPiB7XG4gIGxldCBsYXN0OiB1bmRlZmluZWQgfCB2b2lkIHwgUHJvbWlzZUxpa2U8dm9pZD4gPSB1bmRlZmluZWQ7XG4gIGZvciBhd2FpdCAoY29uc3QgdSBvZiB0aGlzIGFzIEFzeW5jSXRlcmFibGU8SGVscGVyQXN5bmNJdGVyYWJsZTxVPj4pIHtcbiAgICBsYXN0ID0gZj8uKHUpO1xuICB9XG4gIGF3YWl0IGxhc3Q7XG59XG5cbi8qIEEgZ2VuZXJhbCBmaWx0ZXIgJiBtYXBwZXIgdGhhdCBjYW4gaGFuZGxlIGV4Y2VwdGlvbnMgJiByZXR1cm5zICovXG5leHBvcnQgY29uc3QgSWdub3JlID0gU3ltYm9sKFwiSWdub3JlXCIpO1xuZXhwb3J0IHR5cGUgTWFwcGVyPFUsIFI+ID0gKG86IFUsIHByZXY6IE5vSW5mZXI8Uj4gfCB0eXBlb2YgSWdub3JlKSA9PiBQcm9taXNlTGlrZTxSIHwgdHlwZW9mIElnbm9yZT4gfCBSIHwgdHlwZW9mIElnbm9yZTtcbmV4cG9ydCBhc3luYyBmdW5jdGlvbiAqb25jZTxUPih2OlQpIHtcbiAgeWllbGQgdjtcbn1cblxudHlwZSBQYXJ0aWFsSXRlcmFibGU8VCA9IGFueT4gPSBQYXJ0aWFsPEFzeW5jSXRlcmFibGU8VD4+O1xuXG50eXBlIE1heWJlUHJvbWlzZWQ8VD4gPSBQcm9taXNlTGlrZTxUPiB8IFQ7XG5mdW5jdGlvbiByZXNvbHZlU3luYzxaLCBSPih2OiBNYXliZVByb21pc2VkPFo+LCB0aGVuOiAodjogWikgPT4gUiwgZXhjZXB0OiAoeDogYW55KSA9PiBhbnkpOiBNYXliZVByb21pc2VkPFI+IHtcbiAgaWYgKGlzUHJvbWlzZUxpa2UodikpXG4gICAgcmV0dXJuIHYudGhlbih0aGVuLCBleGNlcHQpO1xuICB0cnkge1xuICAgIHJldHVybiB0aGVuKHYpXG4gIH0gY2F0Y2ggKGV4KSB7XG4gICAgcmV0dXJuIGV4Y2VwdChleClcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gZmlsdGVyTWFwPFUgZXh0ZW5kcyBQYXJ0aWFsSXRlcmFibGUsIFI+KHNvdXJjZTogVSxcbiAgZm46IE1hcHBlcjxIZWxwZXJBc3luY0l0ZXJhYmxlPFU+LCBSPixcbiAgaW5pdGlhbFZhbHVlOiBOb0luZmVyPFI+IHwgUHJvbWlzZTxOb0luZmVyPFI+PiB8IHR5cGVvZiBJZ25vcmUgPSBJZ25vcmUsXG4gIGluaXRpYWxQcmV2OiBOb0luZmVyPFI+IHwgdHlwZW9mIElnbm9yZSA9IElnbm9yZVxuKTogQXN5bmNFeHRyYUl0ZXJhYmxlPFI+IHtcbiAgbGV0IGZhaTogQXN5bmNJdGVyYWJsZTxSPiA9IHtcbiAgICBbU3ltYm9sLmFzeW5jSXRlcmF0b3JdKCkge1xuICAgICAgLy8gRWFjaCBpdGVyYXRvciBoYXMgaXRzIG93biBzb3VyY2UgaXRlcmF0b3IgYW5kIHByZXZpb3VzIHZhbHVlLCBzbyAoZm9yIGV4YW1wbGUpIHR3byBjb25zdW1lcnMgb2ZcbiAgICAgIC8vIGB4Lm1hcChmKWAsIHdoZXJlIGB4YCBpcyBhIG11bHRpKCksIGVhY2ggcmVjZWl2ZSBldmVyeSB2YWx1ZSwgYW5kIGBwcmV2YCBpcyB0aGF0IG9mIHRoZSBjb25zdW1lciAoIzU2KVxuICAgICAgbGV0IGFpOiBBc3luY0l0ZXJhdG9yPEhlbHBlckFzeW5jSXRlcmFibGU8VT4+O1xuICAgICAgbGV0IHByZXYgPSBpbml0aWFsUHJldjtcbiAgICAgIGZ1bmN0aW9uIGRvbmUodjogSXRlcmF0b3JSZXN1bHQ8SGVscGVyQXN5bmNJdGVyYXRvcjxSZXF1aXJlZDxVPlt0eXBlb2YgU3ltYm9sLmFzeW5jSXRlcmF0b3JdPiwgYW55PiB8IHVuZGVmaW5lZCl7XG4gICAgICAgIGFpID0gbnVsbCE7XG4gICAgICAgIHByZXYgPSBJZ25vcmU7XG4gICAgICAgIHJldHVybiB7IGRvbmU6IHRydWUsIHZhbHVlOiB2Py52YWx1ZSB9XG4gICAgICB9XG4gICAgICByZXR1cm4ge1xuICAgICAgICBfX3Byb3RvX186IGZhaSxcblxuICAgICAgICBuZXh0KC4uLmFyZ3M6IFtdIHwgW3VuZGVmaW5lZF0pIHtcbiAgICAgICAgICBpZiAoaW5pdGlhbFZhbHVlICE9PSBJZ25vcmUpIHtcbiAgICAgICAgICAgIGlmIChpc1Byb21pc2VMaWtlKGluaXRpYWxWYWx1ZSkpIHtcbiAgICAgICAgICAgICAgY29uc3QgaW5pdCA9IGluaXRpYWxWYWx1ZS50aGVuKHZhbHVlID0+ICh7IGRvbmU6IGZhbHNlLCB2YWx1ZSB9KSk7XG4gICAgICAgICAgICAgIGluaXRpYWxWYWx1ZSA9IElnbm9yZTtcbiAgICAgICAgICAgICAgcmV0dXJuIGluaXQ7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBjb25zdCBpbml0ID0gUHJvbWlzZS5yZXNvbHZlKHsgZG9uZTogZmFsc2UsIHZhbHVlOiBpbml0aWFsVmFsdWUgfSk7XG4gICAgICAgICAgICAgIGluaXRpYWxWYWx1ZSA9IElnbm9yZTtcbiAgICAgICAgICAgICAgcmV0dXJuIGluaXQ7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgcmV0dXJuIG5ldyBQcm9taXNlPEl0ZXJhdG9yUmVzdWx0PFI+PihmdW5jdGlvbiBzdGVwKHJlc29sdmUsIHJlamVjdCkge1xuICAgICAgICAgICAgaWYgKCFhaSlcbiAgICAgICAgICAgICAgYWkgPSBzb3VyY2VbU3ltYm9sLmFzeW5jSXRlcmF0b3JdISgpO1xuICAgICAgICAgICAgYWkubmV4dCguLi5hcmdzKS50aGVuKFxuICAgICAgICAgICAgICBwID0+IHAuZG9uZVxuICAgICAgICAgICAgICAgID8gKHByZXYgPSBJZ25vcmUsIHJlc29sdmUocCkpXG4gICAgICAgICAgICAgICAgOiByZXNvbHZlU3luYyhmbihwLnZhbHVlLCBwcmV2KSxcbiAgICAgICAgICAgICAgICAgIGYgPT4gZiA9PT0gSWdub3JlXG4gICAgICAgICAgICAgICAgICAgID8gc3RlcChyZXNvbHZlLCByZWplY3QpXG4gICAgICAgICAgICAgICAgICAgIDogcmVzb2x2ZSh7IGRvbmU6IGZhbHNlLCB2YWx1ZTogcHJldiA9IGYgfSksXG4gICAgICAgICAgICAgICAgICBleCA9PiB7XG4gICAgICAgICAgICAgICAgICAgIHByZXYgPSBJZ25vcmU7IC8vIFJlbW92ZSByZWZlcmVuY2UgZm9yIEdDXG4gICAgICAgICAgICAgICAgICAgIC8vIFRoZSBmaWx0ZXIgZnVuY3Rpb24gZmFpbGVkLiBXZSBjaGVjayBhaSBoZXJlIGFzIGl0IG1pZ2h0IGhhdmUgYmVlbiB0ZXJtaW5hdGVkIGFscmVhZHlcbiAgICAgICAgICAgICAgICAgICAgY29uc3Qgc291cmNlUmVzcG9uc2UgPSBhaT8udGhyb3c/LihleCkgPz8gYWk/LnJldHVybj8uKGV4KTtcbiAgICAgICAgICAgICAgICAgICAgLy8gVGVybWluYXRlIHRoZSBzb3VyY2UgKGFpKSBhbmQgY29uc3VtZXIgKHJlamVjdClcbiAgICAgICAgICAgICAgICAgICAgaWYgKGlzUHJvbWlzZUxpa2Uoc291cmNlUmVzcG9uc2UpKSBzb3VyY2VSZXNwb25zZS50aGVuKHJlamVjdCwgcmVqZWN0KTtcbiAgICAgICAgICAgICAgICAgICAgZWxzZSByZWplY3QoeyBkb25lOiB0cnVlLCB2YWx1ZTogZXggfSlcbiAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICApLFxuICAgICAgICAgICAgICBleCA9PiB7XG4gICAgICAgICAgICAgICAgLy8gVGhlIHNvdXJjZSB0aHJldy4gVGVsbCB0aGUgY29uc3VtZXJcbiAgICAgICAgICAgICAgICBwcmV2ID0gSWdub3JlOyAvLyBSZW1vdmUgcmVmZXJlbmNlIGZvciBHQ1xuICAgICAgICAgICAgICAgIHJlamVjdCh7IGRvbmU6IHRydWUsIHZhbHVlOiBleCB9KVxuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICApLmNhdGNoKGV4ID0+IHtcbiAgICAgICAgICAgICAgLy8gVGhlIGNhbGxiYWNrIHRocmV3XG4gICAgICAgICAgICAgIHByZXYgPSBJZ25vcmU7IC8vIFJlbW92ZSByZWZlcmVuY2UgZm9yIEdDXG4gICAgICAgICAgICAgIGNvbnN0IHNvdXJjZVJlc3BvbnNlID0gYWk/LnRocm93Py4oZXgpID8/IGFpPy5yZXR1cm4/LihleCk7XG4gICAgICAgICAgICAgIC8vIFRlcm1pbmF0ZSB0aGUgc291cmNlIChhaSkgYW5kIGNvbnN1bWVyIChyZWplY3QpXG4gICAgICAgICAgICAgIGlmIChpc1Byb21pc2VMaWtlKHNvdXJjZVJlc3BvbnNlKSkgc291cmNlUmVzcG9uc2UudGhlbihyZWplY3QsIHJlamVjdCk7XG4gICAgICAgICAgICAgIGVsc2UgcmVqZWN0KHsgZG9uZTogdHJ1ZSwgdmFsdWU6IHNvdXJjZVJlc3BvbnNlIH0pXG4gICAgICAgICAgICB9KVxuICAgICAgICAgIH0pXG4gICAgICAgIH0sXG5cbiAgICAgICAgdGhyb3coZXg6IGFueSkge1xuICAgICAgICAgIC8vIFRoZSBjb25zdW1lciB3YW50cyB1cyB0byBleGl0IHdpdGggYW4gZXhjZXB0aW9uLiBUZWxsIHRoZSBzb3VyY2VcbiAgICAgICAgICByZXR1cm4gUHJvbWlzZS5yZXNvbHZlKGFpPy50aHJvdz8uKGV4KSA/PyBhaT8ucmV0dXJuPy4oZXgpKS50aGVuKGRvbmUsIGRvbmUpXG4gICAgICAgIH0sXG5cbiAgICAgICAgcmV0dXJuKHY/OiBhbnkpIHtcbiAgICAgICAgICAvLyBUaGUgY29uc3VtZXIgdG9sZCB1cyB0byByZXR1cm4sIHNvIHdlIG5lZWQgdG8gdGVybWluYXRlIHRoZSBzb3VyY2VcbiAgICAgICAgICByZXR1cm4gUHJvbWlzZS5yZXNvbHZlKGFpPy5yZXR1cm4/Lih2KSkudGhlbihkb25lLCBkb25lKVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9O1xuICByZXR1cm4gd2l0aEhlbHBlcnMoZmFpKVxufVxuXG5mdW5jdGlvbiBtYXA8VSBleHRlbmRzIFBhcnRpYWxJdGVyYWJsZSwgUj4odGhpczogVSwgbWFwcGVyOiBNYXBwZXI8SGVscGVyQXN5bmNJdGVyYWJsZTxVPiwgUj4pOiBBc3luY0V4dHJhSXRlcmFibGU8Uj4ge1xuICByZXR1cm4gZmlsdGVyTWFwKHRoaXMsIG1hcHBlcik7XG59XG5cbmZ1bmN0aW9uIGZpbHRlcjxVIGV4dGVuZHMgUGFydGlhbEl0ZXJhYmxlPih0aGlzOiBVLCBmbjogKG86IEhlbHBlckFzeW5jSXRlcmFibGU8VT4pID0+IGJvb2xlYW4gfCBQcm9taXNlTGlrZTxib29sZWFuPik6IEFzeW5jRXh0cmFJdGVyYWJsZTxIZWxwZXJBc3luY0l0ZXJhYmxlPFU+PiB7XG4gIHJldHVybiBmaWx0ZXJNYXAodGhpcywgYXN5bmMgbyA9PiAoYXdhaXQgZm4obykgPyBvIDogSWdub3JlKSk7XG59XG5cbi8qIGBpc0RpZmZlcmVudChuZXh0LCBwcmV2KWAgcmV0dXJucyB0cnVlIGlmIGBuZXh0YCBzaG91bGQgYmUgeWllbGRlZCwgaWUuIGl0IGlzIGRpZmZlcmVudCBmcm9tIGBwcmV2YCAoIzYwKS5cbiAgVGhlIGRlZmF1bHQgZHJvcHMgdmFsdWVzIHRoYXQgYXJlIGA9PT1gIHRvIHRoZSBwcmV2aW91cyB2YWx1ZS4gKi9cbmZ1bmN0aW9uIHVuaXF1ZTxVIGV4dGVuZHMgUGFydGlhbEl0ZXJhYmxlPih0aGlzOiBVLCBpc0RpZmZlcmVudD86IChuZXh0OiBIZWxwZXJBc3luY0l0ZXJhYmxlPFU+LCBwcmV2OiBIZWxwZXJBc3luY0l0ZXJhYmxlPFU+KSA9PiBib29sZWFuIHwgUHJvbWlzZUxpa2U8Ym9vbGVhbj4pOiBBc3luY0V4dHJhSXRlcmFibGU8SGVscGVyQXN5bmNJdGVyYWJsZTxVPj4ge1xuICByZXR1cm4gaXNEaWZmZXJlbnRcbiAgICA/IGZpbHRlck1hcCh0aGlzLCAobywgcCkgPT4ge1xuICAgICAgaWYgKHAgPT09IElnbm9yZSkgcmV0dXJuIG87XG4gICAgICAvLyBPbmx5IHdhaXQgaWYgdGhlIGZ1bmN0aW9uIGlzIGFzeW5jLCBzbyBhIHN5bmNocm9ub3VzIHRlc3QgZG9lc24ndCBhZGQgYSBtaWNyb3Rhc2sgcGVyIHZhbHVlXG4gICAgICBjb25zdCBkID0gaXNEaWZmZXJlbnQobywgcCk7XG4gICAgICByZXR1cm4gaXNQcm9taXNlTGlrZShkKSA/IGQudGhlbihkID0+IGQgPyBvIDogSWdub3JlKSA6IGQgPyBvIDogSWdub3JlO1xuICAgIH0pXG4gICAgOiBmaWx0ZXJNYXAodGhpcywgKG8sIHApID0+IG8gPT09IHAgPyBJZ25vcmUgOiBvKTtcbn1cblxuZnVuY3Rpb24gaW5pdGlhbGx5PFUgZXh0ZW5kcyBQYXJ0aWFsSXRlcmFibGUsIEkgPSBIZWxwZXJBc3luY0l0ZXJhYmxlPFU+Pih0aGlzOiBVLCBpbml0VmFsdWU6IEkpOiBBc3luY0V4dHJhSXRlcmFibGU8SGVscGVyQXN5bmNJdGVyYWJsZTxVPiB8IEk+IHtcbiAgcmV0dXJuIGZpbHRlck1hcDxVLCBIZWxwZXJBc3luY0l0ZXJhYmxlPFU+IHwgST4odGhpcywgbyA9PiBvLCBpbml0VmFsdWUpO1xufVxuXG5mdW5jdGlvbiB3YWl0Rm9yPFUgZXh0ZW5kcyBQYXJ0aWFsSXRlcmFibGU+KHRoaXM6IFUsIGNiOiAoZG9uZTogKHZhbHVlOiB2b2lkIHwgUHJvbWlzZUxpa2U8dm9pZD4pID0+IHZvaWQpID0+IHZvaWQpOiBBc3luY0V4dHJhSXRlcmFibGU8SGVscGVyQXN5bmNJdGVyYWJsZTxVPj4ge1xuICByZXR1cm4gZmlsdGVyTWFwKHRoaXMsIG8gPT4gbmV3IFByb21pc2U8SGVscGVyQXN5bmNJdGVyYWJsZTxVPj4ocmVzb2x2ZSA9PiB7IGNiKCgpID0+IHJlc29sdmUobykpOyByZXR1cm4gbyB9KSk7XG59XG5cbmZ1bmN0aW9uIG11bHRpPFUgZXh0ZW5kcyBQYXJ0aWFsSXRlcmFibGU+KHRoaXM6IFUpOiBBc3luY0V4dHJhSXRlcmFibGU8SGVscGVyQXN5bmNJdGVyYWJsZTxVPj4ge1xuICB0eXBlIFQgPSBIZWxwZXJBc3luY0l0ZXJhYmxlPFU+O1xuICBjb25zdCBzb3VyY2UgPSB0aGlzO1xuICBjb25zdCBjb25zdW1lcnMgPSBuZXcgU2V0PEFzeW5jSXRlcmF0b3I8VD4+KCk7XG4gIGxldCBjdXJyZW50OiBEZWZlcnJlZFByb21pc2U8SXRlcmF0b3JSZXN1bHQ8VCwgYW55Pj47XG4gIGxldCBhaTogQXN5bmNJdGVyYXRvcjxULCBhbnksIHVuZGVmaW5lZD4gfCB1bmRlZmluZWQgPSB1bmRlZmluZWQ7XG4gIC8vIFRoZSBtb3N0IHJlY2VudCB2YWx1ZSAobm90IGRvbmUpIHRoZSBzb3VyY2UgcHJvZHVjZWQsIGFuZCBob3cgbWFueSB2YWx1ZXMgaXQgaGFzIHByb2R1Y2VkLiBBIGNvbnN1bWVyIHRoYXRcbiAgLy8gY2FsbHMgbmV4dCgpIGFmdGVyIG1pc3Npbmcgc29tZSB2YWx1ZXMgaXMgZ2l2ZW4gdGhlIG1vc3QgcmVjZW50IG9mIHRoZW0gc3RyYWlnaHQgYXdheSwgcmF0aGVyIHRoYW4gd2FpdGluZyBmb3JcbiAgLy8gdGhlIG5leHQgb25lLCBzbyBpdCBhbHdheXMgY2F0Y2hlcyB1cCB3aXRoIHRoZSBmaW5hbCB2YWx1ZSBvZiBhIGJ1cnN0ICgjNTYpXG4gIGxldCBsYXRlc3Q6IEl0ZXJhdG9yUmVzdWx0PFQsIGFueT4gfCB1bmRlZmluZWQ7XG4gIGxldCBwcm9kdWNlZCA9IDA7XG5cbiAgLy8gVGhlIHNvdXJjZSBoYXMgcHJvZHVjZWQgYSBuZXcgcmVzdWx0LiBXaGVuIHRoZSBzb3VyY2UgaGFzIGZpbmlzaGVkIChvciBmYWlsZWQpLCBgY3VycmVudGAga2VlcHNcbiAgLy8gdGhlIGZpbmFsIChyZXNvbHZlZCBvciByZWplY3RlZCkgcHJvbWlzZSwgc28gY29uc3VtZXJzIHRoYXQgY2FsbCBgbmV4dCgpYCBsYXRlciBnZXQgdGhlIHNhbWUgcmVzdWx0ICgjNTUpXG4gIGZ1bmN0aW9uIHN0ZXAoaXQ/OiBJdGVyYXRvclJlc3VsdDxULCBhbnk+KSB7XG4gICAgaWYgKGl0KSB7XG4gICAgICBpZiAoIWl0LmRvbmUpIHtcbiAgICAgICAgbGF0ZXN0ID0gaXQ7XG4gICAgICAgIHByb2R1Y2VkICs9IDE7XG4gICAgICB9XG4gICAgICBjdXJyZW50Py5yZXNvbHZlKGl0KTtcbiAgICB9XG4gICAgaWYgKCFpdD8uZG9uZSkge1xuICAgICAgY3VycmVudCA9IGRlZmVycmVkPEl0ZXJhdG9yUmVzdWx0PFQ+PigpO1xuICAgICAgaWYgKGFpKSB7XG4gICAgICAgIGNvbnN0IGMgPSBjdXJyZW50O1xuICAgICAgICBhaS5uZXh0KClcbiAgICAgICAgICAudGhlbihzdGVwKVxuICAgICAgICAgIC5jYXRjaChlcnJvciA9PiB7XG4gICAgICAgICAgICAvLyBTdXBwcmVzcyB0aGUgdW5oYW5kbGVkIHJlamVjdGlvbiB3YXJuaW5nIGlmIG5vIGNvbnN1bWVyIGlzIHdhaXRpbmdcbiAgICAgICAgICAgIGMuY2F0Y2goKCkgPT4geyB9KTtcbiAgICAgICAgICAgIGMucmVqZWN0KHsgZG9uZTogdHJ1ZSwgdmFsdWU6IGVycm9yIH0pO1xuICAgICAgICAgIH0pO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGN1cnJlbnQucmVzb2x2ZSh7IGRvbmU6IHRydWUsIHZhbHVlOiB1bmRlZmluZWQgfSk7XG4gICAgICAgIH1cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBkb25lKHY6IEl0ZXJhdG9yUmVzdWx0PEhlbHBlckFzeW5jSXRlcmF0b3I8UmVxdWlyZWQ8VT5bdHlwZW9mIFN5bWJvbC5hc3luY0l0ZXJhdG9yXT4sIGFueT4gfCB1bmRlZmluZWQpIHtcbiAgICBjb25zdCByZXN1bHQgPSB7IGRvbmU6IHRydWUsIHZhbHVlOiB2Py52YWx1ZSB9O1xuICAgIGFpID0gbWFpID0gY3VycmVudCA9IG51bGwhO1xuICAgIGxhdGVzdCA9IHVuZGVmaW5lZDtcbiAgICByZXR1cm4gcmVzdWx0O1xuICB9XG5cbiAgbGV0IG1haTogQXN5bmNJdGVyYWJsZTxUPiA9IHtcbiAgICBbU3ltYm9sLmFzeW5jSXRlcmF0b3JdKCkge1xuICAgICAgLy8gVGhlIG51bWJlciBvZiBzb3VyY2UgdmFsdWVzIHRoaXMgY29uc3VtZXIgaGFzIGJlZW4gZ2l2ZW4gKG9yIGlzIHdhaXRpbmcgZm9yKS4gVW5kZWZpbmVkIHVudGlsIGl0cyBmaXJzdFxuICAgICAgLy8gbmV4dCgpLCBhcyBhIG5ldyBjb25zdW1lciBzdGFydHMgd2l0aCB0aGUgbmV4dCB2YWx1ZSwgbm90IHRoZSBsYXRlc3Qgb25lXG4gICAgICBsZXQgc2VlbjogbnVtYmVyIHwgdW5kZWZpbmVkO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgX19wcm90b19fOiBtYWksXG4gICAgICAgIG5leHQoKSB7XG4gICAgICAgICAgaWYgKCFhaSkge1xuICAgICAgICAgICAgYWkgPSBzb3VyY2VbU3ltYm9sLmFzeW5jSXRlcmF0b3JdISgpO1xuICAgICAgICAgICAgc3RlcCgpO1xuICAgICAgICAgIH1cbiAgICAgICAgICBjb25zdW1lcnMuYWRkKHRoaXMpO1xuICAgICAgICAgIGlmIChzZWVuICE9PSB1bmRlZmluZWQgJiYgc2VlbiA8IHByb2R1Y2VkICYmIGxhdGVzdCkge1xuICAgICAgICAgICAgLy8gVGhpcyBjb25zdW1lciBoYXMgbWlzc2VkIG9uZSBvciBtb3JlIHZhbHVlcy4gR2l2ZSBpdCB0aGUgbW9zdCByZWNlbnQgb25lXG4gICAgICAgICAgICBzZWVuID0gcHJvZHVjZWQ7XG4gICAgICAgICAgICByZXR1cm4gUHJvbWlzZS5yZXNvbHZlKGxhdGVzdCk7XG4gICAgICAgICAgfVxuICAgICAgICAgIC8vIFdhaXQgZm9yIHRoZSBuZXh0IHZhbHVlIChvciB0aGUgZmluYWwgcmVzdWx0IGlmIHRoZSBzb3VyY2UgaGFzIGZpbmlzaGVkKVxuICAgICAgICAgIHNlZW4gPSBwcm9kdWNlZCArIDE7XG4gICAgICAgICAgcmV0dXJuIGN1cnJlbnQ7XG4gICAgICAgIH0sXG5cbiAgICAgICAgdGhyb3coZXg6IGFueSkge1xuICAgICAgICAgIC8vIFRoZSBjb25zdW1lciB3YW50cyB1cyB0byBleGl0IHdpdGggYW4gZXhjZXB0aW9uLiBUZWxsIHRoZSBzb3VyY2UgaWYgd2UncmUgdGhlIGZpbmFsIG9uZVxuICAgICAgICAgIGlmICghY29uc3VtZXJzLmhhcyh0aGlzKSlcbiAgICAgICAgICAgIHRocm93IG5ldyBFcnJvcihcIkFzeW5jSXRlcmF0b3IgcHJvdG9jb2wgZXJyb3JcIik7XG4gICAgICAgICAgY29uc3VtZXJzLmRlbGV0ZSh0aGlzKTtcbiAgICAgICAgICBpZiAoY29uc3VtZXJzLnNpemUpXG4gICAgICAgICAgICByZXR1cm4gUHJvbWlzZS5yZXNvbHZlKHsgZG9uZTogdHJ1ZSwgdmFsdWU6IGV4IH0pO1xuICAgICAgICAgIHJldHVybiBQcm9taXNlLnJlc29sdmUoYWk/LnRocm93Py4oZXgpID8/IGFpPy5yZXR1cm4/LihleCkpLnRoZW4oZG9uZSwgZG9uZSlcbiAgICAgICAgfSxcblxuICAgICAgICByZXR1cm4odj86IGFueSkge1xuICAgICAgICAgIC8vIFRoZSBjb25zdW1lciB0b2xkIHVzIHRvIHJldHVybiwgc28gd2UgbmVlZCB0byB0ZXJtaW5hdGUgdGhlIHNvdXJjZSBpZiB3ZSdyZSB0aGUgb25seSBvbmVcbiAgICAgICAgICBpZiAoIWNvbnN1bWVycy5oYXModGhpcykpXG4gICAgICAgICAgICB0aHJvdyBuZXcgRXJyb3IoXCJBc3luY0l0ZXJhdG9yIHByb3RvY29sIGVycm9yXCIpO1xuICAgICAgICAgIGNvbnN1bWVycy5kZWxldGUodGhpcyk7XG4gICAgICAgICAgaWYgKGNvbnN1bWVycy5zaXplKVxuICAgICAgICAgICAgcmV0dXJuIFByb21pc2UucmVzb2x2ZSh7IGRvbmU6IHRydWUsIHZhbHVlOiB2IH0pO1xuICAgICAgICAgIHJldHVybiBQcm9taXNlLnJlc29sdmUoYWk/LnJldHVybj8uKHYpKS50aGVuKGRvbmUsIGRvbmUpXG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgfVxuICB9O1xuICByZXR1cm4gd2l0aEhlbHBlcnMobWFpKTtcbn1cblxuLyogVGhlIGhlbHBlcnMgYXMgcGxhaW4gZnVuY3Rpb25zIHRoYXQgdGFrZSB0aGUgc291cmNlIGFzIHRoZWlyIGZpcnN0IHBhcmFtZXRlciwgc28gdGhleSBjYW4gYmUgdXNlZCB3aXRoIGFueSBhc3luY1xuICBpdGVyYWJsZSwgd2hldGhlciBvciBub3QgaXQgaGFzIGhhZCB0aGUgaGVscGVycyBhdHRhY2hlZC4gVGhpcyBpcyBwYXJ0aWN1bGFybHkgdXNlZnVsIGZvciBpdGVyYWJsZSBwcm9wZXJ0aWVzLFxuICB3aG9zZSBoZWxwZXJzIGFyZSB0eXBlZCBhcyBvcHRpb25hbCwgc28gYEl0ZXJhdG9ycy5tYXAodGhpcy5jb3VudCwgZm4pYCBjYW4gYmUgdXNlZCBpbiBwbGFjZSBvZiBgdGhpcy5jb3VudC5tYXAhKGZuKWAuXG4gIGBmaWx0ZXJNYXBgLCBgbWVyZ2VgIGFuZCBgY29tYmluZWAgYXJlIGFscmVhZHkgZXhwb3J0ZWQgaW4gdGhpcyBmb3JtLiBOb3RlIHRoYXQgYGNvbWJpbmVgICh1bmxpa2UgdGhlIGhlbHBlciBtZW1iZXIpXG4gIGhhcyBubyBpbXBsaWNpdCBgX3RoaXNgIHNvdXJjZS4gVGhlIG1ldGhvZCBpbXBsZW1lbnRhdGlvbnMgYXJlIHVuY2hhbmdlZCAoYW5kIGtlZXAgdGhlaXIgYG5hbWVgKS5cbiovXG5mdW5jdGlvbiBtYXBPZjxVIGV4dGVuZHMgUGFydGlhbEl0ZXJhYmxlLCBSPihzb3VyY2U6IFUsIG1hcHBlcjogTWFwcGVyPEhlbHBlckFzeW5jSXRlcmFibGU8VT4sIFI+KTogQXN5bmNFeHRyYUl0ZXJhYmxlPFI+IHtcbiAgcmV0dXJuIGZpbHRlck1hcChzb3VyY2UsIG1hcHBlcik7XG59XG5mdW5jdGlvbiBmaWx0ZXJPZjxVIGV4dGVuZHMgUGFydGlhbEl0ZXJhYmxlPihzb3VyY2U6IFUsIGZuOiAobzogSGVscGVyQXN5bmNJdGVyYWJsZTxVPikgPT4gYm9vbGVhbiB8IFByb21pc2VMaWtlPGJvb2xlYW4+KTogQXN5bmNFeHRyYUl0ZXJhYmxlPEhlbHBlckFzeW5jSXRlcmFibGU8VT4+IHtcbiAgcmV0dXJuIGZpbHRlci5jYWxsKHNvdXJjZSwgZm4pIGFzIEFzeW5jRXh0cmFJdGVyYWJsZTxIZWxwZXJBc3luY0l0ZXJhYmxlPFU+Pjtcbn1cbmZ1bmN0aW9uIHVuaXF1ZU9mPFUgZXh0ZW5kcyBQYXJ0aWFsSXRlcmFibGU+KHNvdXJjZTogVSwgaXNEaWZmZXJlbnQ/OiAobmV4dDogSGVscGVyQXN5bmNJdGVyYWJsZTxVPiwgcHJldjogSGVscGVyQXN5bmNJdGVyYWJsZTxVPikgPT4gYm9vbGVhbiB8IFByb21pc2VMaWtlPGJvb2xlYW4+KTogQXN5bmNFeHRyYUl0ZXJhYmxlPEhlbHBlckFzeW5jSXRlcmFibGU8VT4+IHtcbiAgcmV0dXJuIHVuaXF1ZS5jYWxsKHNvdXJjZSwgaXNEaWZmZXJlbnQpIGFzIEFzeW5jRXh0cmFJdGVyYWJsZTxIZWxwZXJBc3luY0l0ZXJhYmxlPFU+Pjtcbn1cbmZ1bmN0aW9uIGluaXRpYWxseU9mPFUgZXh0ZW5kcyBQYXJ0aWFsSXRlcmFibGUsIEkgPSBIZWxwZXJBc3luY0l0ZXJhYmxlPFU+Pihzb3VyY2U6IFUsIGluaXRWYWx1ZTogSSk6IEFzeW5jRXh0cmFJdGVyYWJsZTxIZWxwZXJBc3luY0l0ZXJhYmxlPFU+IHwgST4ge1xuICByZXR1cm4gaW5pdGlhbGx5LmNhbGwoc291cmNlLCBpbml0VmFsdWUpIGFzIEFzeW5jRXh0cmFJdGVyYWJsZTxIZWxwZXJBc3luY0l0ZXJhYmxlPFU+IHwgST47XG59XG5mdW5jdGlvbiB3YWl0Rm9yT2Y8VSBleHRlbmRzIFBhcnRpYWxJdGVyYWJsZT4oc291cmNlOiBVLCBjYjogKGRvbmU6ICh2YWx1ZTogdm9pZCB8IFByb21pc2VMaWtlPHZvaWQ+KSA9PiB2b2lkKSA9PiB2b2lkKTogQXN5bmNFeHRyYUl0ZXJhYmxlPEhlbHBlckFzeW5jSXRlcmFibGU8VT4+IHtcbiAgcmV0dXJuIHdhaXRGb3IuY2FsbChzb3VyY2UsIGNiKSBhcyBBc3luY0V4dHJhSXRlcmFibGU8SGVscGVyQXN5bmNJdGVyYWJsZTxVPj47XG59XG5mdW5jdGlvbiBtdWx0aU9mPFUgZXh0ZW5kcyBQYXJ0aWFsSXRlcmFibGU+KHNvdXJjZTogVSk6IEFzeW5jRXh0cmFJdGVyYWJsZTxIZWxwZXJBc3luY0l0ZXJhYmxlPFU+PiB7XG4gIHJldHVybiBtdWx0aS5jYWxsKHNvdXJjZSkgYXMgQXN5bmNFeHRyYUl0ZXJhYmxlPEhlbHBlckFzeW5jSXRlcmFibGU8VT4+O1xufVxuZnVuY3Rpb24gY29uc3VtZU9mPFUgZXh0ZW5kcyBQYXJ0aWFsSXRlcmFibGU+KHNvdXJjZTogVSwgZj86ICh1OiBIZWxwZXJBc3luY0l0ZXJhYmxlPFU+KSA9PiB2b2lkIHwgUHJvbWlzZUxpa2U8dm9pZD4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgcmV0dXJuIGNvbnN1bWUuY2FsbChzb3VyY2UsIGYpO1xufVxuZXhwb3J0IHtcbiAgbWFwT2YgYXMgbWFwLFxuICBmaWx0ZXJPZiBhcyBmaWx0ZXIsXG4gIHVuaXF1ZU9mIGFzIHVuaXF1ZSxcbiAgaW5pdGlhbGx5T2YgYXMgaW5pdGlhbGx5LFxuICB3YWl0Rm9yT2YgYXMgd2FpdEZvcixcbiAgbXVsdGlPZiBhcyBtdWx0aSxcbiAgY29uc3VtZU9mIGFzIGNvbnN1bWVcbn07XG5cbmV4cG9ydCBmdW5jdGlvbiBhdWdtZW50R2xvYmFsQXN5bmNHZW5lcmF0b3JzKCkge1xuICBsZXQgZyA9IChhc3luYyBmdW5jdGlvbiogKCkgeyB9KSgpO1xuICB3aGlsZSAoZykge1xuICAgIGNvbnN0IGRlc2MgPSBPYmplY3QuZ2V0T3duUHJvcGVydHlEZXNjcmlwdG9yKGcsIFN5bWJvbC5hc3luY0l0ZXJhdG9yKTtcbiAgICBpZiAoZGVzYykge1xuICAgICAgaXRlcmFibGVIZWxwZXJzKGcpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuICAgIGcgPSBPYmplY3QuZ2V0UHJvdG90eXBlT2YoZyk7XG4gIH1cbiAgaWYgKCFnKSB7XG4gICAgY29uc29sZS53YXJuKFwiRmFpbGVkIHRvIGF1Z21lbnQgdGhlIHByb3RvdHlwZSBvZiBgKGFzeW5jIGZ1bmN0aW9uKigpKSgpYFwiKTtcbiAgfVxufVxuXG4iLCAiLyogVGVzdHMgZm9yIERPTSBub2RlcyB0aGF0IGRvbid0IGRlcGVuZCBvbiB0aGUgZ2xvYmFsIGBOb2RlYCBvciBgRWxlbWVudGAgY29uc3RydWN0b3JzLCBzbyB0aGF0IG5vZGVzXG4gIGNyZWF0ZWQgYnkgYW5vdGhlciB3aW5kb3cgKHN1Y2ggYXMgYW4gaWZyYW1lLCBvciBhbm90aGVyIGpzZG9tIGluc3RhbmNlKSBhcmUgcmVjb2duaXNlZCwgYXMgYXJlXG4gIG5vZGVzIGluIGVudmlyb25tZW50cyB3aGVyZSB0aG9zZSBnbG9iYWxzIGRvbid0IGV4aXN0LiAqL1xuXG5leHBvcnQgY29uc3QgWEhUTUxfTlMgPSAnaHR0cDovL3d3dy53My5vcmcvMTk5OS94aHRtbCc7XG5cbmV4cG9ydCBmdW5jdGlvbiBpc05vZGUoeDogYW55KTogeCBpcyBOb2RlIHtcbiAgcmV0dXJuIHggIT09IG51bGwgJiYgdHlwZW9mIHggPT09ICdvYmplY3QnXG4gICAgJiYgdHlwZW9mIHgubm9kZVR5cGUgPT09ICdudW1iZXInICYmIHR5cGVvZiB4Lm5vZGVOYW1lID09PSAnc3RyaW5nJyAmJiB0eXBlb2YgeC5jbG9uZU5vZGUgPT09ICdmdW5jdGlvbic7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc0VsZW1lbnQoeDogYW55KTogeCBpcyBFbGVtZW50IHtcbiAgcmV0dXJuIGlzTm9kZSh4KSAmJiB4Lm5vZGVUeXBlID09PSAxIC8qIE5vZGUuRUxFTUVOVF9OT0RFICovO1xufVxuXG4vKiBFcXVpdmFsZW50IHRvIGB4IGluc3RhbmNlb2YgSFRNTEVsZW1lbnRgIGluIHRoZSBlbGVtZW50J3Mgb3duIHdpbmRvdyAqL1xuZXhwb3J0IGZ1bmN0aW9uIGlzSFRNTEVsZW1lbnQoeDogYW55KTogeCBpcyBIVE1MRWxlbWVudCB7XG4gIHJldHVybiBpc0VsZW1lbnQoeCkgJiYgeC5uYW1lc3BhY2VVUkkgPT09IFhIVE1MX05TO1xufVxuIiwgImltcG9ydCB7IERFQlVHLCBjb25zb2xlLCB0aW1lT3V0V2FybiB9IGZyb20gJy4vZGVidWcuanMnO1xuaW1wb3J0IHsgaXNQcm9taXNlTGlrZSB9IGZyb20gJy4vZGVmZXJyZWQuanMnO1xuaW1wb3J0IHsgaXNOb2RlLCBpc0VsZW1lbnQgfSBmcm9tICcuL2RvbS5qcyc7XG5pbXBvcnQgeyBpdGVyYWJsZUhlbHBlcnMsIG1lcmdlLCBBc3luY0V4dHJhSXRlcmFibGUsIHF1ZXVlSXRlcmF0YWJsZUl0ZXJhdG9yIH0gZnJvbSBcIi4vaXRlcmF0b3JzLmpzXCI7XG5cbi8qXG4gIGB3aGVuKC4uLi4pYCBpcyBib3RoIGFuIEFzeW5jSXRlcmFibGUgb2YgdGhlIGV2ZW50cyBpdCBjYW4gZ2VuZXJhdGUgYnkgb2JzZXJ2YXRpb24sXG4gIGFuZCBhIGZ1bmN0aW9uIHRoYXQgY2FuIG1hcCB0aG9zZSBldmVudHMgdG8gYSBzcGVjaWZpZWQgdHlwZSwgZWc6XG5cbiAgdGhpcy53aGVuKCdrZXl1cDojZWxlbWV0JykgPT4gQXN5bmNJdGVyYWJsZTxLZXlib2FyZEV2ZW50PlxuICB0aGlzLndoZW4oJyNlbGVtZXQnKShlID0+IGUudGFyZ2V0KSA9PiBBc3luY0l0ZXJhYmxlPEV2ZW50VGFyZ2V0PlxuKi9cbi8vIFZhcmFyZ3MgdHlwZSBwYXNzZWQgdG8gXCJ3aGVuXCJcbnR5cGUgV2hlblBhcmFtZXRlcjxJRFMgZXh0ZW5kcyBzdHJpbmcgPSBzdHJpbmc+ID0gVmFsaWRXaGVuU2VsZWN0b3I8SURTPlxuICB8IEVsZW1lbnQgLyogSW1wbGllcyBcImNoYW5nZVwiIGV2ZW50ICovXG4gIHwgUHJvbWlzZTxhbnk+IC8qIEp1c3QgZ2V0cyB3cmFwcGVkIGluIGEgc2luZ2xlIGB5aWVsZGAgKi9cbiAgfCBBc3luY0l0ZXJhYmxlPGFueT5cblxuZXhwb3J0IHR5cGUgV2hlblBhcmFtZXRlcnM8SURTIGV4dGVuZHMgc3RyaW5nID0gc3RyaW5nPiA9IFJlYWRvbmx5QXJyYXk8V2hlblBhcmFtZXRlcjxJRFM+PlxuXG4vLyBUaGUgSXRlcmF0ZWQgdHlwZSBnZW5lcmF0ZWQgYnkgXCJ3aGVuXCIsIGJhc2VkIG9uIHRoZSBwYXJhbWV0ZXJzXG50eXBlIFdoZW5JdGVyYXRlZFR5cGU8UyBleHRlbmRzIFdoZW5QYXJhbWV0ZXJzPiA9XG4gIChFeHRyYWN0PFNbbnVtYmVyXSwgQXN5bmNJdGVyYWJsZTxhbnk+PiBleHRlbmRzIEFzeW5jSXRlcmFibGU8aW5mZXIgST4gPyB1bmtub3duIGV4dGVuZHMgSSA/IG5ldmVyIDogSSA6IG5ldmVyKVxuICB8IEV4dHJhY3RFdmVudHM8RXh0cmFjdDxTW251bWJlcl0sIHN0cmluZz4+XG4gIHwgKEV4dHJhY3Q8U1tudW1iZXJdLCBFbGVtZW50PiBleHRlbmRzIG5ldmVyID8gbmV2ZXIgOiBFdmVudClcblxudHlwZSBNYXBwYWJsZUl0ZXJhYmxlPEEgZXh0ZW5kcyBBc3luY0l0ZXJhYmxlPGFueT4+ID1cbiAgQSBleHRlbmRzIEFzeW5jSXRlcmFibGU8aW5mZXIgVD4gP1xuICBBICYgQXN5bmNFeHRyYUl0ZXJhYmxlPFQ+ICZcbiAgKDxSPihtYXBwZXI6ICh2YWx1ZTogQSBleHRlbmRzIEFzeW5jSXRlcmFibGU8aW5mZXIgVD4gPyBUIDogbmV2ZXIpID0+IFIpID0+IChBc3luY0V4dHJhSXRlcmFibGU8QXdhaXRlZDxSPj4pKVxuICA6IG5ldmVyXG5cbi8vIFRoZSBleHRlbmRlZCBpdGVyYXRvciB0aGF0IHN1cHBvcnRzIGFzeW5jIGl0ZXJhdG9yIG1hcHBpbmcsIGNoYWluaW5nLCBldGNcbmV4cG9ydCB0eXBlIFdoZW5SZXR1cm48UyBleHRlbmRzIFdoZW5QYXJhbWV0ZXJzPiA9XG4gIE1hcHBhYmxlSXRlcmFibGU8XG4gICAgQXN5bmNFeHRyYUl0ZXJhYmxlPFxuICAgICAgV2hlbkl0ZXJhdGVkVHlwZTxTPj4+XG5cbnR5cGUgRW1wdHlPYmplY3QgPSBSZWNvcmQ8c3RyaW5nIHwgc3ltYm9sIHwgbnVtYmVyLCBuZXZlcj5cblxuaW50ZXJmYWNlIFNwZWNpYWxXaGVuRXZlbnRzIHtcbiAgXCJAc3RhcnRcIjogRW1wdHlPYmplY3QsICAvLyBBbHdheXMgZmlyZXMgd2hlbiByZWZlcmVuY2VkXG4gIFwiQHJlYWR5XCI6IEVtcHR5T2JqZWN0ICAgLy8gRmlyZXMgd2hlbiBhbGwgRWxlbWVudCBzcGVjaWZpZWQgc291cmNlcyBhcmUgbW91bnRlZCBpbiB0aGUgRE9NXG59XG5cbmV4cG9ydCBjb25zdCBSZWFkeSA9IE9iamVjdC5mcmVlemUoe30pO1xuXG5pbnRlcmZhY2UgV2hlbkV2ZW50cyBleHRlbmRzIEdsb2JhbEV2ZW50SGFuZGxlcnNFdmVudE1hcCwgU3BlY2lhbFdoZW5FdmVudHMgeyB9XG50eXBlIEV2ZW50TmFtZUxpc3Q8VCBleHRlbmRzIHN0cmluZz4gPSBUIGV4dGVuZHMga2V5b2YgV2hlbkV2ZW50c1xuICA/IFRcbiAgOiBUIGV4dGVuZHMgYCR7aW5mZXIgUyBleHRlbmRzIGtleW9mIFdoZW5FdmVudHN9LCR7aW5mZXIgUn1gXG4gID8gRXZlbnROYW1lTGlzdDxSPiBleHRlbmRzIG5ldmVyID8gbmV2ZXIgOiBgJHtTfSwke0V2ZW50TmFtZUxpc3Q8Uj59YFxuICA6IG5ldmVyXG5cbnR5cGUgRXZlbnROYW1lVW5pb248VCBleHRlbmRzIHN0cmluZz4gPSBUIGV4dGVuZHMga2V5b2YgV2hlbkV2ZW50c1xuICA/IFRcbiAgOiBUIGV4dGVuZHMgYCR7aW5mZXIgUyBleHRlbmRzIGtleW9mIFdoZW5FdmVudHN9LCR7aW5mZXIgUn1gXG4gID8gRXZlbnROYW1lTGlzdDxSPiBleHRlbmRzIG5ldmVyID8gbmV2ZXIgOiBTIHwgRXZlbnROYW1lTGlzdDxSPlxuICA6IG5ldmVyXG5cblxudHlwZSBFdmVudEF0dHJpYnV0ZSA9IGAke2tleW9mIEdsb2JhbEV2ZW50SGFuZGxlcnNFdmVudE1hcH1gXG4vLyBOb3RlOiB0aGlzIHNsb3dzIGRvd24gdHlwZXNjcmlwdC4gU2ltcGx5IGRlZmluaW5nIGBDU1NJZGVudGlmaWVyID0gc3RyaW5nYCBpcyBxdWlja2VyLCBidXQgcHJldmVudHMgd2hlbiB2YWxpZGF0aW5nIHN1Yi1JRFNzIG9yIHNlbGVjdG9yIGZvcm1hdHRpbmdcbnR5cGUgQ1NTSWRlbnRpZmllcjxJRFMgZXh0ZW5kcyBzdHJpbmcgPSBzdHJpbmc+ID0gYCMke0lEU31gIHwgYCMke0lEU30+YCB8IGAuJHtzdHJpbmd9YCB8IGBbJHtzdHJpbmd9XWBcblxuLyogVmFsaWRXaGVuU2VsZWN0b3JzIGFyZTpcbiAgICBAc3RhcnRcbiAgICBAcmVhZHlcbiAgICBldmVudDpzZWxlY3RvclxuICAgIGV2ZW50ICAgICAgICAgICBcInRoaXNcIiBlbGVtZW50LCBldmVudCB0eXBlPSdldmVudCdcbiAgICBzZWxlY3RvciAgICAgICAgc3BlY2lmaWNlZCBzZWxlY3RvcnMsIGltcGxpZXMgXCJjaGFuZ2VcIiBldmVudFxuKi9cblxuZXhwb3J0IHR5cGUgVmFsaWRXaGVuU2VsZWN0b3I8SURTIGV4dGVuZHMgc3RyaW5nID0gc3RyaW5nPiA9IGAke2tleW9mIFNwZWNpYWxXaGVuRXZlbnRzfWBcbiAgfCBgJHtFdmVudEF0dHJpYnV0ZX06JHtDU1NJZGVudGlmaWVyPElEUz59YFxuICB8IEV2ZW50QXR0cmlidXRlXG4gIHwgQ1NTSWRlbnRpZmllcjxJRFM+XG5cbnR5cGUgSXNWYWxpZFdoZW5TZWxlY3RvcjxTPiA9IFMgZXh0ZW5kcyBWYWxpZFdoZW5TZWxlY3RvciA/IFMgOiBuZXZlclxuXG50eXBlIEV4dHJhY3RFdmVudE5hbWVzPFM+XG4gID0gUyBleHRlbmRzIGtleW9mIFNwZWNpYWxXaGVuRXZlbnRzID8gU1xuICA6IFMgZXh0ZW5kcyBgJHtpbmZlciBWfToke0NTU0lkZW50aWZpZXJ9YCA/IEV2ZW50TmFtZVVuaW9uPFY+IGV4dGVuZHMgbmV2ZXIgPyBuZXZlciA6IEV2ZW50TmFtZVVuaW9uPFY+XG4gIDogUyBleHRlbmRzIGtleW9mIFdoZW5FdmVudHMgPyBFdmVudE5hbWVVbmlvbjxTPiBleHRlbmRzIG5ldmVyID8gbmV2ZXIgOiBFdmVudE5hbWVVbmlvbjxTPlxuICA6IFMgZXh0ZW5kcyBDU1NJZGVudGlmaWVyID8gJ2NoYW5nZSdcbiAgOiBuZXZlclxuXG50eXBlIEV4dHJhY3RFdmVudHM8Uz4gPSBXaGVuRXZlbnRzW0V4dHJhY3RFdmVudE5hbWVzPFM+XVxuXG4vKiogd2hlbiAqKi9cbmludGVyZmFjZSBFdmVudE9ic2VydmF0aW9uPEV2ZW50TmFtZSBleHRlbmRzIGtleW9mIEdsb2JhbEV2ZW50SGFuZGxlcnNFdmVudE1hcD4ge1xuICBwdXNoOiAoZXY6IEdsb2JhbEV2ZW50SGFuZGxlcnNFdmVudE1hcFtFdmVudE5hbWVdKSA9PiB2b2lkO1xuICB0ZXJtaW5hdGU6IChleDogRXJyb3IpID0+IHZvaWQ7XG4gIGNvbnRhaW5lclJlZjogV2Vha1JlZjxFbGVtZW50PlxuICBzZWxlY3Rvcjogc3RyaW5nIHwgbnVsbDtcbiAgaW5jbHVkZUNoaWxkcmVuOiBib29sZWFuO1xufVxuXG4vLyBLZXllZCBieSBkb2N1bWVudCwgdGhlbiBldmVudCBuYW1lLCB0aGVuIGNvbnRhaW5lci4gVGhlIGNvbnRhaW5lcnMgYXJlIHdlYWtseSBoZWxkIHNvIHRoYXQgYW4gZWxlbWVudCB0aGF0XG4vLyB1c2VkIGB3aGVuKC4uLilgIGNhbiBiZSBnYXJiYWdlIGNvbGxlY3RlZCBvbmNlIGl0IGlzIHJlbW92ZWQgZnJvbSB0aGUgRE9NLlxuY29uc3QgZXZlbnRPYnNlcnZhdGlvbnMgPSBuZXcgV2Vha01hcDxEb2N1bWVudEZyYWdtZW50IHwgRG9jdW1lbnQsIE1hcDxrZXlvZiBXaGVuRXZlbnRzLCBXZWFrTWFwPEVsZW1lbnQgfCBEb2N1bWVudEZyYWdtZW50IHwgRG9jdW1lbnQsIFNldDxFdmVudE9ic2VydmF0aW9uPGtleW9mIEdsb2JhbEV2ZW50SGFuZGxlcnNFdmVudE1hcD4+Pj4+KCk7XG5cbmZ1bmN0aW9uIGRvY0V2ZW50SGFuZGxlcjxFdmVudE5hbWUgZXh0ZW5kcyBrZXlvZiBHbG9iYWxFdmVudEhhbmRsZXJzRXZlbnRNYXA+KHRoaXM6IERvY3VtZW50RnJhZ21lbnQgfCBEb2N1bWVudCwgZXY6IEdsb2JhbEV2ZW50SGFuZGxlcnNFdmVudE1hcFtFdmVudE5hbWVdKSB7XG4gIGlmICghZXZlbnRPYnNlcnZhdGlvbnMuaGFzKHRoaXMpKVxuICAgIGV2ZW50T2JzZXJ2YXRpb25zLnNldCh0aGlzLCBuZXcgTWFwKCkpO1xuXG4gIGNvbnN0IG9ic2VydmF0aW9ucyA9IGV2ZW50T2JzZXJ2YXRpb25zLmdldCh0aGlzKSEuZ2V0KGV2LnR5cGUgYXMga2V5b2YgR2xvYmFsRXZlbnRIYW5kbGVyc0V2ZW50TWFwKTtcbiAgaWYgKG9ic2VydmF0aW9ucykge1xuICAgIGxldCB0YXJnZXQgPSBldi50YXJnZXQ7XG4gICAgd2hpbGUgKGlzTm9kZSh0YXJnZXQpKSB7XG4gICAgICBjb25zdCBjb250YWluZXJPYnNlcnZhdGlvbnMgPSBvYnNlcnZhdGlvbnMuZ2V0KHRhcmdldCBhcyBFbGVtZW50KTtcbiAgICAgIGlmIChjb250YWluZXJPYnNlcnZhdGlvbnMpIHtcbiAgICAgICAgZm9yIChjb25zdCBvIG9mIGNvbnRhaW5lck9ic2VydmF0aW9ucykge1xuICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICBjb25zdCB7IHB1c2gsIHRlcm1pbmF0ZSwgY29udGFpbmVyUmVmLCBzZWxlY3RvciwgaW5jbHVkZUNoaWxkcmVuIH0gPSBvO1xuICAgICAgICAgICAgY29uc3QgY29udGFpbmVyID0gY29udGFpbmVyUmVmLmRlcmVmKCk7XG4gICAgICAgICAgICBpZiAoIWNvbnRhaW5lciB8fCAhY29udGFpbmVyLmlzQ29ubmVjdGVkKSB7XG4gICAgICAgICAgICAgIGNvbnN0IG1zZyA9IFwiQ29udGFpbmVyIGAjXCIgKyBjb250YWluZXI/LmlkICsgXCI+XCIgKyAoc2VsZWN0b3IgfHwgJycpICsgXCJgIHJlbW92ZWQgZnJvbSBET00uIFJlbW92aW5nIHN1YnNjcmlwdGlvblwiO1xuICAgICAgICAgICAgICBjb250YWluZXJPYnNlcnZhdGlvbnMuZGVsZXRlKG8pO1xuICAgICAgICAgICAgICB0ZXJtaW5hdGUobmV3IEVycm9yKG1zZykpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgaWYgKHNlbGVjdG9yKSB7XG4gICAgICAgICAgICAgICAgLy8gUHVzaCBvbmNlIGZvciBlYWNoIGVsZW1lbnQgbWF0Y2hpbmcgdGhlIHNlbGVjdG9yIHRoYXQgaXMgKG9yLCBpZiBpbmNsdWRlQ2hpbGRyZW4sIGNvbnRhaW5zKVxuICAgICAgICAgICAgICAgIC8vIHRoZSBldmVudCB0YXJnZXQgYW5kIGlzIGEgZGVzY2VuZGFudCBvZiB0aGUgY29udGFpbmVyLiBUaGlzIGlzIHRoZSBzYW1lIHNldCBvZiBlbGVtZW50cyBhc1xuICAgICAgICAgICAgICAgIC8vIGNvbnRhaW5lci5xdWVyeVNlbGVjdG9yQWxsKHNlbGVjdG9yKSBmaWx0ZXJlZCBieSB0aG9zZSBjb25kaXRpb25zLCBidXQgZm91bmQgYnkgd2Fsa2luZyBmcm9tXG4gICAgICAgICAgICAgICAgLy8gdGhlIHRhcmdldCB1cCB0byB0aGUgY29udGFpbmVyIChleGNsdXNpdmUpLCByYXRoZXIgdGhhbiBzZWFyY2hpbmcgdGhlIHdob2xlIGNvbnRhaW5lci5cbiAgICAgICAgICAgICAgICAvLyBOb3RlOiBzZWxlY3RvcnMgYXJlIG5ldmVyIHJlbGF0aXZlIHRvIHRoZSBjb250YWluZXIgKGVnLiBgOnNjb3BlYCksIGFzIHdoZW4oKSByZWplY3RzIHRoZW1cbiAgICAgICAgICAgICAgICBsZXQgbWF0Y2hlcyA9IDA7XG4gICAgICAgICAgICAgICAgbGV0IG4gPSBldi50YXJnZXQgYXMgTm9kZSB8IG51bGw7XG4gICAgICAgICAgICAgICAgZm9yICg7IG4gJiYgbiAhPT0gY29udGFpbmVyOyBuID0gbi5wYXJlbnROb2RlKSB7XG4gICAgICAgICAgICAgICAgICBpZiAobi5ub2RlVHlwZSA9PT0gMSAvKiBFTEVNRU5UX05PREUgKi8gJiYgKGluY2x1ZGVDaGlsZHJlbiB8fCBuID09PSBldi50YXJnZXQpICYmIChuIGFzIEVsZW1lbnQpLm1hdGNoZXMoc2VsZWN0b3IpKVxuICAgICAgICAgICAgICAgICAgICBtYXRjaGVzICs9IDE7XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGlmIChuID09PSBjb250YWluZXIpIHtcbiAgICAgICAgICAgICAgICAgIHdoaWxlIChtYXRjaGVzLS0pXG4gICAgICAgICAgICAgICAgICAgIHB1c2goZXYpO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICBpZiAoaW5jbHVkZUNoaWxkcmVuID8gY29udGFpbmVyLmNvbnRhaW5zKGV2LnRhcmdldCBhcyBOb2RlKSA6IGV2LnRhcmdldCA9PT0gY29udGFpbmVyKVxuICAgICAgICAgICAgICAgICAgcHVzaChldilcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH0gY2F0Y2ggKGV4KSB7XG4gICAgICAgICAgICBjb25zb2xlLndhcm4oJ2RvY0V2ZW50SGFuZGxlcicsIGV4KTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgaWYgKCFjb250YWluZXJPYnNlcnZhdGlvbnMuc2l6ZSlcbiAgICAgICAgICBvYnNlcnZhdGlvbnMuZGVsZXRlKHRhcmdldCBhcyBFbGVtZW50KTtcbiAgICAgIH1cblxuICAgICAgaWYgKHRhcmdldCA9PT0gdGhpcykgYnJlYWs7XG4gICAgICB0YXJnZXQgPSB0YXJnZXQucGFyZW50Tm9kZTtcbiAgICB9XG4gIH1cbn1cblxuZnVuY3Rpb24gaXNDU1NTZWxlY3RvcihzOiBzdHJpbmcpOiBzIGlzIENTU0lkZW50aWZpZXIge1xuICByZXR1cm4gQm9vbGVhbihzICYmIChzLnN0YXJ0c1dpdGgoJyMnKSB8fCBzLnN0YXJ0c1dpdGgoJy4nKSB8fCAocy5zdGFydHNXaXRoKCdbJykgJiYgcy5lbmRzV2l0aCgnXScpKSkpO1xufVxuXG5mdW5jdGlvbiBjaGlsZGxlc3M8VCBleHRlbmRzIHN0cmluZyB8IG51bGw+KHNlbDogVCk6IFQgZXh0ZW5kcyBudWxsID8geyBpbmNsdWRlQ2hpbGRyZW46IHRydWUsIHNlbGVjdG9yOiBudWxsIH0gOiB7IGluY2x1ZGVDaGlsZHJlbjogYm9vbGVhbiwgc2VsZWN0b3I6IFQgfSB7XG4gIGNvbnN0IGluY2x1ZGVDaGlsZHJlbiA9ICFzZWwgfHwgIXNlbC5lbmRzV2l0aCgnPicpXG4gIHJldHVybiB7IGluY2x1ZGVDaGlsZHJlbiwgc2VsZWN0b3I6IGluY2x1ZGVDaGlsZHJlbiA/IHNlbCA6IHNlbC5zbGljZSgwLCAtMSkgfSBhcyBhbnk7XG59XG5cbmZ1bmN0aW9uIHBhcnNlV2hlblNlbGVjdG9yPEV2ZW50TmFtZSBleHRlbmRzIHN0cmluZz4od2hhdDogSXNWYWxpZFdoZW5TZWxlY3RvcjxFdmVudE5hbWU+KTogdW5kZWZpbmVkIHwgW1JldHVyblR5cGU8dHlwZW9mIGNoaWxkbGVzcz4sIGtleW9mIEdsb2JhbEV2ZW50SGFuZGxlcnNFdmVudE1hcF0ge1xuICBjb25zdCBwYXJ0cyA9IHdoYXQuc3BsaXQoJzonKTtcbiAgaWYgKHBhcnRzLmxlbmd0aCA9PT0gMSkge1xuICAgIGlmIChpc0NTU1NlbGVjdG9yKHBhcnRzWzBdKSlcbiAgICAgIHJldHVybiBbY2hpbGRsZXNzKHBhcnRzWzBdKSwgXCJjaGFuZ2VcIl07XG4gICAgcmV0dXJuIFt7IGluY2x1ZGVDaGlsZHJlbjogdHJ1ZSwgc2VsZWN0b3I6IG51bGwgfSwgcGFydHNbMF0gYXMga2V5b2YgR2xvYmFsRXZlbnRIYW5kbGVyc0V2ZW50TWFwXTtcbiAgfVxuICBpZiAocGFydHMubGVuZ3RoID09PSAyKSB7XG4gICAgaWYgKGlzQ1NTU2VsZWN0b3IocGFydHNbMV0pICYmICFpc0NTU1NlbGVjdG9yKHBhcnRzWzBdKSlcbiAgICAgIHJldHVybiBbY2hpbGRsZXNzKHBhcnRzWzFdKSwgcGFydHNbMF0gYXMga2V5b2YgR2xvYmFsRXZlbnRIYW5kbGVyc0V2ZW50TWFwXVxuICB9XG4gIHJldHVybiB1bmRlZmluZWQ7XG59XG5cbmZ1bmN0aW9uIGRvVGhyb3cobWVzc2FnZTogc3RyaW5nKTogbmV2ZXIge1xuICB0aHJvdyBuZXcgRXJyb3IobWVzc2FnZSk7XG59XG5cbmZ1bmN0aW9uIHdoZW5FdmVudDxFdmVudE5hbWUgZXh0ZW5kcyBzdHJpbmc+KGNvbnRhaW5lcjogRWxlbWVudCwgd2hhdDogSXNWYWxpZFdoZW5TZWxlY3RvcjxFdmVudE5hbWU+KSB7XG4gIGNvbnN0IFt7IGluY2x1ZGVDaGlsZHJlbiwgc2VsZWN0b3IgfSwgZXZlbnROYW1lXSA9IHBhcnNlV2hlblNlbGVjdG9yKHdoYXQpID8/IGRvVGhyb3coXCJJbnZhbGlkIFdoZW5TZWxlY3RvcjogXCIgKyB3aGF0KTtcblxuICBpZiAoIWV2ZW50T2JzZXJ2YXRpb25zLmhhcyhjb250YWluZXIub3duZXJEb2N1bWVudCkpXG4gICAgZXZlbnRPYnNlcnZhdGlvbnMuc2V0KGNvbnRhaW5lci5vd25lckRvY3VtZW50LCBuZXcgTWFwKCkpO1xuXG4gIGlmICghZXZlbnRPYnNlcnZhdGlvbnMuZ2V0KGNvbnRhaW5lci5vd25lckRvY3VtZW50KSEuaGFzKGV2ZW50TmFtZSkpIHtcbiAgICBjb250YWluZXIub3duZXJEb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKGV2ZW50TmFtZSwgZG9jRXZlbnRIYW5kbGVyLCB7XG4gICAgICBwYXNzaXZlOiB0cnVlLFxuICAgICAgY2FwdHVyZTogdHJ1ZVxuICAgIH0pO1xuICAgIGV2ZW50T2JzZXJ2YXRpb25zLmdldChjb250YWluZXIub3duZXJEb2N1bWVudCkhLnNldChldmVudE5hbWUsIG5ldyBXZWFrTWFwKCkpO1xuICB9XG5cbiAgY29uc3Qgb2JzZXJ2YXRpb25zID0gZXZlbnRPYnNlcnZhdGlvbnMuZ2V0KGNvbnRhaW5lci5vd25lckRvY3VtZW50KSEuZ2V0KGV2ZW50TmFtZSkhO1xuICAvLyBXaGVuIHRoZSBjb25zdW1lcihzKSBzdG9wLCByZW1vdmUgdGhpcyBvYnNlcnZhdGlvbiwgYW5kIHRoZSBjb250YWluZXIncyBlbnRyeSBvbmNlIGl0IGhhcyBub25lLlxuICAvLyBUaGUgY29udGFpbmVyJ3MgU2V0IGlzIGxvb2tlZCB1cCBhdCB0aGUgdGltZSwgbm90IGNhcHR1cmVkIGhlcmUsIGFzIGFuIGVtcHR5IFNldCBtYXkgaGF2ZSBiZWVuIHJlbW92ZWRcbiAgLy8gYW5kIHJlcGxhY2VkIGluIHRoZSBtZWFudGltZS5cbiAgY29uc3QgcXVldWUgPSBxdWV1ZUl0ZXJhdGFibGVJdGVyYXRvcjxHbG9iYWxFdmVudEhhbmRsZXJzRXZlbnRNYXBba2V5b2YgR2xvYmFsRXZlbnRIYW5kbGVyc0V2ZW50TWFwXT4oKCkgPT4ge1xuICAgIGNvbnN0IGNvbnRhaW5lck9ic2VydmF0aW9ucyA9IG9ic2VydmF0aW9ucy5nZXQoY29udGFpbmVyKTtcbiAgICBpZiAoY29udGFpbmVyT2JzZXJ2YXRpb25zPy5kZWxldGUoZGV0YWlscykgJiYgIWNvbnRhaW5lck9ic2VydmF0aW9ucy5zaXplKVxuICAgICAgb2JzZXJ2YXRpb25zLmRlbGV0ZShjb250YWluZXIpO1xuICB9KTtcbiAgY29uc3QgZGV0YWlsczogRXZlbnRPYnNlcnZhdGlvbjxrZXlvZiBHbG9iYWxFdmVudEhhbmRsZXJzRXZlbnRNYXA+ID0ge1xuICAgIHB1c2g6IHF1ZXVlLnB1c2gsXG4gICAgdGVybWluYXRlKGV4OiBFcnJvcikgeyBxdWV1ZS5yZXR1cm4/LihleCkgfSxcbiAgICBjb250YWluZXJSZWY6IG5ldyBXZWFrUmVmKGNvbnRhaW5lciksXG4gICAgaW5jbHVkZUNoaWxkcmVuLFxuICAgIHNlbGVjdG9yXG4gIH07XG5cbiAgY29udGFpbmVyQW5kU2VsZWN0b3JzTW91bnRlZChjb250YWluZXIsIHNlbGVjdG9yID8gW3NlbGVjdG9yXSA6IHVuZGVmaW5lZClcbiAgICAudGhlbihfID0+IHtcbiAgICAgIC8vIERvbid0IHN0YXJ0IG9ic2VydmluZyBpZiB0aGUgY29uc3VtZXIocykgc3RvcHBlZCB3aGlsZSB3YWl0aW5nIGZvciB0aGUgY29udGFpbmVyIHRvIGJlIG1vdW50ZWRcbiAgICAgIGlmIChxdWV1ZS5sZW5ndGggPCAwKVxuICAgICAgICByZXR1cm47XG4gICAgICBpZiAoIW9ic2VydmF0aW9ucy5oYXMoY29udGFpbmVyKSlcbiAgICAgICAgb2JzZXJ2YXRpb25zLnNldChjb250YWluZXIsIG5ldyBTZXQoKSk7XG4gICAgICBvYnNlcnZhdGlvbnMuZ2V0KGNvbnRhaW5lcikhLmFkZChkZXRhaWxzKTtcbiAgICB9KTtcblxuICByZXR1cm4gcXVldWUubXVsdGkoKTtcbn1cblxuYXN5bmMgZnVuY3Rpb24qIGRvbmVJbW1lZGlhdGVseTxaPigpOiBBc3luY0l0ZXJhYmxlSXRlcmF0b3I8Wj4ge1xuICByZXR1cm4gdW5kZWZpbmVkIGFzIFo7XG59XG5cbi8qIFN5bnRhY3RpYyBzdWdhcjogY2hhaW5Bc3luYyBkZWNvcmF0ZXMgdGhlIHNwZWNpZmllZCBpdGVyYXRvciBzbyBpdCBjYW4gYmUgbWFwcGVkIGJ5XG4gIGEgZm9sbG93aW5nIGZ1bmN0aW9uLCBvciB1c2VkIGRpcmVjdGx5IGFzIGFuIGl0ZXJhYmxlICovXG5mdW5jdGlvbiBjaGFpbkFzeW5jPEEgZXh0ZW5kcyBBc3luY0V4dHJhSXRlcmFibGU8WD4sIFg+KHNyYzogQSk6IE1hcHBhYmxlSXRlcmFibGU8QT4ge1xuICBmdW5jdGlvbiBtYXBwYWJsZUFzeW5jSXRlcmFibGUobWFwcGVyOiBQYXJhbWV0ZXJzPHR5cGVvZiBzcmMubWFwPlswXSkge1xuICAgIHJldHVybiBzcmMubWFwKG1hcHBlcik7XG4gIH1cblxuICByZXR1cm4gT2JqZWN0LmFzc2lnbihpdGVyYWJsZUhlbHBlcnMobWFwcGFibGVBc3luY0l0ZXJhYmxlIGFzIHVua25vd24gYXMgQXN5bmNJdGVyYWJsZTxBPiksIHtcbiAgICBbU3ltYm9sLmFzeW5jSXRlcmF0b3JdOiAoKSA9PiBzcmNbU3ltYm9sLmFzeW5jSXRlcmF0b3JdKClcbiAgfSkgYXMgTWFwcGFibGVJdGVyYWJsZTxBPjtcbn1cblxuZnVuY3Rpb24gaXNWYWxpZFdoZW5TZWxlY3Rvcih3aGF0OiBXaGVuUGFyYW1ldGVyKTogd2hhdCBpcyBWYWxpZFdoZW5TZWxlY3RvciB7XG4gIGlmICghd2hhdClcbiAgICB0aHJvdyBuZXcgRXJyb3IoJ0ZhbHN5IGFzeW5jIHNvdXJjZSB3aWxsIG5ldmVyIGJlIHJlYWR5XFxuXFxuJyArIEpTT04uc3RyaW5naWZ5KHdoYXQpKTtcbiAgcmV0dXJuIHR5cGVvZiB3aGF0ID09PSAnc3RyaW5nJyAmJiB3aGF0WzBdICE9PSAnQCcgJiYgQm9vbGVhbihwYXJzZVdoZW5TZWxlY3Rvcih3aGF0KSk7XG59XG5cbmFzeW5jIGZ1bmN0aW9uKiBvbmNlPFQ+KHA6IFByb21pc2U8VD4pIHtcbiAgeWllbGQgcDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHdoZW48UyBleHRlbmRzIFdoZW5QYXJhbWV0ZXJzPihjb250YWluZXI6IEVsZW1lbnQsIC4uLnNvdXJjZXM6IFMpOiBXaGVuUmV0dXJuPFM+IHtcbiAgaWYgKCFzb3VyY2VzIHx8IHNvdXJjZXMubGVuZ3RoID09PSAwKSB7XG4gICAgcmV0dXJuIGNoYWluQXN5bmMod2hlbkV2ZW50KGNvbnRhaW5lciwgXCJjaGFuZ2VcIikpIGFzIHVua25vd24gYXMgV2hlblJldHVybjxTPjtcbiAgfVxuXG4gIGNvbnN0IGl0ZXJhdG9ycyA9IHNvdXJjZXMuZmlsdGVyKHdoYXQgPT4gdHlwZW9mIHdoYXQgIT09ICdzdHJpbmcnIHx8IHdoYXRbMF0gIT09ICdAJykubWFwKHdoYXQgPT4gdHlwZW9mIHdoYXQgPT09ICdzdHJpbmcnXG4gICAgPyB3aGVuRXZlbnQoY29udGFpbmVyLCB3aGF0KVxuICAgIDogaXNFbGVtZW50KHdoYXQpXG4gICAgICA/IHdoZW5FdmVudCh3aGF0LCBcImNoYW5nZVwiKVxuICAgICAgOiBpc1Byb21pc2VMaWtlKHdoYXQpXG4gICAgICAgID8gb25jZSh3aGF0KVxuICAgICAgICA6IHdoYXQpO1xuXG4gIGlmIChzb3VyY2VzLmluY2x1ZGVzKCdAc3RhcnQnKSkge1xuICAgIC8vIE5COiB1c2UgYSBmbGFnLCBub3QgYnkgcmVwbGFjaW5nIGBuZXh0YCwgYXMgYGZvciBhd2FpdGAgcmVhZHMgYG5leHRgIG9ubHkgb25jZSAoIzU3KVxuICAgIGxldCBzdGFydGVkID0gZmFsc2U7XG4gICAgY29uc3Qgc3RhcnQ6IEFzeW5jSXRlcmFibGVJdGVyYXRvcjx7fT4gPSB7XG4gICAgICBbU3ltYm9sLmFzeW5jSXRlcmF0b3JdOiAoKSA9PiBzdGFydCxcbiAgICAgIG5leHQoKSB7XG4gICAgICAgIGlmIChzdGFydGVkKVxuICAgICAgICAgIHJldHVybiBQcm9taXNlLnJlc29sdmUoeyBkb25lOiB0cnVlLCB2YWx1ZTogdW5kZWZpbmVkIH0pO1xuICAgICAgICBzdGFydGVkID0gdHJ1ZTtcbiAgICAgICAgcmV0dXJuIFByb21pc2UucmVzb2x2ZSh7IGRvbmU6IGZhbHNlLCB2YWx1ZToge30gfSk7XG4gICAgICB9LFxuICAgICAgcmV0dXJuKHY/OiBhbnkpIHtcbiAgICAgICAgc3RhcnRlZCA9IHRydWU7XG4gICAgICAgIHJldHVybiBQcm9taXNlLnJlc29sdmUoeyBkb25lOiB0cnVlLCB2YWx1ZTogdiB9KTtcbiAgICAgIH1cbiAgICB9O1xuICAgIGl0ZXJhdG9ycy5wdXNoKHN0YXJ0KTtcbiAgfVxuXG4gIGlmIChzb3VyY2VzLmluY2x1ZGVzKCdAcmVhZHknKSkge1xuICAgIGNvbnN0IHdhdGNoU2VsZWN0b3JzID0gc291cmNlcy5maWx0ZXIoaXNWYWxpZFdoZW5TZWxlY3RvcikubWFwKHdoYXQgPT4gcGFyc2VXaGVuU2VsZWN0b3Iod2hhdCk/LlswXSk7XG5cbiAgICBjb25zdCBpc01pc3NpbmcgPSAoc2VsOiBDU1NJZGVudGlmaWVyIHwgc3RyaW5nIHwgbnVsbCB8IHVuZGVmaW5lZCk6IHNlbCBpcyBDU1NJZGVudGlmaWVyID0+IEJvb2xlYW4odHlwZW9mIHNlbCA9PT0gJ3N0cmluZycgJiYgIWNvbnRhaW5lci5xdWVyeVNlbGVjdG9yKHNlbCkpO1xuXG4gICAgY29uc3QgbWlzc2luZyA9IHdhdGNoU2VsZWN0b3JzLm1hcCh3ID0+IHc/LnNlbGVjdG9yKS5maWx0ZXIoaXNNaXNzaW5nKTtcblxuICAgIGxldCBldmVudHM6IEFzeW5jSXRlcmF0b3I8YW55LCBhbnksIHVuZGVmaW5lZD4gfCB1bmRlZmluZWQgPSB1bmRlZmluZWQ7XG4gICAgY29uc3QgYWk6IEFzeW5jSXRlcmFibGVJdGVyYXRvcjxhbnk+ID0ge1xuICAgICAgW1N5bWJvbC5hc3luY0l0ZXJhdG9yXSgpIHsgcmV0dXJuIGFpIH0sXG4gICAgICB0aHJvdyhleDogYW55KSB7XG4gICAgICAgIGlmIChldmVudHM/LnRocm93KSByZXR1cm4gZXZlbnRzLnRocm93KGV4KTtcbiAgICAgICAgcmV0dXJuIFByb21pc2UucmVzb2x2ZSh7IGRvbmU6IHRydWUsIHZhbHVlOiBleCB9KTtcbiAgICAgIH0sXG4gICAgICByZXR1cm4odj86IGFueSkge1xuICAgICAgICBpZiAoZXZlbnRzPy5yZXR1cm4pIHJldHVybiBldmVudHMucmV0dXJuKHYpO1xuICAgICAgICByZXR1cm4gUHJvbWlzZS5yZXNvbHZlKHsgZG9uZTogdHJ1ZSwgdmFsdWU6IHYgfSk7XG4gICAgICB9LFxuICAgICAgbmV4dCgpIHtcbiAgICAgICAgaWYgKGV2ZW50cykgcmV0dXJuIGV2ZW50cy5uZXh0KCk7XG5cbiAgICAgICAgcmV0dXJuIGNvbnRhaW5lckFuZFNlbGVjdG9yc01vdW50ZWQoY29udGFpbmVyLCBtaXNzaW5nKS50aGVuKCgpID0+IHtcbiAgICAgICAgICBjb25zdCBtZXJnZWQgPSAoaXRlcmF0b3JzLmxlbmd0aCA+IDEpXG4gICAgICAgICAgICA/IG1lcmdlKC4uLml0ZXJhdG9ycylcbiAgICAgICAgICAgIDogaXRlcmF0b3JzLmxlbmd0aCA9PT0gMVxuICAgICAgICAgICAgICA/IGl0ZXJhdG9yc1swXVxuICAgICAgICAgICAgICA6IGRvbmVJbW1lZGlhdGVseSgpO1xuXG4gICAgICAgICAgLy8gTm93IGV2ZXJ5dGhpbmcgaXMgcmVhZHksIHdlIHNpbXBseSBkZWxlZ2F0ZSBhbGwgYXN5bmMgb3BzIHRvIHRoZSB1bmRlcmx5aW5nXG4gICAgICAgICAgLy8gbWVyZ2VkIGFzeW5jSXRlcmF0b3IgXCJldmVudHNcIlxuICAgICAgICAgIGV2ZW50cyA9IG1lcmdlZFtTeW1ib2wuYXN5bmNJdGVyYXRvcl0oKTtcblxuICAgICAgICAgIHJldHVybiB7IGRvbmU6IGZhbHNlLCB2YWx1ZTogUmVhZHkgfTtcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfTtcbiAgICByZXR1cm4gY2hhaW5Bc3luYyhpdGVyYWJsZUhlbHBlcnMoYWkpKTtcbiAgfVxuXG4gIGNvbnN0IG1lcmdlZCA9IChpdGVyYXRvcnMubGVuZ3RoID4gMSlcbiAgICA/IG1lcmdlKC4uLml0ZXJhdG9ycylcbiAgICA6IGl0ZXJhdG9ycy5sZW5ndGggPT09IDFcbiAgICAgID8gaXRlcmF0b3JzWzBdXG4gICAgICA6IChkb25lSW1tZWRpYXRlbHk8V2hlbkl0ZXJhdGVkVHlwZTxTPj4oKSk7XG5cbiAgcmV0dXJuIGNoYWluQXN5bmMoaXRlcmFibGVIZWxwZXJzKG1lcmdlZCkpO1xufVxuXG5mdW5jdGlvbiBjb250YWluZXJBbmRTZWxlY3RvcnNNb3VudGVkKGNvbnRhaW5lcjogRWxlbWVudCwgc2VsZWN0b3JzPzogc3RyaW5nW10pIHtcbiAgZnVuY3Rpb24gY29udGFpbmVySXNJbkRPTSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoY29udGFpbmVyLmlzQ29ubmVjdGVkKVxuICAgICAgcmV0dXJuIFByb21pc2UucmVzb2x2ZSgpO1xuXG4gICAgY29uc3QgcHJvbWlzZSA9IG5ldyBQcm9taXNlPHZvaWQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICAgIHJldHVybiBuZXcgTXV0YXRpb25PYnNlcnZlcigocmVjb3JkcywgbXV0YXRpb24pID0+IHtcbiAgICAgICAgaWYgKHJlY29yZHMuc29tZShyID0+IHIuYWRkZWROb2Rlcz8ubGVuZ3RoKSkge1xuICAgICAgICAgIGlmIChjb250YWluZXIuaXNDb25uZWN0ZWQpIHtcbiAgICAgICAgICAgIG11dGF0aW9uLmRpc2Nvbm5lY3QoKTtcbiAgICAgICAgICAgIHJlc29sdmUoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHJlY29yZHMuc29tZShyID0+IFsuLi5yLnJlbW92ZWROb2Rlc10uc29tZShyID0+IHIgPT09IGNvbnRhaW5lciB8fCByLmNvbnRhaW5zKGNvbnRhaW5lcikpKSkge1xuICAgICAgICAgIG11dGF0aW9uLmRpc2Nvbm5lY3QoKTtcbiAgICAgICAgICByZWplY3QobmV3IEVycm9yKFwiUmVtb3ZlZCBmcm9tIERPTVwiKSk7XG4gICAgICAgIH1cbiAgICAgIH0pLm9ic2VydmUoY29udGFpbmVyLm93bmVyRG9jdW1lbnQuYm9keSwge1xuICAgICAgICBzdWJ0cmVlOiB0cnVlLFxuICAgICAgICBjaGlsZExpc3Q6IHRydWVcbiAgICAgIH0pXG4gICAgfSk7XG5cbiAgICBpZiAoREVCVUcpIHtcbiAgICAgIGNvbnN0IHN0YWNrID0gbmV3IEVycm9yKCkuc3RhY2s/LnJlcGxhY2UoL15FcnJvci8sIGBFbGVtZW50IG5vdCBtb3VudGVkIGFmdGVyICR7dGltZU91dFdhcm4gLyAxMDAwfSBzZWNvbmRzOmApO1xuICAgICAgY29uc3Qgd2FyblRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICAgIGNvbnNvbGUud2FybihzdGFjayArIFwiXFxuXCIgKyBjb250YWluZXIub3V0ZXJIVE1MKTtcbiAgICAgICAgLy9yZWplY3QobmV3IEVycm9yKFwiRWxlbWVudCBub3QgbW91bnRlZCBhZnRlciA1IHNlY29uZHNcIikpO1xuICAgICAgfSwgdGltZU91dFdhcm4pO1xuXG4gICAgICBwcm9taXNlLmZpbmFsbHkoKCkgPT4gY2xlYXJUaW1lb3V0KHdhcm5UaW1lcikpXG4gICAgfVxuXG4gICAgcmV0dXJuIHByb21pc2U7XG4gIH1cblxuICBmdW5jdGlvbiBhbGxTZWxlY3RvcnNQcmVzZW50KG1pc3Npbmc6IHN0cmluZ1tdKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgbWlzc2luZyA9IG1pc3NpbmcuZmlsdGVyKHNlbCA9PiAhY29udGFpbmVyLnF1ZXJ5U2VsZWN0b3Ioc2VsKSlcbiAgICBpZiAoIW1pc3NpbmcubGVuZ3RoKSB7XG4gICAgICByZXR1cm4gUHJvbWlzZS5yZXNvbHZlKCk7IC8vIE5vdGhpbmcgaXMgbWlzc2luZ1xuICAgIH1cblxuICAgIGNvbnN0IHByb21pc2UgPSBuZXcgUHJvbWlzZTx2b2lkPihyZXNvbHZlID0+IG5ldyBNdXRhdGlvbk9ic2VydmVyKChyZWNvcmRzLCBtdXRhdGlvbikgPT4ge1xuICAgICAgaWYgKHJlY29yZHMuc29tZShyID0+IHIuYWRkZWROb2Rlcz8ubGVuZ3RoKSkge1xuICAgICAgICBpZiAobWlzc2luZy5ldmVyeShzZWwgPT4gY29udGFpbmVyLnF1ZXJ5U2VsZWN0b3Ioc2VsKSkpIHtcbiAgICAgICAgICBtdXRhdGlvbi5kaXNjb25uZWN0KCk7XG4gICAgICAgICAgcmVzb2x2ZSgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSkub2JzZXJ2ZShjb250YWluZXIsIHtcbiAgICAgIHN1YnRyZWU6IHRydWUsXG4gICAgICBjaGlsZExpc3Q6IHRydWVcbiAgICB9KSk7XG5cbiAgICAvKiBkZWJ1Z2dpbmcgaGVscDogd2FybiBpZiB3YWl0aW5nIGEgbG9uZyB0aW1lIGZvciBhIHNlbGVjdG9ycyB0byBiZSByZWFkeSAqL1xuICAgIGlmIChERUJVRykge1xuICAgICAgY29uc3Qgc3RhY2sgPSBuZXcgRXJyb3IoKS5zdGFjaz8ucmVwbGFjZSgvXkVycm9yLywgYE1pc3Npbmcgc2VsZWN0b3JzIGFmdGVyICR7dGltZU91dFdhcm4gLyAxMDAwfSBzZWNvbmRzOiBgKSA/PyAnPz8nO1xuICAgICAgY29uc3Qgd2FyblRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICAgIGNvbnNvbGUud2FybihzdGFjayArIG1pc3NpbmcgKyBcIlxcblwiKTtcbiAgICAgIH0sIHRpbWVPdXRXYXJuKTtcblxuICAgICAgcHJvbWlzZS5maW5hbGx5KCgpID0+IGNsZWFyVGltZW91dCh3YXJuVGltZXIpKVxuICAgIH1cblxuICAgIHJldHVybiBwcm9taXNlO1xuICB9XG4gIGlmIChzZWxlY3RvcnM/Lmxlbmd0aClcbiAgICByZXR1cm4gY29udGFpbmVySXNJbkRPTSgpLnRoZW4oKCkgPT4gYWxsU2VsZWN0b3JzUHJlc2VudChzZWxlY3RvcnMpKVxuICByZXR1cm4gY29udGFpbmVySXNJbkRPTSgpO1xufVxuIiwgIi8qIFR5cGVzIGZvciB0YWcgY3JlYXRpb24sIGltcGxlbWVudGVkIGJ5IGB0YWcoKWAgaW4gYWktdWkudHMuXG4gIE5vIGNvZGUvZGF0YSBpcyBkZWNsYXJlZCBpbiB0aGlzIGZpbGUgKGV4Y2VwdCB0aGUgcmUtZXhwb3J0ZWQgc3ltYm9scyBmcm9tIGl0ZXJhdG9ycy50cykuXG4qL1xuXG5pbXBvcnQgdHlwZSB7IEFzeW5jRXh0cmFJdGVyYWJsZSwgQXN5bmNQcm92aWRlciwgSWdub3JlLCBJdGVyYWJsZVByb3BlcnRpZXMsIEl0ZXJhYmxlUHJvcGVydHlQcmltaXRpdmUsIEl0ZXJhYmxlUHJvcGVydHlWYWx1ZSwgSXRlcmFibGVUeXBlIH0gZnJvbSBcIi4vaXRlcmF0b3JzLmpzXCI7XG5pbXBvcnQgdHlwZSB7IFVuaXF1ZUlEIH0gZnJvbSBcIi4vYWktdWkuanNcIjtcblxuZXhwb3J0IHR5cGUgQ2hpbGRUYWdzID0gTm9kZSAvLyBUaGluZ3MgdGhhdCBhcmUgRE9NIG5vZGVzIChpbmNsdWRpbmcgZWxlbWVudHMpXG4gIHwgbnVtYmVyIHwgc3RyaW5nIHwgYm9vbGVhbiAvLyBUaGluZ3MgdGhhdCBjYW4gYmUgY29udmVydGVkIHRvIHRleHQgbm9kZXMgdmlhIHRvU3RyaW5nXG4gIHwgdW5kZWZpbmVkIHwgdm9pZCAvLyBBIHZhbHVlIHRoYXQgd29uJ3QgZ2VuZXJhdGUgYW4gZWxlbWVudFxuICB8IHR5cGVvZiBJZ25vcmUgLy8gQSB2YWx1ZSB0aGF0IHdvbid0IGdlbmVyYXRlIGFuIGVsZW1lbnRcbiAgLy8gTkI6IHdlIGNhbid0IGNoZWNrIHRoZSBjb250YWluZWQgdHlwZSBhdCBydW50aW1lLCBzbyB3ZSBoYXZlIHRvIGJlIGxpYmVyYWxcbiAgLy8gYW5kIHdhaXQgZm9yIHRoZSBkZS1jb250YWlubWVudCB0byBmYWlsIGlmIGl0IHR1cm5zIG91dCB0byBub3QgYmUgYSBgQ2hpbGRUYWdzYFxuICB8IEFzeW5jSXRlcmFibGU8Q2hpbGRUYWdzPiB8IEFzeW5jSXRlcmF0b3I8Q2hpbGRUYWdzPiB8IFByb21pc2VMaWtlPENoaWxkVGFncz4gLy8gVGhpbmdzIHRoYXQgd2lsbCByZXNvbHZlIHRvIGFueSBvZiB0aGUgYWJvdmVcbiAgfCBBcnJheTxDaGlsZFRhZ3M+XG4gIHwgSXRlcmFibGU8Q2hpbGRUYWdzPiAvLyBJdGVyYWJsZSB0aGluZ3MgdGhhdCBob2xkIHRoZSBhYm92ZSwgbGlrZSBBcnJheXMsIEhUTUxDb2xsZWN0aW9uLCBOb2RlTGlzdFxuXG4vKiBUeXBlcyB1c2VkIHRvIHZhbGlkYXRlIGFuIGV4dGVuZGVkIHRhZyBkZWNsYXJhdGlvbiAqL1xuXG50eXBlIERlZXBQYXJ0aWFsPFg+ID0gW1hdIGV4dGVuZHMgW3t9XSA/IHsgW0sgaW4ga2V5b2YgWF0/OiBEZWVwUGFydGlhbDxYW0tdPiB9IDogWFxudHlwZSBOZXZlckVtcHR5PE8gZXh0ZW5kcyBvYmplY3Q+ID0ge30gZXh0ZW5kcyBPID8gbmV2ZXIgOiBPXG50eXBlIE9taXRUeXBlPFQsIFY+ID0gW3sgW0sgaW4ga2V5b2YgVCBhcyBUW0tdIGV4dGVuZHMgViA/IG5ldmVyIDogS106IFRbS10gfV1bbnVtYmVyXVxudHlwZSBQaWNrVHlwZTxULCBWPiA9IFt7IFtLIGluIGtleW9mIFQgYXMgVFtLXSBleHRlbmRzIFYgPyBLIDogbmV2ZXJdOiBUW0tdIH1dW251bWJlcl1cblxuLy8gRm9yIGluZm9ybWF0aXZlIHB1cnBvc2VzIC0gdW51c2VkIGluIHByYWN0aWNlXG5pbnRlcmZhY2UgX05vdF9EZWNsYXJlZF8geyB9XG5pbnRlcmZhY2UgX05vdF9BcnJheV8geyB9XG50eXBlIEV4Y2Vzc0tleXM8QSwgQj4gPVxuICBBIGV4dGVuZHMgYW55W11cbiAgPyBCIGV4dGVuZHMgYW55W11cbiAgPyBFeGNlc3NLZXlzPEFbbnVtYmVyXSwgQltudW1iZXJdPlxuICA6IF9Ob3RfQXJyYXlfXG4gIDogQiBleHRlbmRzIGFueVtdXG4gID8gX05vdF9BcnJheV9cbiAgOiBOZXZlckVtcHR5PE9taXRUeXBlPHtcbiAgICBbSyBpbiBrZXlvZiBBXTogSyBleHRlbmRzIGtleW9mIEJcbiAgICA/IEFbS10gZXh0ZW5kcyAoQltLXSBleHRlbmRzIEZ1bmN0aW9uID8gQltLXSA6IERlZXBQYXJ0aWFsPEJbS10+KVxuICAgID8gbmV2ZXIgOiBCW0tdXG4gICAgOiBfTm90X0RlY2xhcmVkX1xuICB9LCBuZXZlcj4+XG5cbnR5cGUgT3ZlcmxhcHBpbmdLZXlzPEEsQj4gPSBCIGV4dGVuZHMgbmV2ZXIgPyBuZXZlclxuICA6IEEgZXh0ZW5kcyBuZXZlciA/IG5ldmVyXG4gIDoga2V5b2YgQSAmIGtleW9mIEJcblxudHlwZSBDaGVja1Byb3BlcnR5Q2xhc2hlczxCYXNlQ3JlYXRvciBleHRlbmRzIEV4VGFnQ3JlYXRvcjxhbnk+LCBEIGV4dGVuZHMgT3ZlcnJpZGVzLCBSZXN1bHQgPSBuZXZlcj5cbiAgPSAoT3ZlcmxhcHBpbmdLZXlzPERbJ292ZXJyaWRlJ10sRFsnZGVjbGFyZSddPlxuICAgIHwgT3ZlcmxhcHBpbmdLZXlzPERbJ2l0ZXJhYmxlJ10sRFsnZGVjbGFyZSddPlxuICAgIHwgT3ZlcmxhcHBpbmdLZXlzPERbJ2l0ZXJhYmxlJ10sRFsnb3ZlcnJpZGUnXT5cbiAgICB8IE92ZXJsYXBwaW5nS2V5czxEWydpdGVyYWJsZSddLE9taXQ8VGFnQ3JlYXRvckF0dHJpYnV0ZXM8QmFzZUNyZWF0b3I+LCBrZXlvZiBCYXNlSXRlcmFibGVzPEJhc2VDcmVhdG9yPj4+XG4gICAgfCBPdmVybGFwcGluZ0tleXM8RFsnZGVjbGFyZSddLFRhZ0NyZWF0b3JBdHRyaWJ1dGVzPEJhc2VDcmVhdG9yPj5cbiAgKSBleHRlbmRzIG5ldmVyXG4gID8gRXhjZXNzS2V5czxEWydvdmVycmlkZSddLCBUYWdDcmVhdG9yQXR0cmlidXRlczxCYXNlQ3JlYXRvcj4+IGV4dGVuZHMgbmV2ZXJcbiAgICA/IFJlc3VsdFxuICAgIDogeyAnYG92ZXJyaWRlYCBoYXMgcHJvcGVydGllcyBub3QgaW4gdGhlIGJhc2UgdGFnIG9yIG9mIHRoZSB3cm9uZyB0eXBlLCBhbmQgc2hvdWxkIG1hdGNoJzogRXhjZXNzS2V5czxEWydvdmVycmlkZSddLCBUYWdDcmVhdG9yQXR0cmlidXRlczxCYXNlQ3JlYXRvcj4+IH1cbiAgOiBPbWl0VHlwZTx7XG4gICAgJ2BkZWNsYXJlYCBjbGFzaGVzIHdpdGggYmFzZSBwcm9wZXJ0aWVzJzogT3ZlcmxhcHBpbmdLZXlzPERbJ2RlY2xhcmUnXSxUYWdDcmVhdG9yQXR0cmlidXRlczxCYXNlQ3JlYXRvcj4+LFxuICAgICdgaXRlcmFibGVgIGNsYXNoZXMgd2l0aCBiYXNlIHByb3BlcnRpZXMnOiBPdmVybGFwcGluZ0tleXM8RFsnaXRlcmFibGUnXSxPbWl0PFRhZ0NyZWF0b3JBdHRyaWJ1dGVzPEJhc2VDcmVhdG9yPiwga2V5b2YgQmFzZUl0ZXJhYmxlczxCYXNlQ3JlYXRvcj4+PixcbiAgICAnYGl0ZXJhYmxlYCBjbGFzaGVzIHdpdGggYG92ZXJyaWRlYCc6IE92ZXJsYXBwaW5nS2V5czxEWydpdGVyYWJsZSddLERbJ292ZXJyaWRlJ10+LFxuICAgICdgaXRlcmFibGVgIGNsYXNoZXMgd2l0aCBgZGVjbGFyZWAnOiBPdmVybGFwcGluZ0tleXM8RFsnaXRlcmFibGUnXSxEWydkZWNsYXJlJ10+LFxuICAgICdgb3ZlcnJpZGVgIGNsYXNoZXMgd2l0aCBgZGVjbGFyZWAnOiBPdmVybGFwcGluZ0tleXM8RFsnb3ZlcnJpZGUnXSxEWydkZWNsYXJlJ10+XG4gIH0sIG5ldmVyPlxuXG4vKiBUeXBlcyB0aGF0IGZvcm0gdGhlIGRlc2NyaXB0aW9uIG9mIGFuIGV4dGVuZGVkIHRhZyAqL1xuXG5leHBvcnQgdHlwZSBPdmVycmlkZXMgPSB7XG4gIC8qIFZhbHVlcyBmb3IgcHJvcGVydGllcyB0aGF0IGFscmVhZHkgZXhpc3QgaW4gYW55IGJhc2UgYSB0YWcgaXMgZXh0ZW5kZWQgZnJvbSAqL1xuICBvdmVycmlkZT86IG9iamVjdDtcbiAgLyogRGVjbGFyYXRpb24gYW5kIGRlZmF1bHQgdmFsdWVzIGZvciBuZXcgcHJvcGVydGllcyBpbiB0aGlzIHRhZyBkZWZpbml0aW9uLiAqL1xuICBkZWNsYXJlPzogb2JqZWN0O1xuICAvKiBEZWNsYXJhdGlvbiBhbmQgZGVmYXVsdCB2YWx1ZWVzIGZvciBub3cgcHJvcGVydGllcyB0aGF0IGFyZSBib3hlZCBieSBkZWZpbmVJdGVyYWJsZVByb3BlcnRpZXMgKi9cbiAgaXRlcmFibGU/OiB7IFtrOiBzdHJpbmddOiBJdGVyYWJsZVByb3BlcnR5VmFsdWUgfTtcbiAgLyogU3BlY2lmaWNhdGlvbiBvZiB0aGUgdHlwZXMgb2YgZWxlbWVudHMgYnkgSUQgdGhhdCBhcmUgY29udGFpbmVkIGJ5IHRoaXMgdGFnICovXG4gIGlkcz86IHsgW2lkOiBzdHJpbmddOiBUYWdDcmVhdG9yRnVuY3Rpb248YW55PjsgfTtcbiAgLyogU3RhdGljIENTUyByZWZlcmVuY2VkIGJ5IHRoaXMgdGFnICovXG4gIHN0eWxlcz86IHN0cmluZztcbn1cblxuaW50ZXJmYWNlIFRhZ0NyZWF0b3JGb3JJRFM8SSBleHRlbmRzIE5vbk51bGxhYmxlPE92ZXJyaWRlc1snaWRzJ10+PiB7XG4gIDxjb25zdCBLIGV4dGVuZHMga2V5b2YgST4oXG4gICAgYXR0cnM6eyBpZDogSyB9ICYgRXhjbHVkZTxQYXJhbWV0ZXJzPElbS10+WzBdLCBDaGlsZFRhZ3M+LFxuICAgIC4uLmNoaWxkcmVuOiBDaGlsZFRhZ3NbXVxuICApOiBSZXR1cm5UeXBlPElbS10+XG59XG5cbnR5cGUgSURTPEkgZXh0ZW5kcyBPdmVycmlkZXNbJ2lkcyddPiA9IEkgZXh0ZW5kcyBOb25OdWxsYWJsZTxPdmVycmlkZXNbJ2lkcyddPiA/IHtcbiAgaWRzOiB7XG4gICAgW0ogaW4ga2V5b2YgSV06IFJldHVyblR5cGU8SVtKXT47XG4gIH0gJiBUYWdDcmVhdG9yRm9ySURTPEk+XG59IDogeyBpZHM6IHt9IH1cblxuZXhwb3J0IHR5cGUgQ29uc3RydWN0ZWQgPSB7XG4gIGNvbnN0cnVjdGVkOiAoKSA9PiAoQ2hpbGRUYWdzIHwgdm9pZCB8IFByb21pc2VMaWtlPHZvaWQgfCBDaGlsZFRhZ3M+IHwgSXRlcmFibGVUeXBlPHZvaWQgfCBDaGlsZFRhZ3M+KTtcbn1cblxuLy8gSW5mZXIgdGhlIGVmZmVjdGl2ZSBzZXQgb2YgYXR0cmlidXRlcyBmcm9tIGFuIEV4VGFnQ3JlYXRvclxuZXhwb3J0IHR5cGUgVGFnQ3JlYXRvckF0dHJpYnV0ZXM8VCBleHRlbmRzIEV4VGFnQ3JlYXRvcjxhbnk+PiA9IFQgZXh0ZW5kcyBFeFRhZ0NyZWF0b3I8aW5mZXIgQmFzZUF0dHJzPlxuICA/IEJhc2VBdHRyc1xuICA6IG5ldmVyXG5cbi8vIEluZmVyIHRoZSBlZmZlY3RpdmUgc2V0IG9mIGl0ZXJhYmxlIGF0dHJpYnV0ZXMgZnJvbSB0aGUgX2FuY2VzdG9yc18gb2YgYW4gRXhUYWdDcmVhdG9yXG50eXBlIEJhc2VJdGVyYWJsZXM8QmFzZT4gPVxuICBCYXNlIGV4dGVuZHMgRXhUYWdDcmVhdG9yPGluZmVyIF9CYXNlLCBpbmZlciBTdXBlciwgaW5mZXIgU3VwZXJEZWZzIGV4dGVuZHMgT3ZlcnJpZGVzLCBpbmZlciBfU3RhdGljcz5cbiAgPyBCYXNlSXRlcmFibGVzPFN1cGVyPiBleHRlbmRzIG5ldmVyXG4gICAgPyBTdXBlckRlZnNbJ2l0ZXJhYmxlJ10gZXh0ZW5kcyBvYmplY3RcbiAgICAgID8gU3VwZXJEZWZzWydpdGVyYWJsZSddXG4gICAgICA6IHt9XG4gICAgOiBCYXNlSXRlcmFibGVzPFN1cGVyPiAmIFN1cGVyRGVmc1snaXRlcmFibGUnXVxuICA6IG5ldmVyXG5cbi8vIFdvcmsgb3V0IHRoZSB0eXBlcyBvZiBhbGwgdGhlIG5vbi1pdGVyYWJsZSBwcm9wZXJ0aWVzIG9mIGFuIEV4VGFnQ3JlYXRvclxudHlwZSBDb21iaW5lZE5vbkl0ZXJhYmxlUHJvcGVydGllczxEIGV4dGVuZHMgT3ZlcnJpZGVzLCBCYXNlIGV4dGVuZHMgRXhUYWdDcmVhdG9yPGFueT4+ID1cbiAgRFsnZGVjbGFyZSddXG4gICYgRFsnb3ZlcnJpZGUnXVxuICAmIElEUzxEWydpZHMnXT5cbiAgJiBPbWl0PFRhZ0NyZWF0b3JBdHRyaWJ1dGVzPEJhc2U+LCBrZXlvZiBEWydpdGVyYWJsZSddPlxuXG50eXBlIENvbWJpbmVkSXRlcmFibGVQcm9wZXJ0aWVzPEQgZXh0ZW5kcyBPdmVycmlkZXMsIEJhc2UgZXh0ZW5kcyBFeFRhZ0NyZWF0b3I8YW55Pj4gPSBCYXNlSXRlcmFibGVzPEJhc2U+ICYgRFsnaXRlcmFibGUnXVxuXG5leHBvcnQgY29uc3QgY2FsbFN0YWNrU3ltYm9sID0gU3ltYm9sKCdjYWxsU3RhY2snKTtcbmV4cG9ydCBpbnRlcmZhY2UgQ29uc3RydWN0b3JDYWxsU3RhY2sgZXh0ZW5kcyBUYWdDcmVhdGlvbk9wdGlvbnMge1xuICBbY2FsbFN0YWNrU3ltYm9sXT86IE92ZXJyaWRlc1tdO1xuICBbazogc3RyaW5nXTogdW5rbm93blxufVxuXG5leHBvcnQgaW50ZXJmYWNlIEV4dGVuZFRhZ0Z1bmN0aW9uIHsgKGF0dHJzOiBDb25zdHJ1Y3RvckNhbGxTdGFjayB8IENoaWxkVGFncywgLi4uY2hpbGRyZW46IENoaWxkVGFnc1tdKTogRWxlbWVudCB9XG5cbmludGVyZmFjZSBJbnN0YW5jZVVuaXF1ZUlEIHsgW1VuaXF1ZUlEXTogc3RyaW5nIH1cbmV4cG9ydCB0eXBlIEluc3RhbmNlPFQgPSBJbnN0YW5jZVVuaXF1ZUlEPiA9IEluc3RhbmNlVW5pcXVlSUQgJiBUXG5cbmV4cG9ydCBpbnRlcmZhY2UgRXh0ZW5kVGFnRnVuY3Rpb25JbnN0YW5jZSBleHRlbmRzIEV4dGVuZFRhZ0Z1bmN0aW9uIHtcbiAgc3VwZXI6IFRhZ0NyZWF0b3I8RWxlbWVudD47XG4gIGRlZmluaXRpb246IE92ZXJyaWRlcztcbiAgdmFsdWVPZjogKCkgPT4gc3RyaW5nO1xuICBleHRlbmRlZDogKHRoaXM6IFRhZ0NyZWF0b3I8RWxlbWVudD4sIF9vdmVycmlkZXM6IE92ZXJyaWRlcyB8ICgoaW5zdGFuY2U/OiBJbnN0YW5jZSkgPT4gT3ZlcnJpZGVzKSkgPT4gRXh0ZW5kVGFnRnVuY3Rpb25JbnN0YW5jZTtcbn1cblxuaW50ZXJmYWNlIFRhZ0NvbnN0dWN0b3Ige1xuICBjb25zdHJ1Y3RvcjogRXh0ZW5kVGFnRnVuY3Rpb25JbnN0YW5jZTtcbn1cblxudHlwZSBDb21iaW5lZFRoaXNUeXBlPEQgZXh0ZW5kcyBPdmVycmlkZXMsIEJhc2UgZXh0ZW5kcyBFeFRhZ0NyZWF0b3I8YW55Pj4gPVxuICBUYWdDb25zdHVjdG9yICZcbiAgUmVhZFdyaXRlQXR0cmlidXRlczxcbiAgICBJdGVyYWJsZVByb3BlcnRpZXM8Q29tYmluZWRJdGVyYWJsZVByb3BlcnRpZXM8RCwgQmFzZT4+XG4gICAgJiBDb21iaW5lZE5vbkl0ZXJhYmxlUHJvcGVydGllczxELCBCYXNlPixcbiAgICBEWydkZWNsYXJlJ11cbiAgICAmIERbJ292ZXJyaWRlJ11cbiAgICAmIENvbWJpbmVkSXRlcmFibGVQcm9wZXJ0aWVzPEQsIEJhc2U+XG4gICAgJiBPbWl0PFRhZ0NyZWF0b3JBdHRyaWJ1dGVzPEJhc2U+LCBrZXlvZiBDb21iaW5lZEl0ZXJhYmxlUHJvcGVydGllczxELCBCYXNlPj5cbiAgPlxuXG50eXBlIFN0YXRpY1JlZmVyZW5jZXM8RGVmaW5pdGlvbnMgZXh0ZW5kcyBPdmVycmlkZXMsIEJhc2UgZXh0ZW5kcyBFeFRhZ0NyZWF0b3I8YW55Pj4gPSBQaWNrVHlwZTxcbiAgRGVmaW5pdGlvbnNbJ2RlY2xhcmUnXVxuICAmIERlZmluaXRpb25zWydvdmVycmlkZSddXG4gICYgVGFnQ3JlYXRvckF0dHJpYnV0ZXM8QmFzZT4sXG4gIGFueVxuPlxuXG4vKiBUaGUgdGFnIGNyZWF0b3IgcmV0dXJuZWQgYnkgZXh0ZW5kZWQoLi4uKSwgb3IgYSB0eXBlIGRlc2NyaWJpbmcgd2h5IHRoZSBkZWZpbml0aW9ucyBhcmUgaW52YWxpZCAqL1xudHlwZSBFeHRlbmRlZFRhZ1Jlc3VsdDxCYXNlQ3JlYXRvciBleHRlbmRzIEV4VGFnQ3JlYXRvcjxhbnk+LCBTdXBwbGllZERlZmluaXRpb25zLCBEZWZpbml0aW9ucyBleHRlbmRzIE92ZXJyaWRlcz4gPVxuICBDaGVja0NvbnN0cnVjdGVkUmV0dXJuPFN1cHBsaWVkRGVmaW5pdGlvbnMsXG4gICAgQ2hlY2tQcm9wZXJ0eUNsYXNoZXM8QmFzZUNyZWF0b3IsIERlZmluaXRpb25zLFxuICAgICAgRXhUYWdDcmVhdG9yPFxuICAgICAgICBJdGVyYWJsZVByb3BlcnRpZXM8Q29tYmluZWRJdGVyYWJsZVByb3BlcnRpZXM8RGVmaW5pdGlvbnMsIEJhc2VDcmVhdG9yPj5cbiAgICAgICAgJiBDb21iaW5lZE5vbkl0ZXJhYmxlUHJvcGVydGllczxEZWZpbml0aW9ucywgQmFzZUNyZWF0b3I+LFxuICAgICAgICBCYXNlQ3JlYXRvcixcbiAgICAgICAgRGVmaW5pdGlvbnMsXG4gICAgICAgIFN0YXRpY1JlZmVyZW5jZXM8RGVmaW5pdGlvbnMsIEJhc2VDcmVhdG9yPlxuICAgICAgPlxuICAgID5cbiAgPlxuXG4vLyBgdGhpc2AgaW4gdGhpcy5leHRlbmRlZCguLi4pIGlzIEJhc2VDcmVhdG9yXG5pbnRlcmZhY2UgRXh0ZW5kZWRUYWcge1xuICA8XG4gICAgQmFzZUNyZWF0b3IgZXh0ZW5kcyBFeFRhZ0NyZWF0b3I8YW55PixcbiAgICBTdXBwbGllZERlZmluaXRpb25zLFxuICAgIERlZmluaXRpb25zIGV4dGVuZHMgT3ZlcnJpZGVzID0gU3VwcGxpZWREZWZpbml0aW9ucyBleHRlbmRzIE92ZXJyaWRlcyA/IFN1cHBsaWVkRGVmaW5pdGlvbnMgOiB7fSxcbiAgICBUYWdJbnN0YW5jZSBleHRlbmRzIEluc3RhbmNlVW5pcXVlSUQgPSBJbnN0YW5jZVVuaXF1ZUlEXG4gID4odGhpczogQmFzZUNyZWF0b3IsIF86IChpbnN0OlRhZ0luc3RhbmNlKSA9PiBTdXBwbGllZERlZmluaXRpb25zICYgVGhpc1R5cGU8Q29tYmluZWRUaGlzVHlwZTxEZWZpbml0aW9ucywgQmFzZUNyZWF0b3I+PilcbiAgOiBFeHRlbmRlZFRhZ1Jlc3VsdDxCYXNlQ3JlYXRvciwgU3VwcGxpZWREZWZpbml0aW9ucywgRGVmaW5pdGlvbnM+XG5cbiAgPFxuICAgIEJhc2VDcmVhdG9yIGV4dGVuZHMgRXhUYWdDcmVhdG9yPGFueT4sXG4gICAgU3VwcGxpZWREZWZpbml0aW9ucyxcbiAgICBEZWZpbml0aW9ucyBleHRlbmRzIE92ZXJyaWRlcyA9IFN1cHBsaWVkRGVmaW5pdGlvbnMgZXh0ZW5kcyBPdmVycmlkZXMgPyBTdXBwbGllZERlZmluaXRpb25zIDoge31cbiAgPih0aGlzOiBCYXNlQ3JlYXRvciwgXzogU3VwcGxpZWREZWZpbml0aW9ucyAmIFRoaXNUeXBlPENvbWJpbmVkVGhpc1R5cGU8RGVmaW5pdGlvbnMsIEJhc2VDcmVhdG9yPj4pXG4gIDogRXh0ZW5kZWRUYWdSZXN1bHQ8QmFzZUNyZWF0b3IsIFN1cHBsaWVkRGVmaW5pdGlvbnMsIERlZmluaXRpb25zPlxufVxuXG50eXBlIENoZWNrSXNJdGVyYWJsZVByb3BlcnR5VmFsdWU8VCwgUHJlZml4IGV4dGVuZHMgc3RyaW5nID0gJyc+ID0ge1xuICBbSyBpbiBrZXlvZiBUXTogRXhjbHVkZTxUW0tdLCB1bmRlZmluZWQ+IGV4dGVuZHMgSXRlcmFibGVQcm9wZXJ0eVByaW1pdGl2ZVxuICA/IG5ldmVyIC8vIFRoaXMgaXNuJ3QgYSBwcm9ibGVtIGFzIGl0J3MgYW4gSXRlcmFibGVQcm9wZXJ0eVByaW1pdGl2ZVxuICA6IEV4Y2x1ZGU8VFtLXSwgdW5kZWZpbmVkPiBleHRlbmRzIEZ1bmN0aW9uXG4gICAgPyB7IFtQIGluIGAke1ByZWZpeH0ke0sgJiBzdHJpbmd9YF06IEV4Y2x1ZGU8VFtLXSwgdW5kZWZpbmVkPiB9IC8vIEl0ZXJhYmxlUHJvcGVydHlQcmltaXRpdmUgZG9lc24ndCBhbGxvdyBGdW5jdGlvbnNcbiAgICA6IEV4Y2x1ZGU8VFtLXSwgdW5kZWZpbmVkPiBleHRlbmRzIG9iamVjdCAvLyBJdGVyYWJsZVByb3BlcnR5UHJpbWl0aXZlIGFsbG93cyBvYmplY3RzIGlmIHRoZXkgYXJlIGFyZSBtYXBzIG9mIEl0ZXJhYmxlUHJvcGVydHlQcmltaXRpdmVzXG4gICAgICA/IEV4Y2x1ZGU8VFtLXSwgdW5kZWZpbmVkPiBleHRlbmRzIEFycmF5PGluZmVyIFo+IC8vIC4uLi5vciBhcnJheXMgb2YgSXRlcmFibGVQcm9wZXJ0eVByaW1pdGl2ZXNcbiAgICAgICAgPyBaIGV4dGVuZHMgSXRlcmFibGVQcm9wZXJ0eVZhbHVlID8gbmV2ZXIgOiB7IFtQIGluIGAke1ByZWZpeH0ke0sgJiBzdHJpbmd9YF06IEV4Y2x1ZGU8WltdLCB1bmRlZmluZWQ+IH0vLyBJZiBpdCdzIGFuIGFycmF5bSBjaGVjayB0aGUgYXJyYXkgbWVtYmVyIHVuaW9uIGlzIGFsc28gYXNzaWduYWJsZSB0byBJdGVyYWJsZVByb3BlcnR5UHJpbWl0aXZlXG4gICAgICAgIDogQ2hlY2tJc0l0ZXJhYmxlUHJvcGVydHlWYWx1ZTxFeGNsdWRlPFRbS10sIHVuZGVmaW5lZD4sIGAke1ByZWZpeH0ke0sgJiBzdHJpbmd9LmA+XG4gICAgICA6IHsgW1AgaW4gYCR7UHJlZml4fSR7SyAmIHN0cmluZ31gXTogRXhjbHVkZTxUW0tdLCB1bmRlZmluZWQ+IH1cbn1ba2V5b2YgVF0gZXh0ZW5kcyBpbmZlciBPXG4gID8geyBbSyBpbiBrZXlvZiBPXTogT1tLXSB9XG4gIDogbmV2ZXI7XG5cbnR5cGUgQ2hlY2tDb25zdHJ1Y3RlZFJldHVybjxTdXBwbGllZERlZmluaXRpb25zLCBSZXN1bHQ+ID1cbiAgU3VwcGxpZWREZWZpbml0aW9ucyBleHRlbmRzIHsgY29uc3RydWN0ZWQ6IGFueSB9XG4gID8gU3VwcGxpZWREZWZpbml0aW9ucyBleHRlbmRzIENvbnN0cnVjdGVkXG4gICAgPyBSZXN1bHRcbiAgICA6IHsgXCJgY29uc3RydWN0ZWRgIGRvZXMgbm90IHJldHVybiBDaGlsZFRhZ3NcIjogU3VwcGxpZWREZWZpbml0aW9uc1snY29uc3RydWN0ZWQnXSB9XG4gIDogRXhjZXNzS2V5czxTdXBwbGllZERlZmluaXRpb25zLCBPdmVycmlkZXMgJiBDb25zdHJ1Y3RlZD4gZXh0ZW5kcyBuZXZlclxuICAgID8gUmVzdWx0XG4gICAgOiBTdXBwbGllZERlZmluaXRpb25zIGV4dGVuZHMgeyBpdGVyYWJsZTogYW55IH1cbiAgICAgID8geyBcIlRoZSBleHRlbmRlZCB0YWcgZGVmaW50aW9uIGNvbnRhaW5zIG5vbi1pdGVyYWJsZSB0eXBlc1wiOiBFeGNsdWRlPENoZWNrSXNJdGVyYWJsZVByb3BlcnR5VmFsdWU8U3VwcGxpZWREZWZpbml0aW9uc1snaXRlcmFibGUnXT4sIHVuZGVmaW5lZD4gfVxuICAgICAgOiB7IFwiVGhlIGV4dGVuZGVkIHRhZyBkZWZpbnRpb24gY29udGFpbnMgdW5rbm93biBvciBpbmNvcnJlY3RseSB0eXBlZCBrZXlzXCI6IGtleW9mIEV4Y2Vzc0tleXM8U3VwcGxpZWREZWZpbml0aW9ucywgT3ZlcnJpZGVzICYgQ29uc3RydWN0ZWQ+IH1cblxuZXhwb3J0IGludGVyZmFjZSBUYWdDcmVhdGlvbk9wdGlvbnMge1xuICBkZWJ1Z2dlcj86IGJvb2xlYW5cbn1cblxudHlwZSBSZVR5cGVkRXZlbnRIYW5kbGVyczxUPiA9IHtcbiAgW0sgaW4ga2V5b2YgVF06IEsgZXh0ZW5kcyBrZXlvZiBHbG9iYWxFdmVudEhhbmRsZXJzXG4gICAgPyBFeGNsdWRlPEdsb2JhbEV2ZW50SGFuZGxlcnNbS10sIG51bGw+IGV4dGVuZHMgKGU6IGluZmVyIEUpPT5pbmZlciBSXG4gICAgICA/ICgoZTogRSk9PlIpIHwgbnVsbFxuICAgICAgOiBUW0tdXG4gICAgOiBUW0tdXG59XG5cbnR5cGUgQXN5bmNBdHRyPFg+ID0gQXN5bmNQcm92aWRlcjxYPiB8IFByb21pc2VMaWtlPEFzeW5jUHJvdmlkZXI8WD4gfCBYPlxuZXhwb3J0IHR5cGUgUG9zc2libHlBc3luYzxYPiA9IFtYXSBleHRlbmRzIFtvYmplY3RdIC8qIE5vdCBcIm5ha2VkXCIgdG8gcHJldmVudCB1bmlvbiBkaXN0cmlidXRpb24gKi9cbiAgPyBYIGV4dGVuZHMgQXN5bmNQcm92aWRlcjxpbmZlciBVPlxuICAgID8gWCBleHRlbmRzIChBc3luY1Byb3ZpZGVyPFU+ICYgVSlcbiAgICAgID8gVSB8IEFzeW5jQXR0cjxVPiAvLyBpdGVyYWJsZSBwcm9wZXJ0eVxuICAgICAgOiBYIHwgUHJvbWlzZUxpa2U8WD4gLy8gc29tZSBvdGhlciBBc3luY1Byb3ZpZGVyXG4gICAgOiBYIGV4dGVuZHMgKGFueVtdIHwgRnVuY3Rpb24pXG4gICAgICA/IFggZXh0ZW5kcyBQYXJ0aWFsPEFzeW5jRXh0cmFJdGVyYWJsZTxpbmZlciBVPj5cbiAgICAgICAgPyBYIHwgVSB8IEFzeW5jQXR0cjxVPiAvLyBpdGVyYWJsZSBhcnJheSBwcm9wZXJ0eSwgd2hpY2ggY2FuIGJlIGFzc2lnbmVkIGEgcGxhaW4gYXJyYXlcbiAgICAgICAgOiBYIHwgQXN5bmNBdHRyPFg+ICAvLyBBcnJheSBvciBGdW5jdGlvbiwgd2hpY2ggY2FuIGJlIHByb3ZpZGVkIGFzeW5jXG4gICAgICA6IHsgW0sgaW4ga2V5b2YgWF0/OiBQb3NzaWJseUFzeW5jPFhbS10+IH0gfCBQYXJ0aWFsPFg+IHwgQXN5bmNBdHRyPFBhcnRpYWw8WD4+IC8vIE90aGVyIG9iamVjdCAtIHBhcnRpYWxseSwgcG9zc2libGUgYXN5bmNcbiAgOiBYIHwgQXN5bmNBdHRyPFg+IC8vIFNvbWV0aGluZyBlbHNlIChudW1iZXIsIGV0YyksIHdoaWNoIGNhbiBiZSBwcm92aWRlZCBhc3luY1xuXG50eXBlIFJlYWRXcml0ZUF0dHJpYnV0ZXM8RSwgQmFzZSA9IEU+ID0gRSBleHRlbmRzIHsgYXR0cmlidXRlczogYW55IH1cbiAgPyAoT21pdDxFLCAnYXR0cmlidXRlcyc+ICYge1xuICAgIGdldCBhdHRyaWJ1dGVzKCk6IE5hbWVkTm9kZU1hcDtcbiAgICBzZXQgYXR0cmlidXRlcyh2OiBQb3NzaWJseUFzeW5jPE9taXQ8QmFzZSwnYXR0cmlidXRlcyc+Pik7XG4gIH0pXG4gIDogKE9taXQ8RSwgJ2F0dHJpYnV0ZXMnPilcblxuZXhwb3J0IHR5cGUgVGFnQ3JlYXRvckFyZ3M8QT4gPSBbXSB8IFtBICYgVGFnQ3JlYXRpb25PcHRpb25zXSB8IFtBICYgVGFnQ3JlYXRpb25PcHRpb25zLCAuLi5DaGlsZFRhZ3NbXV0gfCBDaGlsZFRhZ3NbXVxuLyogQSBUYWdDcmVhdG9yIGlzIGEgZnVuY3Rpb24gdGhhdCBvcHRpb25hbGx5IHRha2VzIGF0dHJpYnV0ZXMgJiBjaGlsZHJlbiwgYW5kIGNyZWF0ZXMgdGhlIHRhZ3MuXG4gIFRoZSBhdHRyaWJ1dGVzIGFyZSBQb3NzaWJseUFzeW5jLiBUaGUgcmV0dXJuIGhhcyBgY29uc3RydWN0b3JgIHNldCB0byB0aGlzIGZ1bmN0aW9uIChzaW5jZSBpdCBpbnN0YW50aWF0ZWQgaXQpXG4qL1xuZXhwb3J0IHR5cGUgVGFnQ3JlYXRvckZ1bmN0aW9uPEJhc2UgZXh0ZW5kcyBvYmplY3Q+ID0gKC4uLmFyZ3M6IFRhZ0NyZWF0b3JBcmdzPFBvc3NpYmx5QXN5bmM8QmFzZT4gJiBUaGlzVHlwZTxCYXNlPj4pID0+IFJlYWRXcml0ZUF0dHJpYnV0ZXM8QmFzZT5cblxuLyogQSBUYWdDcmVhdG9yIGlzIFRhZ0NyZWF0b3JGdW5jdGlvbiBkZWNvcmF0ZWQgd2l0aCBzb21lIGV4dHJhIG1ldGhvZHMuIFRoZSBTdXBlciAmIFN0YXRpY3MgYXJncyBhcmUgb25seVxuZXZlciBzcGVjaWZpZWQgYnkgRXh0ZW5kZWRUYWcgKGludGVybmFsbHkpLCBhbmQgc28gaXMgbm90IGV4cG9ydGVkICovXG50eXBlIEV4VGFnQ3JlYXRvcjxCYXNlIGV4dGVuZHMgb2JqZWN0LFxuICBTdXBlciBleHRlbmRzICh1bmtub3duIHwgRXhUYWdDcmVhdG9yPGFueT4pID0gdW5rbm93bixcbiAgU3VwZXJEZWZzIGV4dGVuZHMgT3ZlcnJpZGVzID0ge30sXG4gIFN0YXRpY3MgPSB7fSxcbj4gPSBUYWdDcmVhdG9yRnVuY3Rpb248UmVUeXBlZEV2ZW50SGFuZGxlcnM8QmFzZT4+ICYge1xuICAvKiBJdCBjYW4gYWxzbyBiZSBleHRlbmRlZCAqL1xuICBleHRlbmRlZDogRXh0ZW5kZWRUYWdcbiAgLyogSXQgaXMgYmFzZWQgb24gYSBcInN1cGVyXCIgVGFnQ3JlYXRvciAqL1xuICBzdXBlcjogU3VwZXJcbiAgLyogSXQgaGFzIGEgZnVuY3Rpb24gdGhhdCBleHBvc2VzIHRoZSBkaWZmZXJlbmNlcyBiZXR3ZWVuIHRoZSB0YWdzIGl0IGNyZWF0ZXMgYW5kIGl0cyBzdXBlciAqL1xuICBkZWZpbml0aW9uPzogT3ZlcnJpZGVzICYgSW5zdGFuY2VVbmlxdWVJRDsgLyogQ29udGFpbnMgdGhlIGRlZmluaXRpb25zICYgVW5pcXVlSUQgZm9yIGFuIGV4dGVuZGVkIHRhZy4gdW5kZWZpbmVkIGZvciBiYXNlIHRhZ3MgKi9cbiAgLyogSXQgaGFzIGEgbmFtZSAoc2V0IHRvIGEgY2xhc3Mgb3IgZGVmaW5pdGlvbiBsb2NhdGlvbiksIHdoaWNoIGlzIGhlbHBmdWwgd2hlbiBkZWJ1Z2dpbmcgKi9cbiAgcmVhZG9ubHkgbmFtZTogc3RyaW5nO1xuICAvKiBDYW4gdGVzdCBpZiBhbiBlbGVtZW50IHdhcyBjcmVhdGVkIGJ5IHRoaXMgZnVuY3Rpb24gb3IgYSBiYXNlIHRhZyBmdW5jdGlvbi4gRGVjbGFyZWQgYXMgYSB0eXBlIHByZWRpY2F0ZVxuICBzbyBgaW5zdGFuY2VvZmAgbmFycm93cyB0byB0aGUgdHlwZSBvZiBlbGVtZW50IHRoaXMgZnVuY3Rpb24gY3JlYXRlcyAoVFMgNS4zKykgKi9cbiAgW1N5bWJvbC5oYXNJbnN0YW5jZV0oZWx0OiBhbnkpOiBlbHQgaXMgUmVhZFdyaXRlQXR0cmlidXRlczxSZVR5cGVkRXZlbnRIYW5kbGVyczxCYXNlPj47XG59ICYgSW5zdGFuY2VVbmlxdWVJRCAmXG4vLyBgU3RhdGljc2AgaGVyZSBpcyB0aGF0IHNhbWUgYXMgU3RhdGljUmVmZXJlbmNlczxTdXBlciwgU3VwZXJEZWZzPiwgYnV0IHRoZSBjaXJjdWxhciByZWZlcmVuY2UgYnJlYWtzIFRTXG4vLyBzbyB3ZSBjb21wdXRlIHRoZSBTdGF0aWNzIG91dHNpZGUgdGhpcyB0eXBlIGRlY2xhcmF0aW9uIGFzIHBhc3MgdGhlbSBhcyBhIHJlc3VsdFxuU3RhdGljc1xuXG5leHBvcnQgdHlwZSBUYWdDcmVhdG9yPEJhc2UgZXh0ZW5kcyBvYmplY3Q+ID0gRXhUYWdDcmVhdG9yPEJhc2UsIG5ldmVyLCBuZXZlciwge30+XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FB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QUFDdkMsYUFBTyxTQUFTLElBQUksQ0FBQyxHQUFHLElBQUksSUFBSTtBQUFBLElBQ2xDO0FBQUEsSUFDQSxVQUFVLEdBQVcsTUFBdUIsU0FBOEI7QUFDeEUsVUFBSSxTQUFTO0FBQ1gsVUFBRSxRQUFRLENBQUFDLE9BQUs7QUFDYixnQkFBTUMsT0FBTSxTQUFTLElBQUlELEVBQUMsS0FBSyxvQkFBSSxJQUErQjtBQUNsRSxtQkFBUyxJQUFJQSxJQUFHQyxJQUFHO0FBQ25CLFVBQUFBLEtBQUksSUFBSSxNQUFNLE9BQU87QUFBQSxRQUN2QixDQUFDO0FBQUEsTUFDSCxPQUNLO0FBQ0gsVUFBRSxRQUFRLENBQUFELE9BQUs7QUFDYixnQkFBTUMsT0FBTSxTQUFTLElBQUlELEVBQUM7QUFDMUIsY0FBSUMsTUFBSztBQUNQLFlBQUFBLEtBQUksT0FBTyxJQUFJO0FBQ2YsZ0JBQUksQ0FBQ0EsS0FBSTtBQUNQLHVCQUFTLE9BQU9ELEVBQUM7QUFBQSxVQUNyQjtBQUFBLFFBQ0YsQ0FBQztBQUFBLE1BQ0g7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUNGOyIsCiAgIm5hbWVzIjogWyJ2IiwgImEiLCAiZXgiLCAiZCIsICJvbmNlIiwgIm1lcmdlZCIsICJyIiwgImlkIiwgInVuaXF1ZSIsICJuIiwgImNoaWxkcmVuIiwgImUiLCAibWFwIl0KfQo=
