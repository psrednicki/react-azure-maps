import * as atlas from 'azure-maps-control'
import { useLayer } from './useLayer'
import type { PolygonLayerProps } from '../types/layers'

/**
 * Renders a polygon layer on the map.
 * Must be a child of `<DataSource>` or `<VectorTileSource>`.
 */
export function PolygonLayer({ id, options, events, lifecycleEvents, before }: PolygonLayerProps) {
  useLayer(
    (ds, layerId) => {
      if (!ds) {
        throw new Error('[react-azure-maps] <PolygonLayer> must be used within <DataSource> or <VectorTileSource>.')
      }
      return new atlas.layer.PolygonLayer(ds, layerId, options)
    },
    { id, options, events, lifecycleEvents, before }
  )
  return null
}
