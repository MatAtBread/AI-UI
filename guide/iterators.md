# Iterators

As you can tell, AIUI makes a lot of use of Async Iterators (hence the name: "AI-UI"!).

Later, we'll make a lot of use of async iterators created by AI-UI from standard DOM elements and events (see [Link elements dynamically](./when.md)), but before we do, you should familiarise yourself with a few general helpers provided by AI-UI for working with async iterables.

First, some clarity on terminology.
* An **AsyncIterator** is an object that resolves multiple times in the future. It has optional methods that allow the _consumer_ of these values to terminate the thing that is _generating_ them. Unlike Observables which "push" values to a subscriber, in JavaScript **iterators** are a "pull" mechanism - nothing is generated until there is a consumer for the values (it is **"lazy"**), and both the _consumer_ and _generator_ of the values can terminate the iteration.
* An **AsyncIterable** is an object that can be iterated over asynchronously, via its `[Symbol.asyncIterator]` method, which returns an AsyncIterator. An object can be both an **AsyncIterator** and **AsyncIterable** at the same time (ie. some objects can generate values from themselves), and are sometimes called an "AsyncIterableIterator".
* An **AsyncGenerator** is a function that returns an **AsyncIterable** when it is invoked, using the `yield` and `await` Javascript keywords. It's a specialised, syntactically concise way of writing AsyncIterables.

As of March 2024, none of these types have standardised prototypes, as they are not Javascript classes, but simply objects that have a standard set of interfaces, as indicated by the presence of a various well-known Symbols on objects and corresponding methods. You can find out more about the details [here](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Iteration_protocols#the_async_iterator_and_async_iterable_protocols). There are proposals to expose some of the prototypes so that they can be expanded in the future, for example the [TC39 proposal](https://github.com/tc39/proposal-async-iterator-helpers).

AI-UI has a set of helpers you can use with async iterators - obvious things like map & filter.

To use these with third-party async iterators, or the return of a standard async generator, you have a choice of three mechanisms:
* Augment the global `async function *` prototype, which is considered bad practice by some. This will make all the iterables returned by async generators have the additional functions below.
* Use the `iterableHelpers` to add the helpers to an AsyncIterator, or
* Use `generatorHelpers` function, if you want to add helpers to a generator (that returns iterables).

The first is easiest to use. If you use this method, you only need to do so once in your code and it will augment all async generators anywhere in your codebase.

```typescript
// Augments the global prototype and declares global types
import 'https://cdn.jsdelivr.net/npm/@matatbread/ai-ui/esm/augment-iterators.js';

async function *count(limit) {
  for (let i=0; i<limit; i++)
    yield i;
}

for await (const x of count(4)) console.log(x); // Logs 0,1,2,3
for await (const x of count(4).map(n => n * 2)) console.log(x); // Logs 0,2,4,6
```
From JavaScript, you can explicitly call the function, since there are no types to modify:
```javascript
// Iterators from however you load it: import, require, or as the global AIUI in a script.
Iterators.augmentGlobalAsyncGenerators();
```

The final two require that you import the functions that add the helpers:

```javascript
/* ES6 Import */
import { Iterators } from 'https://cdn.jsdelivr.net/npm/@matatbread/ai-ui/esm/ai-ui.js';
const { iterableHelpers, generatorHelpers } = Iterators;
```

```javascript
/* CommonJS */
const { Iterators } = require('@matatbread/ai-ui');
const { iterableHelpers, generatorHelpers } = Iterators;
```


```html
<script src="https://cdn.jsdelivr.net/npm/@matatbread/ai-ui/dist/ai-ui.min.js"></script>
<script>
  /* Static script */
  const { iterableHelpers, generatorHelpers } = AIUI.Iterators;
</script>
```

We can either add functionality to the generator with `generatorHelpers`, or to the result of calling the generator (the async iterable it returns) with `iterableHelpers`. `iterableHelpers` can of course be used with any async iterable, for example from a third party library.

```javascript
// Create a version of "count" whose returned iterators have helpers attached
const helpedCount1 = generatorHelpers(count);
// Now create an async iterable that has the helpers available.
const counter1 = helpedCount1(10);

// or just:
const helpedCount2 = generatorHelpers(async function *(limit) {
  for (let i=0; i<limit; i++)
    yield i;
});
const counter2 = helpedCount2(10);

// or call the intrinsic `count` and add helpers to the result:
const counter3 = iterableHelpers(count(10));
```
In each case, the resulting async iterable will function just as a standard async interable:

```javascript
for await (const x of counter3 /* or counter1, or counter2 */) {
  console.log(x); // Integers 0,1,2...9
}
```
...but will now have the following additional methods.

In addition to the _Helper Functions_ that are added to AsyncIterables, two of the functions are available as exports on the Iterators interface, `merge` and `combine` can be used directly:

## merge
```typescript
function merge<A extends (AsyncIterable<TYield> | AsyncIterator<TYield, TReturn, TNext>)[]>(...ai: A): AsyncExtraIterable<CollapseIterableType<A[number]>>;
```
Merges all the specified iterables (or iterators) into one. Every `yield` for any source is yielded to the consumer. `merge` can also be called on a helped AsyncExtraIterator:
```typescript
// Merge this.iter with the output of two generators
this.iter.merge(anotherIter1(), anotherIter2()).consume()
```

Like an async generator, a `merge()` result is a single iteration. To consume it in more than one place, end the chain with [`.multi()`](#multi).

## combine
```typescript
type CombinedIterable = {
    [k: string | number | symbol]: AsyncIterable<any>;
};
type CombinedIterableResult<S extends CombinedIterable> = AsyncExtraIterable<{
    [K in keyof S]?: S[K] extends AsyncIterable<infer T> ? T : never;
}>;
export interface CombineOptions {
    ignorePartial?: boolean;
}

function combine<S extends CombinedIterable>(src: S, opts?: CombineOptions): CombinedIterableResult<S>;
```
The `combine` function is similar to the `merge` function, but allows you to accumulate a number of sources into specified fields of a named object:

```typescript
combine({
  pos: mousePosition(),
  user: fetchUserAccount()
},{
  ignorePartial: true
}).consume(({pos,user}) => console.log(pos, user));
```
The optional flag `ignorePartial` (default: false) will only yield only complete objects where every source has yielded at least once. `combine` can also be called on a helped iterator. In this case the original iterator result can be derefrenced as `_this`;
```typescript
this.mouse.combine({ user: fetchUserAccount() }).consume(({
  _this, user
}) => console.log(_this, user));
```

Like an async generator, a `combine()` result is a single iteration. To consume it in more than one place, end the chain with [`.multi()`](#multi).

Check [here](./iterators-usage.md) to see how these helpers are used in action.

# Helper Functions

## Standalone helper functions
Each helper below is also exported by `Iterators` as a plain function that takes the source as its first parameter: `Iterators.map`, `filter`, `unique`, `initially`, `waitFor`, `multi` and `consume` (`filterMap`, `merge` and `combine` are already in this form). They work with any async iterable, whether or not the helpers have been attached to it, and return an async iterable that does have them:
```javascript
const { map, consume } = Iterators;
consume(map(plainAsyncIterable, x => x * 2), x => console.log(x));
```
They are particularly useful with [iterable properties](./prototype.md#iterable-async-helpers-need-a-tweak-to-pass-typescript-type-checking), as TypeScript types the helper members of an iterable property as optional, so `Iterators.map(this.count, fn)` needs no `!`, where `this.count.map!(fn)` does.

The `combine` helper member includes its source as `_this`. The standalone `combine` has no implicit source: pass it in the object with the others.

## map
```typescript
function map<U, R>(this: AsyncIterable<U>, mapper: (o: U, prev: R | typeof Ignore) => R | PromiseLike<R | typeof Ignore>): AsyncIterable<Awaited<R>>
```

Maps the results of an async iterable. The mapper function can itself be asynchronous.

```javascript
for await (const x of counter3.map(num => num * num)) {
  console.log(x); // Integers 0,1,4...81
}
```

Note that the map function can return the special symbol `Ignore` (which is exported by Iterators) that causes the iteration step to be "swallowed" by the function and not yield to the consumer:

```javascript
for await (const x of counter3.map(num => num & 1 ? num : Iterators.Ignore)) {
  console.log(x); // Integers 1,3,5,7,9
}
```

This makes it possible to both filter (by returning `Ignore`) and map in a single call. The map function can optionally also receive the _previous_ value yielded, making it possible to filter or map
based on the last value. For example to remove duplicates:
```javascript
const unique = counter3.map((num, prev) => num == prev ? Iterators.Ignore : num);
```

The `filter` and `unique` functions below do exactly this, but are more explicitly named making it a bit more obvious as to what they are doing.

## filter
```typescript
function filter<U>(this: AsyncIterable<U>, fn: (o: U) => boolean | PromiseLike<boolean>): AsyncIterable<U>
```

Filter the results of an async iterable. Only those vales returning `true` from the predicate are yielded to the consumer. The predicate can be asynchronous.
```javascript
for await (const x of counter3.filter(num => num % 2 === 0)) {
  console.log(x); // Integers 0,2,4,6,8
}

```
## unique
```typescript
function unique<U>(this: AsyncIterable<U>, isDifferent?: (next: U, prev: U) => boolean | PromiseLike<boolean>): AsyncIterable<U>
```

Filter the results of an async iterable to remove consecutive duplicate values. By default, a value is dropped if it is strictly equal (`===`) to the previous value yielded. The first value is always yielded.

```javascript
for await (const x of counter3.map(n => Math.floor(n / 2)).unique()) {
  console.log(x); // 0,1,2,3,4
}
```

To compare objects, arrays or other compound values, pass your own function. **It must return `true` if the values are *different*** (so `next` is yielded) and `false` if they are the same (so `next` is dropped). This is the opposite of an equality test:

```javascript
// Only yield when the `id` changes
users.unique((next, prev) => next.id !== prev.id)
```

If the function returns a Promise, `unique` waits for it before deciding.


## initially
```typescript
function initially<U, I = U>(this: AsyncIterable<U>, initValue: I): AsyncIterable<U | I>
```
Prepends a single value to a yieded sequence
```javascript
for await (const x of counter3.initially('hello')) {
  console.log(x); // 'hello',0,1,2,3,4,5,6,7,8,9
}
```

## waitFor
```typescript
function waitFor<U>(this: AsyncIterable<U>, cb: (done: (value: void | PromiseLike<void>) => void) => void): AsyncIterable<U>
```

Waits for a callback before yielding values as they arrive. For example, to yield on the next animation frame:
```javascript
for await (const x of counter3.waitFor(done => window.requestAnimationFrame(done))) {
  // We've been scheduled to run during an animation frame period
  console.log(x); // 0,1,2,3,4,5,6,7,8,9 each one logged during an animation frame
}
```

## consume
```typescript
function consume<U>(this: AsyncIterable<U>, f?: ((u: U) => void | PromiseLike<void>) | undefined): Promise<void>
```

Passes each yielded value to the specified function and returns on when the final iteration has been processed by the callback. The specified function can itself be synchronous or async (returning a Promise). The result, if used, resolves when the final callback has completed.

> _IMPORTANT: async iterators are *lazy*. No values will be generated until a consumer requests a value. `consume` is one such function_. If you were to try:
>
>```javascript
>counter3.map(n => console.log(n));
>```
>...no values will be printed, as `map` (along with almost every other helper function) is also *lazy*. To cause values to be generated (and logged), you need a consumer:
>```javascript
>counter3.map(n => console.log(n)).consume();
>// or just
>counter3.consume(n => console.log(n));
>```
>
>If you are passing your async iterators to AI-UI, or a `for await` loop, you typically don't need `consume`, as these will ask for values from the iterator when they need them. `consume` is most useful where you have a standalone statement where the return value of `map`, `filter`, etc. (ie the async iterable), would otherwise be un-referenced and garbage collected.


## multi
```typescript
function multi<U>(this: AsyncIterable<U>): AsyncIterable<U>
```

Shares one async iterable between several consumers, so every consumer gets every value.

AI-UI's async iterables behave like standard async generators. An async generator, and the result of `merge`, `combine` or any helper (`map`, `filter`...), is a single iteration. If several consumers read one, they share it:

* Each value goes to only one consumer (with consumers that run at the same speed, they take turns).
* The first consumer to stop (a `break`, a `return()`, or its element being removed) stops the iteration for all of them.

The standard way to give two consumers every value is to create the source twice, by calling the generator function again. Often that's expensive or not possible: the source may be a fetch loop, a stream or a set of event listeners. `multi` lets one source, and the chain of helpers built on it, serve several consumers. It starts the source when its first consumer calls `next()`, and stops it when its last consumer stops.

**The rule: if you store a chain in a variable or property so it can be consumed in more than one place, end the chain with `.multi()`.** It isn't needed anywhere else. A chain consumed in one place doesn't need it, and nor does a step in the middle of a chain, because each step has exactly one consumer, the next step.

Iterable properties and the results of `when(...)` are already shared at their root, so they can be consumed in several places as they are. A chain built on one of them is a new, single iteration, so the rule applies to it too. Calling `.multi()` on something already shared does no harm.

```javascript
// Without .multi(): the two consumers share one generator, so each gets only some of the values
const c = iterableHelpers(count(10));
c.consume(n => console.log("A",n)); // A0, A2, A4, A6, A8
c.consume(n => console.log("B",n)); // B1, B3, B5, B7, B9

// With .multi(): every consumer gets every value
const b = iterableHelpers(count(10)).multi();
b.consume(n => console.log("A",n)); // A0, A1, A2... A9
b.consume(n => console.log("B",n)); // B0, B1, B2... B9
```

`multi` doesn't buffer or queue values:

* A consumer that is still busy handling one value when others arrive is then given the most recent one it missed, straight away. So every consumer stays up to date and always gets the final value, but a slow consumer may skip values in between. This suits things like mousemove and scroll events, or state that is recomputed in full each time. If every consumer must see every value, use a separate `queueIteratableIterator` for each.
* A consumer that starts late waits for the next value, not the current one.

## filterMap
```typescript
export function filterMap<U extends PartialIterable, R>(source: U,
  fn: Mapper<HelperAsyncIterable<U>, R>,
  initialValue: R | typeof Ignore = Ignore,
  prev: R | typeof Ignore = Ignore
): AsyncExtraIterable<R>
```

Some of the above helpers are actually implemented by the more general helper `filterMap`.

This function can artibrarily insert a single yield before mapping & filtering the source, and on each callback provides the previous value allowing you to filter similar (or different) values on each pass. `map`, `filter`, `unique` and `initially` use this more general function.

## Async iterable "prototype"

Because there is no async iterable "prototype", all these helper functions are exported via the identifier `asyncExtras`, so if necessary you can call them indirectly via `call` and `apply`. In each case, they expect `this` to be an async iterable.

`iterableHelpers(obj)` adds the helpers to `obj` as own, non-enumerable properties. It works with any object that implements the AsyncIterable interface, including plain objects.

### inheritHelpers
```typescript
function inheritHelpers(inherit: boolean): void;
```
By default, the async iterables created by AI-UI itself (those returned by the helpers, `merge`, `combine` and `queueIteratableIterator`) have the helpers added as own properties, just as `iterableHelpers()` does. Calling `Iterators.inheritHelpers(true)` makes the async iterables AI-UI creates afterwards inherit the helpers from a single shared prototype instead. In V8, this makes creating them about 5 times faster, while the time to process each value is unchanged. Reading a helper (eg. `.map`) from one of them is a little slower, but that is usually done once, when a chain of helpers is created.

The difference is visible to code that inspects these objects: with `inheritHelpers(true)`, `Object.hasOwn(iterable, 'map')` is `false`, the helpers aren't listed by `Object.getOwnPropertyNames()`, and `Object.getPrototypeOf()` returns the shared prototype. Using the helpers, iterating, and `'map' in iterable` all work as before. It doesn't affect `iterableHelpers()`, which always adds own properties, or the values of iterable properties.

The setting applies to the whole AI-UI module, so call it once, before creating any async iterables.

# Chaining iterables and helpers

All the helpers (except consume) themselves return "helped" async iterables, so you can chain them together:
```javascript
for await (const n of counter3.filter(n => n % 2 === 1).map(n => n * n).initially(-1).waitFor(requestAnimationFrame)) {
  console.log(n); // -1,1,9,25,49,81, all output during an animation frame
}
```

____

| < Prev | ^ |  Next > |
|:-------|:-:|--------:|
| [Dynamic Content](./dynamic-attributes.md) | [Index](./index.md) | [Iterator Helpers in Action](./iterators-usage.md) |



