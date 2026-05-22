import * as atlas from 'azure-maps-control'
import { useLayer } from './useLayer'
import type { HeatMapLayerProps } from '../types/layers'

/**
 * Renders a heat map layer on the map.
 * Must be a child of `<DataSource>`.
 */
export function HeatMapLayer({ id, options, events, lifecycleEvents, before }: HeatMapLayerProps) {
  useLayer(
    (ds, layerId) => {
      if (!ds) {
        throw new Error('[react-azure-maps] <HeatMapLayer> must be used within <DataSource> or <VectorTileSource>.')
      }
      return new atlas.layer.HeatMapLayer(ds, layerId, options)
    },
    { id, options, events, lifecycleEvents, before }
  )
  return null
}
