// Regulated fare rates (pesos). These change by ordinance, so they are published as JSON too
// (OneIndang-Backend/content/fares.json); this copy is the offline fallback.
export const FARE_RATES = {
  TRICYCLE: {
    REGULAR_FLAT: 20,    // Flat rate per head
    SPECIAL_BASE: 30,
    SPECIAL_PER_KM: 5,
    BASE_KM: 3
  },
  JEEP: {
    BASE_FARE: 13,
    BASE_KM: 4,
    PER_KM: 1.80
  },
  BUS: {
    // Logic: Indang to Trece (approx 12km) is fixed at 20.
    // Indang to PITX (approx 53km) is fixed at 120.
    // We calculate the rate for the distance in between.
    FLAT_RATE_DISTANCE: 15, // km (Covers Indang to Trece Martires)
    FLAT_RATE_PRICE: 20,    // Base price for Trece and before
    
    // Reference point for calculation (PITX)
    TARGET_DISTANCE: 53,    // approx km from Indang to PITX
    TARGET_PRICE: 120       // Regular fare to PITX
  }
};
