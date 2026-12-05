import { Iterators } from '../../module/src/ai-ui';

/* Pins the default behaviour of the queue behind an iterable property when values are
  assigned faster than they are consumed (or before there are any consumers) */

const { defineIterableProperty } = Iterators;
const sleep = Test.sleep;

async function collect(src: any, last: unknown) {
  const seen: string[] = [];
  for await (const v of src) {
    seen.push(String(v?.valueOf()));
    if (Object.is(v?.valueOf(), last)) break;
  }
  return seen;
}

// Distinct values only are queued while there is no consumer (NaN is never equal to itself, so is not de-duplicated)
{
  const o: any = defineIterableProperty({}, 'x', 0 as any);
  for (const v of [1, 2, 1, 3, NaN, NaN, 2, 'end']) o.x = v;
  console.log('distinct backlog', (await collect(o.x, 'end')).join(','));
}

// Values in flight to a waiting consumer are de-duplicated, and later values queue
{
  const o: any = defineIterableProperty({}, 'x', 0);
  const seen = collect(o.x, 'end');
  await sleep(0.01);
  o.x = 5;
  o.x = 5;
  o.x = 6;
  o.x = 'end';
  console.log('in flight', (await seen).join(','));
}

// A large backlog is delivered in order to a late consumer
{
  const o: any = defineIterableProperty({}, 'x', 0);
  const N = 10000;
  for (let i = 1; i <= N; i++) o.x = i;
  const seen = await collect(o.x, N);
  console.log('large backlog', seen.length, seen[0], seen[seen.length - 1]);
}

// Two late consumers both see the backlog
{
  const o: any = defineIterableProperty({}, 'x', 0);
  for (let i = 1; i <= 5; i++) o.x = i;
  const [a, b] = await Promise.all([collect(o.x, 5), collect(o.x, 5)]);
  console.log('two late consumers', a.join(','), b.join(','));
}
