import type { IterableBacklog } from './iterators.js';
import { WhenParameters, WhenReturn } from './when.js';
import type { ChildTags, TagCreator, TagCreatorFunction } from './tags.js';
export { Ready } from './when.js';
export declare function when<S extends WhenParameters>(container: Element, ...sources: S): WhenReturn<S>;
export type { ChildTags, Instance, TagCreator, TagCreatorFunction } from './tags.js';
export * as Iterators from './iterators.js';
export declare const UniqueID: unique symbol;
export interface TagFunctionOptions<OtherMembers extends Record<string | symbol, any> = {}> {
    /** Members added to every element created by these tag functions. Within its methods and accessors, `this` is the element */
    commonProperties?: (OtherMembers & ThisType<Element & PoElementMethods & OtherMembers>) | undefined;
    document?: Document;
    ErrorTag?: TagCreatorFunction<Element & {
        error: any;
    }>;
    /** How values assigned to `iterable` properties are held until a consumer reads them. Default: 'latest'. See guide/prototype.md */
    iterableBacklog?: IterableBacklog;
    /** Share one DOM removal tracker (and MutationObserver) with every other tag() call for the same document that also sets this option. Default: true. See guide/api-reference.md */
    sharedRemovalTracking?: boolean;
    /** When DEBUG is off, terminate the source of dynamic content removed from the DOM with a single shared Error, rather than creating one each time. Default: true. See guide/api-reference.md */
    sharedRemovalError?: boolean;
    /** Report errors that end dynamic content (children and attributes) with console.error, even when DEBUG is off. Default: false. See guide/api-reference.md */
    logDynamicErrors?: boolean;
    /** Assigning a value, promise or stream to an attribute or iterable property stops any stream (or promise) assigned to it earlier, so the most recent assignment wins. Default: true. See guide/api-reference.md */
    latestAssignmentWins?: boolean;
    /** @deprecated - legacy support */
    enableOnRemovedFromDOM?: boolean;
}
interface PoElementMethods {
    get ids(): {} & (undefined | ((attrs: object, ...children: ChildTags[]) => ReturnType<TagCreatorFunction<any>>));
    when<T extends Element & PoElementMethods, S extends WhenParameters<Exclude<keyof T['ids'], number | symbol>>>(this: T, ...what: S): WhenReturn<S>;
    set attributes(attrs: object);
    get attributes(): NamedNodeMap;
}
type CreateElementNodeType = TagCreatorFunction<any> | Node | keyof HTMLElementTagNameMap;
type CreateElementFragment = CreateElement['createElement'];
export interface CreateElement {
    createElement<N extends (CreateElementNodeType | CreateElementFragment)>(name: N, attrs: any, ...children: ChildTags[]): N extends CreateElementFragment ? Node[] : Node;
}
export interface TagLoader {
    /** Builds DOM nodes from ChildTags, using the document and options of the most recent call to tag() without a namespace */
    nodes(...c: ChildTags[]): IterableIterator<ChildNode, void, unknown>;
    UniqueID: typeof UniqueID;
    <Tags extends keyof HTMLElementTagNameMap>(): {
        [k in Lowercase<Tags>]: TagCreator<PoElementMethods & HTMLElementTagNameMap[k]>;
    } & CreateElement;
    <Tags extends keyof HTMLElementTagNameMap>(tags: Tags[]): {
        [k in Lowercase<Tags>]: TagCreator<PoElementMethods & HTMLElementTagNameMap[k]>;
    } & CreateElement;
    <Tags extends keyof HTMLElementTagNameMap, Q extends object>(options: TagFunctionOptions<Q>): {
        [k in Lowercase<Tags>]: TagCreator<Q & PoElementMethods & HTMLElementTagNameMap[k]>;
    } & CreateElement;
    <Tags extends keyof HTMLElementTagNameMap, Q extends object>(tags: Tags[], options: TagFunctionOptions<Q>): {
        [k in Lowercase<Tags>]: TagCreator<Q & PoElementMethods & HTMLElementTagNameMap[k]>;
    } & CreateElement;
    <Tags extends string, Q extends object>(nameSpace: null | undefined | '', tags: Tags[], options?: TagFunctionOptions<Q>): {
        [k in Tags]: TagCreator<Q & PoElementMethods & HTMLElement>;
    } & CreateElement;
    <Tags extends string, Q extends object>(nameSpace: string, tags: Tags[], options?: TagFunctionOptions<Q>): {
        [k in Tags]: TagCreator<Q & PoElementMethods & Element>;
    } & Record<string, TagCreator<Q & PoElementMethods & Element>> & CreateElement;
}
export declare const tag: TagLoader;
