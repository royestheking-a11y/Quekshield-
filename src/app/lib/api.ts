import type { Earthquake } from './types';

const USGS_BASE_URL = 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary';

// Bangladesh Bounding Box
const BD_BOUNDS = {
  minLat: 20.0,
  maxLat: 27.0,
  minLng: 88.0,
  maxLng: 93.0
};

// Default User Location (Dhaka)
const DEFAULT_LOCATION = { lat: 23.8103, lng: 90.4125 };

/**
 * Calculates distance between two coordinates in km using Haversine formula
 */
export function getDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Radius of the earth in km
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function deg2rad(deg: number): number {
  return deg * (Math.PI / 180);
}

/**
 * Formats relative time (e.g. "2 min ago")
 */
export function getRelativeTime(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(mins / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
  if (hours > 0) return `${hours} hr${hours > 1 ? 's' : ''} ago`;
  if (mins > 0) return `${mins} min${mins > 1 ? 's' : ''} ago`;
  return 'Just now';
}

/**
 * Fetches real-time earthquake data from USGS
 */
export async function fetchEarthquakes(limit = 20, userCoords?: { lat: number, lng: number }): Promise<Earthquake[]> {
  try {
    const response = await fetch(
      `https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&limit=${limit}&minmagnitude=2.5`
    );
    const data = await response.json();
    
    const center = userCoords || DEFAULT_LOCATION;

    const earthquakes: Earthquake[] = data.features.map((feat: any) => {
      const props = feat.properties;
      const [lng, lat, depth] = feat.geometry.coordinates;

      const distance = getDistance(center.lat, center.lng, lat, lng);
      
      // Determine severity based on magnitude
      let severity: 'green' | 'yellow' | 'red' = 'green';
      if (props.mag >= 5.0) severity = 'red';
      else if (props.mag >= 4.0) severity = 'yellow';

      return {
        id: feat.id,
        magnitude: props.mag,
        location: props.place,
        depth: depth,
        time: getRelativeTime(props.time),
        lat: lat,
        lng: lng,
        distance: `${Math.round(distance).toLocaleString()} km`,
        severity: severity,
        felt: props.felt || 0,
        tsunami: props.tsunami === 1,
      };
    });

    // Prioritize events near Bangladesh
    return earthquakes
      .sort((a, b) => {
        const aInBD = a.lat >= BD_BOUNDS.minLat && a.lat <= BD_BOUNDS.maxLat && a.lng >= BD_BOUNDS.minLng && a.lng <= BD_BOUNDS.maxLng;
        const bInBD = b.lat >= BD_BOUNDS.minLat && b.lat <= BD_BOUNDS.maxLat && b.lng >= BD_BOUNDS.minLng && b.lng <= BD_BOUNDS.maxLng;
        
        if (aInBD && !bInBD) return -1;
        if (!aInBD && bInBD) return 1;
        return 0; // Maintain original time sort (USGS returns newest first)
      })
      .slice(0, limit);
  } catch (error) {
    console.error('Error fetching earthquake data:', error);
    return [];
  }
}
