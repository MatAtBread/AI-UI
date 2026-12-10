/// <reference path="../test.env.d.ts"/>
import { tag } from '../../module/src/ai-ui';
export { };

/* `elt.attributes = { prop: array }` assigns an array to an iterable array property (or one nested in an iterable
  object), as `elt.prop = array` does, and type-checks without a cast (#70) */
const sleep = Test.sleep;
const { div } = tag();

const List = div.extended({
  iterable: { items: [] as number[], state: { list: [] as string[], n: 0 } },
  constructed() {
    return [
      div({ id: 'items' }, this.items.map!(xs => xs.join(','))),
      div({ id: 'state' }, this.state.map!(s => s.list.join(',') + ' ' + s.n))
    ];
  }
});

const l = List();
document.body.append(l);
await sleep(0.01);
const show = () => console.log(l.ids.items!.textContent, '|', l.ids.state!.textContent);
show();
l.attributes = { items: [1, 2, 3] };
l.attributes = { state: { list: ['a'], n: 1 } };
await sleep(0.01);
show();
// Same length
l.attributes = { items: [4, 5, 6] };
await sleep(0.01);
show();
// Shorter
l.attributes = { items: [7] };
l.attributes = { state: { list: ['b', 'c'], n: 2 } };
await sleep(0.01);
show();
// Direct assignment (needs a cast in TypeScript) does the same
l.items = [8, 9] as typeof l.items;
await sleep(0.01);
show();
l.remove();
