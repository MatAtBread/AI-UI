import { tag } from '../../module/src/ai-ui';

/* Pins when() subscription lifecycles: overlapping consumers on the same container, consumers leaving,
  consumers created before the container is mounted, and selectors that appear later */

const { div, span } = tag();
const sleep = Test.sleep;
const click = (e: Element) => e.dispatchEvent(new Event('click', { bubbles: true }));
const timeout = <T>(p: Promise<T>) => Promise.race([p, sleep(0.1, { timeout: true })]);
const show = (r: any) => r?.timeout ? 'timeout' : r?.done ? 'done' : (r?.value?.type + ' on ' + r?.value?.target?.id);

// Two consumers on one container, one created before mounting
{
  const c = div({ id: 'c' }, span({ id: 'x' }));
  const A = c.when('click:#x')[Symbol.asyncIterator]();
  const pa = A.next();
  document.body.append(c);
  await sleep(0.02);
  const B = c.when('click:#x')[Symbol.asyncIterator]();
  const pb = B.next();
  await sleep(0.02);
  click(c.ids.x!);
  console.log('A', show(await timeout(pa)));
  console.log('B', show(await timeout(pb)));

  // B leaves, A still receives
  await B.return!();
  const pa2 = A.next();
  click(c.ids.x!);
  console.log('A after B left', show(await timeout(pa2)));

  // A leaves too, a new consumer receives
  await A.return!();
  const C = c.when('click:#x')[Symbol.asyncIterator]();
  const pc = C.next();
  await sleep(0.02);
  click(c.ids.x!);
  console.log('C after A and B left', show(await timeout(pc)));
  await C.return!();
  c.remove();
}

// A consumer that leaves before its container is mounted, then another that stays
{
  const e = div({ id: 'e' }, span({ id: 'y' }));
  const D = e.when('click:#y')[Symbol.asyncIterator]();
  D.next();
  await D.return!();
  const F = e.when('click:#y')[Symbol.asyncIterator]();
  const pf = F.next();
  document.body.append(e);
  await sleep(0.02);
  click(e.ids.y!);
  console.log('F', show(await timeout(pf)));
  await F.return!();
  e.remove();
}

// A consumer waiting for a selector to appear, while another consumer on the same container comes and goes
{
  const x = div({ id: 'x2' });
  document.body.append(x);
  const L = x.when('click:#late')[Symbol.asyncIterator]();
  const pl = L.next();
  const M = x.when('click')[Symbol.asyncIterator]();
  const pm = M.next();
  await sleep(0.02);
  click(x);
  console.log('M', show(await timeout(pm)));
  await M.return!();
  x.append(span({ id: 'late' }));
  await sleep(0.02);
  click(x.querySelector('#late')!);
  console.log('L', show(await timeout(pl)));
  await L.return!();
  x.remove();
}

// Removing the container ends its consumers straight away, without waiting for another event (#74)
{
  const r = div({ id: 'r' }, span({ id: 'z' }));
  document.body.append(r);
  const R = r.when('click:#z')[Symbol.asyncIterator]();
  const pr = R.next();
  await sleep(0.02);
  const z = r.ids.z!;
  r.remove();
  await sleep(0.02);
  const other = div({ id: 'other' });
  document.body.append(other);
  click(other);
  console.log('R after removal', show(await timeout(pr)));
  other.remove();
}
