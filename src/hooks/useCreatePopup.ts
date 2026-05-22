import { useRef } from 'react'
import * as atlas from 'azure-maps-control'
import type { PopupOptions } from 'azure-maps-control'

/**
 * Hook to create an Azure Maps Popup instance.
 *
 * This is a low-level hook for users who need direct control over the
 * popup instance. For most use cases, prefer the `<AzureMapPopup>` component.
 *
 * @param options - Popup options
 * @returns The popup instance (stable reference)
 *
 * @example
 * ```tsx
 * function MyMarkerWithPopup() {
 *   const popup = useCreatePopup({ position: [0, 51.5] })
 *   return <AzureMapHtmlMarker options={{ popup, position: [0, 51.5] }}>📍</AzureMapHtmlMarker>
 * }
 * ```
 */
export function useCreatePopup(options?: PopupOptions): atlas.Popup {
  const popupRef = useRef<atlas.Popup | null>(null)

  if (!popupRef.current) {
    popupRef.current = new atlas.Popup(options)
  }

  return popupRef.current
}

export default useCreatePopup
