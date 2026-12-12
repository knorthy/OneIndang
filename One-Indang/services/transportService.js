import { FARE_RATES } from '../constants/fares';
import { fareForDistance } from './fare';
import { mapsRequest } from './maps';
import { friendlyError } from './errors';
import { reportError } from './monitoring';

// --- API FUNCTION ---
export const fetchRouteDetails = async (origin, destination) => {
  if (!origin || !destination) {
    throw new Error('Please select a valid starting point and destination.');
  }

  if (typeof origin.lat !== 'number' || typeof destination.lat !== 'number') {
    throw new Error('Invalid coordinates.');
  }

  try {
    const data = await mapsRequest('/routes', {
      method: 'POST',
      body: { origin: { lat: origin.lat, lng: origin.lng }, destination: { lat: destination.lat, lng: destination.lng } },
    });

    if (data.routes && data.routes.length > 0) {
      const route = data.routes[0];
      const distKm = (route.distanceMeters / 1000);

      // Duration parsing
      let durationSeconds = 0;
      if (route.duration) {
        if (typeof route.duration === 'string') {
          durationSeconds = parseInt(route.duration.replace('s', ''), 10) || 0;
        } else if (typeof route.duration === 'number') {
          durationSeconds = route.duration;
        }
      }
      const hours = Math.floor(durationSeconds / 3600);
      const minutes = Math.floor((durationSeconds % 3600) / 60);
      const durationText = (hours > 0 ? `${hours} hr ` : '') + `${minutes} min`;

      return {
        distance: distKm.toFixed(2),
        duration: durationText.trim(),
        distValue: distKm
      };
    } else {
      throw new Error('No route found.');
    }
  } catch (error) {
    reportError(error, 'fetchRouteDetails');
    throw new Error(friendlyError(error, 'Unable to find a route.'));
  }
};

export const calculateFare = async (selectedTransport, tricycleType, passengerCount, isDiscounted, origin, destination, rates = FARE_RATES) => {
  if (!selectedTransport) throw new Error('Please select a vehicle type first.');
  const routeDetails = await fetchRouteDetails(origin, destination);
  const fare = fareForDistance(selectedTransport, tricycleType, passengerCount, isDiscounted, routeDetails.distValue, rates);
  return { fare: fare.toFixed(2), distance: routeDetails.distance, duration: routeDetails.duration };
};

export const getGoogleMapsUrl = (origin, destination) => {
  if (!origin?.lat || !destination?.lat) throw new Error('Invalid locations.');
  return `https://www.google.com/maps/dir/?api=1&origin=${origin.lat},${origin.lng}&destination=${destination.lat},${destination.lng}&travelmode=driving`;
};