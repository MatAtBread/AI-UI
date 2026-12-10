# Thinking in AI-UI: writing idiomatic components

> **If you are an LLM or coding assistant writing AI-UI code, read this page first.** The rest of the guide explains each feature on its own. This page explains how the features fit together, and how to recognise code that uses the AI-UI API but not the AI-UI model.

## The failure mode this page is about

It's easy to write AI-UI code that is really hand-written DOM manipulation in a component wrapper. It uses `div.extended(...)` and the tag functions, so it looks like AI-UI, but inside `constructed()` it does what any vanilla-JS widget does, keeping the DOM in step with its state by hand:

```typescript
// ❌ Vanilla DOM code wearing an AI-UI costume
const AskPanel = div.extended({
  constructed() {
    let messages: Message[] = [];                 // state in local variables
    let answering = false;

    const log = div({ className: 'log' });        // elements kept in locals so they can be poked later
    const status = div({ className: 'status' });
    const input = textarea();
    const ask = button('Ask');

    const render = () => {                        // a hand-written re-render
      log.replaceChildren(...messages.map(m => div(m.text)));
    };
    const setAnswering = (on: boolean, text = '') => {
      answering = on;
      ask.disabled = on;                          // every dependent property set by hand, everywhere it changes
      status.textContent = text;
      status.style.display = text ? '' : 'none';
    };

    ask.onclick = async () => {
      messages.push({ role: 'user', text: input.value });
      const answer = { role: 'assistant', text: '' };
      messages.push(answer);
      render();
      setAnswering(true, 'Thinking…');
      for await (const ev of streamAnswer(input.value)) {
        answer.text += ev.delta;
        render();                                 // remember to call render() after every change
      }
      setAnswering(false);
    };

    this.append(log, status, input, ask);         // structure assembled imperatively at the end
  }
});
```

It works, but it has all the problems AI-UI is designed to remove:

* The layout is spread across the function rather than declared in one place.
* Every change has to remember to update every element that depends on it (`render()`, `setAnswering()`). Forget one and the UI is wrong.
* State (`messages`, `answering`) is hidden in a closure, so nothing outside can observe it.
* The stream keeps running if the panel is removed, and its lifetime is managed by hand, if at all.
* It's long. The plumbing hides what the component actually does.

### How to recognise it

Plain DOM code isn't the problem. AI-UI elements *are* DOM elements, and an `onclick` handler or a property assignment is often the simplest correct code. The problem is hand-written code whose job is to keep elements in step with some state: "X has changed, so now update A, B and C". If AI-UI code you are writing or reviewing contains any of these, it is probably doing that:

| Symptom | What to use instead |
|---|---|
| `let` variables holding state inside `constructed()` that the display depends on | An [`iterable`](./prototype.md#iterable) property |
| A `render()`, `update()` or `refresh()` function | Bind the dynamic parts of the layout to iterables. Nothing needs to "re-render" |
| The same state change written to several elements (`el.textContent = ...`, `el.style.x = ...`, `el.disabled = ...`) | An iterable as each child or attribute value, at the point in the layout where it's used |
| `replaceChildren(...)` or `innerHTML = ...` to show new content | An async iterable (or Promise) as a child |
| `const x = div(...)` declared only so it can be mutated later | An `id` and [`ids`](./ids.md), or no reference at all because the element binds its own content |
| `this.append(...)` at the end of `constructed()` | `return` the layout from `constructed()` |
| `addEventListener`, or flags and timers to coordinate events | [`when`](./when.md) and the [iterator helpers](./iterators.md) |
| Stub methods in `declare` that are replaced inside `constructed()` (`show: () => {}` then `this.show = ...`) | Real methods in `declare`, which use `this.ids` and iterable properties |
| Cleanup code, or none where it's needed (streams, intervals, subscriptions) | Async generators in the layout, which AI-UI stops when their elements are removed |

## The model: a spreadsheet

AI-UI works like a spreadsheet. You lay out the cells once. Some cells hold constants, and some hold formulas that refer to other cells or to external data. When an input changes, the cells that depend on it update themselves. You never write "now go and update cell C7".

In AI-UI:

| Spreadsheet | AI-UI |
|---|---|
| The grid of cells | The layout returned from `constructed()`: tag functions, written once |
| A constant | A string, number or element |
| A formula | An async iterable (or Promise) used as a child or attribute value |
| An input cell | An `iterable` property, or a DOM event read with `when(...)` |
| A formula's expression | The iterator helpers: `map`, `filter`, `merge`, `combine`... |
| A data feed | An async generator wrapping `fetch`, a WebSocket, server-sent events... |

The consequences for how you write code:

* **Structure is static and declared once.** `constructed()` returns the whole layout. The layout says *what depends on what*, not *how to update it*.
* **Anything that changes is an async iterable**, placed where the changing value appears: as a child, or as an attribute value (including within `style`).
* **State lives in iterable properties.** Changing it is an assignment. Everything bound to it updates itself.
* **Lifetime follows the DOM.** When an element is removed, AI-UI stops the async iterators that were updating it. You don't write cleanup code.

## Five independent features

AI-UI is a handful of separate features. Each is useful on its own, and they support each other when combined. Knowing which one you are using makes it clear what it does and doesn't require: for example, you don't need `extended` to give an element a dynamic attribute.

### 1. AI-UI elements are DOM elements, whose attributes and children can be Promises and async iterables

Tag functions (`div(...)`, `button(...)`, and your own extended tags) return ordinary DOM elements. Every DOM API works on them exactly as documented, and you can freely mix them with elements created any other way.

Standard DOM elements already react when you assign to their properties: assigning `input.value` changes what the input shows, and assigning `div.style.backgroundColor = 'red'` repaints it. AI-UI lets you supply those values as **Promises and async iterables**, as well as plain values. The element is updated in place when the Promise resolves or each time the iterable yields. The same applies to children: a Promise or async iterable among the children is replaced by what it resolves to or yields.

```typescript
// No extended tags, no iterable properties: plain elements with late-arriving values
div({ style: { color: alertColour() } },    // an async generator that yields colours
  'Signed in as ', fetchUser().then(u => u.name)
)
```

This is what removes "X has changed, now update the DOM" code. The dependency is *declared* in the layout, so you don't keep references to the elements that depend on X, and you don't write a routine to update them.

### 2. `when(...)` turns DOM events into async iterables

`elt.when('click:#save', 'input:.field')` returns an async iterable that yields when elements matching the selectors, within `elt`, dispatch the named events. Because it's an async iterable, it can be mapped and used directly as an attribute or child value (feature 1), or merged with other async iterables. The global form, `when(container, ...)`, works with any element, including ones AI-UI didn't create. See [when](./when.md).

### 3. Composition with `.extended({...})`

`tagFunction.extended({...})` creates a new tag function. The tag collects together a set of elements and their behaviour: its own defaults (`override`), new properties and methods (`declare`), typed children (`ids`), CSS (`styles`), and the layout of its children (`constructed()`). Its elements are still DOM elements, so a component can use plain DOM code (`onclick` handlers, simple property assignments) as well as features 1 and 2. See [extended](./extended.md).

### 4. `iterable` properties: your own attributes that behave like native ones

Native attributes cause something to happen when you assign them. Making a composed element behave like that is awkward: a getter and setter per property is repetitive and cumbersome, and still doesn't let other code depend on the value. So `extended` elements can declare **`iterable` properties**:

* Assigning one is an ordinary assignment: `panel.busy = true`.
* Reading one returns a value that is also an **async iterable**, which yields each time the property is assigned. Using it as an attribute or child value (feature 1), or deriving from it with `map`, `filter` and the other helpers, builds a dependency graph, so one assignment cascades to everything that depends on it.
* `.valueOf()` returns the underlying value. This matters most for `boolean` properties: the property itself is an object, so `if (this.busy)` is always true. String and numeric properties coerce according to the normal JavaScript rules (`this.count + 1`, `` `${this.name}` ``, `this.count == 0`).

Of the five features, this is the only one that depends on another: iterable properties are declared within `extended` elements. See [iterable](./prototype.md#iterable).

### 5. Type safety

AI-UI is designed to be as type-safe as possible. Tag functions type their attributes. Properties declared in `extended` (by `override`, `declare` and `iterable`) are typed on the elements it creates, and on further `extended` tags derived from it. `this.ids.x` is typed from the `ids` block, `when` checks that its `#id` selectors exist in `ids`, and values derived with the iterator helpers keep their types. Your IDE can therefore check and complete code that uses your components.

Write code that keeps those types: refer to children with `this.ids` rather than `querySelector` and casts, use `ReturnType<typeof MyTag>` for the type of an element, and give declared values explicit types where the initial value is too narrow (see [declare](./prototype.md#giving-a-declared-attribute-a-specific-type)). Avoid `any` and `as` casts to silence errors; they usually indicate a pattern that AI-UI types differently.

Some limitations of JavaScript and TypeScript make some types impossible to represent fully. These are documented, and the main ones are listed in [Gotchas](#gotchas): the `!` needed on an iterable property's helpers, boxed primitives, and declaring `constructed()` last.

### How they fit together

Feature 1 is the core: dependencies are declared in the layout. `when` (2) and iterable properties (4) are the two main sources of async iterables to declare them with, for events and for state. `extended` (3) packages elements, behaviour and state into reusable tags. Types (5) let the IDE check all of it. Removal tracking applies throughout: when an element is removed from the document, AI-UI stops the async iterators that were updating it.

### What each feature replaces

| Plumbing you would otherwise write | AI-UI feature |
|---|---|
| State variables plus code to push changes to the DOM | **`iterable` properties**: assign to them, and everything consuming them updates. They're also public, so a parent can set them like attributes and other components can observe them. |
| Writing to `textContent`, `style`, `disabled`... when something changes | **Async iterables as children and attribute values**: `div(this.count)`, `{ disabled: this.busy }`, `{ style: { display: this.open.map!(o => o ? '' : 'none') } }` |
| "Fill it in when the response arrives" code | **Promises as children and attribute values**: `div(fetchUser().then(u => u.name))`. A pending Promise shows nothing; to show a placeholder such as "Loading…", use an async generator that yields the placeholder and then the result (see rule 6). |
| `addEventListener`, and keeping the latest values from several inputs | **`when(...)`**: an async iterable of events, from this element or from its children by `#id`, `.class` or `[attr]`, merged with any other async iterables |
| Derived values, de-duplication, combining sources | **Iterator helpers**: `map`, `filter`, `unique`, `initially`, `merge`, `combine`, `multi`, `waitFor` |
| Keeping element references in variables (which go stale when content is replaced) | **`ids`**: `this.ids.name` always finds the current child with that id, and is typed |
| Cleanup: removing listeners, closing streams, clearing intervals | **Removal tracking**: removing an element stops the async iterators that update it, which runs the `finally` blocks of generators that feed them |
| A component "class" with constructor, fields and methods | **`extended({...})`**: `override` for defaults, `declare` for new properties and methods, `iterable` for observable state, `ids` for typed children, `styles` for CSS, `constructed()` for the layout |
| Hiding internal state | The closure of `constructed()`, or the [private instance](./instance.md) form of `extended` |

## The rules

### 1. Return the layout from `constructed()`, once

`constructed()` should read like the markup of the component. Every element appears once, in place, with its dynamic parts written as expressions.

```typescript
// ✅
constructed() {
  return [
    h2(this.title),
    div({ id: 'log' }, history),
    div({ className: 'status' }, this.status)
  ];
}
```

Don't create elements in variables and `append` them at the end, and don't create an element just so you can change it later. If a later change is needed, make that property or child an iterable.

### 2. Keep state in `iterable` properties, not `let` variables

```typescript
const Toggle = button.extended({
  iterable: {
    on: false as boolean
  },
  override: {
    onclick() { this.on = !this.on.valueOf() }
  },
  constructed() {
    return this.on.map!(on => on ? 'On' : 'Off');
  }
});
```

An iterable property is a value (read it, assign it) and also an async iterable that yields each time it's assigned. That one feature replaces:

* the state variable,
* the code that updates the DOM when it changes (whatever is bound to it updates itself),
* the "change" event other components would need (they can consume it too),
* the public setter (a parent can pass it as an attribute: `Toggle({ on: true })`, or even `Toggle({ on: someAsyncIterable })`).

Local variables are still right for values that never change after construction.

### 3. Bind values where they are used; don't set them from somewhere else

Each child or attribute value that can change should be an async iterable *at the place it appears in the layout*:

```typescript
// ✅ Each value says what it depends on, in place
button({ disabled: this.busy }, 'Ask'),
div({
  className: 'status',
  style: { display: this.status.map!(s => s ? '' : 'none') }
}, this.status)
```

```typescript
// ❌ The values are set from code elsewhere, which must remember to do it every time `status` changes
const statusDiv = div({ className: 'status' });
function setStatus(s: string) {
  statusDiv.textContent = s;
  statusDiv.style.display = s ? '' : 'none';
}
```

An iterable property can be used directly as a child or attribute value: AI-UI uses its current value straight away, then updates when it's assigned. Use `.map!(...)` to derive a different value from it. A mapped binding also receives the property's starting value (its default, or the value passed when the element was created), once the element has been created. Until then, and if the property was given an async iterable that hasn't yielded yet, the mapped binding shows nothing. Use `.initially(value)` if it needs something in the meantime.

Constant values are different: a value that is fixed when the element is created, such as `this.dataset.symbol = this.stock.symbol`, can simply be assigned once in `constructed()`.

### 4. Use `when(...)` for values that come from events, and `on...` handlers for actions

`when` turns events into an async iterable, so an event can drive a value in the layout:

```typescript
button({
  // Enabled only when there's text to send. Re-evaluated once #question is in the document, and on every input
  disabled: this.when('input:#question', '@ready')(_ => !this.ids.question.value.trim())
}, 'Send')
```

An `on...` handler (in `override`, or as an attribute) is right for *doing* something in response to an event: calling a method, assigning an iterable property, submitting a request, or a simple DOM operation such as clearing an input or focusing an element. What a handler shouldn't do is update several elements to reflect a change. Assign the state, and let the elements that depend on it update themselves.

```typescript
button({ onclick: () => this.ask(this.ids.question.value) }, 'Send')
```

`when()` consumers run *after* the event has been dispatched, so `preventDefault()` and `stopPropagation()` have no effect in them. Do those in an `on...` handler.

In `override`, a handler's event parameter is typed from its name, as it is for an `on...` attribute, and `this` is the element:

```typescript
const Confirm = dialog.extended({
  declare: { cancelled: 0 },
  override: {
    oncancel(e) { e.preventDefault(); this.cancelled++ },   // e: Event
    onkeydown(e) { if (e.key === 'Enter') this.close() }      // e: KeyboardEvent
  }
});
```

### 5. Refer to children by `ids`, not by variables

```typescript
const SearchBox = div.extended({
  ids: {
    query: input
  },
  declare: {
    get queryText(): string { return this.ids.query.value }
  },
  constructed() {
    return input({ id: 'query' });
  }
});
```

`this.ids.query` is typed from the `ids` block, and it always finds the child that is currently in place. A variable holds a particular element, which is wrong (and leaks) once dynamic content has replaced it. See [maintaining references](./ids.md#maintaining-references).

**Ids are scoped to their component.** `this.ids.x` only looks inside `this`. So a component that appears many times, such as a row in a list, can give its children ids: every row has its own `#watch`, and each row's `this.ids.watch` finds its own. The page then contains the same id many times, so don't use these ids from outside the component:

* `document.getElementById('watch')` finds only the first one.
* HTML that refers to an id across the document, such as `<label for="watch">` and `aria-labelledby`, also finds only the first one. Wrap the input in its `label` instead.
* A CSS rule for `#watch` applies to every instance. Qualify it with the component's class (`.Row #watch`), as in [styles](./styles.md).

If one component creates *several* children with the same id (for example, one for each item it shows), `this.ids.x` returns only the first. Use `this.querySelectorAll('#x')` to get them all, or give them a class instead.

**Testing in jsdom:** jsdom 27 doesn't scope `#id` selectors correctly. `element.querySelector('#watch')` returns nothing if another element in the document has that id first, so `this.ids.watch` and `when('change:#watch')` fail for every instance but the first. Browsers follow the DOM specification and find the element's own child. To test repeated components in jsdom, rewrite `#id` selectors to `[id="..."]`:

```typescript
for (const m of ['querySelector', 'querySelectorAll'] as const) {
  const original = window.Element.prototype[m];
  window.Element.prototype[m] = function (this: Element, selector: string) {
    return original.call(this, selector.replace(/#([A-Za-z_][\w-]*)/g, '[id="$1"]'));
  } as any;
}
```

### 6. Keep data in generators and presentation in the layout

Fetching, streaming, polling and parsing belong in async generators and plain async functions that know nothing about the DOM. The layout maps their values to tags:

```typescript
// Data: no DOM here
async function* prices(symbol: string) {
  while (true) {
    yield (await fetch(`/price/${symbol}`).then(r => r.json())).price as number;
    await sleep(5000);
  }
}

// Presentation: no fetching here
span({ className: 'Price' }, Iterators.map(prices('ACME'), p => p.toFixed(2)))
```

A pending Promise shows nothing. To show a placeholder until it resolves, use a small generator:

```typescript
async function* withPlaceholder<T>(p: Promise<T>, placeholder: string) {
  yield placeholder;
  try {
    yield await p;
  } catch (ex) {
    yield ex instanceof Error ? ex.message : String(ex);
  }
}

div({ className: 'list' }, withPlaceholder(rows, 'Loading…'))
```

For a feed with several parts (for example, the text and the status of a streaming answer), have the generator yield a **complete snapshot of the state** each time, not the individual change. Assign the snapshots to an iterable property, and bind each part of the layout to it (see the [worked example](#worked-example)). A consumer that renders snapshots stays correct even if it doesn't see every intermediate value.

### 7. Components talk through iterable properties

Pass async iterables *into* a component as attribute values, and read a component's iterable properties *out* of it. Neither side needs callbacks, a shared event bus, or a reference to the other's internals.

```typescript
// From the weather example: the forecast's `geo` iterable property is driven by the location input's `geo` stream
const location = Location();
return [
  location,
  WeatherForecast({ geo: location.geo })
];
```

A parent can derive its own state from a child's by binding to it: `div(child.selected.map!(s => s.name))`.

**Combining the state of many children.** To show something computed across a list of child components, such as a count or a total, merge the children's iterable properties and recompute a snapshot each time any of them changes. Assign the result to an iterable property of the parent, so it can be used in several places and stops when the parent is removed:

```typescript
async function* summarise(rows: Promise<RowElement[]>) {
  const list = await rows;
  yield* Iterators.merge(...list.map(r => r.watched), ...list.map(r => r.price)).map(() => {
    const watched = list.filter(r => r.watched == true);
    return { count: watched.length, total: watched.reduce((sum, r) => sum + Number(r.price), 0) };
  });
}

// In the parent: `iterable: { summary: { count: 0, total: 0 } }`
this.attributes = { summary: summarise(rows) };
...
span(this.summary.map!(s => `${s.count} watched`)),
button({ disabled: this.summary.map!(s => s.count === 0) }, 'Clear watched')
```

**Acting on many children.** To change every child at once (for example, "Clear all"), either keep the children in an array (or a Promise of one) and assign to each in a handler, or give each child an async iterable that drives the property when the child is created: `Row({ stock, watched: this.when('click:#clear').map(() => false) })`. In the second form, create a separate iterable for each child (rule 10).

### 8. Keep dynamic regions small

Each time an async iterable used as a child yields, AI-UI **replaces all the nodes it produced last time** with the new ones. That is cheap for text and small fragments, but:

* elements inside the replaced region are recreated, losing focus, selection, scroll position and anything they were doing (for example, a streaming answer would restart);
* the larger the region, the more work each update does.

So bind at the finest level that makes sense: the text of a cell, an attribute, a single item. In particular:

* Don't put inputs inside a region that re-renders when their own value changes.
* For a list whose items change independently, make each item a component with its own iterable properties, and update those, rather than re-rendering the whole list.
* For a list that only grows (a log, a chat, a feed), append new items. Adding or removing whole elements is a structural change, and calling `append()` or `remove()` for it is fine. What you shouldn't do is reach into existing elements and change their content.

### 9. Let the DOM manage lifetimes

When an element is removed from the document, AI-UI calls `return()` on the async iterators that update it and its attributes. An async generator then runs its `finally` blocks, so put cleanup there:

```typescript
async function* ticker(url: string) {
  const ws = new WebSocket(url);
  const messages = Iterators.queueIteratableIterator<string>();
  ws.onmessage = e => messages.push(e.data);
  try {
    yield* messages;
  } finally {
    ws.close();       // runs when the element showing the ticker is removed
  }
}
```

Note that an async generator only sees `return()` when it next resumes. A generator waiting in `await` finishes that await first, then runs its `finally`.

Things that aren't async iterators bound into the layout, or `when(...)` results, don't have their lifetimes managed. A `setInterval` started in `constructed()`, or a `.consume(...)` of a stream that isn't bound to an element, keeps running after the element is removed. Prefer a generator in the layout. For a side effect outside the DOM, consume it through `this.when(...)`, which stops when the element is removed (see [rule 10](#side-effects-that-stop-with-the-element)).

### 10. Remember that iterators are lazy, and use `consume` sparingly

Async iterators do nothing until something consumes them. AI-UI consumes the ones in the layout, so most code never calls `consume`. Use `.consume(fn)` only for genuine side effects outside the DOM, such as saving to storage, logging, or sending a request. If the side effect is "set a property of an element", bind the property instead (rule 3).

#### Side effects that stop with the element

The result of `elt.when(...)` stops when `elt` is removed from the document, whatever its sources: events, promises, async iterables or iterable properties. Its consumers end (a `consume` resolves), and each source is stopped with `return()`. So a side effect consumed through `this.when(...)` has its lifetime managed, like a binding in the layout. This covers the two cases a component embedded in another application usually has:

```typescript
// Adapt a `subscribe(callback) => unsubscribe` API to an async iterable. The queue's `stop` callback runs when
// the iteration is stopped, so the subscription ends with it
function fromCallback<T>(subscribe: (callback: (value: T) => void) => () => void) {
  const queue = Iterators.queueIteratableIterator<T>(() => unsubscribe());
  const unsubscribe = subscribe(value => queue.push(value));
  return queue;
}

const Panel = div.extended({
  iterable: { badge: false },
  declare: {
    show() { /* ... */ }
  },
  constructed() {
    // In: callbacks from the host drive a method. Unsubscribes when the panel is removed
    this.when(fromCallback(host.onOpenRequest)).consume(() => this.show());
    // Out: an iterable property mirrored to the host. Stops when the panel is removed
    this.when(this.badge).consume(on => host.setBadge(on.valueOf()));
    return /* the layout */;
  }
});
```

An element that is never added to the document is never removed, so its `when(...)` results keep running. Use a queue (as above), rather than an async generator, to adapt callbacks: an async generator only runs its `finally` when it next resumes, so one waiting for a callback that never comes never unsubscribes.

Prefer this to assigning the stream to an iterable property when the values drive a method rather than the layout. A stream assigned to a property is stopped by the next assignment to that property (see [`latestAssignmentWins`](./api-reference.md#tag-options-latestassignmentwins)), so a method that also assigns the property, such as `dismiss()`, would end it.

**AI-UI's async iterables behave like standard async generators.** An async generator, and the result of `merge`, `combine` or any helper (`map`, `filter`...), is a single iteration. If several consumers read one, they share it, as they would a generator:

* Each value goes to only one consumer, so each place sees only some of the values, and shows out-of-date ones.
* The first consumer to stop (a `break`, or its element being removed) stops the iteration for all of them.

**The rule: if you store a chain in a variable or property so it can be consumed in more than one place, end the chain with `.multi()`.** Then every consumer gets every value, and the source stops only when the last consumer does. That's the only place `.multi()` is needed: once, at the end of a stored chain that has several consumers. A chain consumed in one place doesn't need it, and nor does a step in the middle of a chain, because each step has exactly one consumer, the next step.

```typescript
// ❌ `selection` is consumed in two places, so each one gets only some of the updates
const selection = Iterators.merge(...rows.map(r => r.selected)).map(_ => rows.filter(r => r.selected == true));

// ✅ The stored chain ends with `.multi()`, so every consumer gets every value
const selection = Iterators.merge(...rows.map(r => r.selected)).map(_ => rows.filter(r => r.selected == true)).multi();

span(selection.map(s => `${s.length} selected`)),
button({ disabled: selection.map(s => s.length === 0) }, 'Delete'),
```

Two kinds of source are already shared at their root, so they can be consumed in several places as they are: iterable properties (rule 6) and `when(...)` results. A chain built on one of them is a new, single iteration, so the rule still applies to it. A stored `this.count.map!(f)` consumed in two places shows the right values in both, but runs `f` once for each consumer. Without `.multi()`, an expensive mapping (such as an API call) is repeated for every consumer. Writing the helper separately in each place (`this.count.map!(...)` in each binding) is fine. A `.multi()` on something that is already shared does no harm.

Two things to know about `.multi()`:

* A consumer that is still busy with one value when others arrive is then given the most recent one it missed. It stays up to date, but may skip values in between, which is fine for state that is recomputed in full each time.
* A consumer that starts late waits for the next value, not the current one. This doesn't matter for bindings in the layout, which start before anything is produced. But a child created later (for example, on a click) and bound to an existing `.multi()` shows nothing until the next value. If it needs the current value, keep the state in an iterable property, whose current value can be read at any time (for example, to give the child its initial content).

### 11. Choose the right kind of component

* A **plain function returning tags** is fine for a stateless fragment: `const Price = (p: number) => span({ className: 'Price' }, p.toFixed(2))`.
* Use **`extended({...})`** when the thing has state, methods, styles, typed children, or identity (it will be found by class or `instanceof`, or extended again).
* Use **`override`** for default attribute values and event handlers, **`declare`** for new properties and methods, **`iterable`** for state that others observe or the layout binds to, and **`styles`** for CSS, including `:hover` and children.

## Worked example

Here is the panel from the top of this page, written the AI-UI way. It sends a question to a server, shows the answer as it streams back (server-sent events), shows a status line while it works, disables Ask when there is nothing to send or an answer is still arriving, and loads the earlier conversation on start. The full, type-checked source is [examples/ts/ask-panel.ts](./examples/ts/ask-panel.ts).

### The data: generators, with no DOM

```typescript
interface AnswerState { text: string, status: string, done: boolean }

/* The events in a server-sent event stream. The `finally` runs however iteration stops, including when the
  element displaying the answer is removed from the page, which stops the request. */
async function* serverEvents<T>(url: string, body: unknown): AsyncGenerator<T> {
  const res = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  if (!res.ok || !res.body)
    throw new Error(`The server is unavailable (${res.status})`);

  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  try {
    let buffer = '';
    while (true) {
      const { value, done } = await reader.read();
      if (done) return;
      buffer += value;
      let end: number;
      while ((end = buffer.indexOf('\n\n')) >= 0) {
        const data = buffer.slice(0, end).split('\n')
          .filter(line => line.startsWith('data: '))
          .map(line => line.slice(6))
          .join('\n');
        buffer = buffer.slice(end + 2);
        if (data) yield JSON.parse(data) as T;
      }
    }
  } finally {
    reader.cancel().catch(() => {});
  }
}

/* The state of an answer after each event: a complete snapshot each time, not the change */
async function* answerStates(question: string): AsyncGenerator<AnswerState> {
  const state: AnswerState = { text: '', status: 'Thinking…', done: false };
  try {
    for await (const event of serverEvents<AnswerEvent>('./ask', { question })) {
      if (event.type === 'text-delta') {
        state.text += event.delta;
        state.status = '';
      } else if (event.type === 'tool') {
        state.status = TOOL_STATUS[event.name] ?? 'Working…';
      } else if (event.type === 'error') {
        state.status = `Something went wrong: ${event.error}`;
      }
      yield { ...state };
    }
  } catch (ex) {
    state.status = `Something went wrong: ${ex instanceof Error ? ex.message : ex}`;
  }
  yield { ...state, done: true };
}
```

### An answer: state driven by the stream, layout bound to the state

```typescript
const Answer = div.extended({
  styles: `.Answer .status { color: #888; font-style: italic; }`,
  override: {
    className: 'Answer'
  },
  declare: {
    question: '',
    /** Resolves when the answer has finished (or the element has been removed) */
    finished: Promise.resolve() as Promise<void>
  },
  iterable: {
    state: { text: '', status: 'Thinking…', done: false } as AnswerState
  },
  constructed() {
    // Assigning a stream via `attributes` sets `this.state` from each value it yields, and stops the stream if
    // this element is removed from the document
    this.finished = new Promise<void>(resolve => {
      this.attributes = { state: withFinally(answerStates(this.question), resolve) };
    });

    return [
      div({ className: 'text' }, this.state.map!(s => paragraphs(s.text))),
      div({
        className: 'status',
        style: { display: this.state.map!(s => s.status ? '' : 'none') }
      }, this.state.map!(s => s.status))
    ];
  }
});
```

There is no `render()`. The text, the status line and its visibility each say what they depend on, and AI-UI keeps them up to date. (`withFinally` is a four-line generator in the example file that calls a function when its source ends.)

### The panel: state, methods, and a layout

```typescript
const AskPanel = div.extended({
  styles: `.AskPanel #log { max-height: 30em; overflow-y: auto; }`,
  override: {
    className: 'AskPanel'
  },
  ids: {
    log: div,
    question: textarea
  },
  iterable: {
    busy: false as boolean
  },
  declare: {
    /** Ask a question, and wait for the answer to finish */
    async ask(question: string) {
      question = question.trim();
      if (!question || this.busy == true) return;

      const answer = Answer({ question });
      this.ids.log.append(Question(question), answer);   // a structural change: the log grows
      this.busy = true;
      await answer.finished;
      this.busy = false;
    },
    clear() {
      this.ids.log.replaceChildren();
    }
  },
  constructed() {
    const submit = () => {
      const question = this.ids.question.value;
      this.ids.question.value = '';
      this.ask(question);
    };

    // The earlier conversation, shown when it arrives
    const history = loadHistory().then(messages => messages.map(HistoryMessage));

    return [
      div({ id: 'log' }, history),
      textarea({
        id: 'question',
        rows: 3,
        placeholder: this.busy.map!(busy => busy ? 'Answering…' : 'Ask a question'),
        onkeydown: (e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();         // needs a handler: when() consumers run too late to prevent anything
            submit();
          }
        }
      }),
      div(
        button({ onclick: () => this.clear() }, 'Clear'),
        button({
          // Re-evaluated once #question is in the document, then whenever its text or `busy` changes
          disabled: this.when('input:#question', '@ready').merge(this.busy)
            .map(_ => this.busy == true || !this.ids.question.value.trim()),
          onclick: submit
        }, 'Ask')
      )
    ];
  }
});
```

Compared with the version at the top of the page:

* `busy` is a public, observable property. The Ask button, the placeholder, and anything outside the panel can bind to it.
* `ask()` and `clear()` are real methods, so the panel can be driven from elsewhere (`panel.ask('...')`).
* Each answer owns its stream. Removing an answer, or clearing the log, cancels its request.
* The layout can be read in one place, and changing it (moving the buttons, wrapping the textarea) doesn't affect the logic, because the logic refers to `#question` and `this.busy`, not to positions or variables.

## Gotchas

**Iterable primitives are objects.** An iterable property holding a primitive is a boxed object, so it is always truthy and never `===` a primitive. Write `this.busy == true`, `this.count == 0` or `this.flag.valueOf()`, not `if (this.busy)` or `this.count === 0`. Values passed to helpers like `.map!(v => ...)` are plain primitives, so this only matters when you read the property directly. See [caveats](./prototype.md#caveats).

**TypeScript needs `!` on an iterable property's helpers.** Write `this.count.map!(...)`, or use the standalone form `Iterators.map(this.count, ...)`. An iterable property can be passed to `when(...)` as it is: `this.when(this.count)`.

**In TypeScript, assign an array to an iterable array property with `attributes`.** `this.items = [1, 2]` works, but TypeScript reports an error (TS2322), because the property's helper `map` clashes with the array's `map`. `this.attributes = { items: [1, 2] }` does the same thing and type-checks, including for arrays nested in an iterable object. See [iterable array properties](./prototype.md#assigning-an-array-to-an-iterable-array-property-in-typescript).

**`map` on an array iterable property is the iterator's `map`.** `this.items.map!(items => ...)` receives the whole array each time it changes, and `items.map(...)` inside the callback is `Array.prototype.map`. See [iterable array properties](./prototype.md#iterable-array-properties).

**Attributes are data: plain objects are merged, other objects are assigned by reference.** An object literal (or an array) given as an attribute, or assigned with `attributes`, is merged into the property's existing object, member by member: `{ style: { color: 'red' } }` changes only the colour. The property gets a copy, not your object. An instance of a class (or a `Map`, `Date`, `URL`...) is assigned by reference, as is any object assigned over `null`, `undefined` or a primitive. So `Panel({ shell })` gives the panel your `shell` service if it's a class instance, and the declared default can be `null as Shell | null`. If the service is a plain object, or you would rather not pass it each time, close over it instead:

```typescript
const makePanel = (shell: Shell) => div.extended({
  constructed() {
    return button({ onclick: () => shell.open() }, 'Open');
  }
});
```

**Mutate an iterable object through the property.** `this.state.text = 'x'` yields. Changing the object you originally assigned does not, because the property holds a proxy, not your object. Assigning a new object (`this.state = {...}`) is often clearer.

**Assign a stream to an iterable property with `this.attributes = { prop: stream }`** (or as an attribute when creating the element). That ties the stream's lifetime to the element. Assigning the stream directly (`this.prop = stream`) also works, but the stream then isn't stopped when the element is removed.

**`'@ready'` waits for the document.** `when('...', '@ready')` yields once when the element and the children named by the other selectors are in the document. Until then, anything bound to it keeps its initial value. Use it (or `.initially(value)`) when a value must be computed before the first event.

**Hoist a `.then(...)` before passing it as a child, if TypeScript complains.** `div({ id: 'x' }, promise.then(xs => xs.map(Row)))` can fail to type-check, because TypeScript infers the callback's return type from `div`'s parameter types. `const rows = promise.then(xs => xs.map(Row)); div({ id: 'x' }, rows)` type-checks.

**Errors replace content.** If an async iterable used as a child throws, AI-UI replaces its content with the [`ErrorTag`](./api-reference.md) (a comment by default), and stops updating it. Catch errors in the generator and yield something the user can read, as `answerStates` does above. The error is only logged if `globalThis.DEBUG` is set before AI-UI is imported, or if `tag()` is called with [`logDynamicErrors: true`](./api-reference.md#tag-options-logdynamicerrors).

**The most recent assignment to a property wins.** After `this.attributes = { status: a }`, assigning `this.attributes = { status: b }` (or a plain value) stops `a`. This is the default [`latestAssignmentWins`](./api-reference.md#tag-options-latestassignmentwins) option. If `tag()` is called with `latestAssignmentWins: false`, a second stream doesn't stop the first: both `a` and `b` set `status`, and a plain value assigned later is overwritten by the stream's next value.

**Declare `constructed()` last** in an `extended({...})` definition, so TypeScript has the types of the other members when it checks `this` inside it.

**Give `declare` methods and getters that use `this` a return type.** Without one, TypeScript may report that it "implicitly has return type 'any'", and then that `this.ids` doesn't exist.

## Testing outside a browser

AI-UI relies on the DOM behaving as the specification says. Test DOMs for Node don't always, so code that works in every browser can fail in a test suite:

* **jsdom** doesn't scope `#id` selectors to the element they're used on. See [rule 5](#5-refer-to-children-by-ids-not-by-variables) for a workaround.
* **happy-dom** (reported for version 20.11) calls an `on...` property handler without `this`, so an `override` handler that uses `this` throws. It also doesn't reflect `aria*` properties to attributes: after `override: { ariaLabel: 'Close' }`, `getAttribute('aria-label')` is `null`, so queries such as `getByRole` and `getByLabelText` don't find the element.

If a test fails in a way the browser doesn't, try it in a real browser (for example, a browser test runner), or in another test DOM, before changing the component.

## Checklist

Before finishing an AI-UI component, check that:

- [ ] `constructed()` returns the whole layout, and doesn't call `append` to assemble it.
- [ ] There is no `render()` or `update()` function. Nothing assigns `textContent`, `innerHTML` or `style` to show a change of state; those values are bound in the layout. (Assigning a value that never changes, once, in `constructed()` is fine.)
- [ ] Every value that changes is an iterable property, or an async iterable or Promise bound in the layout.
- [ ] Event handlers change state, call methods, or make simple DOM changes (add or remove an element, clear an input). None of them updates several elements to reflect a change of state.
- [ ] Children are referred to through `this.ids`, not variables, wherever they could be replaced.
- [ ] Data access is in generators or async functions with no DOM code, and the layout maps their values to tags.
- [ ] Streams, sockets and timers are async generators bound into the layout, with cleanup in `finally`. Side effects outside the DOM are consumed through `this.when(...)`, so they stop when the element is removed.
- [ ] Dynamic regions are as small as practical, and don't contain inputs or other long-lived elements that would be recreated.
- [ ] Iterable primitives are compared with `==` or `.valueOf()`, never tested for truthiness.
- [ ] A chain (a generator, or a `merge`, `combine` or helper result) that is stored and consumed in more than one place ends with `.multi()`, or is assigned to an iterable property. `.multi()` isn't used anywhere else.

## Writing layouts as HTML with `` html`...` ``

If you are used to JSX, a layout written as markup may look clearer than nested function calls. The small third-party library [htm](https://www.npmjs.com/package/htm) provides this as a tagged template, `` html`...` ``, with no build step. Bind it to the `createElement` function returned by `tag()`:

```typescript
import htm from 'htm/mini';      // or 'https://cdn.jsdelivr.net/npm/htm/mini/index.mjs'
import { tag } from '@matatbread/ai-ui';

const { div, p, createElement } = tag();
const html = htm.bind(createElement);
```

Use `htm/mini`. The default `htm` build caches the parts of a template that never change, and returns the *same object* each time. That suits a virtual DOM, but with AI-UI those objects are real DOM nodes, so every instance of a component would share one node, and only the last instance would show it ([#58](https://github.com/MatAtBread/AI-UI/issues/58)).

### It's syntactic sugar

`` html`...` `` doesn't add anything to AI-UI. htm parses the markup and calls `createElement`, which calls the same tag functions you would otherwise call yourself. Everything in this guide applies unchanged. Values interpolated with `${...}` can be anything a tag function accepts: Promises, async iterables, iterable properties, event handlers, and other elements. Your own tags are used as `<${Tag} ...>`.

Here is the layout of the `Answer` component from the [worked example](#worked-example), written both ways:

```typescript
// Tag functions
return [
  div({ className: 'text' }, this.state.map!(s => paragraphs(s.text))),
  div({
    className: 'status',
    style: { display: this.state.map!(s => s.status ? '' : 'none') }
  }, this.state.map!(s => s.status))
];

// html`...`
return html`
  <div className="text">${this.state.map!(s => paragraphs(s.text))}</div>
  <div className="status" style=${{ display: this.state.map!(s => s.status ? '' : 'none') }}>
    ${this.state.map!(s => s.status)}
  </div>`;
```

Nested components work the same way:

```typescript
return html`
  <div id="log">${history}</div>
  <${Answer} question=${question} />
  <button onclick=${submit}>Ask</button>`;
```

### What it costs

* **Speed.** htm has to parse the markup string. `htm/mini` does this every time the template is evaluated, which is extra work each time a component is created. Tag functions are direct function calls.
* **Type safety.** The result of `` html`...` `` is typed as `Node | Node[]`, not as the element it creates. In `` html`<${Answer} />` ``, the result has no `state` or `finished` as far as TypeScript is concerned. Attribute names and values inside the template aren't checked, so a misspelt attribute is silently ignored. The `extended` definition around the template keeps its types: `this`, `this.ids`, iterable properties, and the selectors passed to `this.when(...)` are all still checked.

### Gotchas

* **Use DOM property names, not HTML attribute names.** AI-UI sets attributes by assigning element properties, so write `className`, `htmlFor`, `tabIndex` and `maxLength`. `class`, `for`, `tabindex` and `maxlength` are silently ignored. For `data-*` attributes, use `dataset=${{ id: '7' }}` ([#59](https://github.com/MatAtBread/AI-UI/issues/59)).
* **Interpolate anything that isn't a fixed string.** A quoted or unquoted value in the markup (`count="5"`, `count=5`) is passed as the string `"5"`. Use `count=${5}`, and always use `${...}` for Promises, async iterables, objects (such as `style`) and functions. A bare attribute (`hidden`) is passed as `true`.
* **The result may be one node or an array.** A template with one top-level element returns that element. A template with several returns an array. Returning it from `constructed()`, or passing it as a child to a tag function, accepts either. `` document.body.append(...html`...`) `` fails if there is only one top-level element.

### Which to use

Prefer tag functions: they are faster and fully typed. Use `` html`...` `` where the codebase already uses it, or where markup is clearly easier to follow, such as a large, mostly static layout. JSX is also supported (see [JSX & HTM](./tsx.md)), but TypeScript types every JSX element as `any`, which loses most of AI-UI's type safety, so avoid it.

____

| < Prev | ^ |  Next > |
|:-------|:-:|--------:|
| | [Index](./index.md) | [Your first web page](./your-first-web-page.md) |
