import type atlas from 'azure-maps-control'

/**
 * Finds and removes all layers that depend on the given data source.
 * Must be called before removing the data source itself.
 */
export function removeDependentLayers(
  map: atlas.Map,
  source: atlas.source.DataSource | atlas.source.VectorTileSource
): void {
  const sourceId = source.getId()
  map.layers
    .getLayers()
    .filter((layer) => {
      if ('getSource' in layer && typeof (layer as any).getSource === 'function') {
        const src = (layer as atlas.layer.SymbolLayer).getSource()
        const srcId = typeof src === 'string' ? src : src.getId()
        return srcId === sourceId
      }
      return false
    })
    .forEach((layer) => {
      map.layers.remove(layer)
    })
}
