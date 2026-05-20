import type atlas from 'azure-maps-control'
import type { Options } from 'azure-maps-control'

/** Supported geometry types */
export type FeatureType =
  | 'Point'
  | 'MultiPoint'
  | 'LineString'
  | 'MultiLineString'
  | 'Polygon'
  | 'MultiPolygon'

/** Feature variant — Shape supports dynamic updates, Feature is static */
export type FeatureVariant = 'shape' | 'feature'

export interface FeatureProps {
  /** Optional identifier */
  id?: string
  /** Geometry type */
  type: FeatureType
  /** Single coordinate (for Point) */
  coordinate?: atlas.data.Position
  /** Array of coordinates (for LineString, MultiPoint, Polygon ring) */
  coordinates?: atlas.data.Position[]
  /** Array of coordinate arrays (for MultiLineString, Polygon with holes) */
  multipleCoordinates?: atlas.data.Position[][]
  /** Array of arrays of coordinate arrays (for MultiPolygon) */
  multipleDimensionCoordinates?: atlas.data.Position[][][]
  /** Bounding box */
  bbox?: atlas.data.BoundingBox
  /** Feature variant: 'shape' for mutable, 'feature' for static */
  variant?: FeatureVariant
  /** Feature properties */
  properties?: Options
  /** Dynamic coordinate update (Shape variant only) */
  setCoords?:
    | atlas.data.Position
    | atlas.data.Position[]
    | atlas.data.Position[][]
    | atlas.data.Position[][][]
  /** Dynamic properties update (Shape variant only) */
  setProperties?: Options
}
