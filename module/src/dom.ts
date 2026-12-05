/* Tests for DOM nodes that don't depend on the global `Node` or `Element` constructors, so that nodes
  created by another window (such as an iframe, or another jsdom instance) are recognised, as are
  nodes in environments where those globals don't exist. */

export const XHTML_NS = 'http://www.w3.org/1999/xhtml';

export function isNode(x: any): x is Node {
  return x !== null && typeof x === 'object'
    && typeof x.nodeType === 'number' && typeof x.nodeName === 'string' && typeof x.cloneNode === 'function';
}

export function isElement(x: any): x is Element {
  return isNode(x) && x.nodeType === 1 /* Node.ELEMENT_NODE */;
}

/* Equivalent to `x instanceof HTMLElement` in the element's own window */
export function isHTMLElement(x: any): x is HTMLElement {
  return isElement(x) && x.namespaceURI === XHTML_NS;
}
