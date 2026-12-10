# Adding methods & attributes with `declare`, `override` & `iterable`

## override

Remember how you can create a DOM element?

```javascript
const d = div({ id: 'foo' }); // Create a div element, with the specified ID
const e = input({ type: 'password', style: { color: 'green' }}); // Create a password input field with green text
```
Note how at each level, every field is optional: you don't have to supply all attributes, or all members of a structured attribute like `style`. You are specifying which values within the attributes should be _overridden_. All other attributes will have their default value, unless they are further overridden by the call to the extended tag function that actually creates the element, or by another call via `extended(...)`.

As well as doing this when an element is created, you can specify your own extended tags that have different defaults:

```javascript
const RedBox = div.extended({
  override:{
    style:{
      backgroundColor: 'red'
    }
  }
});
....
// creates a div with id='foo', and large text "Bar" on a red background
const r = RedBox({ id: 'foo', style: { fontSize: '150%' }}, "Bar");
```
Overrides can themselves be overridden when the element is actually created (by specifying the attribute in the first parameter), or in a further extension:
```javascript
const ClickAndKill = RedBox.extended({
  override:{
    // Override the default click event handler
    onclick() { this.remove() }
  }
});

// Create an element (with a red background), the destroys itself when you click it and append it to the document body.
document.body.append(ClickAndKill("click me"));
// Create an element (with a **blue** background), the destroys itself when you click it and append it to the document body.
document.body.append(ClickAndKill({
  style:{
      backgroundColor: 'blue' // Overrides the value in RedBox
  }
},"click me"));

```

`overrides` must be of the correct type. TypeScript will generate a warning if you try to assign, for example, a number to string attribute. Note that most DOM attributes are strings, even if they are numeric in nature, for example `style.opacity` is a string. In these cases, use the standard JavaScript literals/expressions like `${num}`, or casts like `String(0.5)` or `num.toString()`.

> AI-UI `element.attributes`
>
> The standard read-only property of an Element `readonly attributes: NamedNodeMap;` is automagically extended by AI-UI to be read-write. The writeable value is also a deep partial like `override`, or the optional attributes object when a tag function is called. This means that you can also assign attributes with a statement like:
>
>```javascript
>  const i = img();
>  i.attributes = {
>    src: "pic.jpg",
>    style:{
>      width: "50%"
>    }
>  };
>```
>
> In common with all AI-UI property assignments, the values can be *async iterators* which will update the specified attributes when they yield a new value.

### Objects: merged or assigned by reference

A plain object (an object literal, or an array) in `override`, `declare` or an attribute object is merged into the property's existing object, member by member, as `style` is above. The property gets a copy, not the object you supplied. Any other object (an instance of a class, or a `Date`, `Map`, `URL`...) is assigned by reference, as it would be by `=`. So is any object assigned over `null`, `undefined` or a primitive value, since there's nothing to merge it into:

```typescript
class Shell { open() { /* ... */ } }
const shell = new Shell();

const Panel = div.extended({
  declare: {
    shell: null as Shell | null,      // assigned by reference: panel.shell === shell
    options: { animate: true, delay: 100 }
  }
});

const panel = Panel({ shell, options: { delay: 0 } }); // options is now { animate: true, delay: 0 }
```

A value for a standard DOM property is passed to the element as it would be by `=`, so in JavaScript `a({ href: new URL(...) })` sets the link (TypeScript requires a string), and an object given to a string property, such as `title`, becomes `"[object Object]"`.

To give a component a service or other context that every instance shares, you can also close over it, rather than passing it as an attribute:

```typescript
const makePanel = (shell: Shell) => div.extended({
  constructed() {
    return button({ onclick: () => shell.open() }, 'Open');
  }
});
```

Event handlers in `override` have their event parameter typed from their name, as they do in an attribute object: in `onkeydown(e) { ... }`, `e` is a `KeyboardEvent`, and `this` is the element.


## declare

`declare` is just like override, except it's for defining new properties that don't exist in the base tag you're extending. You'll get a TypeScript error if you try to declare an attribute that already exists in the base tag.

```typescript
const NamedBox = div.extended({
  declare:{
    getCenter(): { x: number, y: number } {
      const r = this.getBoundingClientRect();
      return { x: (r.left + r.right) / 2, y: (r.top + r.bottom) / 2}
    },
    // If you need to specify a wider type than the default value, you can do it here
    friendlyName: null as string | null
  }
});

const n = NamedBox("The quick brown fox...");
document.body.append(n);
console.log(n.getCenter());
```

You can declare any type of attribute - getters, setters, functions, objects, primitives can all declared and will be set on the element when it's created (unless overridden by the initial optional attributes passed to the tag function).

### Giving a declared attribute a specific type
The type of a declared attribute is the type of its value, so you often need a type assertion (`as`). Some patterns that work with `strict` TypeScript:

```typescript
interface Product { name: string; price?: number }

const ProductView = div.extended({
  declare: {
    // No value until one is assigned: the type includes undefined, so TypeScript makes you check it before use
    product: undefined as Product | undefined,
    // No value until one is assigned, but you guarantee one is always assigned (for example, by
    // every caller of the tag function) before it's read. `undefined as Product` is a TypeScript error.
    required: undefined as unknown as Product,
    // An empty array or object needs its element type
    history: [] as Product[],
    // A value that TypeScript checks against the type (here, it would report a misspelled or missing
    // member), but which is declared with the type itself, including its optional members
    fallback: ({ name: "Unknown" } satisfies Product) as Product
  }
});
```

`satisfies` on its own isn't enough for a declared attribute: `{ name: "Unknown" } satisfies Product` has the type `{ name: string }`, without `price`, and `[] satisfies Product[]` has the type `never[]`. Don't apply `satisfies` to the whole `declare` object either: TypeScript then types `this` within its methods as the `satisfies` type, rather than the element.

## iterable

Iterable properties are like the declarations above, but have the additional feature of being `async iterables`. They are very useful and very powerful, and can be used to make your extended tags behave like standard DOM tags with almost no effort.

```javascript
const BetterButton = button.extended({
  iterable:{
    inactive: true
  },
  override:{
    onclick() { this.inactive = true },
    onmouseout() { this.inactive = false }
  },
  constructed() {
    // Set the attributes of this element "declaritively"
    this.attributes = {
      style:{
        color: this.inactive.map!(f => f ? 'grey' : 'red')
      },
      disabled: this.inactive.map!(f => f)
    };
    // The above is actually the same as - the code style is a matter of personal preference.
    // Set the attributes "procedurally"
    this.inactive.consume!(f => {
      this.style.color = f ? 'grey' : 'red';
      this.disabled = f;
    });
  }
});
```

Iterable properties are both normal properties that you can assign and read (eg `console.log(elt.inactive)` and `elt.inactive = x > 10` are valid statements), **AND** async iterators that can be mapped, filtered, merged, etc. They are also, like all attributes, accessible from outside the tag definition:

```typescript
document.body.append(BetterButton({id: 'bar'}, "Foo"));
....
const myButton: ReturnType<typeof BetterButton> = document.getElementById('bar');
myButton.inactive.consume(f => console.log("Button inactive",f));
document.body.append(div("Activity status", myButton.inactive));
....
myButton.inactive = true; // Logs "Button inactive", updates the text after "Activity status" and sets the button text color and disabled status
```

### Values assigned before they are consumed
When a value is assigned to an iterable property and no consumer is waiting for it (for example, before anything has started iterating the property, or while every consumer is busy), the value is held until a consumer asks for it. How values are held is set by the `iterableBacklog` option passed to `tag()`, and applies to every extended tag derived from the tag functions it returns:

| `iterableBacklog` | Values held while no consumer is waiting | A consumer that starts later receives |
|---|---|---|
| `'latest'` (default) | Only the most recently assigned value | The current value, then later assignments |
| `'distinct'` (the default before 0.20.2) | Every assigned value that isn't already held | Each held value in turn, oldest first, then later assignments |

```javascript
const { div } = tag();   // iterableBacklog is 'latest' by default
const Counter = div.extended({ iterable: { count: 0 } });
const c = Counter();
for (let i = 1; i <= 1000; i++) c.count = i;   // Nothing is consuming c.count yet
c.count.consume!(n => console.log(n));         // Logs 1000. With tag({ iterableBacklog: 'distinct' }) it would log 0, 1, 2 ... 1000
```

`'distinct'` keeps every distinct value, so an iterable property that is assigned frequently but never consumed holds every value it is assigned. Use it only if a consumer that starts late needs every change rather than the current state. The value is the same in either case - this only affects what a consumer that starts late is sent.

`'latest'` doesn't change what happens while consumers are attached. If several values are assigned while a consumer is busy (for example, awaiting something between values, or a few microtasks behind because of `unique()` or an `async` mapper), that consumer skips the intermediate values: when it next asks for a value, it receives the most recent one assigned. So every consumer always receives the final value of a burst of assignments.

If you create iterable properties directly with `Iterators.defineIterableProperty(obj, name, value, backlog)`, the optional fourth parameter takes the same values (but defaults to `'distinct'`), as does the optional second parameter of `Iterators.debounceQueueIteratableIterator(stop, backlog)`. The type of these values is exported as `IterableBacklog`.

### Assigning to an iterable property that a stream is assigning
An iterable property can be assigned a stream (an async iterable), either directly (`this.prop = stream`) or as an attribute (`this.attributes = { prop: stream }`, which also stops the stream when the element is removed). By default, the most recent assignment always wins: assigning anything to the property stops a stream assigned to it earlier. This is set by the [`latestAssignmentWins`](./api-reference.md#tag-options-latestassignmentwins) option when calling `tag()`. With `tag({ latestAssignmentWins: false })` (the only behaviour before 0.20.2), if something else is assigned to the property:
* a stream assigned directly is stopped by another stream assigned directly, but not by a plain value: it overwrites the value with its next one.
* a stream assigned as an attribute isn't stopped by anything assigned later: it carries on setting the property, alongside any other stream assigned to it.

If you create iterable properties directly with `Iterators.defineIterableProperty`, its optional fifth parameter sets the same behaviour for that property (but defaults to `false`).

### Caveats
Iterable properties are implemented by wrapping primitives in their respective "boxed" objects - the same as you'd get from `new Number(123)` or `new Boolean(true)`. This means that while you can do simple things like: `console.log(elt.numIter + 3, elt.numIter > 10); elt.numIter += 10;`, you need to be cautious with falsy/truthy expressions and equality tests **which are not coerced by JavaScript**.

In Javascript, objects are _always_ truthy (except for `null`), so
```javascript
new Number(123) === 123   // ❌ false, the Object representing 123 isn't strictly equal to 123
new Number(123) == 123    // ✅ true, the Object representing 123 will be converted to a number and is then equal to 123
```
This also means that:
```javascript
if (elt.numIter == 0)       // ✅ True if the iterable actually holds zero, since weak equality coerces its operands to the same type
if (elt.numIter + 0)        // ✅ Binary arithmetic operator coerces numIter to a primitive
if (+elt.numIter)           // ✅ Unary arithmetic operator coerces numIter to a primitive
if (elt.numIter === 0)      // ❌ Never true, an object is never 0
if (elt.numIter)            // ❌ Always true - objects are always true. Use `!= 0`
if (!elt.numIter)           // ❌ Never true - objects are always true, and !true is falsy. Use `== 0`

if (elt.boolIter == true)   // ✅ Equality operator coerces boolIter to a primitive
if (elt.boolIter)           // ❌ Always true - objects are always true. Use `== true` or `!= false`
if (!elt.boolIter)          // ❌ Always false - objects are always true, and !true is falsy
if (elt.boolIter.valueOf()) // ✅ Explicitly retrieves the primitive value of the iterable

// Type coercion only occurs if one of the operands is itself a primitive
if (elt1.boolIter == elt2.boolIter)                       // ❌ Always false - the objects are different, even if they hold the same value. NOTE: this will be true if elt1 and elt2 represent the same element!
if (elt1.boolIter === elt2.boolIter)                      // ❌ Always false - same as above
if (elt1.boolIter.valueOf() == elt2.boolIter)             // ✅ Works - LHS is a primitive
if (elt1.boolIter == elt2.boolIter.valueOf())             // ✅ Works - RHS is a primitive
if (elt1.boolIter.valueOf() === elt2.boolIter.valueOf())  // ✅ Works - Both are primitive, no coercion required
```

The way iterables are implemented, you can always call `.valueOf()` to get the underlying primitive value the iterable represents, as in the example above. You might find the MDN article on [Type coercion](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Data_structures#type_coercion) helpful in understanding how JavaScript coerces types.

### iterable `object` properties

If the `iterable` declares an object rather than a primitive (string, number, bigint, ...), it is Proxied into an async iterable. This means changes to the source do not cause the iterable to yield updates - you have to update the property on the element, not what it was assigned from.

This means that:
```javascript
const p = { x: 10, y: 20 };
elt.center = p; // `centre` is an iterable property that is an object

if (elt.center === p)           // ❌ Never true: p has been proxied into elt.center, not referenced.
if (elt.center.valueOf() === p) // ✅ True - the value of the proxy is the same as the original object

p.x = 20;                       // ❌ No change - the source object `p` was proxied into elt.center & is a standalone object
elt.center.x = 30;              // ✅ Works - elt.center is iterable and will yield 30 to any consumers
p.x === 30;                     // ✅ Works - the underlying object was modified by the proxied assignment
```

### Iterable `object` yield hierarchy

Consider that you have an `iterable` property that is a nested object, eg:
```javascript
iterable: {
  obj: {
    n: 123,
    nest: {
      s: 'abc',
      flags: {
        b: false
      }
    }
  }
}
```

When you assigned to a value, such as `elt.obj.nest.s = 'def';`, not only does `elt.obj.nest.s` yield, but all its ancestors (`elt.obj.nest`, `elt.obj`), since they have changed as well. Similarly, when you assign an object value, all children that you are consuming that have changed (even if created or removed) will also yield, since changing an object changes all of its members.

> Note: Prior to v0.14.x, the following semantic differences also existed
> - iterable object properties must be declared
> - iterables can't be arrays
> - hierarchical yielding was inconsistent

### iterable `array` properties

As of v0.14.x, iterables can be arrays, however some caution is needed because `map` and `filter` properties clash with those of helped async iterators. To access the `Array` methods, `call` the Array prototype functions:

```typescript
const Chart = div.extended({
  iterable:{
    data: [] as number[]
  },
  declare:{
    allButLast() {
      // ✅ Works - `slice` doesn't clash with an async helper, so it's the Array method
      return this.data.slice(0,-1);
    },
    negated() {
      // We want to map members of the array held in this.data, NOT map the async iterator this.data

      // ❌ `map` is the async helper function `map`. "n" is the whole array, and the result is an async iterable
      //    that yields when this.data changes, not an array
      // return this.data.map!(n => -n);

      // ✅ Works - call Array#map on the array value
      return Array.prototype.map.call(this.data, n => -n);
    }
  },
  constructed() {
    // The async helper `map` receives the whole array each time it changes
    return this.data.map!(values => values.join(', '));
  }
});

const ch = Chart({ data: [9, 11, 4, 7] }); // Creates a chart with initial data
ch.attributes = { data: [10, 4, 7, 2] };   // Causes the chart to redraw, since it's consuming this.data
```

Note, you get proxied Array members like `length` for free:

```javascript
  ch.data.length.consume(n => console.log("Data length", n));
  ch.data.push(12); // Causes the above to to yield and output "Data length: 5"
```

In TypeScript, `length` isn't typed as iterable. Map the array instead: `ch.data.map!(d => d.length)`.

#### Assigning an array to an iterable array property in TypeScript

At runtime, `ch.data = [1, 2, 3]` works. TypeScript, however, reports it as an error (TS2322), because a property can't have a different type for reading and for assigning when its name isn't known in advance. When it's read, `ch.data` has the async helpers, including a `map` that clashes with the array's `map`, so a plain array isn't assignable to it. This is also true of an array nested in an iterable object, such as `ch.state = { list: [...], n: 1 }`.

Assign it through `attributes` instead, which has the same effect at runtime, and type-checks without a cast:

```typescript
ch.attributes = { data: values };                // ✅ type-checks
ch.attributes = { state: { list: ['a'], n: 1 } }; // ✅ arrays nested in an iterable object, too
ch.data = values;                                // ❌ TS2322 (although it works at runtime)
ch.data = values as typeof ch.data;              // ✅ or cast the value
```

#### iterable 'async helpers' need a tweak to pass TypeScript type-checking
Finally, due to a limitation of TypeScript, although iterable properties are _always_ created with [helpers](./iterators.md), so you can `map`, `filter` and `merge` (they are built `multi`, so you never need to do this), they appear in the type declarations as optional. Without this, TypeScript will complain that expressions like `elt.numIter = 10` aren't valid, as `elt.numIter` would require a definition of `map`, `[Symbol.asyncIterator]`, etc.

To avoid this issue in TypeScript, follow the helper with a [`!`](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#non-null-assertion-operator-postfix-) to tell TypeScript that the helper really is present, since it always is:
```typescript
this.numIter.map!(n => -n).consume(n => console.log(n))
// Here.........↑
```

Alternatively, use the [standalone form](./iterators.md#standalone-helper-functions) of the helper, which takes the iterable property as its first parameter and needs no `!`:
```typescript
Iterators.map(this.numIter, n => -n).consume(n => console.log(n))
```


____

| < Prev | ^ |  Next > |
|:-------|:-:|--------:|
| [Extended: Create new tags](./extended.md) | [Index](./index.md) | [`constructed()`](./constructed.md) |


