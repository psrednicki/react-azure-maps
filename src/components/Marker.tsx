import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import * as atlas from 'azure-maps-control'
import { useMap } from '../core/MapContext'
import { useStableEventArray } from '../hooks/useStableEvents'
import type { MarkerProps } from '../types/marker'

/**
 * HTML Marker component with full React interactivity.
 *
 * Uses `createPortal` to render children into the marker's DOM element,
 * preserving the full React tree (state, events, context, animations).
 *
 * This is a **breaking improvement** over v1, which used `renderToStaticMarkup`
 * and produced dead HTML without React interactivity.
 *
 * @example
 * ```tsx
 * <AzureMapHtmlMarker options={{ position: [0, 51.5] }}>
 *   <div className="custom-marker">
 *     <button onClick={() => alert('Clicked!')}>📍</button>
 *   </div>
 * </AzureMapHtmlMarker>
 * ```
 */
export function AzureMapHtmlMarker({
  children,
  options,
  events,
  isPopupVisible,
  id,
}: MarkerProps) {
  const map = useMap()
  const containerRef = useRef<HTMLDivElement | null>(null)
  const markerRef = useRef<atlas.HtmlMarker | null>(null)

  // Create container and marker — lazily, once
  if (!containerRef.current) {
    containerRef.current = document.createElement('div')
  }
  if (!markerRef.current) {
    markerRef.current = new atlas.HtmlMarker({
      ...options,
      htmlContent: containerRef.current,
    })
  }

  // Add marker to map, cleanup on unmount
  useEffect(() => {
    const marker = markerRef.current!
    map.markers.add(marker)
    return () => {
      map.markers.remove(marker)
    }
  }, [map])

  // Register events using a stable ref callback
  useStableEventArray(map, markerRef.current, events)

  // Dynamic options update (position, anchor, etc.)
  useEffect(() => {
    if (markerRef.current && options) {
      markerRef.current.setOptions({
        ...options,
        htmlContent: containerRef.current!,
      })
    }
  }, [options])

  // Popup visibility toggle
  useEffect(() => {
    const marker = markerRef.current
    if (!marker) return

    const popup = marker.getOptions().popup
    if (!popup) return

    if (isPopupVisible) {
      popup.setOptions({
        position: marker.getOptions().position,
      })
      popup.open(map)
    } else {
      popup.close()
    }
  }, [isPopupVisible, map])

  // Portal: render children into the marker's DOM container
  // This preserves the full React tree — onClick, useState, useContext all work!
  return containerRef.current ? createPortal(children, containerRef.current) : null
}
