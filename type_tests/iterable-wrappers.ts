import type { TagCreator } from '../module/src/ai-ui';
import { AsyncExtraIterable, map, filter, unique, initially, waitFor, multi, consume } from "../module/src/iterators";

export type AssertEqual<T, Expected> = [T] extends [Expected]
  ? [Expected] extends [T]
  ? { true: true; }
  : { false: false; }
  : { false: false; };

declare var div: TagCreator<HTMLDivElement>;

// The standalone helpers accept an iterable property without `!`, and infer its value type
const Counter = div.extended({
  iterable: { count: 0 },
  constructed() {
    const m = map(this.count, n => String(n));
    const f = filter(this.count, n => n > 1);
    const u = unique(this.count);
    const i = initially(this.count, -1);
    const w = waitFor(this.count, done => setTimeout(done, 1));
    const s = multi(this.count);
    const c = consume(this.count, n => { const x: number = n });

    type _1 = AssertEqual<typeof m, AsyncExtraIterable<string>>['true'];
    type _2 = AssertEqual<typeof f, AsyncExtraIterable<number>>['true'];
    type _3 = AssertEqual<typeof u, AsyncExtraIterable<number>>['true'];
    type _4 = AssertEqual<typeof i, AsyncExtraIterable<number>>['true'];
    type _5 = AssertEqual<typeof w, AsyncExtraIterable<number>>['true'];
    type _6 = AssertEqual<typeof s, AsyncExtraIterable<number>>['true'];
    type _7 = AssertEqual<typeof c, Promise<void>>['true'];

    // @ts-expect-error - the mapper's parameter is a number
    map(this.count, (n: string) => n);
    // @ts-expect-error - not an async iterable
    map(123, n => n);
  }
});

// ...and plain async iterables without helpers attached
async function* gen() { yield 'a' as const }
{
  const m = map(gen(), s => s.length);
  type _1 = AssertEqual<typeof m, AsyncExtraIterable<number>>['true'];
}
