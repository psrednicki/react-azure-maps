import * as atlas from 'azure-maps-control'
import { useLayer } from './useLayer'
import type { ImageLayerProps } from '../types/layers'

/**
 * Renders an image layer on the map.
 * Note: ImageLayer does not use a data source.
 */
export function ImageLayer({ id, options, events, lifecycleEvents, before }: ImageLayerProps) {
  useLayer(
    (_ds, layerId) => new atlas.layer.ImageLayer(options ?? {}, layerId),
    { id, options, events, lifecycleEvents, before }
  )
  return null
}
