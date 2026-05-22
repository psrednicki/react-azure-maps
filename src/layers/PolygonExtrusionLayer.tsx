import * as atlas from 'azure-maps-control'
import { useLayer } from './useLayer'
import type { PolygonExtrusionLayerProps } from '../types/layers'

/**
 * Renders a 3D polygon extrusion layer on the map.
 * Must be a child of `<DataSource>` or `<VectorTileSource>`.
 */
export function PolygonExtrusionLayer({ id, options, events, lifecycleEvents, before }: PolygonExtrusionLayerProps) {
  useLayer(
    (ds, layerId) => {
      if (!ds) {
        throw new Error('[react-azure-maps] <PolygonExtrusionLayer> must be used within <DataSource> or <VectorTileSource>.')
      }
      return new atlas.layer.PolygonExtrusionLayer(ds, layerId, options)
    },
    { id, options, events, lifecycleEvents, before }
  )
  return null
}
