/// <reference path="../test.env.d.ts"/>
import { tag } from '../../module/src/ai-ui';

/* #57: when('@start') on its own must yield exactly once, then end */

const { div } = tag();
const sleep = Test.sleep;
const timeout = <T>(p: Promise<T>) => Promise.race([p, sleep(0.1, 'timeout' as const)]);

{
  const d = div();
  let n = 0;
  const r = await timeout(d.when('@start').consume(() => { n++ }));
  console.log('@start alone', r === 'timeout' ? 'timeout' : 'ended', n);
}

{
  const d = div();
  let n = 0;
  for await (const x of d.when('@start')) {
    n++;
    if (n > 5) break;
  }
  console.log('@start alone, for await', n);
}

{
  const d = div();
  document.body.append(d);
  let n = 0;
  const r = timeout(d.when('click', '@start').consume(() => { n++ }));
  await sleep(0.02);
  console.log('@start with click', n);
  d.remove();
}

{
  const d = div();
  let n = 0;
  const r = await timeout(d.when('@start').map(() => 'mapped').consume(v => { n++ }));
  console.log('@start alone, mapped', r === 'timeout' ? 'timeout' : 'ended', n);
}
