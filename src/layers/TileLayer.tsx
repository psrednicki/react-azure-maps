import * as atlas from 'azure-maps-control'
import { useLayer } from './useLayer'
import type { TileLayerProps } from '../types/layers'

/**
 * Renders a tile layer on the map.
 * Note: TileLayer does not use a data source.
 */
export function TileLayer({ id, options, events, lifecycleEvents, before }: TileLayerProps) {
  useLayer(
    (_ds, layerId) => new atlas.layer.TileLayer(options, layerId),
    { id, options, events, lifecycleEvents, before }
  )
  return null
}
