import { useEffect, useRef } from 'react'
import type atlas from 'azure-maps-control'

/**
 * Hook to register object-based event listeners with a stable ref.
 *
 * Prevents event listeners from being torn down and re-registered
 * whenever callbacks change. The listeners are only re-registered
 * if the set of event names (keys) changes.
 *
 * @param map - The Azure Maps instance
 * @param target - The event target (map, source, or layer)
 * @param events - Key-value map of event names to callback functions
 */
export function useStableEvents(
  map: atlas.Map | null,
  target: any,
  events: Record<string, Function> | undefined
): void {
  const eventsRef = useRef(events)
  eventsRef.current = events

  const eventKeys = Object.keys(events ?? {}).sort().join(',')

  useEffect(() => {
    if (!map || !target || !events) return

    const cleanups = Object.keys(events).map((name) => {
      const handler = (...args: any[]) => {
        eventsRef.current?.[name]?.(...args)
      }

      if (target === map) {
        map.events.add(name as any, handler)
        return () => {
          map.events.remove(name as any, handler)
        }
      } else {
        map.events.add(name as any, target, handler)
        return () => {
          map.events.remove(name as any, target, handler)
        }
      }
    })

    return () => {
      cleanups.forEach((fn) => fn())
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, target, eventKeys])
}

/**
 * Hook to register array-based event listeners with a stable ref.
 *
 * Used primarily for HTML Markers and Popups which receive events as arrays.
 * Prevents re-binding event listeners unless the set of event names changes.
 *
 * @param map - The Azure Maps instance
 * @param target - The event target (marker or popup)
 * @param events - Array of objects containing eventName and callback
 */
export function useStableEventArray(
  map: atlas.Map | null,
  target: any,
  events: Array<{ eventName: string; callback: Function }> | undefined
): void {
  const eventsRef = useRef(events)
  eventsRef.current = events

  const eventKeys = (events ?? [])
    .map((e) => e.eventName)
    .sort()
    .join(',')

  useEffect(() => {
    if (!map || !target || !events) return

    const cleanups = events.map(({ eventName }, index) => {
      const handler = (...args: any[]) => {
        const currentCallback = eventsRef.current?.[index]?.callback
        currentCallback?.(...args)
      }

      map.events.add(eventName as any, target, handler)
      return () => {
        map.events.remove(eventName as any, target, handler)
      }
    })

    return () => {
      cleanups.forEach((fn) => fn())
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, target, eventKeys])
}
