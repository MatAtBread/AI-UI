/// <reference path="../test.env.d.ts"/>
import { Iterators } from '../../module/src/ai-ui';
export { };

/* multi(): when the last consumer returns while its next() is waiting, that next() resolves { done: true }, even if
  the source can't settle its own pending next() (an async generator awaiting something that never happens) (#76) */
const sleep = Test.sleep;
let cleanedUp = false;
async function* stalled() {
  try {
    yield 1;
    await new Promise(() => { });
  } finally {
    cleanedUp = true;
  }
}

const m = Iterators.iterableHelpers(stalled()).multi();
const it = m[Symbol.asyncIterator]();
console.log('first', await it.next());
const pending = it.next();
await sleep(0.01);
const returned = it.return!();
console.log('pending next', await Promise.race([pending, sleep(0.1, 'still waiting')]));
console.log('return', await Promise.race([returned, sleep(0.1, 'still waiting')]));
// The generator itself can't run its finally until its await completes: that's how async generators work
console.log('generator cleaned up', cleanedUp);
