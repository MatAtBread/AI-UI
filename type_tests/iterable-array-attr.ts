import { tag } from '../module/src/ai-ui';

/* An iterable array property can be given a plain array (or a Promise or async iterable of one) as an attribute */
async function* lists() { yield ['p'] }
const { div } = tag();
const B = div.extended({ iterable: { items: [] as string[] } });
B({ items: ['x'] });
B({ items: Promise.resolve(['y']) });
B({ items: lists() });
// @ts-expect-error - wrong element type
B({ items: [1] });
// @ts-expect-error - not an array
B({ items: 'x' });

/* After creation, `elt.attributes = {...}` assigns a plain array without a cast, including one nested in an iterable object (#70) */
const L = div.extended({ iterable: { items: [] as number[], state: { list: [] as string[], n: 0 } } });
const l = L();
const xs: number[] = [1, 2, 3];
l.attributes = { items: xs };
l.attributes = { state: { list: ['a'], n: 1 } };
// @ts-expect-error - wrong element type
l.attributes = { items: ['x'] };
// @ts-expect-error - direct assignment of an array needs a cast: see iterators.ts#IterableProperties
l.items = xs;
l.items = xs as typeof l.items;
