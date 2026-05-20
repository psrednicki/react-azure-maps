import atlas from 'azure-maps-control'
import { useLayer } from './useLayer'
import type { BubbleLayerProps } from '../types/layers'

/**
 * Renders a bubble layer on the map.
 * Must be a child of `<DataSource>`.
 */
export function BubbleLayer({ id, options, events, lifecycleEvents, before }: BubbleLayerProps) {
  useLayer(
    (ds, layerId) => new atlas.layer.BubbleLayer(ds, layerId, options),
    { id, options, events, lifecycleEvents, before }
  )
  return null
}
