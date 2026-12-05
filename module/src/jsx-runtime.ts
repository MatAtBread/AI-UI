import { ChildTags, tag } from "./ai-ui.js"
import type { PossiblyAsync, TagCreatorArgs } from "./tags.js"

/* Support for React.createElement(type, props, ...children) */
const baseTags = tag();

const AIUIJSX = baseTags.createElement;

/* Support for React 17's _jsx(tag,attrs) */
function sterilise<T extends { children?: any }>(attrs: T): Omit<T, 'children'> {
  const childless = { ...attrs };
  delete childless.children;
  return childless;
}

export const jsx = <T extends { children?: ChildTags[] }>(tagName: Parameters<typeof AIUIJSX>[0], attrs: T) =>
  AIUIJSX(tagName, sterilise(attrs), attrs.children);

export const jsxs = jsx;
export const Fragment = AIUIJSX;

type IntrinsicAttributes<E> = { [K in Exclude<keyof E, 'children'>]?: PossiblyAsync<E[K]> } & { children?: ChildTags };
/* The attributes of a tag function used as a JSX component: its attributes parameter, without the element's own
  `children` property, plus JSX children */
type ComponentAttributes<P> = (P extends ChildTags | undefined ? never : { [K in keyof P as K extends 'children' ? never : K]: P[K] }) & { children?: ChildTags };

declare global {
  var React: unknown; // Stops VSC moaning when using React >=v17 API
  namespace JSX {
    // NB: Element doesn't work. Because the TS JSX transformer doesn't capture the type of the tag or it's children
    // we have to union all the possibilities, which degrades to `any`
    //type Element = AIUIJSXElement<keyof HTMLElementTagNameMap | TagCreatorFunction<any>/* Tag name/function */, ChildTags[]>;
    // The attributes of intrinsic elements can be supplied as Promises or async iterators, as they can to the
    // equivalent tag function. `children` are ChildTags (rather than the element's HTMLCollection property).
    // Tag functions used as components accept their attributes and children
    type LibraryManagedAttributes<C, P> = C extends (...args: TagCreatorArgs<any>) => any ? ComponentAttributes<P> : P;
    type IntrinsicElements = {
      [K in keyof HTMLElementTagNameMap]: IntrinsicAttributes<HTMLElementTagNameMap[K]>
    }
  }
}

export default {
  AIUIJSX
};
