import type { TagCreator } from '../module/src/ai-ui';

// #61: `instanceof` a tag function narrows to the type of element it creates

declare var div: TagCreator<HTMLDivElement>;

const Row = div.extended({ iterable: { watched: false as boolean }, declare: { label: '' } });
const SubRow = Row.extended({ declare: { extra: 1 } });

function f(n: Node) {
  if (n instanceof Row) {
    n.watched = false;
    const l: string = n.label;
    const t: string = n.tagName;
    // @ts-expect-error - extra is only on SubRow
    n.extra;
  }
  if (n instanceof SubRow) {
    n.watched = true;
    const x: number = n.extra;
  }
  if (n instanceof div) {
    const d: HTMLDivElement['align'] = n.align;
  }
  // @ts-expect-error - not narrowed outside the check
  n.watched;
}

// Works on lists of children
declare const parent: HTMLElement;
for (const c of parent.children) {
  if (c instanceof Row) c.watched = false;
}
