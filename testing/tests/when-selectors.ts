import { tag } from '../../module/src/ai-ui';

/* Pins which events when('event:selector') yields, and how many times, for nested matches, the
  childless ('>') form, the container itself, and nested containers */

const { div, span } = tag();
const sleep = Test.sleep;
const click = (e: Element) => e.dispatchEvent(new Event('click', { bubbles: true }));

const t = span({ id: 't' });
const i = div({ id: 'i', className: 'item' }, t);
const o = div({ id: 'o', className: 'item' }, i);
const u = span({ id: 'u', className: 'item' });
const n = span({ id: 'n' });
const c = div({ id: 'c' }, o, u, n);
document.body.append(c);
const targets = [t, i, o, u, n, c];

async function pushes(container: Element, selector: string) {
  const seen: string[] = [];
  const it = container.when(selector as any)[Symbol.asyncIterator]();
  const reading = (async () => {
    for (; ;) {
      const r = await it.next();
      if (r.done) return;
      seen.push((r.value as Event).target && ((r.value as Event).target as Element).id);
    }
  })();
  await sleep(0.02);
  for (const target of targets) {
    seen.push('[' + target.id + ']');
    click(target);
    await sleep(0.01);
  }
  await it.return!();
  await reading;
  console.log(container.id, selector, seen.join(' '));
}

await pushes(c, 'click:.item');
await pushes(c, 'click:.item>');
await pushes(c, 'click:#i');
await pushes(c, 'click:#i>');
await pushes(c, 'click:[id]');
await pushes(c, 'click:.item .item');
await pushes(c, 'click:#c');
await pushes(o, 'click:.item');
await pushes(o, 'click:.item>');
c.remove();
