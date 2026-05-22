import * as atlas from 'azure-maps-control'
import type { FeatureType } from '../types/feature'

interface GeometryCoords {
  coordinate?: atlas.data.Position
  coordinates?: atlas.data.Position[]
  multipleCoordinates?: atlas.data.Position[][]
  multipleDimensionCoordinates?: atlas.data.Position[][][]
  bbox?: atlas.data.BoundingBox
}

/**
 * Creates an Azure Maps geometry instance based on the feature type and coordinates.
 * Returns undefined if required coordinates are missing.
 */
export function createGeometry(
  type: FeatureType,
  coords: GeometryCoords
): atlas.data.Geometry | undefined {
  switch (type) {
    case 'Point':
      return coords.coordinate ? new atlas.data.Point(coords.coordinate) : undefined
    case 'MultiPoint':
      return coords.coordinates
        ? new atlas.data.MultiPoint(coords.coordinates, coords.bbox)
        : undefined
    case 'LineString':
      return coords.coordinates
        ? new atlas.data.LineString(coords.coordinates, coords.bbox)
        : undefined
    case 'MultiLineString':
      return coords.multipleCoordinates
        ? new atlas.data.MultiLineString(coords.multipleCoordinates, coords.bbox)
        : undefined
    case 'Polygon':
      return coords.coordinates
        ? new atlas.data.Polygon(coords.coordinates, coords.bbox)
        : undefined
    case 'MultiPolygon':
      return coords.multipleDimensionCoordinates
        ? new atlas.data.MultiPolygon(coords.multipleDimensionCoordinates, coords.bbox)
        : undefined
    default:
      console.warn(`[react-azure-maps] Unknown feature type: ${type}`)
      return undefined
  }
}
