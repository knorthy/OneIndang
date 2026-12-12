import { getAccessibility } from '../hooks/use-accessibility';

// One fixed type scale, in unscaled points. React Native multiplies these by the user's system
// text size (iOS Dynamic Type, Android font scale), and the in-app Accessibility > Text size
// setting scales them again, so never derive a font size from the window.
const BASE = {
  caption: 12, // metadata, badges, tab labels: the floor, nothing smaller
  label: 14, // buttons, chips, secondary lines
  body: 16, // reading text, inputs, list titles
  subtitle: 18, // card titles, emphasised lines
  title: 20, // screen and section titles
  heading: 24, // modal and hero headings
  display: 28, // large numerals and splash headings
  hero: 32, // the one big moment per screen
};

// Getters, so a style maker reads the current scale each time it runs (useStyles re-runs it
// whenever the text size changes).
export const TYPE = {};
for (const [name, size] of Object.entries(BASE)) {
  Object.defineProperty(TYPE, name, {
    enumerable: true,
    get: () => Math.round(size * getAccessibility().textScale * 10) / 10,
  });
}
