import { useEffect, useRef, useContext } from 'react'
import type atlas from 'azure-maps-control'
import { useMap } from '../core/MapContext'
import { DataSourceContext, type DataSourceRef } from '../sources/DataSourceContext'
import type { BaseLayerProps } from '../types/layers'

/**
 * Shared hook for creating and managing Azure Maps layers.
 *
 * Handles:
 * - Lazy layer creation via factory function
 * - Adding/removing the layer from the map
 * - Event registration and cleanup
 * - Dynamic options updates
 *
 * @param factory - Function to create the layer instance
 * @param props - Layer props (id, options, events, etc.)
 * @returns Ref to the layer instance
 */
export function useLayer<L extends atlas.layer.Layer>(
  factory: (dataSource: DataSourceRef | undefined, id: string | undefined) => L,
  { id, options, events, lifecycleEvents, before }: BaseLayerProps & { options?: any }
): React.RefObject<L | null> {
  const map = useMap()
  const dataSource = useContext(DataSourceContext) || undefined
  const layerRef = useRef<L | null>(null)

  // Lazy create — factory called once
  if (!layerRef.current) {
    layerRef.current = factory(dataSource, id)
  }

  // Mount: add to map with events. Unmount: cleanup everything.
  useEffect(() => {
    const layer = layerRef.current!

    // Register interaction events
    const eventEntries = Object.entries(events ?? {}) as Array<[string, Function]>
    eventEntries.forEach(([name, handler]) => {
      map.events.add(name as any, layer, handler as any)
    })

    // Register lifecycle events
    const lifecycleEntries = Object.entries(lifecycleEvents ?? {}) as Array<[string, Function]>
    lifecycleEntries.forEach(([name, handler]) => {
      map.events.add(name as any, layer, handler as any)
    })

    // Add layer to map (optionally before another layer)
    map.layers.add(layer, before)

    return () => {
      try {
        // Remove events
        eventEntries.forEach(([name, handler]) => {
          map.events.remove(name as any, layer, handler as any)
        })
        lifecycleEntries.forEach(([name, handler]) => {
          map.events.remove(name as any, layer, handler as any)
        })
        // Remove layer
        if (map.layers.getLayerById(layer.getId())) {
          map.layers.remove(layer)
        }
      } catch (e) {
        console.error('[react-azure-maps] Error removing layer:', e)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map])

  // Dynamic options update
  useEffect(() => {
    if (layerRef.current && options) {
      layerRef.current.setOptions(options)
    }
  }, [options])

  return layerRef
}
