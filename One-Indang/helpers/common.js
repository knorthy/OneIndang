import { Dimensions } from "react-native";

const { width, height } = Dimensions.get("window");

// hp/wp are phone-scale design units, not live percentages of the window. They are built from
// the window's short and long sides, capped at a large phone, so rotating the device or opening
// the app on a tablet never changes them: values computed once stay valid. Anything that has to
// follow the real window (columns, page widths, max content width) comes from hooks/use-layout.
const short = Math.min(width, height, 430);
const long = Math.min(Math.max(width, height), 932);

const hp = (percentage) => (percentage * long) / 100;
const wp = (percentage) => (percentage * short) / 100;

export { hp, wp };
