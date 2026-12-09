/// <reference path="../test.env.d.ts"/>
import { tag } from '../../module/src/ai-ui';

/* #59: HTML attribute names (class, for, tabindex, data-*, aria-*) passed to createElement (htm, JSX) are applied */

const htm = require('../module/node_modules/htm/mini/index.js');
const { div, createElement } = tag();
const html = htm.bind(createElement);

const host = div(html`<div class="a" data-id="7" aria-label="lbl" title="t"></div>
<label for="x">L</label><input type="checkbox" tabindex="2" maxlength="5" readonly disabled=${false} data-off=${false}/>`);
console.log('issue example', host.innerHTML);
const input = host.querySelector('input')!;
console.log('properties', input.tabIndex, input.maxLength, input.readOnly, input.disabled);

// Property names still work
console.log('property names', (html`<div className="b" tabIndex="3" dataset=${{ id: '8' }}></div>` as Element).outerHTML);

// Dynamic values for translated properties
{
  const d = html`<div class=${Promise.resolve('later')}></div>` as Element;
  await Test.sleep(0.01, undefined);
  console.log('async class', d.outerHTML);
}

// Extended tags: declared (camelCase) properties are untouched, HTML attributes are translated on the base element
{
  const Card = div.extended({
    declare: { heading: '' },
    iterable: { count: 0 },
    constructed() { return [this.heading, ':', this.count] }
  });
  const c = html`<${Card} heading="Hi" count=${3} class="card" data-n="1" tabindex="0"/>` as Element;
  await Test.sleep(0.01, undefined);
  console.log('extended', c.outerHTML);
}

// Called directly (as JSX does)
console.log('direct', (createElement('label', { for: 'y', class: 'c' }, 'L') as Element).outerHTML);
console.log('null attrs', (createElement('span', null, 'x') as Element).outerHTML);

// Namespaced (SVG): class is set as an attribute, as className is read-only
{
  const svg = tag('http://www.w3.org/2000/svg', ['svg', 'circle']);
  const c = svg.createElement('circle', { class: 'dot', 'stroke-width': 2 }) as Element;
  console.log('svg', c.outerHTML);
}
