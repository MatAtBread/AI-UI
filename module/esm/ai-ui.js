import { isPromiseLike } from './deferred.js';
import { Ignore, asyncIterator, defineIterableProperty, isAsyncIter } from './iterators.js';
import { whenUntilRemoved } from './when.js';
import { DEBUG, console, timeOutWarn } from './debug.js';
import { asFeed, currentFeed, endFeed, isFeeding, startFeed, stopFeed } from './feeds.js';
import { isNode, isElement, isHTMLElement } from './dom.js';
import { callStackSymbol } from './tags.js';
/* Export useful stuff for users of the bundled code */
export { Ready } from './when.js';
/* when(container, ...sources): the result stops when the container is removed from the document, as `elt.when(...)`
  does. The container can be any element, including one AI-UI didn't create (#74) */
export function when(container, ...sources) {
    return whenUntilRemoved(sharedMutationTracker(container.ownerDocument), container, ...sources);
}
export * as Iterators from './iterators.js';
export const UniqueID = Symbol("Unique ID");
const trackNodes = Symbol("trackNodes");
const trackLegacy = Symbol("onRemovalFromDOM");
/* Support for HTML attribute names in createElement (htm, JSX) (#59). AI-UI assigns element properties, so
  `class`, `for`, `tabindex`, `data-*` etc. (which aren't property names) would otherwise be ignored. Each base
  tag creator has an `htmlAttributeInfo`, describing the elements it creates. */
const htmlAttributeInfo = Symbol("htmlAttributeInfo");
const htmlAttributeAliases = { class: 'className', for: 'htmlFor' };
/* Translate HTML attribute names in `attrs` into the property names the tag creator expects. Names that don't
  correspond to a property (such as data-* and aria-*) are returned separately, to be set with setAttribute */
function fromHtmlAttributes(creator, attrs) {
    let base = creator;
    while (base && !(htmlAttributeInfo in base))
        base = base.super;
    const info = base?.[htmlAttributeInfo];
    if (!info)
        return [attrs, undefined];
    // True if `k` is declared by an extended tag
    const isDeclared = (k) => {
        for (let f = creator; f?.definition; f = f.super) {
            const d = f.definition;
            if ((d.declare && k in d.declare) || (d.iterable && k in d.iterable) || (d.override && k in d.override))
                return true;
        }
        return false;
    };
    let props;
    let attributes;
    for (const k of Object.keys(attrs)) {
        if (k in info.sample() || isDeclared(k))
            continue;
        const v = attrs[k];
        const isStatic = v === null || v === undefined || ['string', 'number', 'boolean', 'bigint'].includes(typeof v);
        let prop;
        let asAttribute = false;
        if (k === 'class' && info.namespaced) {
            asAttribute = true; // Namespaced elements (eg. SVG) have a read-only className
        }
        else if (k in htmlAttributeAliases) {
            prop = htmlAttributeAliases[k];
        }
        else if (k === k.toLowerCase()) {
            if (!k.startsWith('data-') && !k.startsWith('aria-'))
                prop = info.caseMap().get(k.replaceAll('-', ''));
            if (!prop && k.includes('-'))
                asAttribute = true;
        }
        if (asAttribute && !isStatic) {
            // We can't use setAttribute for Promises, async iterables, etc. so leave it as it is
            if (DEBUG)
                console.warn(`createElement: attribute "${k}" is not a property, so it needs a static value`);
            continue;
        }
        if (prop || asAttribute) {
            props ?? (props = { ...attrs });
            delete props[k];
            if (prop) {
                props[prop] = v;
            }
            else if (v !== false && v !== null && v !== undefined) {
                (attributes ?? (attributes = [])).push([k, v === true ? '' : String(v)]);
            }
        }
    }
    return [props ?? attrs, attributes];
}
const aiuiExtendedTagStyles = "--ai-ui-extended-tag-styles";
const logNode = DEBUG
    ? ((n) => isNode(n)
        ? 'outerHTML' in n ? n.outerHTML : `${n.textContent} ${n.nodeName}`
        : String(n))
    : (n) => undefined;
/* The values used for options not specified when tag() is called. A specified value always overrides these. See guide/api-reference.md */
const defaultTagFunctionOptions = Object.freeze({
    iterableBacklog: 'latest',
    sharedRemovalTracking: true,
    sharedRemovalError: true,
    latestAssignmentWins: true
});
let idCount = (Math.floor(Math.random() * 1e9 + 1e9)) | 0;
const standandTags = [
    "a", "abbr", "address", "area", "article", "aside", "audio", "b", "base", "bdi", "bdo", "blockquote", "body", "br", "button",
    "canvas", "caption", "cite", "code", "col", "colgroup", "data", "datalist", "dd", "del", "details", "dfn", "dialog", "div",
    "dl", "dt", "em", "embed", "fieldset", "figcaption", "figure", "footer", "form", "h1", "h2", "h3", "h4", "h5", "h6", "head",
    "header", "hgroup", "hr", "html", "i", "iframe", "img", "input", "ins", "kbd", "label", "legend", "li", "link", "main", "map",
    "mark", "menu", "meta", "meter", "nav", "noscript", "object", "ol", "optgroup", "option", "output", "p", "picture", "pre",
    "progress", "q", "rp", "rt", "ruby", "s", "samp", "script", "search", "section", "select", "slot", "small", "source", "span",
    "strong", "style", "sub", "summary", "sup", "table", "tbody", "td", "template", "textarea", "tfoot", "th", "thead", "time",
    "title", "tr", "track", "u", "ul", "var", "video", "wbr"
];
function idsInaccessible() {
    throw new Error("<elt>.ids is a read-only map of Elements");
}
/* Symbols used to hold IDs that clash with function prototype names, so that the Proxy for ids can be made callable */
const safeFunctionSymbols = [...Object.keys(Object.getOwnPropertyDescriptors(Function.prototype))].reduce((a, b) => {
    a[b] = Symbol(b);
    return a;
}, {});
function keyFor(id) { return id in safeFunctionSymbols ? safeFunctionSymbols[id] : id; }
;
function isChildTag(x) {
    return typeof x === 'string'
        || typeof x === 'number'
        || typeof x === 'boolean'
        || isNode(x)
        || x === null
        || x === undefined
        // Can't actually test for the contained type, so we assume it's a ChildTag and let it fail at runtime
        || Array.isArray(x)
        || isPromiseLike(x)
        || isAsyncIter(x)
        || (typeof x === 'object' && Symbol.iterator in x && typeof x[Symbol.iterator] === 'function');
}
/* tag */
export const tag = function (_1, _2, _3) {
    /* Work out which parameter is which. There are 6 variations:
      tag()                                           []
      tag(commonProperties)                           [object]
      tag(tags[])                                     [string[]]
      tag(tags[], commonProperties)                   [string[], object]
      tag(namespace | null, tags[])                   [string | null, string[]]
      tag(namespace | null, tags[], commonProperties) [string | null, string[], object]
    */
    const [nameSpace, tags, specifiedOptions] = (typeof _1 === 'string') || _1 === null
        ? [_1, _2, _3]
        : Array.isArray(_1)
            ? [null, _1, _2]
            : [null, standandTags, _1];
    /* Apply the defaults for any option that isn't specified (or is specified as undefined) */
    const options = { ...specifiedOptions };
    for (const k in defaultTagFunctionOptions) {
        const key = k;
        if (options[key] === undefined)
            options[key] = defaultTagFunctionOptions[key];
    }
    const commonProperties = options?.commonProperties;
    const latestAssignmentWins = Boolean(options?.latestAssignmentWins);
    const thisDoc = options?.document ?? globalThis.document;
    const isTestEnv = thisDoc.documentURI === 'about:testing';
    const DynamicElementError = options?.ErrorTag || function DyamicElementError({ error }) {
        return thisDoc.createComment(error instanceof Error ? error.toString() : 'Error:\n' + JSON.stringify(error, null, 2));
    };
    /* Report an error that has ended dynamic content: always if the logDynamicErrors option is set (#66), otherwise only
      if DEBUG is on. `where` is the element affected (or the nodes, if they are not in an element) */
    function reportDynamicError(message, error, where, ...debugInfo) {
        if (options?.logDynamicErrors)
            globalThis.console.error('(AI-UI)', message, error, where, ...(DEBUG ? debugInfo : []));
        else
            console.warn(message, error, Array.isArray(where) ? where.map(logNode).join('\n') : logNode(where), ...debugInfo);
    }
    const removedNodes = options?.sharedRemovalTracking ? sharedMutationTracker(thisDoc) : mutationTracker(thisDoc);
    function DomPromiseContainer(label) {
        return thisDoc.createComment(label ? label.toString() : DEBUG
            ? new Error("promise").stack?.replace(/^Error: /, '') || "promise"
            : "promise");
    }
    if (!thisDoc.getElementById(aiuiExtendedTagStyles)) {
        thisDoc.head.appendChild(Object.assign(thisDoc.createElement("STYLE"), { id: aiuiExtendedTagStyles }));
    }
    /* Properties applied to every tag which can be implemented by reference, similar to prototypes */
    const warned = new Set();
    const tagPrototypes = Object.create(null, {
        when: {
            writable: false,
            configurable: true,
            enumerable: false,
            value: function (...what) {
                // The result stops when this element is removed from the document (#74)
                return whenUntilRemoved(removedNodes, this, ...what);
            }
        },
        attributes: {
            ...Object.getOwnPropertyDescriptor(Element.prototype, 'attributes'),
            set(a) {
                if (isAsyncIter(a)) {
                    const ai = asyncIterator(a);
                    const step = () => ai.next().then(({ done, value }) => { assignProps(this, value); done || step(); }).catch(ex => console.warn(ex));
                    step();
                }
                else
                    assignProps(this, a);
            }
        },
        ids: {
            // .ids is a getter that when invoked for the first time
            // lazily creates a Proxy that provides live access to children by id
            configurable: true,
            enumerable: true,
            set: idsInaccessible,
            get() {
                // Now we've been accessed, create the proxy
                const idProxy = new Proxy((() => { }), {
                    apply(target, thisArg, args) {
                        try {
                            return thisArg.constructor.definition.ids[args[0].id](...args);
                        }
                        catch (ex) {
                            throw new Error(`<elt>.ids.${args?.[0]?.id} is not a tag-creating function`, { cause: ex });
                        }
                    },
                    construct: idsInaccessible,
                    defineProperty: idsInaccessible,
                    deleteProperty: idsInaccessible,
                    set: idsInaccessible,
                    setPrototypeOf: idsInaccessible,
                    getPrototypeOf() { return null; },
                    // The target must stay extensible, as it caches the ids and reports them as its own properties,
                    // so Proxy rules require isExtensible() to report that. defineProperty and set still refuse new members.
                    isExtensible() { return true; },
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
                        const ids = [...this.querySelectorAll(`[id]`)].map(e => e.id);
                        const unique = [...new Set(ids)];
                        if (DEBUG && ids.length !== unique.length)
                            console.log(`Element contains multiple, shadowed decendant ids`, unique);
                        return unique;
                    },
                    get: (target, p, receiver) => {
                        if (typeof p === 'string') {
                            const pk = keyFor(p);
                            // Check if we've cached this ID already
                            if (pk in target) {
                                // Check the element is still contained within this element with the same ID
                                const ref = target[pk].deref();
                                if (ref && ref.id === p && this.contains(ref))
                                    return ref;
                                delete target[pk];
                            }
                            let e;
                            if (DEBUG) {
                                const nl = this.querySelectorAll('#' + CSS.escape(p));
                                if (nl.length > 1) {
                                    if (!warned.has(p)) {
                                        warned.add(p);
                                        console.log(`Element contains multiple, shadowed decendants with ID "${p}"` /*,`\n\t${logNode(this)}`*/);
                                    }
                                }
                                e = nl[0];
                            }
                            else {
                                e = this.querySelector('#' + CSS.escape(p)) ?? undefined;
                            }
                            if (e)
                                Reflect.set(target, pk, new WeakRef(e), target);
                            return e;
                        }
                    }
                });
                // ..and replace the getter with the Proxy
                Object.defineProperty(this, 'ids', {
                    configurable: true,
                    enumerable: true,
                    set: idsInaccessible,
                    get() { return idProxy; }
                });
                // ...and return that from the getter, so subsequent property
                // accesses go via the Proxy
                return idProxy;
            }
        }
    });
    if (options?.enableOnRemovedFromDOM) {
        Object.defineProperty(tagPrototypes, 'onRemovedFromDOM', {
            configurable: true,
            enumerable: false,
            set: function (fn) {
                removedNodes.onRemoval([this], trackLegacy, fn);
            },
            get: function () {
                removedNodes.getRemovalHandler(this, trackLegacy);
            }
        });
    }
    /* Add any user supplied prototypes */
    if (commonProperties)
        deepDefine(tagPrototypes, commonProperties);
    /* The nodes for `c`, built as the content of the dynamic child `region` (if any), so any dynamic children within
      them are nested in it (#65) */
    function nodesWithin(region, c) {
        const outer = enclosingRegion;
        enclosingRegion = region;
        try {
            return [...nodes(c)];
        }
        finally {
            enclosingRegion = outer;
        }
    }
    function* nodes(...childTags) {
        function notViableTag(c) {
            return (c === undefined || c === null || c === Ignore);
        }
        for (const c of childTags) {
            if (notViableTag(c))
                continue;
            if (isPromiseLike(c)) {
                let g = [DomPromiseContainer()];
                const enclosing = enclosingRegion;
                c.then(replacement => {
                    const old = g;
                    if (old) {
                        g = nodesWithin(enclosing, replacement);
                        removedNodes.onRemoval(g, trackNodes, () => { g = undefined; });
                        for (let i = 0; i < old.length; i++) {
                            if (i === 0)
                                old[i].replaceWith(...g);
                            else
                                old[i].remove();
                        }
                        enclosing?.replaced(old, g);
                    }
                });
                if (g)
                    yield* g;
                continue;
            }
            if (isNode(c)) {
                yield c;
                continue;
            }
            // We have an interesting case here where an iterable String is an object with both Symbol.iterator
            // (inherited from the String prototype) and Symbol.asyncIterator (as it's been augmented by boxed())
            // but we're only interested in cases like HTMLCollection, NodeList, array, etc., not the funky ones
            // It used to be after the isAsyncIter() test, but a non-AsyncIterator *may* also be a sync iterable
            // For now, we exclude (Symbol.asyncIterator in c) in this case.
            if (c && typeof c === 'object' && Symbol.iterator in c && !(Symbol.asyncIterator in c) && c[Symbol.iterator]) {
                for (const ch of c) {
                    // Fast paths for the commonest children, which yield exactly what `yield *nodes(ch)` would,
                    // without creating a generator per child. A thenable Node is a promise, as above.
                    if (isNode(ch) && !isPromiseLike(ch))
                        yield ch;
                    else if (typeof ch === 'string')
                        yield thisDoc.createTextNode(ch);
                    else
                        yield* nodes(ch);
                }
                continue;
            }
            if (isAsyncIter(c)) {
                const insertionStack = DEBUG ? ('\n' + new Error().stack?.replace(/^Error: /, "Insertion :")) : '';
                let ap = asyncIterator(c);
                let notYetMounted = true;
                const terminateSource = (force = false) => {
                    if (!ap || !replacement.nodes)
                        return true;
                    if (force || replacement.nodes.every(e => removedNodes.has(e))) {
                        // We're done - terminate the source quietly (ie this is not an exception as it's expected, but we're done)
                        replacement.nodes?.forEach(e => removedNodes.add(e));
                        const reason = DEBUG || !options?.sharedRemovalError
                            ? new Error("Element(s) have been removed from the document: "
                                + replacement.nodes.map(logNode).join('\n')
                                + insertionStack)
                            : sharedRemovalError;
                        replacement.nodes = null;
                        ap.return?.(reason);
                        ap = null;
                        return true;
                    }
                    return false;
                };
                // It's possible that this async iterator is a boxed object that also holds a value
                const unboxed = c.valueOf();
                const enclosing = enclosingRegion;
                // `replacement` is also the key for this dynamic child's removal handlers, so it doesn't replace those of
                // any other dynamic child showing the same nodes, such as the one it's nested in (#65)
                const replacement = {
                    nodes: null,
                    // A dynamic child nested in this one has replaced some of the nodes this one shows (#65)
                    replaced(old, now) {
                        if (!this.nodes)
                            return;
                        const was = new Set(old);
                        const i = this.nodes.findIndex(e => was.has(e));
                        if (i < 0)
                            return;
                        removedNodes.onRemoval(old, replacement);
                        this.nodes = [...this.nodes.slice(0, i), ...now, ...this.nodes.slice(i).filter(e => !was.has(e))];
                        removedNodes.onRemoval(now, replacement, terminateSource);
                        enclosing?.replaced(old, now);
                    },
                    [Symbol.iterator]() {
                        return this.nodes?.[Symbol.iterator]() ?? { next() { return { done: true, value: undefined }; } };
                    }
                };
                replacement.nodes = (unboxed === c) ? [] : nodesWithin(replacement, unboxed);
                if (!replacement.nodes.length)
                    replacement.nodes = [DomPromiseContainer()];
                removedNodes.onRemoval(replacement.nodes, replacement, terminateSource);
                // DEBUG support
                const debugUnmounted = DEBUG
                    ? (() => {
                        const createdAt = Date.now() + timeOutWarn;
                        const createdBy = new Error("Created by").stack;
                        let f = () => {
                            if (notYetMounted && createdAt && createdAt < Date.now()) {
                                f = () => { };
                                console.warn(`Async element not mounted after ${timeOutWarn / 1000} seconds. If it is never mounted, it will leak.`, createdBy, replacement.nodes?.map(logNode));
                            }
                        };
                        return f;
                    })()
                    : null;
                (function step() {
                    ap.next().then(es => {
                        if (!es.done) {
                            if (!replacement.nodes) {
                                ap?.throw?.(new Error("Already ternimated"));
                                return;
                            }
                            const mounted = replacement.nodes.filter(e => e.isConnected);
                            const n = notYetMounted ? replacement.nodes : mounted;
                            if (notYetMounted && mounted.length)
                                notYetMounted = false;
                            if (!terminateSource(!n.length)) {
                                debugUnmounted?.();
                                const old = replacement.nodes;
                                removedNodes.onRemoval(old, replacement);
                                replacement.nodes = nodesWithin(replacement, unbox(es.value));
                                if (!replacement.nodes.length)
                                    replacement.nodes = [DomPromiseContainer()];
                                removedNodes.onRemoval(replacement.nodes, replacement, terminateSource);
                                const retained = n.length > 1 ? new Set(replacement.nodes) : undefined;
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
                        const n = replacement.nodes?.filter(n => Boolean(n?.parentNode));
                        if (n?.length) {
                            reportDynamicError("Dynamic content termination", error, n[0].parentNode ?? n, insertionStack);
                            const errorNode = DynamicElementError({ error });
                            n[0].replaceWith(errorNode);
                            n.slice(1).forEach(e => e?.remove());
                            enclosing?.replaced(replacement.nodes, [errorNode]);
                        }
                        else if (replacement.nodes)
                            reportDynamicError("Dynamic content termination (not shown, as it is not in the document)", error, replacement.nodes, insertionStack);
                        else // Already stopped, as it was removed from the document
                            console.warn("Can't report error", errorValue);
                        replacement.nodes = null;
                        ap = null;
                    });
                })();
                if (replacement.nodes)
                    yield* replacement;
                continue;
            }
            yield thisDoc.createTextNode(c.toString());
        }
    }
    if (!nameSpace) {
        Object.assign(tag, {
            nodes, // Build DOM Node[] from ChildTags
            UniqueID
        });
    }
    /** Just deep copy an object */
    const plainObjectPrototype = Object.getPrototypeOf({});
    /* A plain object (from an object literal, JSON or Object.create(null)), or an array, can be merged into an
      existing object by field (a "deep partial"), or copied. Any other object (an instance of a class, a Date, a URL,
      a Map...) can't, and is assigned by reference. Object.prototype is the only standard object whose prototype is
      null, so this is also true of plain objects from another realm (#69) */
    function isMergeable(value) {
        if (Array.isArray(value))
            return true;
        const proto = Object.getPrototypeOf(value);
        return !proto || !Object.getPrototypeOf(proto);
    }
    /* An existing value that a plain object can be merged into: anything else (null, undefined, a primitive or a
      function) is replaced by the value assigned to it (#69) */
    function canMergeInto(dest) {
        return dest !== null && typeof dest === 'object';
    }
    /** Routine to *define* properties on a dest object from a src object **/
    function deepDefine(d, s, declaration) {
        if (s === null || s === undefined || typeof s !== 'object' || s === d)
            return;
        for (const [k, srcDesc] of Object.entries(Object.getOwnPropertyDescriptors(s))) {
            try {
                if ('value' in srcDesc) {
                    const value = srcDesc.value;
                    if (value && isAsyncIter(value)) {
                        Object.defineProperty(d, k, srcDesc);
                    }
                    else {
                        // This has a real value, which might be an object, so we'll deepDefine it unless it's a
                        // Promise or a function, in which case we just assign it
                        if (value && typeof value === 'object' && !isPromiseLike(value)) {
                            if (!(k in d)) {
                                // If this is a new value in the destination, just define it to be the same value as the source
                                // If the source value is an object, and we're declaring it (therefore it should be a new one), take
                                // a copy so as to not re-use the reference and pollute the declaration. Note: this is probably
                                // a better default for any "objects" in a declaration that are plain and not some class type
                                // which can't be copied
                                if (declaration) {
                                    if (Object.getPrototypeOf(value) === plainObjectPrototype || !Object.getPrototypeOf(value)) {
                                        // A plain object can be deep-copied by field
                                        deepDefine(srcDesc.value = {}, value);
                                    }
                                    else if (Array.isArray(value)) {
                                        // An array can be deep copied by index
                                        deepDefine(srcDesc.value = [], value);
                                    }
                                    else {
                                        // Other object like things (regexps, dates, classes, etc) can't be deep-copied reliably
                                        console.warn(`Declared propety '${k}' is not a plain object and must be assigned by reference, possibly polluting other instances of this tag`, d, value);
                                    }
                                }
                                Object.defineProperty(d, k, srcDesc);
                            }
                            else {
                                if (isNode(value)) {
                                    console.info(`Having DOM Nodes as properties of other DOM Nodes is a bad idea as it makes the DOM tree into a cyclic graph. You should reference nodes by ID or via a collection such as .childNodes. Propety: '${k}' value: ${logNode(value)} destination: ${isNode(d) ? logNode(d) : d}`);
                                    d[k] = value;
                                }
                                else {
                                    if (d[k] !== value) {
                                        if (!isMergeable(value)) {
                                            // A class instance (or other non-plain object) is defined by reference (#69)
                                            d[k] = value;
                                        }
                                        else if (!canMergeInto(d[k])) {
                                            // There's nothing to merge into (eg: it was declared as null), so define a copy (#69)
                                            deepDefine(d[k] = Array.isArray(value) ? [] : {}, value);
                                        }
                                        else 
                                        // Note - if we're copying to an array of different length
                                        // we're decoupling common object references, so we need a clean object to
                                        // assign into
                                        if (Array.isArray(d[k]) && d[k].length !== value.length) {
                                            if (value.constructor === Object || value.constructor === Array) {
                                                deepDefine(d[k] = new (value.constructor), value);
                                            }
                                            else {
                                                // This is some sort of constructed object, which we can't clone, so we have to copy by reference
                                                d[k] = value;
                                            }
                                        }
                                        else {
                                            // This is just a regular object, so we deepDefine recursively
                                            deepDefine(d[k], value);
                                        }
                                    }
                                }
                            }
                        }
                        else {
                            // This is just a primitive value, or a Promise
                            if (s[k] !== undefined)
                                d[k] = s[k];
                        }
                    }
                }
                else {
                    // Copy the definition of the getter/setter
                    Object.defineProperty(d, k, srcDesc);
                }
            }
            catch (ex) {
                console.warn("deepAssign", k, s[k], ex);
                throw ex;
            }
        }
    }
    function unbox(a) {
        if (a === null)
            return null;
        const v = a?.valueOf();
        return (Array.isArray(v) ? Array.prototype.map.call(v, unbox) : v);
    }
    function assignProps(base, props) {
        // Copy prop hierarchy onto the element via the asssignment operator in order to run setters
        if (!(callStackSymbol in props)) {
            (function assign(d, s) {
                if (s === null || s === undefined || typeof s !== 'object')
                    return;
                // static props before getters/setters
                const sourceEntries = Object.entries(Object.getOwnPropertyDescriptors(s));
                if (!Array.isArray(s)) {
                    sourceEntries.sort(a => {
                        const desc = Object.getOwnPropertyDescriptor(d, a[0]);
                        if (desc) {
                            if ('value' in desc)
                                return -1;
                            if ('set' in desc)
                                return 1;
                            if ('get' in desc)
                                return 1;
                        }
                        return 0;
                    });
                }
                const set = isTestEnv || !isElement(d) || isHTMLElement(d)
                    ? (k, v) => { d[k] = v; }
                    : (k, v) => {
                        if ((v === null || typeof v === 'number' || typeof v === 'boolean' || typeof v === 'string')
                            && (!(k in d) || typeof d[k] !== 'string'))
                            d.setAttribute(k === 'className' ? 'class' : k, String(v));
                        else // @ts-ignore
                            d[k] = v;
                    };
                // With the latestAssignmentWins option, a value assigned to d[k] (other than by the stream feeding it) stops
                // any stream (or promise) feeding it (#64)
                const assigned = latestAssignmentWins
                    ? (k) => { if (!isFeeding())
                        stopFeed(d, k); }
                    : undefined;
                for (const [k, srcDesc] of sourceEntries) {
                    try {
                        if ('value' in srcDesc) {
                            const value = srcDesc.value;
                            if (isAsyncIter(value)) {
                                assignIterable(value, k);
                            }
                            else if (isPromiseLike(value)) {
                                let feed;
                                if (latestAssignmentWins && !isFeeding()) {
                                    feed = { source: value, stop() { feed = undefined; } };
                                    startFeed(d, k, feed);
                                }
                                const isPromised = Boolean(feed);
                                value.then(v => {
                                    if (isPromised) {
                                        // Another value has been assigned since this promise was
                                        if (!feed)
                                            return;
                                        endFeed(d, k, feed);
                                    }
                                    if (!removedNodes.has(base)) {
                                        if (v && typeof v === 'object') {
                                            // Special case: this promise resolved to an async iterator
                                            if (isAsyncIter(v)) {
                                                assignIterable(v, k);
                                            }
                                            else {
                                                assignObject(v, k);
                                            }
                                        }
                                        else {
                                            if (s[k] !== undefined)
                                                set(k, v);
                                        }
                                    }
                                }, error => reportDynamicError(`Exception in promised attribute '${k}'`, error, base));
                            }
                            else if (!isAsyncIter(value)) {
                                assigned?.(k);
                                // This has a real value, which might be an object
                                if (value && typeof value === 'object' && !isPromiseLike(value))
                                    assignObject(value, k);
                                else {
                                    if (s[k] !== undefined)
                                        set(k, s[k]);
                                }
                            }
                        }
                        else {
                            // Copy the definition of the getter/setter
                            Object.defineProperty(d, k, srcDesc);
                        }
                    }
                    catch (ex) {
                        console.warn("assignProps", k, s[k], ex);
                        throw ex;
                    }
                }
                function assignIterable(iter, k) {
                    let feed;
                    if (latestAssignmentWins && !isFeeding()) {
                        // This stream is already feeding d[k], so there's nothing to do
                        if (currentFeed(d, k)?.source === iter)
                            return;
                        feed = { source: iter, stop() { stop(); } };
                        startFeed(d, k, feed);
                    }
                    let ap = asyncIterator(iter);
                    // Each stream has its own removal handler, so another stream assigned to the same key doesn't replace it
                    const removalKey = {};
                    // The stream has finished, or been stopped
                    const finished = () => {
                        ap = null;
                        removedNodes.onRemoval([base], removalKey);
                        if (feed)
                            endFeed(d, k, feed);
                    };
                    // Stop the stream, as another value has been assigned to d[k] (#64)
                    const stop = () => {
                        const it = ap;
                        if (it) {
                            finished();
                            it.return?.();
                        }
                    };
                    // DEBUG support
                    let createdAt = Date.now() + timeOutWarn;
                    const createdBy = DEBUG && new Error("Created by").stack;
                    let mounted = false;
                    const update = (es) => {
                        if (!ap)
                            return; // Stopped
                        if (es.done) {
                            finished();
                        }
                        else {
                            mounted = mounted || base.isConnected;
                            // If we have been mounted before, but aren't now, remove the consumer
                            if (removedNodes.has(base)) {
                                /* We don't need to close the iterator here as it must have been done if it's in removedNodes */
                                // error("(node removed)");
                                // ap.return?.();
                                return;
                            }
                            const value = unbox(es.value);
                            // These assignments are made by the stream, so don't stop it (#64)
                            asFeed(() => {
                                if (typeof value === 'object' && value !== null) {
                                    /*
                                  THIS IS JUST A HACK: `style` has to be set member by member, eg:
                                    e.style.color = 'blue'        --- works
                                    e.style = { color: 'blue' }   --- doesn't work
                                  whereas in general when assigning to property we let the receiver
                                  do any work necessary to parse the object. This might be better handled
                                  by having a setter for `style` in the PoElementMethods that is sensitive
                                  to the type (string|object) being passed so we can just do a straight
                                  assignment all the time, or making the decsion based on the location of the
                                  property in the prototype chain and assuming anything below "PO" must be
                                  a primitive
                                  */
                                    // assignObject merges a plain object into the existing value of d[k] (including `style`), unless
                                    // d[k] has a setter, and assigns anything else (such as a class instance) by reference (#69)
                                    assignObject(value, k);
                                }
                                else {
                                    // Src is not an object (or is null) - just assign it, unless it's undefined
                                    if (value !== undefined)
                                        set(k, value);
                                }
                            });
                            if (DEBUG && !mounted && createdAt < Date.now()) {
                                createdAt = Number.MAX_SAFE_INTEGER;
                                console.warn(`Element with async attribute '${k}' not mounted after ${timeOutWarn / 1000} seconds. If it is never mounted, it will leak.\nElement contains: ${logNode(base)}\n${createdBy}`);
                            }
                            ap?.next().then(update).catch(error);
                        }
                    };
                    const error = (errorValue) => {
                        if (!ap)
                            return; // Stopped
                        finished();
                        if (errorValue) {
                            reportDynamicError(`Dynamic attribute termination '${k}'`, errorValue, base, createdBy || '');
                            base.appendChild(DynamicElementError({ error: errorValue }));
                        }
                    };
                    const unboxed = iter.valueOf();
                    if (unboxed !== undefined && unboxed !== iter && !isAsyncIter(unboxed))
                        update({ done: false, value: unboxed });
                    else
                        ap.next().then(update).catch(error);
                    if (ap)
                        removedNodes.onRemoval([base], removalKey, stop);
                }
                function assignObject(value, k) {
                    if (isNode(value)) {
                        console.info(`Having DOM Nodes as properties of other DOM Nodes is a bad idea as it makes the DOM tree into a cyclic graph. You should reference nodes by ID or via a collection such as .childNodes. Propety: '${k}' value: ${logNode(value)} destination: ${isNode(base) ? logNode(base) : base}`);
                        set(k, value);
                    }
                    else {
                        // Note - if we're copying to ourself (or an array of different length),
                        // we're decoupling common object references, so we need a clean object to
                        // assign into
                        if (!(k in d) || d[k] === value || !canMergeInto(d[k]) || !isMergeable(value) || (Array.isArray(d[k]) && d[k].length !== value.length)) {
                            // A plain object or array is copied. A class instance (or other non-plain object) is assigned by
                            // reference, as is any object assigned over something that isn't an object (eg: null) (#69)
                            if (isMergeable(value)) {
                                const copy = Array.isArray(value) ? [] : {};
                                assign(copy, value);
                                set(k, copy);
                            }
                            else {
                                // This is some sort of constructed object, which we can't clone, so we have to copy by reference
                                set(k, value);
                            }
                        }
                        else {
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
    /*
    Extend a component class with create a new component class factory:
        const NewDiv = Div.extended({ overrides })
            ...or...
        const NewDic = Div.extended((instance:{ arbitrary-type }) => ({ overrides }))
           ...later...
        const eltNewDiv = NewDiv({attrs},...children)
    */
    function tagHasInstance(e) {
        for (let c = e.constructor; c; c = c.super) {
            if (c === this)
                return true;
        }
        return false;
    }
    function extended(_overrides) {
        const instanceDefinition = (typeof _overrides !== 'function')
            ? (instance) => Object.assign({}, _overrides, instance)
            : _overrides;
        const uniqueTagID = (idCount++).toString(36) + Math.random().toString(36).slice(2);
        const staticExtensions = instanceDefinition({ [UniqueID]: uniqueTagID });
        /* "Statically" create any styles required by this widget */
        if (staticExtensions.styles) {
            thisDoc.getElementById(aiuiExtendedTagStyles)?.appendChild(thisDoc.createTextNode(staticExtensions.styles + '\n'));
        }
        // "this" is the tag we're being extended from, as it's always called as: `(this).extended`
        // Here's where we actually create the tag, by accumulating all the base attributes and
        // (finally) assigning those specified by the instantiation
        const extendTagFn = (attrs, ...children) => {
            const noAttrs = isChildTag(attrs);
            const newCallStack = [];
            const combinedAttrs = { [callStackSymbol]: (noAttrs ? newCallStack : attrs[callStackSymbol]) ?? newCallStack };
            const e = noAttrs ? this(combinedAttrs, attrs, ...children) : this(combinedAttrs, ...children);
            e.constructor = extendTag;
            const tagDefinition = instanceDefinition({ [UniqueID]: uniqueTagID });
            combinedAttrs[callStackSymbol].push(tagDefinition);
            if (DEBUG) {
                // Validate declare and override
                const isAncestral = (creator, key) => {
                    for (let f = creator; f; f = f.super)
                        if (f.definition?.declare && key in f.definition.declare)
                            return true;
                    return false;
                };
                if (tagDefinition.declare) {
                    const clash = Object.keys(tagDefinition.declare).filter(k => (k in e) || isAncestral(this, k));
                    if (clash.length) {
                        console.log(`Declared keys '${clash}' in ${extendTag.name} already exist in base '${this.valueOf()}'`);
                    }
                }
                if (tagDefinition.override) {
                    const clash = Object.keys(tagDefinition.override).filter(k => !(k in e) && !(commonProperties && k in commonProperties) && !isAncestral(this, k));
                    if (clash.length) {
                        console.log(`Overridden keys '${clash}' in ${extendTag.name} do not exist in base '${this.valueOf()}'`);
                    }
                }
            }
            deepDefine(e, tagDefinition.declare, true);
            deepDefine(e, tagDefinition.override);
            const reAssign = new Set();
            tagDefinition.iterable && Object.keys(tagDefinition.iterable).forEach(k => {
                if (k in e) {
                    console.log(`Ignoring attempt to re-define iterable property "${k}" as it could already have consumers`);
                    reAssign.add(k);
                }
                else {
                    defineIterableProperty(e, k, tagDefinition.iterable[k], options?.iterableBacklog, latestAssignmentWins);
                }
            });
            if (combinedAttrs[callStackSymbol] === newCallStack) {
                if (!noAttrs)
                    assignProps(e, attrs);
                for (const base of newCallStack) {
                    const children = base?.constructed?.call(e);
                    if (isChildTag(children)) // technically not necessary, since "void" is going to be undefined in 99.9% of cases.
                        e.append(...nodes(children));
                }
                // Once the full tree of augmented DOM elements has been constructed, fire all the iterable propeerties
                // so the full hierarchy gets to consume the initial state, unless they have been assigned
                // by assignProps from a future
                const combinedInitialIterableValues = {};
                let hasInitialValues = false;
                for (const base of newCallStack) {
                    if (base.iterable)
                        for (const k of Object.keys(base.iterable)) {
                            // We don't self-assign iterables that were passed as attributes when the element was created: assignProps
                            // has already assigned their initial value (or the future that will supply it), unless they were re-defined
                            const attrExists = !noAttrs && k in attrs;
                            if (!attrExists || reAssign.has(k)) {
                                const value = e[k]?.valueOf();
                                if (value !== undefined) {
                                    // @ts-ignore - some props of e (HTMLElement) are read-only, and we don't know if k is one of them.
                                    combinedInitialIterableValues[k] = value;
                                    hasInitialValues = true;
                                }
                            }
                        }
                }
                // These aren't new assignments, so they don't stop a stream assigned in constructed() (#64)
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
                return `${extendTag.name}: {${keys.join(', ')}}\n \u21AA ${this.valueOf()}`;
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
        // Attempt to make up a meaningfu;l name for this extended tag
        const creatorName = fullProto
            && 'className' in fullProto
            && typeof fullProto.className === 'string'
            ? fullProto.className
            : uniqueTagID;
        const callSite = DEBUG ? (new Error().stack?.split('\n')[2] ?? '') : '';
        Object.defineProperty(extendTag, "name", {
            value: "<ai-" + creatorName.replace(/\s+/g, '-') + callSite + ">"
        });
        if (DEBUG) {
            const extraUnknownProps = Object.keys(staticExtensions).filter(k => !['styles', 'ids', 'constructed', 'declare', 'override', 'iterable'].includes(k));
            if (extraUnknownProps.length) {
                console.log(`${extendTag.name} defines extraneous keys '${extraUnknownProps}', which are unknown`);
            }
        }
        return extendTag;
    }
    // @ts-ignore: Expression produces a union type that is too complex to represent.ts(2590)
    const createElement = function (name, attrs, ...children) {
        // The default (caching) build of htm calls this with `this` set to the template's operation list (an array).
        // Setting this[0] = 3 marks the element as dynamic, which stops htm re-using the same DOM node every time the
        // template is evaluated - fine for a virtual DOM, but a real DOM node can only be in one place (#58).
        if (Array.isArray(this))
            this[0] = 3;
        if (isNode(name))
            return name;
        if (name === baseTagCreators.createElement)
            return [...nodes(...children)];
        const creator = typeof name === 'string' && name in baseTagCreators ? baseTagCreators[name]
            : typeof name === 'function' ? name
                : undefined;
        if (!creator)
            return DynamicElementError({ error: new Error("Illegal type in createElement:" + name) });
        // Translate any HTML attribute names (#59)
        const [props, attributes] = attrs && typeof attrs === 'object' ? fromHtmlAttributes(creator, attrs) : [attrs, undefined];
        const e = creator(props, children);
        if (attributes && isElement(e))
            for (const [k, v] of attributes)
                e.setAttribute(k, v);
        return e;
    };
    // @ts-ignore
    const baseTagCreators = {
        createElement
    };
    function createTag(k) {
        if (baseTagCreators[k])
            // @ts-ignore
            return baseTagCreators[k];
        const tagCreator = (attrs, ...children) => {
            if (isChildTag(attrs)) {
                children.unshift(attrs);
                attrs = {};
            }
            // This test is always true, but narrows the type of attrs to avoid further errors
            if (!isChildTag(attrs)) {
                if (attrs.debugger) {
                    debugger;
                    delete attrs.debugger;
                }
                // Create element
                const e = nameSpace
                    ? thisDoc.createElementNS(nameSpace, k.toLowerCase())
                    : thisDoc.createElement(k);
                e.constructor = tagCreator;
                deepDefine(e, tagPrototypes);
                assignProps(e, attrs);
                // Append any children
                if (children.length)
                    e.append(...nodes(...children));
                return e;
            }
        };
        const includingExtender = Object.assign(tagCreator, {
            super: () => { throw new Error("Can't invoke native elemenet constructors directly. Use document.createElement()."); },
            extended, // How to extend this (base) tag
            valueOf() { return `TagCreator: <${nameSpace || ''}${nameSpace ? '::' : ''}${k}>`; }
        });
        Object.defineProperty(tagCreator, Symbol.hasInstance, {
            value: tagHasInstance,
            writable: true,
            configurable: true
        });
        Object.defineProperty(tagCreator, "name", { value: '<' + k + '>' });
        // Created when first needed by createElement
        let sample;
        let caseMap;
        const attrInfo = {
            namespaced: Boolean(nameSpace),
            sample: () => sample ?? (sample = nameSpace ? thisDoc.createElementNS(nameSpace, k.toLowerCase()) : thisDoc.createElement(k)),
            caseMap() {
                if (!caseMap) {
                    caseMap = new Map();
                    for (const p in attrInfo.sample()) {
                        const l = p.toLowerCase();
                        if (l !== p && !caseMap.has(l))
                            caseMap.set(l, p);
                    }
                }
                return caseMap;
            }
        };
        Object.defineProperty(tagCreator, htmlAttributeInfo, { value: attrInfo });
        // @ts-ignore
        return baseTagCreators[k] = includingExtender;
    }
    tags.forEach(createTag);
    // @ts-ignore
    return baseTagCreators;
};
/* The dynamic child whose nodes are being built, if any */
let enclosingRegion;
/* Passed to the source of dynamic content when it is removed from the DOM, if TagFunctionOptions.sharedRemovalError is true (the default) */
const sharedRemovalError = Object.freeze(new Error("Element(s) have been removed from the document"));
/* One tracker per document, shared by the tag() calls with TagFunctionOptions.sharedRemovalTracking true (the default) */
const sharedMutationTrackers = new WeakMap();
function sharedMutationTracker(root) {
    let tracker = sharedMutationTrackers.get(root);
    if (!tracker)
        sharedMutationTrackers.set(root, tracker = mutationTracker(root));
    return tracker;
}
function mutationTracker(root) {
    const tracked = new WeakSet();
    const removals = new WeakMap();
    function walk(nodes) {
        for (const node of nodes) {
            // In case it's be re-added/moved
            if (!node.isConnected) {
                tracked.add(node);
                walk(node.childNodes);
                // Modern onRemovedFromDOM support
                const removalSet = removals.get(node);
                if (removalSet) {
                    removals.delete(node);
                    for (const [name, x] of removalSet?.entries())
                        try {
                            x.call(node);
                        }
                        catch (ex) {
                            console.info("Ignored exception handling node removal", name, x, logNode(node));
                        }
                }
            }
        }
    }
    new MutationObserver((mutations) => {
        mutations.forEach(function (m) {
            if (m.type === 'childList' && m.removedNodes.length)
                walk(m.removedNodes);
        });
    }).observe(root, { subtree: true, childList: true });
    return {
        has(e) {
            return !tracked.has(e) ? false
                : e.isConnected ? (tracked.delete(e), false)
                    : true;
        },
        add(e) { return tracked.add(e); },
        getRemovalHandler(e, name) {
            return removals.get(e)?.get(name);
        },
        onRemoval(e, name, handler) {
            if (handler) {
                e.forEach(e => {
                    const map = removals.get(e) ?? new Map();
                    removals.set(e, map);
                    map.set(name, handler);
                });
            }
            else {
                e.forEach(e => {
                    const map = removals.get(e);
                    if (map) {
                        map.delete(name);
                        if (!map.size)
                            removals.delete(e);
                    }
                });
            }
        }
    };
}
