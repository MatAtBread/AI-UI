/// <reference path="../test.env.d.ts"/>
import { tag } from '../../module/src/ai-ui';
export { };

/* Objects assigned to attributes and declared properties (#69):
  - a plain object or array is merged into an existing object (a "deep partial")
  - a class instance (or other non-plain object, such as a Date or URL) is assigned by reference
  - a plain object assigned over null, undefined or a primitive replaces it (with a copy)
*/
const { div, a } = tag();

class Ctx { calls = 0; inner = { n: 1 }; hello() { return 'hi' } }
const ctx = new Ctx();

const report = (name: string, f: () => any) => {
  try {
    const v = f();
    console.log(name, v === ctx ? 'same reference' : v instanceof Ctx ? 'a copy of Ctx' : v && typeof v === 'object' ? JSON.stringify(v) : String(v));
  } catch (ex: any) {
    console.log(name, 'threw', ex?.constructor?.name);
  }
}

report('declared undefined', () => div.extended({ declare: { ctx: undefined as Ctx | undefined } })({ ctx }).ctx);
report('declared null', () => div.extended({ declare: { ctx: null as Ctx | null } })({ ctx }).ctx);
report('declared object', () => div.extended({ declare: { ctx: { calls: -1 } as Ctx | { calls: number } } })({ ctx }).ctx);
report('declared null, method works', () => (div.extended({ declare: { ctx: null as Ctx | null } })({ ctx }).ctx as Ctx).hello());
report('DOM string property', () => div({ title: ctx as any }).title);
report('DOM string property, plain object', () => div({ title: { x: 1 } as any }).title);

// URL (and other non-plain objects) are assigned by reference, so the element's setter receives them
report('URL to href', () => a({ href: new URL('https://example.com/x') as any }).href);

// A date replaces, rather than merges into, a declared date
const aDate = new Date(2000, 0, 1);
report('Date', () => div.extended({ declare: { when: new Date(1999, 0, 1) } })({ when: aDate }).when === aDate);

// Plain objects are still merged (deep partial)
const P = div.extended({ declare: { opts: { a: 1, b: { c: 2, d: 3 } } } });
report('plain merge', () => P({ opts: { b: { c: 9 } } as any }).opts);
report('style merge', () => div({ style: { color: 'red' } }).style.color);

// Plain objects over null are copied
const shared = { n: 1 };
const N = div.extended({ declare: { obj: null as { n: number } | null } });
const n1 = N({ obj: shared });
report('plain over null', () => n1.obj);
report('plain over null is a copy', () => n1.obj !== shared);

// Later assignments via `attributes`
const L = div.extended({ declare: { ctx: null as Ctx | null } });
const l = L();
l.attributes = { ctx };
report('attributes over null', () => l.ctx);
const other = new Ctx();
l.attributes = { ctx: other };
report('attributes replace instance', () => l.ctx === other);

// A stream of instances
async function *ctxs() { yield ctx; }
const s = L({ ctx: ctxs() });
document.body.append(s);
await Test.sleep(0.01);
report('streamed instance', () => s.ctx);
s.remove();

// Overriding a declared null (or object) with an instance in a sub-tag
const Base = div.extended({ declare: { ctx: null as Ctx | null, opts: { a: 1 } as object } });
const Sub = Base.extended({ override: { ctx, opts: aDate } });
const sub = Sub();
report('override null with instance', () => sub.ctx);
report('override object with Date', () => sub.opts === aDate);
