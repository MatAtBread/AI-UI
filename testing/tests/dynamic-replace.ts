import { tag, Iterators } from '../../module/src/ai-ui';

/* Pins how dynamic content is replaced when successive values share nodes */

const { div, span } = tag();
const sleep = Test.sleep;

const a = span({ id: 'a' }, 'A'), b = span({ id: 'b' }, 'B'), c = span({ id: 'c' }, 'C');
const q = Iterators.queueIteratableIterator<unknown>();
const d = div(span({ id: 'before' }), q, span({ id: 'after' }));
document.body.append(d);

const show = () => console.log(
  d.innerHTML.replace(/<!--.*?-->/gs, '<!--comment-->'),
  d.querySelector('#a') === a, d.querySelector('#b') === b, d.querySelector('#c') === c
);

show();
for (const v of [[a, b], [b, c], [c, a, b], [], [a], 'text', [b, 'x', a], [a, b, c]]) {
  q.push(v);
  await sleep(0.02);
  show();
}
d.remove();
await sleep(0.02);
