import { useEffect, useId, useRef, useState } from 'react'
import atlas from 'azure-maps-control'
import { MapContext } from './MapContext'
import { createImageSprites } from './createImageSprites'
import { createMapControls, createMapCustomControls } from './createMapControls'
import type { MapProps } from '../types/map'

/**
 * Main Azure Maps component.
 *
 * Initializes an Azure Maps instance, manages its lifecycle, and provides
 * the map instance to children via React Context. Children are only rendered
 * after the map fires its `'ready'` event.
 *
 * In v2, `<AzureMap>` includes the provider — wrapping with
 * `<AzureMapsProvider>` is no longer required (but still works for
 * backward compatibility).
 *
 * @example
 * ```tsx
 * <AzureMap options={{ authOptions: { authType: AuthenticationType.subscriptionKey, subscriptionKey: '...' } }}>
 *   <DataSource id="my-source">
 *     <SymbolLayer />
 *   </DataSource>
 * </AzureMap>
 * ```
 */
export function AzureMap({
  children,
  id,
  className,
  style,
  options = {},
  LoaderComponent,
  imageSprites,
  controls,
  customControls,
  events,
  camera,
  traffic,
  userInteraction,
  mapStyle,
  serviceOptions,
}: MapProps) {
  const reactId = useId()
  const containerId = id ?? `azure-map-${reactId.replace(/:/g, '')}`
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<atlas.Map | null>(null)
  const [isReady, setIsReady] = useState(false)

  // 1. Create map instance — once on mount, dispose on unmount
  useEffect(() => {
    if (!containerRef.current) return

    const map = new atlas.Map(containerId, {
      ...options,
      sessionId: options.sessionId ?? `react-azure-maps:${crypto.randomUUID()}`,
    })

    mapRef.current = map

    const onReady = () => {
      // Register sprites, controls, and initial settings
      if (imageSprites) createImageSprites(map, imageSprites)
      if (controls) createMapControls(map, controls)
      if (customControls) createMapCustomControls(map, customControls)
      if (traffic) map.setTraffic(traffic)
      if (userInteraction) map.setUserInteraction(userInteraction)
      if (camera) map.setCamera(camera)
      if (mapStyle) map.setStyle(mapStyle)
      if (serviceOptions) map.setServiceOptions(serviceOptions)
      setIsReady(true)
    }

    map.events.add('ready', onReady)

    return () => {
      setIsReady(false)
      map.dispose()
      mapRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentionally empty: map created once on mount
  }, [])

  // 2. Register/unregister map events with proper cleanup
  useEffect(() => {
    const map = mapRef.current
    if (!map || !isReady || !events) return

    const entries = Object.entries(events) as Array<[string, (...args: any[]) => void]>
    entries.forEach(([name, handler]) => {
      map.events.add(name as any, handler)
    })

    return () => {
      entries.forEach(([name, handler]) => {
        map.events.remove(name as any, handler)
      })
    }
  }, [isReady, events])

  // 3. Dynamic option updates — each in its own effect for granular reactivity
  useEffect(() => {
    if (isReady && mapRef.current && camera) {
      mapRef.current.setCamera(camera)
    }
  }, [isReady, camera])

  useEffect(() => {
    if (isReady && mapRef.current && traffic) {
      mapRef.current.setTraffic(traffic)
    }
  }, [isReady, traffic])

  useEffect(() => {
    if (isReady && mapRef.current && userInteraction) {
      mapRef.current.setUserInteraction(userInteraction)
    }
  }, [isReady, userInteraction])

  useEffect(() => {
    if (isReady && mapRef.current && mapStyle) {
      mapRef.current.setStyle(mapStyle)
    }
  }, [isReady, mapStyle])

  useEffect(() => {
    if (isReady && mapRef.current && serviceOptions) {
      mapRef.current.setServiceOptions(serviceOptions)
    }
  }, [isReady, serviceOptions])

  return (
    <>
      {!isReady && LoaderComponent && <LoaderComponent />}
      <div
        ref={containerRef}
        id={containerId}
        className={className}
        style={{ height: '100%', ...style }}
      >
        {isReady && mapRef.current && (
          <MapContext.Provider value={mapRef.current}>{children}</MapContext.Provider>
        )}
      </div>
    </>
  )
}
