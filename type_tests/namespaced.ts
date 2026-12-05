import { tag, TagCreator } from '../module/src/ai-ui';

/* Namespaced tag functions are typed by name, and other names remain accessible (as before) */
const svg = tag('http://www.w3.org/2000/svg', ['circle', 'rect'], { commonProperties: { svgThing: 1 } });
const c = svg.circle({ svgThing: 2 });
const n: number = c.svgThing;
const r: TagCreator<any> = svg.rect;
const dynamic = (name: string) => svg[name]({});
// @ts-expect-error - svgThing is a number
svg.circle({ svgThing: 'x' });
