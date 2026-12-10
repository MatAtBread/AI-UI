
# Tag API reference

The following sections list the full `tag` export API, tag functions (base and extended) and the elements they create. Most of these functions are detailed elsewhere in the guide. A few are documented here for completeness, but are used only in specialised or unusual contexts. Some of the functions that are members of the `tag` function are also exported directly for simplicity of use within environments supporting JavaScript imports and TypeScript, but the functions are the same in all cases.

Note, these are function/data exports. Type definitions & declarations can be found clicking on the links.

## function when&lt;S extends [WhenParameters](https://github.com/MatAtBread/AI-UI/blob/main/module/esm/when.d.ts#L2)&gt;(container: Element, ...sources: S): [WhenReturn](https://github.com/MatAtBread/AI-UI/blob/main/module/esm/when.d.ts#L5)&lt;S&gt;
See [when](./when.md)

## tag: [TagLoader](https://github.com/MatAtBread/AI-UI/blob/main/module/esm/ai-ui.d.ts#L11)
```typescript
function tag<Tags extends string, P extends (Partial<Element> & OtherMembers)>(nameSpace: string, tags: Tags[], prototypes?: P): Record<string, TagCreator<P & PoElementMethods & Element>>;
```
All the parameters are optional, but must be supplied in order. The default namespace is HTML. The default set of tags is the set of HTML node names. The default prototype object (additional functions applied to all created tags) is empty.

The return value is an object containing named tag creator functions that create and return the required tags. The type definitions attempt to validate the parameters where possible (ie. it is a type error to create an HTML tag function for an unknown node name, or reference the returned tag function if it was not specified by the 'tags' parameter).

### tag options: defaults
An option that isn't specified (or is `undefined`) takes its default value. A value you specify always overrides the default. Since 0.20.2, the defaults are:

| Option | Default | Before 0.20.2 |
|---|---|---|
| [`iterableBacklog`](#tag-options-iterablebacklog) | `'latest'` | `'distinct'` |
| [`sharedRemovalTracking`](#tag-options-sharedremovaltracking) | `true` | `false` |
| [`sharedRemovalError`](#tag-options-sharedremovalerror) | `true` | `false` |
| [`latestAssignmentWins`](#tag-options-latestassignmentwins) | `true` | (not available) |
| [`logDynamicErrors`](#tag-options-logdynamicerrors) | `false` | (not available) |

To keep the behaviour of earlier versions, specify the earlier values:
```javascript
const { div } = tag({
  iterableBacklog: 'distinct',
  sharedRemovalTracking: false,
  sharedRemovalError: false,
  latestAssignmentWins: false
});
```

### tag options: iterableBacklog
```typescript
tag({ iterableBacklog?: 'distinct' | 'latest' })
```
Sets how values assigned to `iterable` properties are held while no consumer is waiting for them, for every extended tag derived from the tag functions returned by this call to `tag()`. The default, `'latest'`, holds only the most recent value, so a consumer that starts later receives the current value. `'distinct'` holds every distinct value assigned, so a consumer that starts later receives each of them in turn. See [Values assigned before they are consumed](./prototype.md#values-assigned-before-they-are-consumed).

### tag options: sharedRemovalTracking
```typescript
tag({ sharedRemovalTracking?: boolean })
```
AI-UI tracks when the nodes it creates are removed from the document, so it can stop the async iterators that update them. When `sharedRemovalTracking` is `true` (the default), all the calls to `tag()` for the same document that don't set it to `false` share one tracker, with a `MutationObserver` on the whole document that examines every removed node. When it is `false`, that call to `tag()` creates its own tracker, so if several modules each call `tag()` with `false`, every removal is examined once per call. Sharing only changes behaviour for nodes that are used by tag functions from more than one of the sharing `tag()` calls:
* A node that one `tag()` call has seen removed is treated as removed by the others.
* The order in which the stopped iterators are notified can differ.

### tag options: sharedRemovalError
```typescript
tag({ sharedRemovalError?: boolean })
```
When dynamic content is removed from the document, AI-UI stops the async iterator that generated it by calling its `return()` with an `Error`. When `sharedRemovalError` is `true` (the default) and debugging is not enabled with `globalThis.DEBUG`, the same frozen `Error`, with the message "Element(s) have been removed from the document", is passed every time. When it is `false` (or debugging is enabled), a new `Error` is created each time, which captures a stack trace and lists the removed nodes. This is only visible to an async iterator that implements `return()` itself and examines its argument.

### tag options: latestAssignmentWins
```typescript
tag({ latestAssignmentWins?: boolean })
```
Sets what happens when something is assigned to an attribute or iterable property that a stream (an async iterable) or a promise is already assigning values to. By default (`true`), the most recent assignment wins. With `false` (the only behaviour before 0.20.2), the earlier stream keeps running:

| Earlier assignment | Later assignment | `latestAssignmentWins: false` | `latestAssignmentWins: true` (default) |
|---|---|---|---|
| `el.attributes = { p: A }` | `el.attributes = { p: B }` | A and B both set `p`, in turn, until both end | A is stopped |
| `el.attributes = { p: A }` | `el.attributes = { p: 'X' }` | A overwrites `'X'` with its next value | A is stopped |
| `el.p = A` (iterable property) | `el.p = B` | A is stopped | A is stopped |
| `el.p = A` or `el.attributes = { p: A }` (iterable property) | `el.p = 'X'` | A overwrites `'X'` with its next value | A is stopped |

When `latestAssignmentWins` is `true`, the most recent assignment always wins: assigning a value, a promise or a stream to an attribute or iterable property stops any stream assigned to it earlier (by calling its `return()`), and a promise assigned earlier is ignored when it resolves. Assigning the same stream again leaves it running. Values assigned by a stream itself, and the initial values of iterable properties, don't stop anything.

This makes "show whichever stream is current" a single assignment, for example a status that follows the most recent of several streaming answers:
```javascript
const { div } = tag();   // latestAssignmentWins is true by default
...
  this.attributes = { status: answer.state.map!(s => s.status) };   // Stops the previous answer's status stream
```
It applies to the elements created by the tag functions returned by this call to `tag()`, and the extended tags derived from them. Assigning directly to a property that isn't an iterable property (for example, `el.title = 'X'`) can't be detected, so doesn't stop a stream assigning `title`; use `el.attributes = { title: 'X' }`.

Whatever this option is set to, every stream assigned to an attribute is stopped when the element is removed from the document.

### tag options: logDynamicErrors
```typescript
tag({ logDynamicErrors?: boolean })
```
When an async iterable (or promise) used as a child or attribute throws (or rejects), AI-UI stops updating it, and shows the error with the `ErrorTag` option (a comment by default), in place of a child's content or appended to the element for an attribute. By default, the error is only logged when debugging is enabled with `globalThis.DEBUG` (which must be set before AI-UI is imported). When `logDynamicErrors` is `true`, the error is always reported with `console.error`, with the element affected.

### tag.nodes
```typescript
function tag.nodes(...c: ChildTags[]): IterableIterator<ChildNode>;
```
The is the core routine that returns DOM nodes for a set of [ChildTags](https://github.com/MatAtBread/AI-UI/blob/main/module/esm/tags.d.ts#L2). It is called when a tag function contains children, or when a `constructed()` function has a return value.

It is provided so you can create tags on demand without wrapping them in a tag function and then pass them to standard DOM functions, if required.
```javascript
  ...
  constructed(){
    this.append(...tag.nodes(Promise.resolve(123), "456", this.when("#thing")(_ => "Thing")));
  }
  ...
```
Note: it returns an iterator of nodes, not an array, so spread it (as above) or use `[...tag.nodes(...)]` to get an array. The number of nodes isn't necessarily the same as the number of parameters: arrays and other iterables produce a node for each of their members, and `null` and `undefined` produce none. A lot of the DOM element APIs only accept a single node. In this case pass one argument to tag.nodes and take the first node with `tag.nodes(x).next().value`.

`tag.nodes` uses the `document`, `ErrorTag` and other options of the most recent call to `tag()` without a namespace, and doesn't exist until `tag()` has been called. Each call to `tag()` replaces it with a new function that uses that call's options, so if you call `tag()` with different options (such as a different `document`), keep the `tag.nodes` from each call by reading it immediately after that call:
```javascript
const { div } = tag(["div"], { document });
const nodes = tag.nodes;

const { div: frameDiv } = tag(["div"], { document: iFrameDoc });
const frameNodes = tag.nodes;
```

You can avoid calls to tag.nodes by [augmenting the standard DOM API](./augment-dom-api.md). If your codebase consists primarily of AIUI components, you are unlikely to need to use this function as all AIUI tag creating functions and `constructed()` return values call it internally.

### tag.UniqueID
The symbol that identifies the extended tag unique ID within the `Instance` passed to the [`extended`](./instance.md) function.

## tagFn: [TagCreator](https://github.com/MatAtBread/AI-UI/blob/v0.10.16/module/esm/tags.d.ts#L112)
Tag functions are returned by the `tag` function above, and by calls to `tagFn.extended(...)`
```typescript
function tagFn(attributes?: object, ...c?: ChildTags[]): Element;
```
Note that the initial attributes are type-checked, rather than a plain "object". The return value is always a single DOM Element. The attribute members and children can be supplied directly. omitted, supplied via a Promise or an async iterators.

### tagFn.extended
```typescript
function tagFn.extended({
  declare?: object;
  iterable?: object;
  override?: object;
  styles?: string;
  constructed():ChildTag | void | undefined;
}): TagCreator;
```
Creates a new tag creating function. See [extended](./extended.md).
The created function has the following additional members.

### tagFn.definition
The definition object used to create the extended tags (ie containing declare, ids, override, styles, iterable, constructed members)

### tagFn.super
The tag function that this tag function extends. For base tags, this will throw an exception if called.

### tagFn.valueOf()
The string description of this tag function. This includes its hierarchy, and which properties are declared by each member of the hierarchry, as far as the base tag for example:

`console.log(h2.valueOf())`
> TagCreator: &lt;h2&gt;

From the [WeatherForecast](./examples/ts/weather.ts) example:

`console.log(WeatherForecast.valueOf())`
> &lt;ai-WeatherForecast&gt;: {geo}
>   ↪ &lt;ai-Chart&gt;: {label, data}
>   ↪ TagCreator: &lt;img&gt;

### tagFn.name
The name of the tag function

`console.log(h2.name)`
> &lt;h2&gt;

`console.log(WeatherForecast.name)`
> &lt;ai-WeatherForecast&gt;

### tagFn[keyof (BaseTagFunction.override | BaseTagFunction.declare)]
The defined overrides and declares are also referenced by the tag creating function, so you call directly call or reference them. This is most applicable when you wish to call a super function:
```typescript
const VanillaDiv = div.extended({
  declare:{
    info() { ... }
  }
});
const MyDiv = VanillaDiv.extended({
  override:{
    info() {
      // Call the super implementation of info().
      return VanillaDiv.info.call(this);
    }
  }
})
```

## elt
Elements created by tag creating functions (base or extended tag functions) are standard DOM elements, and inherit all their properties and methods. The following are also added:

### elt.when
Creates an async iterator that yields events from the element, or its children. It stops when the element is removed from the document. See [when](./when.md)

### elt.ids
Provides type-safe access to children of an element. For extended tag definitions with an `ids` member, TypeScript types will be provided for the child. See [ids](./ids.md)

### elt.constructor
References the tag creating function that created the element.

```javascript
div().constructor === div; // True

// Create an element using the tag constructor function MyDiv
const e = MyDiv();
// Create an element using the same function that created "e"
const f = e.constructor("child","child");
// Create an element using the same function that "e" was extended from
const g = e.constructor.super("child");
```

### elt.attributes
Assigns a deep partial property object, possibly containing Promises and async iterators to the attributes of this element:
```javascript
elt.attributes = {
  id: "me",
  class: "MyClass"
};
```
This is the same operation that is executed when a tag creating function is run with the first parameter being an attribute object.

"Deep partial" means a plain object (an object literal, or an array) is merged into the existing object held by the property, member by member, so `elt.attributes = { style: { color: 'red' } }` changes only `style.color`. The property gets a copy of a plain object, not the object itself. Any other object (an instance of a class, or a `Date`, `Map`, `URL`...) is assigned by reference, and so is an object assigned over `null`, `undefined` or a primitive value. The same applies to `override` and `declare` in an extended tag.

In TypeScript, assigning a plain array to an iterable array property directly (`elt.items = [1, 2]`) is an error, but `elt.attributes = { items: [1, 2] }` type-checks and does the same thing. See [iterable array properties](./prototype.md#assigning-an-array-to-an-iterable-array-property-in-typescript).

Note that the standard DOM [Element attributes](https://developer.mozilla.org/en-US/docs/Web/API/Element/attributes) is a read-only NamedNodeMap and is unaffected by this augmentation.

### elt[keyof (TagFunction.override | TagFunction.declare | TagFunction.BaseTagFunction)]
Elements created by tag creating function have all methods and properties defined by that function, and all the tag creating functions it is extended from.


____

| < Prev | ^ |  Next > |
|:-------|:-:|--------:|
| [Link elements dynamically: `when`](./when.md) | [Index](./index.md) | [Advanced tag creation](./tag-creation.md) |
