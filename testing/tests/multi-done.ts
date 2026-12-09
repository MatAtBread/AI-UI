/// <reference path="../test.env.d.ts"/>
import { Iterators, tag } from '../../module/src/ai-ui';

/* #55: next() on a multi() after its source has completed (or thrown) must return a promise, not null */

async function* src(n = 2) {
  for (let i = 1; i <= n; i++) {
    await Test.sleep(0.005, undefined);
    yield i;
  }
}

async function* thrower() {
  await Test.sleep(0.005, undefined);
  yield 1;
  throw new Error('src failed');
}

const show = (p: Promise<unknown>) => p.then(v => ['ok', v], e => ['err', e?.value?.message ?? e?.message ?? e]);

console.log('mapped', await show(Iterators.multi(src()).map(v => v).consume(v => console.log('mapped value', v))));

{
  const m = Iterators.multi(src());
  console.log('direct + mapped', await show(Promise.all([
    m.consume(v => console.log('direct', v)),
    m.map(v => v * 10).consume(v => console.log('mapped', v)),
  ])));
}

{
  const m = Iterators.multi(src(1));
  const it = m[Symbol.asyncIterator]();
  console.log('first', await it.next());
  console.log('end', await it.next());
  console.log('after end', await it.next());
  const it2 = m[Symbol.asyncIterator]();
  console.log('new consumer after end', await it2.next());
}

{
  const m = Iterators.multi(thrower());
  const it = m[Symbol.asyncIterator]();
  console.log('first', await show(it.next()));
  console.log('throws', await show(it.next()));
  console.log('after throw', await show(Promise.resolve(it.next())));
}

console.log('filter after end', await show(Iterators.multi(src(3)).filter(v => v !== 2).consume(v => console.log('filtered', v))));

// In the DOM: a finite multi() shared between two children keeps showing its final value
{
  const { div, span } = tag();
  const m = Iterators.multi(src(3));
  const d = div(span(m), span(m.map(v => v * 10)));
  document.body.append(d);
  await Test.sleep(0.1, undefined);
  console.log('DOM', d.innerHTML);
  d.remove();
}
