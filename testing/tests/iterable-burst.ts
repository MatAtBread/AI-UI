/// <reference path="../test.env.d.ts"/>
import { Iterators, tag } from '../../module/src/ai-ui';

/* #56: after a burst of assignments to an iterable property, every consumer receives the final value,
  however many microtasks behind it is (unique(), async mappers, chains of maps) */

async function trial(label: string, chain: (s: any) => AsyncIterable<any>) {
  const o = Iterators.defineIterableProperty({}, 'state', 0);
  const seen: number[] = [];
  Iterators.consume(chain(o.state), v => { seen.push(Number(v)) });
  await Test.sleep(0.01, undefined);
  for (let i = 1; i <= 5; i++) o.state = i;
  await Test.sleep(0.03, undefined);
  console.log(label, 'final', seen.at(-1), 'in order', seen.every((v, i) => i === 0 || v > seen[i - 1]));
}

await trial('consume directly', s => s);
await trial('1 sync map', s => Iterators.map(s, v => v));
await trial('3 sync maps', s => Iterators.map(s, v => v).map(v => v).map(v => v));
await trial('unique', s => Iterators.map(s, v => v).unique());
await trial('async map', s => Iterators.map(s, async v => v));
await trial('filter', s => Iterators.filter(s, v => v > 0));
await trial('unique(fn)', s => Iterators.unique(s, async (a, b) => Number(a) !== Number(b)));

// Two consumers of an object-valued property, one mapped synchronously, one through an async mapper
{
  const o = Iterators.defineIterableProperty({}, 'obj', { n: 0 });
  const a: number[] = [], b: number[] = [];
  Iterators.map(o.obj, v => v.n).consume(v => { a.push(v) });
  Iterators.map(o.obj, async v => v.n).consume(v => { b.push(v) });
  await Test.sleep(0.01, undefined);
  for (let i = 1; i <= 5; i++) o.obj = { n: i };
  await Test.sleep(0.03, undefined);
  console.log('object, two consumers', a.at(-1), b.at(-1));
}

// Two consumers of the same mapped iterable each receive the final value
{
  const o = Iterators.defineIterableProperty({}, 'state', 0);
  const m = Iterators.map(o.state, v => Number(v));
  const a: number[] = [], b: number[] = [];
  m.consume(v => { a.push(v) });
  m.unique().consume(v => { b.push(v) });
  await Test.sleep(0.01, undefined);
  for (let i = 1; i <= 5; i++) o.state = i;
  await Test.sleep(0.03, undefined);
  console.log('shared mapped iterable', a.at(-1), b.at(-1));
}

// In the DOM
{
  const { div } = tag();
  const Counter = div.extended({
    iterable: { count: 0 },
    constructed() {
      return [
        div({ id: 'u' }, this.count.map!(n => n * 10).unique()),
        div({ id: 'a' }, this.count.map!(async n => n * 100))
      ]
    }
  });
  const c = Counter();
  document.body.append(c);
  await Test.sleep(0.01, undefined);
  for (let i = 1; i <= 5; i++) c.count = i;
  await Test.sleep(0.03, undefined);
  console.log('DOM', c.innerHTML);
  c.remove();
}
