import { tag, Instance } from '../module/src/ai-ui';
import { AssertEqual } from './basic';

/* Event handlers in `override` have their event parameter typed from GlobalEventHandlers (#71) */
const { div, dialog } = tag();

const D = dialog.extended({
  declare: { hit: 0 },
  override: {
    oncancel(e) { e.preventDefault(); this.hit++; },
    onkeydown(e) { (<AssertEqual<typeof e, KeyboardEvent>>{}).true; this.close(); },
    onclick: (e) => { (<AssertEqual<typeof e, PointerEvent>>{}).true; },
    // Non-handler overrides are unaffected
    title: 'dialog'
  },
  constructed() {
    this.hit;
  }
});
D().hit;

// A wider annotation is allowed
const W = div.extended({ override: { onclick(e: Event) { e.preventDefault() } } });
W();

// The instance form gets the same contextual type
const I = div.extended((inst: Instance<{ count: number }>) => ({
  override: {
    onpointerdown(e) { inst.count = e.pointerId; this.title; }
  }
}));
I();

// A handler can still be removed
const N = div.extended({ override: { onclick: null } });
N();

// @ts-expect-error: the event parameter is the wrong type
div.extended({ override: { onclick(e: KeyboardEvent) {} } });
