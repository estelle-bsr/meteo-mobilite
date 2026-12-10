const EARTH_RADIUS_KM = 6371

type Coordinates = { latitude: number; longitude: number }

/**
 * Converts degrees to radians.
 * @param degrees Angle in degrees.
 * @returns Angle in radians.
 */
function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180
}

/**
 * Computes the straight-line distance between two GPS points (haversine formula).
 * @param a First point.
 * @param b Second point.
 * @returns Distance in kilometres.
 */
export function distanceKm(a: Coordinates, b: Coordinates): number {
  const dLat = toRadians(b.latitude - a.latitude)
  const dLon = toRadians(b.longitude - a.longitude)
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(a.latitude)) * Math.cos(toRadians(b.latitude)) * Math.sin(dLon / 2) ** 2
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h))
}
