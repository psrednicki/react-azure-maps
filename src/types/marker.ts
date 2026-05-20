import type { ReactNode } from 'react'
import type { HtmlMarkerOptions } from 'azure-maps-control'
import type { MarkerEventEntry } from './events'

export interface MarkerProps {
  /** React children rendered inside the marker via Portal */
  children?: ReactNode
  /** Marker options from Azure Maps SDK */
  options?: HtmlMarkerOptions
  /** Array of event handlers */
  events?: MarkerEventEntry[]
  /** Whether the marker's popup (if any) should be visible */
  isPopupVisible?: boolean
  /** Optional identifier */
  id?: string
}
