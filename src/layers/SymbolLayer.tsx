import * as atlas from 'azure-maps-control'
import { useLayer } from './useLayer'
import type { SymbolLayerProps } from '../types/layers'

/**
 * Renders a symbol layer on the map.
 *
 * Must be a child of `<DataSource>` or `<VectorTileSource>`.
 *
 * @example
 * ```tsx
 * <DataSource id="points">
 *   <SymbolLayer options={{ iconOptions: { image: 'pin-round-blue' } }} />
 * </DataSource>
 * ```
 */
export function SymbolLayer({ id, options, events, lifecycleEvents, before }: SymbolLayerProps) {
  useLayer(
    (ds, layerId) => {
      if (!ds) {
        throw new Error('[react-azure-maps] <SymbolLayer> must be used within <DataSource> or <VectorTileSource>.')
      }
      return new atlas.layer.SymbolLayer(ds, layerId, options)
    },
    { id, options, events, lifecycleEvents, before }
  )
  return null
}
