import type { CSSProperties, ReactNode, ComponentType } from 'react'
import type {
  AnimationOptions,
  CameraBoundsOptions,
  CameraOptions,
  Control,
  ControlOptions,
  Options,
  ServiceOptions,
  StyleOptions,
  TrafficOptions,
  UserInteractionOptions,
} from 'azure-maps-control'
import type { MapEvents } from './events'

// ============================================================
// Map Options
// ============================================================

/** Initial map configuration (auth, style, camera, interaction) */
export type MapOptions = ServiceOptions &
  StyleOptions &
  UserInteractionOptions &
  (CameraOptions | CameraBoundsOptions)

/** Dynamic camera options with animation support */
export type CameraUpdate = (CameraOptions | CameraBoundsOptions) & AnimationOptions

// ============================================================
// Map Props
// ============================================================

export interface MapProps {
  children?: ReactNode
  /** Container div id — auto-generated via useId() if omitted */
  id?: string
  /** CSS class name for the container div */
  className?: string
  /** Inline styles for the container div */
  style?: CSSProperties
  /** Initial map options (auth, camera, style). Only used on mount. */
  options?: MapOptions
  /** Component shown while the map loads */
  LoaderComponent?: ComponentType
  /** Image sprites to register on the map */
  imageSprites?: ImageSprite[]
  /** Built-in controls to add */
  controls?: ControlConfig[]
  /** Custom controls to add */
  customControls?: CustomControlConfig[]
  /** Map event handlers */
  events?: MapEvents
  /** Dynamic camera update */
  camera?: CameraUpdate
  /** Dynamic traffic options update */
  traffic?: TrafficOptions
  /** Dynamic user interaction options update */
  userInteraction?: UserInteractionOptions
  /** Dynamic style options update */
  mapStyle?: StyleOptions
  /** Dynamic service options update */
  serviceOptions?: ServiceOptions
}

// ============================================================
// Image Sprites
// ============================================================

export interface ImageSprite {
  id: string
  templateName?: string
  color?: string
  secondaryColor?: string
  scale?: number
  icon?: string | HTMLImageElement | ImageData
}

// ============================================================
// Controls
// ============================================================

export type ControlType =
  | 'CompassControl'
  | 'PitchControl'
  | 'StyleControl'
  | 'ZoomControl'
  | 'TrafficControl'
  | 'TrafficLegendControl'
  | 'ScaleControl'
  | 'FullscreenControl'

export interface ControlConfig {
  type: ControlType
  options?: ControlOptions
  controlOptions?: Options
}

export interface CustomControlConfig {
  control: Control
  options?: ControlOptions
}
