/// <reference path="../test.env.d.ts"/>
import { tag } from '../../module/src/ai-ui';
export { };

/* A dynamic child whose value is itself a dynamic child (#65) */
const { div } = tag();
const sleep = Test.sleep;

// A source that yields `values` (each one after `ms` seconds, or calls them if they're functions), then waits
// forever, logging when it's returned
function source(name: string, values: unknown[], ms = 0.01) {
  let i = 0;
  return {
    [Symbol.asyncIterator]() { return this },
    async next() {
      if (i >= values.length) return new Promise<IteratorResult<unknown>>(() => { });
      await sleep(ms);
      const v = values[i++];
      return { done: false, value: typeof v === 'function' ? v() : v };
    },
    return() { console.log('returned', name); return Promise.resolve({ done: true as const, value: undefined }) }
  };
}

// Two levels
{
  const d = div(source('outer', [
    () => source('inner1', ['1a', '1b']),
    () => source('inner2', ['2a', '2b'])
  ], 0.05));
  document.body.append(d);
  await sleep(0.09);
  console.log('two levels, first', d.textContent);
  await sleep(0.06);
  console.log('two levels, second', d.textContent);
  d.remove();
  await sleep(0.01);
}

// Three levels, and other nodes alongside the nested child
{
  const d = div(source('a', [
    () => ['[', source('b', [() => source('c', ['c1', 'c2']), 'b2'], 0.03), ']'],
  ], 0.01));
  document.body.append(d);
  await sleep(0.03);
  console.log('three levels', d.textContent);
  await sleep(0.04);
  console.log('three levels', d.textContent);
  await sleep(0.03);
  console.log('three levels', d.textContent);
  d.remove();
  await sleep(0.01);
}

// A promise resolving to a dynamic child
{
  const d = div(source('outer', [
    () => sleep(0.01).then(() => source('promised', ['p1', 'p2'])),
    'done'
  ], 0.05));
  document.body.append(d);
  await sleep(0.09);
  console.log('promised', d.textContent);
  await sleep(0.05);
  console.log('promised', d.textContent);
  d.remove();
  await sleep(0.01);
}

// An error in the nested child is shown, and the outer one carries on
{
  const failing = {
    [Symbol.asyncIterator]() { return this },
    n: 0,
    async next() { await sleep(0.01); if (this.n++) throw new Error('nested failure'); return { done: false, value: 'ok' } }
  };
  const d = div(source('outer', [() => failing, 'recovered'], 0.06));
  document.body.append(d);
  await sleep(0.1);
  console.log('error', d.innerHTML);
  await sleep(0.05);
  console.log('error', d.innerHTML);
  d.remove();
  await sleep(0.01);
}
