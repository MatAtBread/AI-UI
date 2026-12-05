import { tag } from '../../module/src/ai-ui';

/* Nodes, events and styles belonging to a document other than the global one (an iframe, or another jsdom
  instance), and the Proxy rules for elt.ids */

const { JSDOM } = require('../module/node_modules/jsdom');
const other = new JSDOM('<!DOCTYPE html><head></head><body></body>', { url: 'about:testing' }).window;
const styleId = '--ai-ui-extended-tag-styles';

const report = (label: string, fn: () => unknown) => {
  try { console.log(label, fn()) }
  catch (ex: any) { console.log(label, 'threw', ex?.constructor?.name) }
};

// Make sure the global document already has the shared style element
const { div } = tag();
div.extended({ styles: '.main-doc {}' })();

// Styles for a tag() bound to another document go into that document
const { span: otherSpan, div: otherDiv } = tag({ document: other.document });
const Styled = otherDiv.extended({ styles: '.other-doc {}' });
Styled();
report('styles in other document', () => other.document.getElementById(styleId)?.textContent?.includes('.other-doc'));
report('styles in global document', () => document.getElementById(styleId)?.textContent?.includes('.other-doc'));

// A node created by another window is a child, not an attributes object
const foreign = other.document.createElement('b');
foreign.textContent = 'foreign';
report('foreign node as first child', () => div(foreign).outerHTML);
report('foreign node in an array', () => div([other.document.createTextNode('text')]).outerHTML);
report('foreign NodeList', () => {
  const holder = other.document.createElement('p');
  holder.innerHTML = '<i>1</i><i>2</i>';
  return div(holder.childNodes).outerHTML;
});
report('createElement with a foreign node', () => tag().createElement(foreign as any, null) === foreign);

// Events dispatched in another window reach when()
const clicked = otherSpan({ id: 'target' }, 'click me');
const container = otherDiv(clicked);
other.document.body.append(container);
const events: string[] = [];
(async () => {
  for await (const ev of container.when('click:#target')) {
    events.push((ev.target as Element).id);
    break;
  }
})();
await Test.sleep(0.05);
clicked.dispatchEvent(new other.Event('click', { bubbles: true }));
await Test.sleep(0.05);
console.log('events from other window', events);

// A foreign element as a when() source is watched for changes, rather than treated as an async iterable
const changes: string[] = [];
(async () => {
  try {
    for await (const ev of div().when(container as any)) {
      changes.push((ev as Event).type);
      break;
    }
  } catch (ex: any) { changes.push('threw ' + ex?.constructor?.name) }
})();
await Test.sleep(0.05);
container.dispatchEvent(new other.Event('change', { bubbles: true }));
await Test.sleep(0.05);
console.log('foreign element in when()', changes);

// elt.ids obeys the Proxy rules
const withIds = div(div({ id: 'a' }), div({ id: 'b' }));
report('Object.isExtensible(ids)', () => Object.isExtensible(withIds.ids));
report('Object.keys(ids)', () => Object.keys(withIds.ids));
report('ids.a', () => (withIds.ids as any).a?.id);
report('Object.preventExtensions(ids)', () => Object.preventExtensions(withIds.ids));
report('Object.defineProperty(ids)', () => Object.defineProperty(withIds.ids, 'c', { value: 1 }));
report('Object.isExtensible(ids) after', () => Object.isExtensible(withIds.ids));

other.close();
