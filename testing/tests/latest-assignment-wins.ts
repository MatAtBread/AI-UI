/// <reference path="../test.env.d.ts"/>
import { tag } from '../../module/src/ai-ui';
export { };

/* Assigning a stream, then something else, to the same attribute or iterable property, with and without the
  latestAssignmentWins option (#64) */
const sleep = Test.sleep;

// Log when a source is returned (only while a trial is running, so not when the element is removed afterwards)
let logReturns = false;

// Yields `${name}1`, `${name}2`... every 20ms, logging when it's returned
function ticks(name: string, count = 5, ms = 0.02) {
  let i = 0;
  let returned = false;
  return {
    [Symbol.asyncIterator]() { return this },
    async next(): Promise<IteratorResult<string>> {
      await sleep(ms);
      if (returned || i >= count) return { done: true, value: undefined };
      return { done: false, value: `${name}${++i}` };
    },
    return() { returned = true; if (logReturns) console.log('  returned', name); return Promise.resolve({ done: true as const, value: undefined }) }
  };
}

for (const latestAssignmentWins of [false, true]) {
  console.log('latestAssignmentWins', latestAssignmentWins);
  const { div } = tag({ latestAssignmentWins });
  const Box = div.extended({ iterable: { p: '' }, constructed() { return this.p } });

  // Assign `first`, then `second` 50ms later, and record what is shown. Logs the final value, and whether the earlier
  // assignment carried on changing the value after the later one was made
  async function trial(label: string, first: (e: any) => void, second: (e: any) => void, read = (e: any) => e.textContent) {
    const e = Box();
    document.body.append(e);
    first(e);
    await sleep(0.05);
    const seen: string[] = [];
    const record = () => { if (seen.at(-1) !== read(e)) seen.push(read(e)) };
    const changes = new MutationObserver(record);
    changes.observe(e, { subtree: true, childList: true, characterData: true, attributes: true });
    logReturns = true;
    second(e);
    await sleep(0.24);
    record();
    logReturns = false;
    changes.disconnect();
    // A value from the earlier assignment, shown after one from the later assignment
    const later = seen.findIndex(v => !/^[AP]/.test(v));
    const earlierCarriedOn = later >= 0 && seen.slice(later).some(v => /^[AP]/.test(v));
    console.log(label, 'final:', seen.at(-1), 'earlier carried on:', earlierCarriedOn);
    e.remove();
    await sleep(0.03);
  }

  await trial('attributes A, then attributes B', e => e.attributes = { p: ticks('A') }, e => e.attributes = { p: ticks('B', 5, 0.03) });
  await trial('p = A, then p = B', e => e.p = ticks('A'), e => e.p = ticks('B'));
  await trial('p = A, then p = "X"', e => e.p = ticks('A'), e => e.p = 'X');
  await trial('attributes A, then p = "X"', e => e.attributes = { p: ticks('A') }, e => e.p = 'X');
  await trial('attributes A, then p = B', e => e.attributes = { p: ticks('A') }, e => e.p = ticks('B'));
  await trial('p = A, then attributes B', e => e.p = ticks('A'), e => e.attributes = { p: ticks('B') });
  await trial('title: attributes A, then attributes B', e => e.attributes = { title: ticks('A') }, e => e.attributes = { title: ticks('B', 5, 0.03) }, e => e.title);
  await trial('title: attributes A, then attributes "X"', e => e.attributes = { title: ticks('A') }, e => e.attributes = { title: 'X' }, e => e.title);
  await trial('title: promise, then attributes "X"', e => e.attributes = { title: sleep(0.08).then(() => 'P') }, e => e.attributes = { title: 'X' }, e => e.title);

  // The same stream assigned again carries on, rather than being stopped or consumed twice
  {
    const A = ticks('A', 3);
    await trial('the same stream twice', e => e.attributes = { p: A }, e => e.attributes = { p: A });
  }

  // A stream assigned in constructed() isn't stopped by the initial value of the iterable property
  {
    const Streamed = Box.extended({ constructed() { this.attributes = { p: ticks('C', 2, 0.01) } } });
    const e = Streamed();
    document.body.append(e);
    await sleep(0.1);
    console.log('assigned in constructed()', e.textContent);
    e.remove();
    await sleep(0.03);
  }
}

// Without the option, both streams assigned to the same attribute are stopped when the element is removed. Before, only
// the second one was, and the first one was left waiting forever
{
  const { div } = tag({ latestAssignmentWins: false });
  const e = div();
  document.body.append(e);
  e.attributes = { title: ticks('first', 100) };
  e.attributes = { title: ticks('second', 100) };
  await sleep(0.05);
  console.log('removing both');
  logReturns = true;
  e.remove();
  await sleep(0.05);
  logReturns = false;
}

// When not specified, tag() uses latestAssignmentWins: a later assignment stops the earlier stream
{
  const { div } = tag();
  const e = div();
  document.body.append(e);
  logReturns = true;
  e.attributes = { title: ticks('first', 100) };
  e.attributes = { title: ticks('second', 100) };
  await sleep(0.05);
  console.log('unspecified: removing');
  e.remove();
  await sleep(0.05);
  logReturns = false;
}
