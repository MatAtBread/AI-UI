/// <reference path="../test.env.d.ts"/>
import { tag } from '../../module/src/ai-ui';

/* #67: every when() result is shared at its root, like an iterable property. Several consumers of one
  when() result each get every event, and one consumer stopping doesn't stop the others. */

const { div, span } = tag();
const sleep = Test.sleep;
const click = (e: Element) => e.dispatchEvent(new Event('click', { bubbles: true }));

// Collect what each of `n` consumers of `it` receives, and let the first one stop after `stopAfter` values
function consumers(it: AsyncIterable<any>, n: number, show: (v: any) => string, stopAfter = Infinity) {
  const got: string[][] = [];
  for (let i = 0; i < n; i++) {
    const g: string[] = [];
    got.push(g);
    (async () => {
      for await (const v of it) {
        g.push(show(v));
        if (i === 0 && g.length >= stopAfter) break;
      }
    })();
  }
  return got;
}

// Several event selectors (merged)
{
  const c = div(span({ id: 'a' }), span({ id: 'b' }));
  document.body.append(c);
  const w = c.when('click:#a', 'click:#b');
  const got = consumers(w, 3, e => e.target.id);
  await sleep(0.01);
  click(c.ids.a!); await sleep(0.01);
  click(c.ids.b!); await sleep(0.01);
  click(c.ids.a!); await sleep(0.01);
  console.log('several selectors', JSON.stringify(got));
  c.remove();
}

// Several event selectors, the first consumer stops after one event
{
  const c = div(span({ id: 'a' }), span({ id: 'b' }));
  document.body.append(c);
  const w = c.when('click:#a', 'click:#b');
  const got = consumers(w, 2, e => e.target.id, 1);
  await sleep(0.01);
  click(c.ids.a!); await sleep(0.01);
  click(c.ids.b!); await sleep(0.01);
  console.log('several selectors, one stops', JSON.stringify(got));
  c.remove();
}

// @ready, with consumers created before the container is mounted
{
  const c = div(span({ id: 'a' }));
  const w = c.when('click:#a', '@ready');
  const got = consumers(w, 2, e => e === undefined || e.type === undefined ? 'ready' : e.type);
  await sleep(0.01);
  document.body.append(c);
  await sleep(0.05);
  click(c.ids.a!); await sleep(0.01);
  click(c.ids.a!); await sleep(0.01);
  console.log('@ready', JSON.stringify(got));
  c.remove();
}

// A promise source
{
  const c = div();
  const w = c.when(sleep(0.01, 'resolved'));
  const got = consumers(w, 2, String);
  await sleep(0.03);
  console.log('promise', JSON.stringify(got));
}

// An async generator source
{
  const c = div();
  const w = c.when(Test.count(3));
  const got = consumers(w, 2, String);
  await sleep(0.1);
  console.log('generator', JSON.stringify(got));
}

// @start with an event
{
  const c = div();
  document.body.append(c);
  const w = c.when('click', '@start');
  const got = consumers(w, 2, e => e?.type ?? 'start');
  await sleep(0.01);
  click(c); await sleep(0.01);
  console.log('@start', JSON.stringify(got));
  c.remove();
}
