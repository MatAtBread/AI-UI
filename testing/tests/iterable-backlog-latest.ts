import { tag, Iterators } from '../../module/src/ai-ui';

/* The opt-in 'latest' backlog for iterable properties: only the most recent unconsumed value is held */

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

// Only the latest value is held while there is no consumer
{
  const o: any = defineIterableProperty({}, 'x', 0 as any, 'latest');
  for (const v of [1, 2, 1, 3, NaN, 'end']) o.x = v;
  console.log('latest backlog', (await collect(o.x, 'end')).join(','));
}

// A waiting consumer receives a value as soon as it is assigned; later assignments replace each other until it asks again
{
  const o: any = defineIterableProperty({}, 'x', 0 as any, 'latest');
  const seen = collect(o.x, 'end');
  await sleep(0.01);
  o.x = 5;
  o.x = 5;
  o.x = 6;
  o.x = 'end';
  console.log('in flight', (await seen).join(','));
}

// A late consumer starts with the current value, then receives later assignments
{
  const o: any = defineIterableProperty({}, 'x', 0, 'latest');
  for (let i = 1; i <= 10; i++) o.x = i;
  const seen = collect(o.x, 12);
  await sleep(0.01);
  o.x = 11;
  await sleep(0.01);
  o.x = 12;
  console.log('late consumer', (await seen).join(','));
}

// Set for all extended tags created from a tag() call, compared with the default
{
  const { div } = tag({ iterableBacklog: 'latest' });
  const Latest = div.extended({ iterable: { n: 0 } });
  const l = Latest();
  for (let i = 1; i <= 5; i++) l.n = i;
  console.log('tag option latest', (await collect(l.n, 5)).join(','));

  const { div: div2 } = tag({ iterableBacklog: 'distinct' });
  const Distinct = div2.extended({ iterable: { n: 0 } });
  const d = Distinct();
  for (let i = 1; i <= 5; i++) d.n = i;
  console.log('tag option default', (await collect(d.n, 5)).join(','));
}

// When not specified, tag() uses 'latest'
{
  const { div } = tag();
  const Default = div.extended({ iterable: { n: 0 } });
  const d = Default();
  for (let i = 1; i <= 5; i++) d.n = i;
  console.log('tag option unspecified', (await collect(d.n, 5)).join(','));
}
