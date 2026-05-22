import { useEffect, useRef, useContext } from 'react'
import type atlas from 'azure-maps-control'
import { useMap } from '../core/MapContext'
import { DataSourceContext } from '../sources/DataSourceContext'
import type { CustomLayerProps } from '../types/layers'

/**
 * Renders a custom layer on the map.
 *
 * The user provides a factory function `onCreateLayer` that receives the
 * data source and map references and returns a layer instance.
 *
 * @example
 * ```tsx
 * <DataSource id="custom-ds">
 *   <CustomLayer
 *     onCreateLayer={(ds, map) => new atlas.layer.SymbolLayer(ds, 'custom', { ... })}
 *   />
 * </DataSource>
 * ```
 */
export function CustomLayer({
  id,
  onCreateLayer,
  events,
  lifecycleEvents,
  before,
}: CustomLayerProps) {
  const map = useMap()
  const dsCtx = useContext(DataSourceContext) || undefined
  const dataSource = dsCtx?.source
  const layerRef = useRef<atlas.layer.Layer | null>(null)

  // Create layer via user factory — once
  if (!layerRef.current) {
    layerRef.current = onCreateLayer(dataSource, map)
  }

  useEffect(() => {
    const layer = layerRef.current!

    // Register events
    const eventEntries = Object.entries(events ?? {}) as Array<[string, Function]>
    eventEntries.forEach(([name, handler]) => {
      map.events.add(name as any, layer, handler as any)
    })

    const lifecycleEntries = Object.entries(lifecycleEvents ?? {}) as Array<[string, Function]>
    lifecycleEntries.forEach(([name, handler]) => {
      map.events.add(name as any, layer, handler as any)
    })

    const addLayer = () => {
      if (!map.layers.getLayerById(layer.getId())) {
        map.layers.add(layer, before)
      }
    }
    addLayer()

    return () => {
      try {
        eventEntries.forEach(([name, handler]) => {
          map.events.remove(name as any, layer, handler as any)
        })
        lifecycleEntries.forEach(([name, handler]) => {
          map.events.remove(name as any, layer, handler as any)
        })
        if (map.layers.getLayerById(layer.getId())) {
          map.layers.remove(layer)
        }
      } catch (e) {
        console.error('[react-azure-maps] Error removing custom layer:', e)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map])

  return null
}
