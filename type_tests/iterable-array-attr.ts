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
