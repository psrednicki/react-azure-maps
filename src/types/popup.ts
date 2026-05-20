import type { ReactNode } from 'react'
import type { PopupOptions } from 'azure-maps-control'
import type { PopupEventEntry } from './events'

export interface PopupProps {
  /** React children rendered inside the popup via Portal */
  children: ReactNode
  /** Whether the popup is visible */
  isVisible?: boolean
  /** Popup options from Azure Maps SDK */
  options?: PopupOptions
  /** Array of event handlers */
  events?: PopupEventEntry[]
}
