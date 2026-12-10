# Changelog

## 0.21.0

**Runtime behaviour changes**:

1. **`when()` results stop when their element is removed from the document**, whatever their sources. Before, only event sources noticed, and only when the next event of that type happened; a `when()` of a promise, an async iterable or `'@ready'` kept running for good. Now its consumers end (a `consume()` resolves), and each async iterable passed to `when()` is stopped with `return()`. So `this.when(source).consume(fn)` is a side effect outside the DOM whose lifetime is managed, like a binding in the layout. This applies to `elt.when(...)` and the global `when(container, ...)`. An element that is never added to the document is never removed, so its `when()` results keep going, as before. See [side effects that stop with the element](../guide/thinking-in-ai-ui.md#side-effects-that-stop-with-the-element) (#74).
2. **Objects in attributes, `override` and `declare` are merged only when that makes sense.** A plain object (an object literal, or an array) is still merged, member by member, into the property's existing object (a "deep partial"). Any other object (an instance of a class, or a `Date`, `Map`, `URL`...) is now assigned by reference. Before, it was merged into the existing object, so the property got a copy without the instance's prototype (and so without its methods), and an object with no own properties, such as a `Date` or `URL`, changed nothing. An object assigned over `null`, `undefined` or a primitive value now replaces it (with a copy, if it's a plain object). Before, it threw a `TypeError` (`Cannot convert undefined or null to object`, or `Cannot create property ... on string`). So `Panel({ shell })` with `declare: { shell: null as Shell | null }` now gives the panel your `shell`. See [objects: merged or assigned by reference](../guide/prototype.md#objects-merged-or-assigned-by-reference) (#69).

New in the types:

- An event handler in `override` has its event parameter typed from its name, as it does in an attribute object: in `override: { onkeydown(e) { ... } }`, `e` is a `KeyboardEvent`. Before, it was implicitly `any`, which `strict` TypeScript reports as an error (TS7006). A handler annotated with a narrower type than its event (`onclick(e: KeyboardEvent)`) is now reported where it's declared (#71).
- An iterable property can be passed to `when()`: `this.when(this.count)` yields the property's values. Before, TypeScript rejected it, although it worked at runtime (#74).

This release also fixes the following bugs:

- `multi()`: when the last consumer stops (with `return()` or `throw()`) while it is waiting for a value, its `return()` and the waiting `next()` now resolve straight away. Before, they waited for the source to stop, and an async generator that was awaiting something stops only when that resolves, so a `for await` loop over the `multi()` of such a generator could hang at its `break`. The source is still told to stop (#76).

Documentation (#70, #72, #73):

- In TypeScript, assigning a plain array to an iterable array property (`elt.items = [1, 2]`), or to an array nested in an iterable object, is reported as an error (TS2322), as the property's helper `map` clashes with the array's `map`. This is a limitation of TypeScript, which can't give a property different types for reading and assigning when its name isn't known in advance. The guide now explains this, and that `elt.attributes = { items: [1, 2] }` does the same thing and type-checks. The iterable array example in [prototype.md](../guide/prototype.md#iterable-array-properties) is corrected (#70).
- [Thinking in AI-UI](../guide/thinking-in-ai-ui.md#testing-outside-a-browser) has a section on testing outside a browser, with the problems reported in happy-dom: `on...` property handlers called without `this`, and `aria*` properties not reflected to attributes (#72).
- The private instance example in [instance.md](../guide/instance.md) is corrected, and typos throughout the guide are fixed (#73).

## 0.20.2

**Runtime behaviour change**: new defaults for the `tag()` options. An option that isn't specified (or is `undefined`) now takes these defaults. A value you specify always overrides the default. See [api-reference.md](../guide/api-reference.md#tag-options-defaults).

| Option | New default | Old default |
|---|---|---|
| `iterableBacklog` | `'latest'` | `'distinct'` |
| `sharedRemovalTracking` | `true` | `false` |
| `sharedRemovalError` | `true` | `false` |
| `latestAssignmentWins` (new, below) | `true` | - |

What this changes, if your code calls `tag()` without these options:
- An iterable property assigned several times before anything consumes it holds only the latest value, so a consumer that starts late receives the current value rather than every value assigned. Consumers that are already attached are unaffected.
- All the `tag()` calls for a document share one `MutationObserver` to detect removed nodes, rather than one each.
- The async iterator of dynamic content removed from the document is stopped (with `return()`) with one shared, frozen `Error`, unless `globalThis.DEBUG` is set. Before, a new `Error` listing the removed nodes was created each time.
- The most recent assignment to an attribute or iterable property wins: it stops any stream assigned to it earlier (see `latestAssignmentWins` below).

To keep the behaviour of 0.20.1, call `tag({ iterableBacklog: 'distinct', sharedRemovalTracking: false, sharedRemovalError: false, latestAssignmentWins: false })`. `Iterators.defineIterableProperty()` is unchanged: its `backlog` and `latestAssignmentWins` parameters still default to `'distinct'` and `false`.

Two new `tag()` options:

- `latestAssignmentWins` (default `true`): assigning a value, promise or stream to an attribute or iterable property stops any stream assigned to it earlier, so the most recent assignment wins. With `false`, a stream assigned with `attributes` carries on alongside a stream assigned later, and overwrites a value assigned later with its next value. See [api-reference.md](../guide/api-reference.md#tag-options-latestassignmentwins) (#64).
- `logDynamicErrors` (default `false`): an error that ends dynamic content (a child or an attribute) is always reported with `console.error`, with the element affected. Otherwise, errors are only logged when `globalThis.DEBUG` is set (#66).

The guides now state when `.multi()` is needed. AI-UI's async iterables behave like standard async generators: a generator, or a `merge()`, `combine()` or helper result, is a single iteration, which several consumers share. If you store a chain in a variable or property so it can be consumed in more than one place, end the chain with `.multi()`. That's the only place it's needed. See [thinking-in-ai-ui.md](../guide/thinking-in-ai-ui.md#10-remember-that-iterators-are-lazy-and-use-consume-sparingly) and [iterators.md](../guide/iterators.md#multi). The 0.20.0 notes now include the change this explains, as "Runtime behaviour change" 4 (#67).

This release also fixes the following bugs:

- A dynamic child (an async iterable used as a child) whose value is itself an async iterable (for example, `Iterators.map(queries, q => results(q))`), or a promise resolving to one, now works. Before, the outer iterable was stopped as soon as the inner one first updated, so its later values were never shown. Each inner iterable is now stopped when the outer one yields its next value, and they are all stopped when they are removed from the document (#65).
- When two streams are assigned to the same attribute of an element (for example, by `el.attributes = { title: a }` and then `el.attributes = { title: b }`), both are now stopped when the element is removed. Before, only the most recent was; the earlier one was left waiting, and its `finally` blocks never ran (#64).
- With `globalThis.DEBUG` set, an error that ends a dynamic child is now logged, as errors in dynamic attributes already were (#66).
- Every `when()` result is now shared, as the docs said: each consumer gets every event, and one consumer stopping doesn't stop the others. Before, this was only true of `when()` with a single event or element. With several events (`when('click:#a', 'change:#b')`), `'@ready'`, `'@start'`, a promise or an async iterable, consumers split the events between them, and the first one to stop stopped them all. (#67).

## 0.20.1

New guide: [Thinking in AI-UI: writing idiomatic components](../guide/thinking-in-ai-ui.md) explains how the features work together, and how to recognise code that uses the AI-UI API without following its model (for example, keeping the DOM in step with state by hand inside `constructed()`). It is written for LLMs and coding assistants writing AI-UI code, which should read it first, and is equally useful for people. It is linked from the README and the guide index.

This release also fixes the following bugs:

- `createElement` (used by htm and JSX) accepts HTML attribute names. `class` and `for` are mapped to `className` and `htmlFor`, lower-case names are mapped to the matching element property (`tabindex` to `tabIndex`), and other hyphenated names (`data-*`, `aria-*`) are set with `setAttribute` (static values only). Before, all of these were silently ignored. Typed JSX is unaffected, as its types already require property names (#59).
- `multi()`, and so iterable properties: a consumer that falls behind (for example, one chained through `.unique()` or an `async` mapper, during a burst of assignments) is given the most recent value it missed when it next calls `next()`, rather than waiting for the next value. Before, such a consumer could miss the final value of a burst and keep showing a stale value (#56).
- `filterMap`, and the helpers built on it (`map`, `filter`, `unique`, `initially`, `waitFor`): each `[Symbol.asyncIterator]()` call now has its own source iterator and previous value. Before, two consumers of the same mapped iterable shared one source iterator, so with a `multi()` source (including iterable properties) they competed for its values, shared `prev` (affecting `unique`), and one consumer returning closed the source for the other. Async generators return themselves from `[Symbol.asyncIterator]()`, so mapping one is unaffected. The `initially()` value is still given only to the first consumer (#56).
- `unique(fn)`: the docs now say what the code has always done: `fn(next, prev)` must return `true` when the values are *different* (so `next` is yielded). The parameter is renamed `isDifferent`. Behaviour is unchanged, except that a synchronous function no longer adds a microtask per value (#60).
- `createElement` is safe to use with the default (caching) build of htm. Before, every instance of a component built with an htm template shared the same DOM nodes for its static elements, so only the last instance kept them. `createElement` is now a `function` (not an arrow function), so it can see the `this` that htm passes. `htm/mini` was not affected (#58).
- Types: `elt instanceof SomeTag` (for base and extended tag functions) now narrows `elt` to the type of element the tag function creates, including its declared and iterable properties. Requires TypeScript 5.3 or later; older versions ignore the narrowing as before (#61).
- Types: `initially()` (helper and standalone) accepts an initial value of any type, as documented, so a placeholder such as `once(rows).initially('Loading…')` type-checks. The result is typed as a union of the iterable's type and the initial value's type (#62).
- `multi()`: calling `next()` after the source has finished now returns `{ done: true }` (or, if the source threw, the same rejection), rather than `null`. Before, helpers chained on a `multi()` of a finite source (`.map()`, `.filter()`...) threw `TypeError: Cannot read properties of null` at the end of the stream, and in the DOM the final value was replaced by the error comment (#55).
- `when('@start')` on its own now yields once and ends. Before, it yielded `{}` forever in a microtask loop (#57). `'@start'` is now documented in [when.md](../guide/when.md).

## 0.20.0

This release is mostly about reliability and speed, and nearly all existing code works unchanged. It fixes three memory leaks:
- `merge()` and `combine()` no longer grow without limit while a source is idle.
- Removed `when()` containers can be garbage collected.
- An iterable property assigned many times before anything consumes it no longer slows down with each assignment.

An iterable property can now be consumed again after every previous consumer has stopped; before, it stayed finished for good. Tag functions bound to another document or window, through `tag({ document })`, now work properly. Their `styles`, event handling and child nodes all use that document, not the global one.

`when()` finds matching elements much faster on large pages. Four new optimisations are off by default, so you can turn them on where they suit your app. TypeScript users get easier iterable properties (`Iterators.map(this.count, fn)` needs no `!`) and much better JSX checking. The type of `tag.nodes` now matches what it actually returns.

### Upgrading from 0.19.x

The rest of this section is for whoever (or whatever) is upgrading a codebase. Each item says what changed, how to tell whether a consumer is affected, and what to do. Items not listed here don't change the behaviour or types that consumers see.

0.20.0 includes the changes released in 0.19.1 and 0.19.2. Code already on 0.19.2 has these; code on 0.19.0 or 0.19.1 should check the second item:
- `void` is accepted as a `ChildTags` value, so `constructed()` and child expressions that evaluate to `void` type-check.
- Extended tags' unique IDs (`tagFn.definition[tag.UniqueID]`, also used in the tag function's `name` when no `className` is overridden) no longer start with a timestamp, and their counter starts at a random value. Only code that parses or stores these IDs is affected.
- Minor leak fixes: removed `when()` containers can be garbage collected (0.20.0 also removes their entries), and `filterMap` no longer throws if its mapper rejects after the source has finished.

#### Runtime behaviour changes (on by default)

**1. An iterable property can be consumed again after all its consumers have stopped.**
- *Before:* when every consumer of an iterable property had finished (by `break`, `return()`, or removing the only element displaying it), the property's iterator stayed closed. A consumer that started later got `{ done: true }` straight away. Assigning the property updated its value, but no iterator ever saw the change.
- *Now:* the next consumer, or the next assignment, opens a new iterator, and later consumers receive values again. This covers removing the only child that displays `this.count` and later adding another; the new child now updates.
- *Who is affected:* code that relied on an iterable property's iterator ending for good once its consumers had stopped. That's unlikely to be deliberate.
- *Memory:* between consumers, assigned values are held for the next consumer (see `iterableBacklog` below). A property that is consumed once, abandoned, then assigned many distinct values holds them all until a consumer arrives. If that pattern matters, use `tag({ iterableBacklog: 'latest' })`.

**2. Nodes, events and styles from other documents and windows.**
- `tag({ document: otherDoc })` now puts extended-tag `styles` into `otherDoc`. Before, they went into the global `document`, and the style element wasn't created in `otherDoc` if the global document already had one.
- Nodes created by another window (an iframe, or another jsdom instance) are now recognised as nodes. Before, such a node passed as the first argument to a tag function was taken as the attributes object and dropped. Inside arrays or `NodeList`s, it became text such as `[object HTMLElement]`.
- `when()` now receives events dispatched in another window. An element from another window passed to `when()` as a source is now watched for `change` events; before, this threw a `TypeError`.
- *Who is affected:* only code that uses more than one document or window.
- *Edge case:* the check no longer uses `instanceof Node`. It treats a value as a node if it has a numeric `nodeType`, a string `nodeName` and a `cloneNode` function. A plain object with all three, passed where attributes or children are expected, is now treated as a node.

**3. The `elt.ids` Proxy obeys the JavaScript Proxy rules.**
- `Object.isExtensible(elt.ids)` returns `true`; before, it threw a `TypeError`.
- `Object.preventExtensions(elt.ids)` throws AI-UI's "read-only map" `Error`, not a `TypeError`.
- Adding or setting members still throws, as before.
- *Who is affected:* only code that inspects `elt.ids` with these functions.

**4. A `merge()` or `combine()` result shared by several consumers splits its values between them (#67).**
- *Before:* every consumer waiting at the time got the same value, but only the first. Later values reached no consumer at all, so code that shared one without `.multi()` only appeared to work.
- *Now:* a `merge()` or `combine()` result, and any chain of helpers built on one, behaves like a standard async generator. Each value goes to only one consumer, and the first consumer to stop (by `break`, `return()`, or its element being removed) stops it for all of them, as before.
- *Who is affected:* code that stores a `merge()` or `combine()` result, or a chain built on one (for example, `const s = Iterators.merge(a, b).map(f)`), and consumes it in more than one place. The symptom is that some places show a value and others don't, or show an out-of-date one.
- *What to do:* end the stored chain with `.multi()`: `const s = Iterators.merge(a, b).map(f).multi()`. See the rule in [thinking-in-ai-ui.md](../guide/thinking-in-ai-ui.md#10-remember-that-iterators-are-lazy-and-use-consume-sparingly).

**No action needed.** These changed internally, and their visible behaviour is identical, including existing quirks:
- **`merge()` and `combine()`:** they no longer leak memory while a source is slow. Ordering, return values and error handling are unchanged, but see item 4 for several consumers of one result.
- **`when()` selectors:** matching walks up from the event target. A nested match still pushes the same event once for each matching ancestor.
- **Duplicate checks:** checking for repeated values in an iterable property's queue takes constant time.
- **Child node creation:** `Node` and string children take a faster path.
- **Initial values:** the test that decides whether an iterable property gets its initial value assigned again was simplified. It gives the same results.

#### Type changes that can cause new compile errors

**`tag.nodes(...)` returns `IterableIterator<ChildNode>`.**
- Its type said it returned an array, but it has returned an iterator since 0.17.1.
- *Find:* `tag.nodes(` whose result is indexed (`[0]`), or has `.length`, `.map`, `.forEach` or `.filter` used on it. Also look for the result being passed where an array is expected.
- *Fix:* `[...tag.nodes(...)]`, or `tag.nodes(x).next().value` for a single node. Spreading it (`append(...tag.nodes(...))`) and `for...of` are unaffected.
- This code already failed at runtime, so the new errors point at real bugs.
- `tag.nodes` still uses the `document` and options of the most recent `tag()` call without a namespace. In multi-document code, read `tag.nodes` straight after each `tag()` call and keep it (see the `tag.nodes` section of the API reference).

#### Type changes that remove errors

These types are now wider, so casts, `!`, `as any` and `@ts-ignore` added to work around them can be removed. **A `@ts-expect-error` that suppressed one of these errors now itself fails** with "Unused '@ts-expect-error' directive". Remove those directives.
- **Iterable array properties:** they accept a plain array as an attribute, such as `MyTag({ items: ['a', 'b'] })`. Assigning one (`this.items = [...]`) still needs a cast, because TypeScript can't type a property differently for reading and assigning.
- **`commonProperties`:** in the methods and accessors passed in `tag({ commonProperties })`, `this` is now the element plus the common properties. Before, it was only the object literal. A method whose inferred return type depends on `this` still needs an explicit return type (TS7023), as before.
- **JSX intrinsic elements** (`<div>`): their attributes accept Promises and async iterators, as tag functions do, and text and other `ChildTags` are accepted as children. Before, `children` was typed as the element's `HTMLCollection`.
- **Tag functions as JSX components** (`<MyTag>`): they accept their attributes, including iterable properties and async values, and children. Wrong and unknown attributes are still errors. `JSX.Element` is still `any`.
- **Namespaced `tag(ns, ['a', 'b'])`:** the requested names are now typed, so editors can complete them. Other names still type-check, as before.

#### New APIs (additive)

- **Standalone helpers:** `Iterators.map`, `filter`, `unique`, `initially`, `waitFor`, `multi` and `consume` take the source as their first parameter. They work on any async iterable, with or without helpers attached, and return one with helpers.
  - *Rewrite candidates:* `this.prop.map!(fn)` can become `Iterators.map(this.prop, fn)`. This is optional; both work.
  - The standalone `combine` (unchanged) has no implicit `_this` source, unlike the `.combine` helper member.
- **New options and parameters:**
  - `Iterators.inheritHelpers(inherit)`, and the `TagFunctionOptions` fields `iterableBacklog`, `sharedRemovalTracking` and `sharedRemovalError`. All are described below.
  - The `IterableBacklog` type.
  - An optional fourth parameter, `backlog`, for `Iterators.defineIterableProperty`, and an optional second parameter, `backlog`, for `Iterators.debounceQueueIteratableIterator`.
- **Newly exported type:** `PossiblyAsync<X>`, the attribute type accepted by tag functions, exported from `tags`.
- **Deprecated, still supported:** `enableOnRemovedFromDOM`.

#### Opt-in optimisations

All four are **off by default**, and leaving them off keeps 0.19.x behaviour. Each entry gives the benefit and the exact observable differences, so you can decide whether a codebase can use it. Apply each one separately.

---

**`tag({ iterableBacklog: 'latest' })`** (the default is `'distinct'`)

- **What it does:** it sets which values an iterable property holds while no consumer is waiting: before anything consumes it, or between consumers (see change 1 above). With `'distinct'`, every assigned value not already held is kept and delivered later, oldest first. With `'latest'`, only the most recent value is kept, so a consumer that starts late receives the current value, then later changes.
- **Scope:** every extended tag derived from the tag functions returned by that `tag()` call. Other `tag()` calls are unaffected.
- **Benefit:** heap bounded to one value per property, for properties assigned often but consumed late, rarely or never. For example, with 1000 assignments before the first consumer, `'distinct'` delivers 1001 values and `'latest'` delivers one.
- **Observable difference:** only values assigned while no consumer is waiting are affected. While consumers are attached and waiting, delivery is identical.
- **Safe to apply when:** every consumer of these iterable properties only needs the current state. That covers rendering children or attributes from them, `unique`, and mapping to display values.
- **Not safe when:** any consumer must see every value. That includes counting, summing or logging changes; treating an iterable property as a message or event queue; a `filterMap` or `map` mapper that uses its `prev` argument to compute deltas; and code that assigns several values before consumption and expects all of them.
- **Where to look:** consumers of `this.<iterableProp>` or `elt.<iterableProp>`: `.consume(`, `for await (... of ...)`, `Iterators.consume(`, and mappers with two parameters. Also look for repeated assignments to iterable properties in loops or event handlers that run before the consuming element exists.

---

**`tag({ sharedRemovalTracking: true })`**

- **What it does:** every `tag()` call (namespaced or not) creates a removal tracker by default. Each tracker is a `MutationObserver` on the whole document that examines every removed node, so it can stop dynamic content in removed nodes. With this option, all `tag()` calls for the same document that set it share one tracker. Calls that don't set it keep their own.
- **Benefit:** grows with the number of `tag()` calls. In jsdom, 20 subtree removals with 20 `tag()` calls took 1392 ms by default and 128 ms with this option. There's no benefit with a single `tag()` call.
- **Observable differences:** only for a node that dynamic content from *two different* `tag()` calls has registered:
  - If tag functions from different `tag()` calls attach the same kind of removal handler to the same node, only the most recent runs when the node is removed. The kinds are dynamic child content, a dynamic attribute of the same name, and legacy `onRemovedFromDOM`.
  - A node that one tracker has seen removed is treated as removed by the others.
  - The order in which stopped iterators are notified can differ.
- **Safe to apply when:** modules call `tag()` only to get their own tag functions, and don't move the same DOM nodes between dynamic content (Promise or async-iterator children and attributes) created by different modules' tag functions. That describes nearly every app.
- **Where to look:** count the `tag(` calls; it's worthwhile with several. Set the option on all of them. Look for nodes yielded by async iterators or Promises in one module and inserted as dynamic content by another module's tag functions. Look for `enableOnRemovedFromDOM` together with `onRemovedFromDOM` handlers set from more than one module on the same element.

---

**`tag({ sharedRemovalError: true })`**

- **What it does:** when dynamic content leaves the document, AI-UI calls `return(reason)` on the async iterator that generated it. By default `reason` is a new `Error`, which captures a stack trace and builds a message (empty of node details unless `DEBUG` is on). With this option, and when `globalThis.DEBUG` is not set, the same frozen `Error` is passed every time, with the message "Element(s) have been removed from the document".
- **Benefit:** saves creating an `Error` and capturing a stack each time dynamic content is removed. It's a small saving per removal, so it matters for UIs that remove a lot of dynamic content, such as long lists that re-render.
- **Observable difference:** the argument received by a custom `return()` method. Async generator functions (`async function*`) can't see it.
- **Safe to apply when:** no async iterator used as dynamic content implements `return()` and reads its argument.
- **Not safe when:** a hand-written iterator's `return(reason)` logs `reason.stack` or `reason.message`, compares `reason` objects, stores per-removal data on `reason`, or modifies it. It's frozen, so modifying it throws in strict mode.
- **Where to look:** objects implementing `return(` (or `async return(`) in classes and object literals used as async iterators that are passed as children or attribute values to tag functions.

---

**`Iterators.inheritHelpers(true)`**

- **What it does:** by default, every async iterable AI-UI creates carries the helper methods (`map`, `filter`, `multi`…) as its own non-enumerable properties. That covers the results of `merge`, `combine`, `filterMap` and every helper, plus the queues from `queueIteratableIterator` and `debounceQueueIteratableIterator`. After `inheritHelpers(true)`, those created afterwards inherit the helpers from one shared prototype instead.
  - **Not affected:** the values of iterable properties, objects passed to `iterableHelpers()` or created by `generatorHelpers()`, and async generators augmented by `augmentGlobalAsyncGenerators()`. All of these keep own properties.
  - `iterableHelpers()` still adds the helpers to any object, including plain objects that implement `AsyncIterable`.
- **Scope:** global to the AI-UI module instance. Call it once at startup, before creating any async iterables. Changing it later produces a mix of both kinds.
- **Benefit:** in V8, creating these iterables is about 5× faster (100k `filterMap` results: 194 ms by default, 37 ms with this option). Per-value throughput is unchanged. The cost is that reading a helper from one of them (such as `.map`) is about 16% slower, which usually happens once per chain.
- **Worth it when:** the app creates many helper chains. Examples are `.map()` or `.filter()` per list item, or chains rebuilt on every re-render. For a few long-lived chains, it makes no difference.
- **Observable differences, for these iterables only:**
  - `Object.hasOwn(it, 'map')` and `it.hasOwnProperty('map')` are `false`.
  - The helpers aren't listed by `Object.getOwnPropertyNames()` or `Reflect.ownKeys()`.
  - `Object.getOwnPropertyDescriptor(it, 'map')` is `undefined`.
  - `Object.getPrototypeOf(it)` is the shared prototype, not `Object.prototype`.
  - Calling helpers, `'map' in it`, iterating, `Object.keys()` and spreading behave as before; the helpers were never enumerable.
- **Safe to apply when:** nothing inspects own properties or prototypes of iterables AI-UI returned, and nothing calls `Object.setPrototypeOf` on them.
- **Where to look:** `hasOwnProperty`, `Object.hasOwn`, `getOwnPropertyNames`, `getOwnPropertyDescriptor(s)`, `Reflect.ownKeys`, `getPrototypeOf` and `setPrototypeOf`, used on values from `Iterators.*` or helper chains.
