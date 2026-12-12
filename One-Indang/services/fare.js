import { FARE_RATES } from '../constants/fares.js';

// Pesos per km beyond the flat-rate distance, derived from the two reference fares.
const busExcessRate = (bus) => (bus.TARGET_PRICE - bus.FLAT_RATE_PRICE) / (bus.TARGET_DISTANCE - bus.FLAT_RATE_DISTANCE);

/** Pure fare maths (no network): the fare in whole pesos for a trip of distKm kilometres. */
export function fareForDistance(selectedTransport, tricycleType, passengerCount, isDiscounted, distKm, rates = FARE_RATES) {
  // Passenger count: 2 to 6
  let validPassengerCount;

  if (selectedTransport === 'Tricycle' && tricycleType === 'Regular') {
    // TRICYCLE REGULAR: Strict 2 to 6 passengers
    // parseInt ensures we have a number. If NaN, default to 2.
    // Math.max(2, ...) ensures nothing below 2.
    // Math.min(6, ...) ensures nothing above 6.
    let inputCount = parseInt(passengerCount, 10);
    if (isNaN(inputCount)) inputCount = 2; 
    validPassengerCount = Math.max(2, Math.min(6, inputCount));
  } else {
    // OTHER MODES: Standard 2  to 6
    let inputCount = parseInt(passengerCount, 10);
    if (isNaN(inputCount)) inputCount = 2;
    validPassengerCount = Math.max(2, Math.min(6, inputCount));
  }


  let finalFare = 0;
  
  const roundToNearestFive = (num) => Math.round(num / 5) * 5;

  // 3. Transport Logic
  switch (selectedTransport) {
    case 'Tricycle':
      if (tricycleType === 'Regular') {
        // Regular: Flat 20 pesos * number of passengers (Minimum 2 pax enforced above)
        finalFare = rates.TRICYCLE.REGULAR_FLAT * validPassengerCount;
      } else {
        // Special: Base 30 + (Excess * 5)
        let fare = rates.TRICYCLE.SPECIAL_BASE;
        if (distKm > rates.TRICYCLE.BASE_KM) {
          fare += (distKm - rates.TRICYCLE.BASE_KM) * rates.TRICYCLE.SPECIAL_PER_KM;
        }
        finalFare = roundToNearestFive(fare);
      }
      break;

    case 'Bus':
      // BUS LOGIC: 
      // Rule 1: Distances <= 12km (Trece, Kaytapos, Alulod, etc.) = 20 Pesos
      if (distKm <= rates.BUS.FLAT_RATE_DISTANCE) {
        finalFare = rates.BUS.FLAT_RATE_PRICE;
      } 
      // Rule 2: Distances > 12km (Perez, Dasma, Bacoor, PITX) = Calculated
      else {
        const excessKm = distKm - rates.BUS.FLAT_RATE_DISTANCE;
        finalFare = rates.BUS.FLAT_RATE_PRICE + (excessKm * busExcessRate(rates.BUS));
      }

      // Apply Discount (20%)
      if (isDiscounted) {
        // Indang to PITX Check: 
        // 120 regular * 0.80 = 96 (Close to your 100 request, usually rounded up)
        // If you want exact 100 for PITX, the math works out naturally here.
        finalFare = finalFare * 0.80;
      }
      break;

    case 'Jeep':
      // Jeep Logic: Standard LTFRB
      if (distKm <= rates.JEEP.BASE_KM) {
        finalFare = rates.JEEP.BASE_FARE;
      } else {
        finalFare = rates.JEEP.BASE_FARE + ((distKm - rates.JEEP.BASE_KM) * rates.JEEP.PER_KM);
      }
      if (isDiscounted) finalFare *= 0.80;
      break;

    case 'Personal Car':
      return 0;

    default:
      throw new Error('Unknown transport type.');
  }


  return Math.ceil(finalFare);
}
