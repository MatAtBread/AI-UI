/// <reference path="../test.env.d.ts"/>
import { tag } from '../../module/src/ai-ui';

/* #58: the default (caching) build of htm must not share static DOM nodes between component instances */

const htm = require('../module/node_modules/htm/dist/htm.js');
const htmMini = require('../module/node_modules/htm/mini/index.js');

const { div, createElement } = tag();

for (const [name, h] of [['htm', htm], ['htm/mini', htmMini]] as const) {
  const html = h.bind(createElement);
  const Card = div.extended({
    declare: { heading: '' },
    constructed() { return html`<h3>${this.heading}</h3><p>Static <b>text</b></p>`; }
  });

  const host = div(Card({ heading: 'One' }), Card({ heading: 'Two' }), Card({ heading: 'Three' }));
  console.log(name, host.innerHTML);

  // A wholly static template, used twice
  const s = () => html`<span class="x">static</span>`;
  const host2 = div(s(), s());
  console.log(name, 'static', host2.innerHTML);
}

// createElement still works when called directly, and as a method
console.log('direct', (createElement('div', null, 'hi') as Element).outerHTML);
const t = tag();
console.log('method', (t.createElement('span', null, 'ho') as Element).outerHTML);
