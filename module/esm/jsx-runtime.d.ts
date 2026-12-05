import { ChildTags } from "./ai-ui.js";
import type { PossiblyAsync, TagCreatorArgs } from "./tags.js";
declare const AIUIJSX: <N extends ((Node | keyof HTMLElementTagNameMap | import("./tags.js").TagCreatorFunction<any>) | /*elided*/ any)>(name: N, attrs: any, ...children: ChildTags[]) => N extends /*elided*/ any ? Node[] : Node;
export declare const jsx: <T extends {
    children?: ChildTags[];
}>(tagName: Parameters<typeof AIUIJSX>[0], attrs: T) => Node | Node[];
export declare const jsxs: <T extends {
    children?: ChildTags[];
}>(tagName: Parameters<typeof AIUIJSX>[0], attrs: T) => Node | Node[];
export declare const Fragment: <N extends ((Node | keyof HTMLElementTagNameMap | import("./tags.js").TagCreatorFunction<any>) | /*elided*/ any)>(name: N, attrs: any, ...children: ChildTags[]) => N extends /*elided*/ any ? Node[] : Node;
type IntrinsicAttributes<E> = {
    [K in Exclude<keyof E, 'children'>]?: PossiblyAsync<E[K]>;
} & {
    children?: ChildTags;
};
type ComponentAttributes<P> = (P extends ChildTags | undefined ? never : {
    [K in keyof P as K extends 'children' ? never : K]: P[K];
}) & {
    children?: ChildTags;
};
declare global {
    var React: unknown;
    namespace JSX {
        type LibraryManagedAttributes<C, P> = C extends (...args: TagCreatorArgs<any>) => any ? ComponentAttributes<P> : P;
        type IntrinsicElements = {
            [K in keyof HTMLElementTagNameMap]: IntrinsicAttributes<HTMLElementTagNameMap[K]>;
        };
    }
}
declare const _default: {
    AIUIJSX: <N extends ((Node | keyof HTMLElementTagNameMap | import("./tags.js").TagCreatorFunction<any>) | /*elided*/ any)>(name: N, attrs: any, ...children: ChildTags[]) => N extends /*elided*/ any ? Node[] : Node;
};
export default _default;
