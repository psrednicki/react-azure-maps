import * as atlas from 'azure-maps-control'
import { useLayer } from '../layers/useLayer'
import { useMap } from '../core/MapContext'
import { useDataSource } from '../sources/DataSourceContext'
import type { DataSourceRef } from '../sources/DataSourceContext'
import type { LegacyLayerType, BaseLayerProps } from '../types/layers'

interface LegacyLayerProviderProps extends BaseLayerProps {
  type: LegacyLayerType
  options?: any
  onCreateCustomLayer?: (
    dataSourceRef: DataSourceRef | undefined,
    mapRef: atlas.Map | null
  ) => atlas.layer.Layer
}

function createLayerByType(
  type: LegacyLayerType,
  dataSource: DataSourceRef | undefined,
  id: string | undefined,
  options: any
): atlas.layer.Layer | null {
  switch (type) {
    case 'SymbolLayer':
      if (!dataSource) throw new Error('[react-azure-maps] SymbolLayer requires a DataSource')
      return new atlas.layer.SymbolLayer(dataSource, id, options)
    case 'HeatLayer':
      if (!dataSource) throw new Error('[react-azure-maps] HeatMapLayer requires a DataSource')
      return new atlas.layer.HeatMapLayer(dataSource, id, options)
    case 'ImageLayer':
      return new atlas.layer.ImageLayer(options, id)
    case 'LineLayer':
      if (!dataSource) throw new Error('[react-azure-maps] LineLayer requires a DataSource')
      return new atlas.layer.LineLayer(dataSource, id, options)
    case 'PolygonExtrusionLayer':
      if (!dataSource) throw new Error('[react-azure-maps] PolygonExtrusionLayer requires a DataSource')
      return new atlas.layer.PolygonExtrusionLayer(dataSource, id, options)
    case 'PolygonLayer':
      if (!dataSource) throw new Error('[react-azure-maps] PolygonLayer requires a DataSource')
      return new atlas.layer.PolygonLayer(dataSource, id, options)
    case 'TileLayer':
      return new atlas.layer.TileLayer(options, id)
    case 'BubbleLayer':
      if (!dataSource) throw new Error('[react-azure-maps] BubbleLayer requires a DataSource')
      return new atlas.layer.BubbleLayer(dataSource, id, options)
    default:
      return null
  }
}

/**
 * @deprecated Use dedicated layer components instead:
 * `<SymbolLayer>`, `<LineLayer>`, `<PolygonLayer>`, etc.
 *
 * This component provides backward compatibility with the v1 API where
 * layers were specified by a `type` string prop.
 */
export function AzureMapLayerProvider({
  id,
  type,
  options,
  events,
  lifecycleEvents,
  onCreateCustomLayer,
  before,
}: LegacyLayerProviderProps) {
  if (typeof globalThis !== 'undefined' && (globalThis as any).process?.env?.NODE_ENV === 'development') {
    console.warn(
      `[react-azure-maps] AzureMapLayerProvider is deprecated in v2. ` +
        `Use the dedicated <${type}> component instead.`
    )
  }

  if (type === 'custom' && onCreateCustomLayer) {
    // Use the custom layer path
    useLayer(
      (ds, layerId) => onCreateCustomLayer(ds, null) as atlas.layer.Layer,
      { id, options, events, lifecycleEvents, before }
    )
  } else {
    useLayer(
      (ds, layerId) => {
        const layer = createLayerByType(type, ds, layerId, options)
        if (!layer) {
          throw new Error(`[react-azure-maps] Unknown layer type: ${type}`)
        }
        return layer
      },
      { id, options, events, lifecycleEvents, before }
    )
  }

  return null
}
