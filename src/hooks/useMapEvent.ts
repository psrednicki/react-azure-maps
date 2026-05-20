import { useEffect, useRef } from 'react'
import { useMap } from '../core/MapContext'
import type { MapEventHandlers } from '../types/events'

/**
 * Hook to subscribe to a map event with automatic cleanup.
 *
 * Uses a ref for the handler to avoid re-subscribing on every render
 * while always calling the latest handler version.
 *
 * @param eventName - The map event name to subscribe to
 * @param handler - The callback function
 *
 * @example
 * ```tsx
 * function MyComponent() {
 *   useMapEvent('click', (e) => {
 *     console.log('Clicked at:', e.position)
 *   })
 *   return null
 * }
 * ```
 */
export function useMapEvent<K extends keyof MapEventHandlers>(
  eventName: K,
  handler: MapEventHandlers[K]
): void {
  const map = useMap()
  const handlerRef = useRef(handler)
  handlerRef.current = handler

  useEffect(() => {
    const fn = ((...args: any[]) => (handlerRef.current as Function)(...args)) as any
    map.events.add(eventName as any, fn)
    return () => {
      map.events.remove(eventName as any, fn)
    }
  }, [map, eventName])
}
