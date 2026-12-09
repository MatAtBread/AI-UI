/// <reference path="../test.env.d.ts"/>
import { Iterators } from '../../module/src/ai-ui';

/* #60: unique(isDifferent) yields a value when the function returns true (ie. the values are different) */

async function* plain<T>(xs: T[]) { for (const x of xs) yield x; }
const collect = async <T>(ai: AsyncIterable<T>) => { const r: T[] = []; for await (const x of ai) r.push(x); return r; };

const users = [{ id: 1, n: 'a' }, { id: 1, n: 'b' }, { id: 2, n: 'c' }, { id: 2, n: 'd' }, { id: 1, n: 'e' }];

console.log('default', await collect(Iterators.unique(plain([1, 1, 2, 2, 1]))));
console.log('sync isDifferent', (await collect(Iterators.unique(plain(users), (a, b) => a.id !== b.id))).map(u => u.n).join(''));
console.log('async isDifferent', (await collect(Iterators.unique(plain(users), async (a, b) => a.id !== b.id))).map(u => u.n).join(''));
console.log('helper', (await collect(Iterators.map(plain(users), u => u).unique((a, b) => a.id !== b.id))).map(u => u.n).join(''));

// A synchronous function doesn't add microtasks per value: unique(fn) keeps pace with unique()
{
  const ticks = async (ai: AsyncIterable<number>) => {
    let t = 0, done = false;
    const p = collect(ai).then(() => done = true);
    while (!done) { await Promise.resolve(); t++; }
    await p;
    return t;
  };
  const a = await ticks(Iterators.unique(plain([1, 2, 3, 4, 5])));
  const b = await ticks(Iterators.unique(plain([1, 2, 3, 4, 5]), (x, y) => x !== y));
  console.log('sync fn same pace as default', a === b);
}
