import { tag } from '../module/src/ai-ui';
import { AssertEqual } from './basic';

/* An iterable property can be passed to when(), so a side effect of its changes stops when the element is removed (#74) */
const { div } = tag();

const Panel = div.extended({
  iterable: { badge: false, count: 0, state: { text: '', n: 0 } },
  ids: { },
  constructed() {
    this.when(this.badge).consume(b => { (<AssertEqual<typeof b, boolean>>{}).true });
    this.when(this.count, this.badge).consume(v => { (<AssertEqual<typeof v, number | boolean>>{}).true });
    this.when(this.state).consume(s => { (<AssertEqual<typeof s, { text: string, n: number }>>{}).true });
    this.when(this.count)(n => n * 2).consume(n => { (<AssertEqual<typeof n, number>>{}).true });
    this.when('click', this.count).consume(v => { (<AssertEqual<typeof v, PointerEvent | number>>{}).true });
    // @ts-expect-error: not a valid selector
    this.when('nonsense');
    // @ts-expect-error: not an async source
    this.when({ x: 1 });
  }
});
Panel();
