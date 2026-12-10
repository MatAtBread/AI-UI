/// <reference path="../test.env.d.ts"/>
import { tag } from '../../module/src/ai-ui';
export { };

/* The logDynamicErrors option: errors that end dynamic children and attributes are reported with console.error (#66) */
const sleep = Test.sleep;
async function* failing() { yield 'ok'; await sleep(0.01); throw new Error('the stream failed'); }

const realError = globalThis.console.error;
for (const logDynamicErrors of [undefined, true]) {
  const reported: unknown[][] = [];
  globalThis.console.error = (...args: unknown[]) => { reported.push(args) };
  try {
    const { div } = tag({ logDynamicErrors });
    const child = div({ id: 'child' }, failing());
    const attr = div({ id: 'attr', title: failing() });
    const promised = div({ id: 'promised', title: Promise.reject(new Error('the promise failed')) });
    document.body.append(child, attr, promised);
    await sleep(0.05);
    console.log('logDynamicErrors', logDynamicErrors, 'child', child.innerHTML, 'attr', attr.title, attr.innerHTML);
    console.log('reports', reported.length);
    for (const [prefix, message, error, where] of reported)
      console.log(prefix, message, (error as Error)?.message, (where as Element)?.id);
    child.remove(); attr.remove(); promised.remove();
  } finally {
    globalThis.console.error = realError;
  }
}
