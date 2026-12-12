// Phone numbers residents rely on in an emergency. Published as JSON too (OneIndang-Backend/content),
// so a wrong number can be fixed without an app release; this copy is the offline fallback.
export const HOTLINES = [
  { label: "Indang Police", number: "0917-542-0193", rawNumber: "09175420193" },
  { label: "Indang COMCEN", number: "0917-843-1555", rawNumber: "09178431555" },
  { label: "Indang MDRRMO", number: "(046) 415-0624", rawNumber: "0464150624" },
];
export const HOSPITALS = [
  {
    title: "MV Santiago Medical & Diagnostic Center",
    address: "Poblacion 3, Indang, Cavite (Near Town Plaza)",
    numbers: ["(046) 460-5630", "0998-341-4278"]
  },
  {
    title: "Indang Municipal Health Center (RHU)",
    address: "Ambrocio Mojica St., Poblacion 4, Indang, Cavite",
    numbers: ["(046) 460-4708", "(046) 415-0624"]
  },
  {
    title: "Indang Municipal Health Office",
    address: "New Municipal Building, Indang, Cavite",
    numbers: ["(046) 415-0624"]
  }
];
export const FIRE_STATIONS = [
  {
    title: "BFP Indang Fire Station",
    address: "De Ocampo St., Brgy. Poblacion 2, Indang, Cavite",
    numbers: ["(046) 415-0550", "0915-602-0193"]
  },
  {
    title: "Indang MDRRMO / Rescue",
    address: "Municipal Hall Compound, Indang, Cavite",
    numbers: ["(046) 460-5758", "0935-862-2469"]
  }
];