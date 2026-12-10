/// <reference path="../test.env.d.ts"/>
import { tag, Iterators, when } from '../../module/src/ai-ui';
export { };

/* A when() result stops when its element is removed from the document, whatever its sources (#74) */
const sleep = Test.sleep;
const { div } = tag();

// An adapter for a `subscribe(callback) => unsubscribe` API
function subscriptions() {
  const callbacks = new Set<(v: number) => void>();
  return {
    callbacks,
    subscribe(cb: (v: number) => void) { callbacks.add(cb); return () => { callbacks.delete(cb) } },
    emit(v: number) { for (const cb of callbacks) cb(v) }
  }
}
function fromCallback<T>(subscribe: (cb: (v: T) => void) => () => void) {
  const q = Iterators.queueIteratableIterator<T>(() => unsubscribe());
  const unsubscribe = subscribe(v => q.push(v));
  return q;
}

const host = subscriptions();
const badges: unknown[] = [];

const Panel = div.extended({
  iterable: { badge: 0 },
  declare: { shown: 0, done: [] as string[] },
  constructed() {
    // in: host callbacks driving a method
    this.when(fromCallback(host.subscribe)).consume(() => { this.shown++ }).then(() => this.done.push('in'));
    // out: an iterable property mirrored outside the DOM
    this.when(this.badge).consume(b => { badges.push(b.valueOf()) }).then(() => this.done.push('out'));
    // events
    this.when('click').consume(() => { }).then(() => this.done.push('click'));
    // promise that never resolves
    this.when(new Promise(() => { })).consume(() => { }).then(() => this.done.push('promise'));
    // '@ready'
    this.when('@ready', 'click').consume(() => { }).then(() => this.done.push('@ready'));
    return 'panel';
  }
});

const p = Panel();
document.body.append(p);
await sleep(0.01);
host.emit(1);
host.emit(2);
p.badge = 1;
await sleep(0.01);
p.badge = 2;
await sleep(0.01);
console.log('before removal', 'shown', p.shown, 'badges', badges, 'subscribers', host.callbacks.size, 'done', p.done);

p.remove();
await sleep(0.05);
console.log('after removal', 'subscribers', host.callbacks.size, 'done', p.done.sort());
host.emit(3);
p.badge = 3;
await sleep(0.01);
console.log('after removal, no more', 'shown', p.shown, 'badges', badges);

// Other consumers of the iterable property are unaffected
const q = Panel();
document.body.append(q);
const other: unknown[] = [];
q.badge.consume!(b => { other.push(b.valueOf()) });
await sleep(0.01);
q.remove();
await sleep(0.05);
q.badge = 5;
await sleep(0.01);
console.log('other consumer of the property', other);

// An element that is never mounted is never removed, so its when() keeps going
const u = Panel();
await sleep(0.01);
host.emit(4);
await sleep(0.01);
console.log('never mounted', 'shown', u.shown, 'done', u.done);

// when() on an element that has already been removed ends immediately
const r = div();
document.body.append(r);
await sleep(0.01);
r.remove();
await sleep(0.01);
let count = 0;
await r.when(fromCallback(host.subscribe)).consume(() => { count++ });
console.log('already removed', count, 'subscribers', host.callbacks.size);

// A when() result stopped by its consumer is no longer tracked
const s = div();
document.body.append(s);
for await (const _ of s.when(Iterators.once(1))) break;
console.log('consumer stopped');
s.remove();

// The global form, on an element AI-UI didn't create
{
  const plain = document.createElement('div');
  document.body.append(plain);
  const before = host.callbacks.size;
  let ended = false;
  when(plain, fromCallback(host.subscribe)).consume(() => { }).then(() => { ended = true });
  await sleep(0.01);
  const during = host.callbacks.size - before;
  plain.remove();
  await sleep(0.05);
  console.log('global when', 'subscribed', during, 'ended', ended, 'unsubscribed', host.callbacks.size === before);
}

// An element source stops when the when() container is removed, not only when the observed element is
{
  const filters = div();
  document.body.append(filters);
  const page = div();
  document.body.append(page);
  let ended = false;
  page.when(filters).consume(() => { }).then(() => { ended = true });
  await sleep(0.01);
  page.remove();
  await sleep(0.05);
  console.log('element source, container removed', 'ended', ended);

  // ...and still when the observed element is removed
  const page2 = div();
  document.body.append(page2);
  let ended2 = false;
  page2.when(filters).consume(() => { }).then(() => { ended2 = true });
  await sleep(0.01);
  filters.remove();
  await sleep(0.05);
  console.log('element source, observed element removed', 'ended', ended2);
  page2.remove();
}
