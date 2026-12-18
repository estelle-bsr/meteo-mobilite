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
 * @param from First point.
 * @param to Second point.
 * @returns Distance in kilometres.
 */
export function distanceKm(from: Coordinates, to: Coordinates): number {
  const deltaLatitude = toRadians(to.latitude - from.latitude)
  const deltaLongitude = toRadians(to.longitude - from.longitude)
  const haversine =
    Math.sin(deltaLatitude / 2) ** 2 +
    Math.cos(toRadians(from.latitude)) * Math.cos(toRadians(to.latitude)) * Math.sin(deltaLongitude / 2) ** 2
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(haversine))
}
