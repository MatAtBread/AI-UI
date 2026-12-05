import { tag, Iterators } from '../module/src/ai-ui';

/* Intrinsic JSX elements accept the same (possibly async) attributes as the base tag functions */
async function* count() { yield 1; yield 2 }

const delay = <T,>(v: T) => new Promise<T>(r => setTimeout(() => r(v), 1));

const plain = <div id="a" title="plain">text</div>;
const promised = <div title={delay("later")} />;
const styled = <div style={{ color: delay("red"), opacity: delay("0.5") }} />;
const children = <div>text {1} {delay("promised")} {count()} <span /> {[<b />, "array"]}</div>;
const asyncTitle = <span title={(async function* () { yield "t" })()} />;
const handler = <button onclick={e => { const x: MouseEvent = e }} />;

// @ts-expect-error - unknown attribute
const unknownAttr = <div notAnAttribute={1} />;
// @ts-expect-error - wrong type
const wrongType = <div title={123} />;
// @ts-expect-error - wrong async type
const wrongAsync = <div title={delay(123)} />;

// The same attributes are accepted by the tag function
const { div } = tag();
const fromTag = div({ title: delay("later"), style: { color: delay("red") } });

// Extended tags used as components accept their attributes, including iterable properties, and children
const Counter = div.extended({ iterable: { thing: 0 }, declare: { label: 'x' } });
const comp1 = <Counter>123</Counter>;
const comp2 = <Counter thing={count()} label="y" id="c" onclick={e => { const m: MouseEvent = e }}>The count is {count()}</Counter>;
const comp3 = <><Counter /><div>text</div></>;
// @ts-expect-error - wrong type
const compWrong = <Counter label={1} />;
// @ts-expect-error - unknown attribute
const compUnknown = <Counter notAnAttribute={1} />;

