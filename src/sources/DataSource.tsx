import { useEffect, useRef } from 'react'
import atlas from 'azure-maps-control'
import { useMap } from '../core/MapContext'
import { DataSourceContext } from './DataSourceContext'
import { removeDependentLayers } from './utils'
import type { DataSourceProps } from '../types/sources'

/**
 * Data source provider component.
 *
 * Creates an `atlas.source.DataSource`, adds it to the map, and provides
 * it via context to child layers and features.
 *
 * @example
 * ```tsx
 * <DataSource id="points" options={{ cluster: true }}>
 *   <SymbolLayer options={{ iconOptions: { image: 'pin-round-blue' } }} />
 *   <AzureMapFeature type="Point" coordinate={[0, 0]} />
 * </DataSource>
 * ```
 */
export function DataSource({
  id,
  children,
  options,
  events,
  dataFromUrl,
  collection,
}: DataSourceProps) {
  const map = useMap()
  const dsRef = useRef<atlas.source.DataSource | null>(null)

  // Lazy initialization — created once, never re-created
  if (!dsRef.current) {
    dsRef.current = new atlas.source.DataSource(id, options)
  }

  // Add to map on mount, full cleanup on unmount
  useEffect(() => {
    const ds = dsRef.current!

    // Register events
    const eventEntries = Object.entries(events ?? {}) as Array<[string, Function]>
    eventEntries.forEach(([name, handler]) => {
      map.events.add(name as any, ds, handler as any)
    })

    // Add source to map
    map.sources.add(ds)

    // Load initial data
    if (dataFromUrl) {
      ds.importDataFromUrl(dataFromUrl)
    }
    if (collection) {
      ds.add(collection)
    }

    return () => {
      // Cleanup: events → dependent layers → source
      eventEntries.forEach(([name, handler]) => {
        map.events.remove(name as any, ds, handler as any)
      })
      removeDependentLayers(map, ds)
      map.sources.remove(ds)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map])

  // Dynamic collection update
  useEffect(() => {
    if (dsRef.current && collection) {
      dsRef.current.clear()
      dsRef.current.add(collection)
    }
  }, [collection])

  // Dynamic options update
  useEffect(() => {
    if (dsRef.current && options) {
      dsRef.current.setOptions(options)
    }
  }, [options])

  return (
    <DataSourceContext.Provider value={dsRef.current}>{children}</DataSourceContext.Provider>
  )
}
