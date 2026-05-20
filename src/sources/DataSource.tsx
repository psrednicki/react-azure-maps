import { useEffect, useRef } from 'react'
import atlas from 'azure-maps-control'
import { useMap } from '../core/MapContext'
import { DataSourceContext } from './DataSourceContext'
import { removeDependentLayers } from './utils'
import { useStableEvents } from '../hooks/useStableEvents'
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
    map.sources.add(ds)

    return () => {
      removeDependentLayers(map, ds)
      map.sources.remove(ds)
    }
  }, [map])

  // Sync data (initial load and dynamic updates)
  useEffect(() => {
    const ds = dsRef.current
    if (!ds) return

    ds.clear()
    if (dataFromUrl) {
      ds.importDataFromUrl(dataFromUrl)
    }
    if (collection) {
      ds.add(collection)
    }
  }, [collection, dataFromUrl])

  // Dynamic options update
  useEffect(() => {
    if (dsRef.current && options) {
      dsRef.current.setOptions(options)
    }
  }, [options])

  // Register events using stable ref callbacks
  useStableEvents(map, dsRef.current, events)

  return (
    <DataSourceContext.Provider value={dsRef.current}>{children}</DataSourceContext.Provider>
  )
}
