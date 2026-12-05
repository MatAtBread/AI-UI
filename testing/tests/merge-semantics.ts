import { Iterators } from '../../module/src/ai-ui';

/* Pins the observable behaviour of merge() and combine(): ordering, return values and error handling */

const { merge, combine } = Iterators;
const sleep = Test.sleep;

async function* gen(name: string, delays: number[], throwAt = -1) {
  try {
    for (let i = 0; i < delays.length; i++) {
      await sleep(delays[i]);
      if (i === throwAt) throw new Error(name + " threw at " + i);
      yield name + i;
    }
    return name + " returned";
  } finally {
    console.log(name, "finally");
  }
}

const show = (v: unknown) => JSON.stringify(v, (_k, x) => x instanceof Error ? 'Error: ' + x.message : x === undefined ? 'undefined' : x);

async function drain(label: string, src: AsyncIterable<unknown>, limit = 100) {
  const it = src[Symbol.asyncIterator]();
  for (let n = 0; n < limit; n++) {
    try {
      const r = await it.next();
      console.log(label, show(r));
      if (r.done) return;
    } catch (ex) {
      console.log(label, 'rejected', show(ex));
      return;
    }
  }
  console.log(label, 'return()', show(await it.return?.('stopped')));
}

await drain('timed', merge(gen('a', [0.05, 0.15, 0.15]), gen('b', [0.1, 0.2])));
await drain('same tick', merge(Test.count(3), Test.count(3)));
await drain('throws on first', merge(gen('c', [0.05, 0.05]), gen('d', [0.01], 0)));
await sleep(0.2);
await drain('throws later', merge(gen('e', [0.05, 0.05, 0.05]), gen('f', [0.01, 0.01], 1)));
await drain('return early', merge(gen('g', [0.06, 0.06, 0.06]), gen('h', [0.03, 0.06, 0.06])), 3);
await sleep(0.2);

await drain('combine', combine({ p: gen('p', [0.05, 0.15]), q: gen('q', [0.1]) }));
await drain('combine partial', combine({ p: gen('p', [0.05, 0.15]), q: gen('q', [0.1]) }, { ignorePartial: true }));
await drain('combine throws', combine({ r: gen('r', [0.05, 0.05]), s: gen('s', [0.01, 0.01], 1) }));
await sleep(0.2);
