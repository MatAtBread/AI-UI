import { tag, Iterators } from '../../module/src/ai-ui';

/* An iterable property can be consumed again after all its previous consumers have left */

const { defineIterableProperty } = Iterators;
const sleep = Test.sleep;
const timeout = <T>(p: Promise<T>) => Promise.race([p, sleep(0.1, { timeout: true })]);

// Directly
{
  const o: any = defineIterableProperty({}, 'y', 0);
  const a = o.y[Symbol.asyncIterator]();
  const p = a.next();
  o.y = 1;
  console.log('first consumer', (await p).value);
  await a.return();
  const b = o.y[Symbol.asyncIterator]();
  const q = b.next();
  o.y = 2;
  console.log('second consumer', JSON.stringify(await timeout(q)));
  await b.return();
}

// Via a helper
{
  const o: any = defineIterableProperty({}, 'y', 0);
  const m1 = o.y.map((v: number) => 'm1:' + v)[Symbol.asyncIterator]();
  const p1 = m1.next();
  o.y = 1;
  console.log('first map', (await p1).value);
  await m1.return();
  const m2 = o.y.map((v: number) => 'm2:' + v)[Symbol.asyncIterator]();
  const p2 = m2.next();
  o.y = 2;
  console.log('second map', JSON.stringify(await timeout(p2)));
  await m2.return();
}

// An object property
{
  const o: any = defineIterableProperty({}, 'obj', { n: 0 });
  const a = o.obj[Symbol.asyncIterator]();
  const p = a.next();
  o.obj.n = 1;
  console.log('first object consumer', JSON.stringify((await p).value));
  await a.return();
  const b = o.obj[Symbol.asyncIterator]();
  const q = b.next();
  o.obj.n = 2;
  console.log('second object consumer', JSON.stringify(await timeout(q)));
  await b.return();
}

// In the DOM: the only element displaying a property is removed, and another is added later
{
  const { div, span } = tag();
  const Counter = div.extended({ iterable: { count: 0 } });
  const c = Counter();
  document.body.append(c);
  const s1 = span(c.count);
  c.append(s1);
  c.count = 1;
  await sleep(0.02);
  console.log('first span', s1.textContent);
  s1.remove();
  await sleep(0.02);
  c.count = 2;
  await sleep(0.02);
  const s2 = span(c.count);
  c.append(s2);
  await sleep(0.02);
  c.count = 3;
  await sleep(0.02);
  console.log('second span', s2.textContent);
  c.remove();
}
