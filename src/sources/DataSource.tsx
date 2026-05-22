import { useEffect, useRef, useMemo } from 'react'
import * as atlas from 'azure-maps-control'
import { useMap } from '../core/MapContext'
import { DataSourceContext, type DataSourceContextValue } from './DataSourceContext'
import { removeDependentLayers } from './utils'
import { useStableEvents } from '../hooks/useStableEvents'
import type { DataSourceProps } from '../types/sources'

/**
 * Data source provider component.
 *
 * Creates an `atlas.source.DataSource`, adds it to the map, and provides
 * it via context to child layers and features.
 *
 * The source is added to the map synchronously during the render phase
 * (guarded by a ref so it only happens once). This is intentional: React
 * runs children's useEffects before parents', so if we added the source
 * inside useEffect, child layers would call map.layers.add() before the
 * source exists in the map.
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
  const addedToMapRef = useRef(false)

  // Lazy initialization — created once, never re-created
  if (!dsRef.current) {
    dsRef.current = new atlas.source.DataSource(id, options)
  }

  // Add source to the map synchronously during render, before children render.
  // This guarantees the source is in the map when children's useEffects execute.
  // The addedToMapRef guard prevents double-add on re-renders.
  if (!addedToMapRef.current) {
    try {
      map.sources.add(dsRef.current)
      addedToMapRef.current = true
      console.debug('[react-azure-maps] DataSource added to map synchronously:', id, dsRef.current.getId())
    } catch (e) {
      // Source may already be added (e.g., dev hot reload) — ignore
      addedToMapRef.current = true
      console.debug('[react-azure-maps] DataSource add caught (already exists?):', id, e)
    }
  }

  // Cleanup source and its dependent layers on unmount
  useEffect(() => {
    const ds = dsRef.current!
    return () => {
      console.debug('[react-azure-maps] DataSource cleanup/unmount:', id, ds.getId())
      addedToMapRef.current = false
      removeDependentLayers(map, ds)
      try { map.sources.remove(ds) } catch {}
    }
  }, [map])

  // Stable context value — source reference never changes
  const contextValue = useMemo<DataSourceContextValue>(() => ({
    source: dsRef.current!,
    isMounted: () => addedToMapRef.current,
    subscribe: (cb) => {
      // Source is already in the map (added synchronously above) — call immediately
      cb()
      return () => {}
    },
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), []) // stable refs only, intentionally empty deps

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
    <DataSourceContext.Provider value={contextValue}>{children}</DataSourceContext.Provider>
  )
}
