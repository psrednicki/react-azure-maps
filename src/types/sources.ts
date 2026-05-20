import type { ReactNode } from 'react'
import type atlas from 'azure-maps-control'
import type { DataSourceOptions, VectorTileSourceOptions, Shape } from 'azure-maps-control'
import type { DataSourceEvents, VectorTileSourceEvents } from './events'

export interface DataSourceProps {
  /** Unique identifier for the data source */
  id: string
  /** Children (layers, features) */
  children?: ReactNode
  /** Data source options */
  options?: DataSourceOptions
  /** Event handlers */
  events?: DataSourceEvents
  /** URL to import GeoJSON data from */
  dataFromUrl?: string
  /** Feature collection to add to the data source */
  collection?:
    | atlas.data.FeatureCollection
    | atlas.data.Feature<atlas.data.Geometry, any>
    | atlas.data.Geometry
    | atlas.data.GeometryCollection
    | Shape
    | Array<atlas.data.Feature<atlas.data.Geometry, any> | atlas.data.Geometry | Shape>
}

export interface VectorTileSourceProps {
  /** Unique identifier for the vector tile source */
  id: string
  /** Children (layers) */
  children?: ReactNode
  /** Vector tile source options */
  options?: VectorTileSourceOptions
  /** Event handlers */
  events?: VectorTileSourceEvents
}
