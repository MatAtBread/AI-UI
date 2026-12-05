import { tag } from '../../module/src/ai-ui';

/* Which values an iterable property's consumers see when the element is created, depending on how
  (and whether) the property was passed as an attribute */

const { div } = tag();
const X = div.extended({
  iterable: { v: 0 as number },
  constructed() {
    const id = this.id;
    (async () => { for await (const v of this.v) console.log(id, Number(v)) })();
  }
});
// Re-defines v, so the base's consumers are re-assigned the value
const Y = X.extended({ iterable: { v: 1 as number } });

const cases: [string, () => Element][] = [
  ['none', () => X({ id: 'none' })],
  ['value', () => X({ id: 'value', v: 5 })],
  ['same as initial', () => X({ id: 'same as initial', v: 0 })],
  ['promise', () => X({ id: 'promise', v: Promise.resolve(7) as any })],
  ['async iterable', () => X({ id: 'async iterable', v: Test.count(3) as any })],
  ['redefined none', () => Y({ id: 'redefined none' })],
  ['redefined value', () => Y({ id: 'redefined value', v: 2 })],
  ['redefined promise', () => Y({ id: 'redefined promise', v: Promise.resolve(3) as any })],
];
for (const [, create] of cases) {
  document.body.append(create());
  await Test.sleep(0.05);
}
document.body.textContent = '';
await Test.sleep(0.05);
