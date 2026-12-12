// One fixed type scale, in unscaled points. React Native multiplies these by the user's system
// text size (iOS Dynamic Type, Android font scale), so never derive a font size from the window.
export const TYPE = {
  caption: 12, // metadata, badges, tab labels: the floor, nothing smaller
  label: 14, // buttons, chips, secondary lines
  body: 16, // reading text, inputs, list titles
  subtitle: 18, // card titles, emphasised lines
  title: 20, // screen and section titles
  heading: 24, // modal and hero headings
  display: 28, // large numerals and splash headings
  hero: 32, // the one big moment per screen
};
