import { tag } from '../module/src/ai-ui';

/* `this` in commonProperties methods is the element, including the other common properties */
const { div } = tag({
  commonProperties: {
    label: 'x',
    describe(): string {
      const id: string = this.id;
      this.append(this.label);
      return this.label + this.when;
    },
    get upper(): string { return this.label.toUpperCase() + this.tagName }
  }
});
const d = div();
const s: string = d.describe();
const u: string = d.upper;
