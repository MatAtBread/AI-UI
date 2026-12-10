import { tag, Iterators } from '../../module/src/ai-ui';

/* The opt-in performance options, and what they change compared with the defaults */

const { filterMap, iterableHelpers, defineIterableProperty, inheritHelpers } = Iterators;
const sleep = Test.sleep;
async function* gen() { yield 1; yield 2 }

// inheritHelpers(): library-created iterables and boxed primitives inherit the helpers, rather than owning them.
// iterableHelpers() still adds own properties to any object.
async function helpers(label: string) {
  const fm = filterMap(gen(), (x: number) => x * 10);
  const pojo = iterableHelpers({ [Symbol.asyncIterator]() { return gen() } });
  const o: any = defineIterableProperty({}, 'n', 5);
  const values: unknown[] = [];
  await fm.map(x => x + 1).consume(x => { values.push(x) });
  const seen = o.n.map((x: number) => 'n=' + x)[Symbol.asyncIterator]();
  const next = seen.next();
  o.n = 6;
  values.push((await next).value);
  await seen.return();
  console.log(label,
    'filterMap own map:', Object.hasOwn(fm, 'map'),
    'pojo own map:', Object.hasOwn(pojo, 'map'),
    'box own map:', Object.hasOwn(o.n, 'map'),
    'box is Number:', o.n instanceof Number,
    'box json:', JSON.stringify({ n: o.n }),
    'box + 1:', o.n + 1,
    'values:', values.join(','));
}
await helpers('default');
inheritHelpers(true);
try {
  await helpers('inherited');
} finally {
  inheritHelpers(false);
}

// sharedRemovalTracking: tag() calls for the same document that set it share one MutationObserver
{
  const MO = globalThis.MutationObserver;
  let observers = 0;
  globalThis.MutationObserver = class extends MO { constructor(cb: MutationCallback) { super(cb); observers++ } };
  try {
    tag({ sharedRemovalTracking: true });
    tag({ sharedRemovalTracking: true });
    const { div } = tag({ sharedRemovalTracking: true });
    tag({ sharedRemovalTracking: false });
    tag({ sharedRemovalTracking: false });
    console.log('observers for 3 shared and 2 unshared tag() calls:', observers);
    tag();
    tag({ sharedRemovalTracking: undefined });
    console.log('observers after 2 more tag() calls that leave it unspecified (shared by default):', observers);

    // Dynamic content created by shared and unshared tag functions still terminates its source when removed
    for (const [label, tagDiv] of [['shared', div], ['unshared', tag({ sharedRemovalTracking: false }).div]] as const) {
      let returned = false;
      const source = {
        [Symbol.asyncIterator]() { return this },
        next() { return new Promise<IteratorResult<string>>(() => { }) },
        return() { returned = true; return Promise.resolve({ done: true as const, value: undefined }) }
      };
      const d = tagDiv(source);
      document.body.append(d);
      await sleep(0.02);
      d.remove();
      await sleep(0.02);
      console.log(label, 'source returned after removal', returned);
    }
  } finally {
    globalThis.MutationObserver = MO;
  }
}

// sharedRemovalError: the value passed to return() of the source of removed dynamic content
for (const sharedRemovalError of [false, true]) {
  const { div } = tag({ sharedRemovalError });
  const reasons: unknown[] = [];
  const source = () => ({
    [Symbol.asyncIterator]() { return this },
    next() { return new Promise<IteratorResult<string>>(() => { }) },
    return(v?: unknown) { reasons.push(v); return Promise.resolve({ done: true as const, value: undefined }) }
  });
  for (let i = 0; i < 2; i++) {
    const d = div(source());
    document.body.append(d);
    await sleep(0.01);
    d.remove();
    await sleep(0.02);
  }
  console.log('sharedRemovalError', sharedRemovalError,
    reasons.length, reasons.every(r => r instanceof Error), reasons[0] === reasons[1],
    (reasons[0] as Error)?.message.replace(/\n/g, '\\n'));
}

// When not specified, tag() shares the removal Error (and a specified value overrides the default)
for (const [label, opts] of [['unspecified', {}], ['undefined', { sharedRemovalError: undefined }], ['false', { sharedRemovalError: false }]] as const) {
  const { div } = tag(opts);
  const reasons: unknown[] = [];
  const source = () => ({
    [Symbol.asyncIterator]() { return this },
    next() { return new Promise<IteratorResult<string>>(() => { }) },
    return(v?: unknown) { reasons.push(v); return Promise.resolve({ done: true as const, value: undefined }) }
  });
  for (let i = 0; i < 2; i++) {
    const d = div(source());
    document.body.append(d);
    await sleep(0.01);
    d.remove();
    await sleep(0.02);
  }
  console.log('sharedRemovalError', label, 'shared', reasons.length === 2 && reasons[0] === reasons[1]);
}
