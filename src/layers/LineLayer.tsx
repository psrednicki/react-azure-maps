import * as atlas from 'azure-maps-control'
import { useLayer } from './useLayer'
import type { LineLayerProps } from '../types/layers'

/**
 * Renders a line layer on the map.
 * Must be a child of `<DataSource>` or `<VectorTileSource>`.
 */
export function LineLayer({ id, options, events, lifecycleEvents, before }: LineLayerProps) {
  useLayer(
    (ds, layerId) => {
      if (!ds) {
        throw new Error('[react-azure-maps] <LineLayer> must be used within <DataSource> or <VectorTileSource>.')
      }
      return new atlas.layer.LineLayer(ds, layerId, options)
    },
    { id, options, events, lifecycleEvents, before }
  )
  return null
}
