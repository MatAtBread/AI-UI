import { tag, Iterators } from '../../module/src/ai-ui';

/* Pins how children of every kind are turned into DOM nodes */

const { div, span } = tag();
const sleep = Test.sleep;

// Primitives, nodes, nested arrays and values that generate nothing
console.log(div([span('a'), 'b', 1, null, undefined, Iterators.Ignore, [span('c'), ['d', 2, [true, false]]], 0, '']).outerHTML);
console.log(div('', '').childNodes.length);

// No children, and empty containers of children
console.log(div().outerHTML, div([]).outerHTML, div([[]]).outerHTML, div().childNodes.length);

// A NodeList is iterated (moving its nodes)
const src = div(span('x'), span('y'));
console.log(div(src.childNodes).outerHTML, src.childNodes.length);

// A Node that is also thenable is treated as a promise, whether passed directly or inside an array
const thenable = () => Object.assign(span({ id: 'th' }), { then(resolve: (v: unknown) => void) { setTimeout(() => resolve('resolved'), 10) } });
const d1 = div(thenable());
const d2 = div([thenable(), 'after']);
console.log(d1.innerHTML.replace(/<!--.*?-->/s, '<!--comment-->'), d2.innerHTML.replace(/<!--.*?-->/s, '<!--comment-->'));
await sleep(0.05);
console.log(d1.innerHTML, d2.innerHTML);

// tag.nodes returns an iterator over the nodes
const g: any = tag.nodes(span('p'), 'q');
console.log(Array.isArray(g), typeof g.next, [...g].map((n: Node) => n.nodeName).join(','));
