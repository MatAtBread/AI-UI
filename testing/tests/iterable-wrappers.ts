import { tag, Iterators } from '../../module/src/ai-ui';

/* The helpers as standalone functions, with sources that do and don't have the helpers attached */

const { map, filter, unique, initially, multi, consume, waitFor } = Iterators;

// A plain object implementing AsyncIterable, with no helpers attached
const plain = (values: number[]) => ({
  [Symbol.asyncIterator]() {
    let i = 0;
    return { next: async () => i < values.length ? { done: false, value: values[i++] } : { done: true, value: undefined } };
  }
});

const show = async (label: string, ai: AsyncIterable<unknown>) => {
  const r: unknown[] = [];
  for await (const v of ai) r.push(v);
  console.log(label, r);
};

await show('map', map(plain([1, 2, 3]), n => n * 10));
await show('filter', filter(plain([1, 2, 3, 4]), n => n % 2 === 0));
await show('unique', unique(plain([1, 1, 2, 2, 1])));
await show('initially', initially(plain([1, 2]), 0));
await show('waitFor', waitFor(plain([1, 2]), done => setTimeout(done, 1)));
await show('multi', multi(plain([5, 6])));
await consume(plain([7, 8]), n => console.log('consume', n));
console.log('plain has no helpers', 'map' in plain([]));
console.log('results have the helpers', String(map(Test.count(1), x => x).map === Iterators.asyncExtras.map));

// An iterable property
const { div } = tag();
const Counter = div.extended({
  iterable: { count: 0 },
  constructed() {
    consume(map(this.count, n => 'count ' + n), s => console.log(s));
  }
});
const c = Counter();
document.body.append(c);
await Test.sleep(0.01);
c.count = 1;
await Test.sleep(0.01);
c.count = 2;
await Test.sleep(0.01);
c.remove();
