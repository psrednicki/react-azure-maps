import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import atlas from 'azure-maps-control'
import { useMap } from '../core/MapContext'
import type { PopupProps } from '../types/popup'

/**
 * Popup component with full React interactivity.
 *
 * Uses `createPortal` to render children into the popup's DOM element.
 * Unlike v1's `renderToStaticMarkup`, this preserves React state, events,
 * and context inside the popup content.
 *
 * The popup is registered **directly** on the map (not via `addOnce('ready')`),
 * which fixes the v1 race condition where dynamically mounted popups would
 * never appear if the map was already ready.
 *
 * @example
 * ```tsx
 * <AzureMapPopup isVisible={showPopup} options={{ position: [0, 51.5] }}>
 *   <div className="popup-content">
 *     <h3>Hello!</h3>
 *     <button onClick={() => setShowPopup(false)}>Close</button>
 *   </div>
 * </AzureMapPopup>
 * ```
 */
export function AzureMapPopup({
  children,
  isVisible = false,
  options,
  events,
}: PopupProps) {
  const map = useMap()
  const containerRef = useRef<HTMLDivElement | null>(null)
  const popupRef = useRef<atlas.Popup | null>(null)

  // Create container and popup — lazily, once
  if (!containerRef.current) {
    containerRef.current = document.createElement('div')
  }
  if (!popupRef.current) {
    popupRef.current = new atlas.Popup({
      ...options,
      content: containerRef.current,
    })
  }

  // Register popup on map, register events, cleanup on unmount
  // NOTE: We add directly — no addOnce('ready') — because if useMap()
  // succeeds, the map IS ready (children only render after ready).
  useEffect(() => {
    const popup = popupRef.current!

    map.popups.add(popup)

    // Register events
    const cleanups = (events ?? []).map(({ eventName, callback }) => {
      map.events.add(eventName, popup, callback)
      return () => map.events.remove(eventName, popup, callback)
    })

    return () => {
      cleanups.forEach((fn) => fn())
      if (popup.isOpen()) popup.close()
      map.popups.remove(popup)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map])

  // Visibility control
  useEffect(() => {
    const popup = popupRef.current!
    if (isVisible && !popup.isOpen()) {
      popup.open(map)
    } else if (!isVisible && popup.isOpen()) {
      popup.close()
    }
  }, [isVisible, map])

  // Dynamic options update
  useEffect(() => {
    if (popupRef.current && options) {
      popupRef.current.setOptions({
        ...options,
        content: containerRef.current!,
      })
    }
  }, [options])

  // Portal: render children into the popup's DOM container
  return containerRef.current ? createPortal(children, containerRef.current) : null
}
