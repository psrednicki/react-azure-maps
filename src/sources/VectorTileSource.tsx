import { useEffect, useRef, useMemo } from 'react'
import * as atlas from 'azure-maps-control'
import { useMap } from '../core/MapContext'
import { DataSourceContext, type DataSourceContextValue } from './DataSourceContext'
import { removeDependentLayers } from './utils'
import { useStableEvents } from '../hooks/useStableEvents'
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
  const addedToMapRef = useRef(false)

  // Lazy initialization — created once, never re-created
  if (!dsRef.current) {
    dsRef.current = new atlas.source.VectorTileSource(id, options)
  }

  // Add source synchronously during render so children's useEffects see it
  if (!addedToMapRef.current) {
    try {
      map.sources.add(dsRef.current)
      addedToMapRef.current = true
    } catch (e) {
      addedToMapRef.current = true
    }
  }

  // Stable context value
  const contextValue = useMemo<DataSourceContextValue>(() => ({
    source: dsRef.current!,
    isMounted: () => addedToMapRef.current,
    subscribe: (cb) => {
      cb()
      return () => {}
    },
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [])

  // Cleanup on unmount
  useEffect(() => {
    const ds = dsRef.current!
    return () => {
      addedToMapRef.current = false
      removeDependentLayers(map, ds)
      try { map.sources.remove(ds) } catch {}
    }
  }, [map])

  // Register events using stable ref callbacks
  useStableEvents(map, dsRef.current, events)

  return (
    <DataSourceContext.Provider value={contextValue}>{children}</DataSourceContext.Provider>
  )
}
