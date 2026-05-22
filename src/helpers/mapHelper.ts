import * as atlas from 'azure-maps-control'

/**
 * Generates a LineString from an array of positions.
 *
 * @param coordinates - Array of positions
 * @returns A LineString geometry
 */
export function generateLinesFromArrayOfPosition(
  coordinates: atlas.data.Position[]
): atlas.data.LineString {
  return new atlas.data.LineString(coordinates)
}

/**
 * Calculates the heading between two pixel positions.
 *
 * @param origin - Origin pixel
 * @param destination - Destination pixel
 * @returns Heading in degrees
 */
export function generatePixelHeading(
  origin: atlas.Pixel,
  destination: atlas.Pixel
): number {
  return atlas.Pixel.getHeading(origin, destination)
}
