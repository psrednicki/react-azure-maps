import { useEffect, useRef } from 'react'
import atlas from 'azure-maps-control'
import { useMap } from '../core/MapContext'
import { DataSourceContext } from './DataSourceContext'
import { removeDependentLayers } from './utils'
import type { VectorTileSourceProps } from '../types/sources'

/**
 * Vector tile source provider component.
 *
 * Creates an `atlas.source.VectorTileSource`, adds it to the map, and
 * provides it via context to child layers.
 *
 * @example
 * ```tsx
 * <VectorTileSource id="contoso-tiles" options={{ url: 'https://...' }}>
 *   <LineLayer options={{ sourceLayer: 'roads' }} />
 * </VectorTileSource>
 * ```
 */
export function VectorTileSource({
  id,
  children,
  options,
  events,
}: VectorTileSourceProps) {
  const map = useMap()
  const dsRef = useRef<atlas.source.VectorTileSource | null>(null)

  // Lazy initialization
  if (!dsRef.current) {
    dsRef.current = new atlas.source.VectorTileSource(id, options)
  }

  // Add to map on mount, cleanup on unmount
  useEffect(() => {
    const ds = dsRef.current!

    // Register events
    const eventEntries = Object.entries(events ?? {}) as Array<[string, Function]>
    eventEntries.forEach(([name, handler]) => {
      map.events.add(name as any, ds, handler as any)
    })

    map.sources.add(ds)

    return () => {
      eventEntries.forEach(([name, handler]) => {
        map.events.remove(name as any, ds, handler as any)
      })
      removeDependentLayers(map, ds)
      map.sources.remove(ds)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map])

  return (
    <DataSourceContext.Provider value={dsRef.current}>{children}</DataSourceContext.Provider>
  )
}
