import type {
  MapDataEvent,
  MapErrorEvent,
  MapEvent,
  MapMouseEvent,
  MapMouseWheelEvent,
  MapTouchEvent,
  TargetedEvent,
  HtmlMarkerEvents,
  PopupEvents,
} from 'azure-maps-control'
import type atlas from 'azure-maps-control'

// ============================================================
// Map Events
// ============================================================

/** Mouse events that can be attached to the map or layers */
export type MapMouseEventType =
  | 'click'
  | 'dblclick'
  | 'mousedown'
  | 'mouseup'
  | 'mousemove'
  | 'mouseover'
  | 'mouseout'
  | 'mouseenter'
  | 'mouseleave'
  | 'contextmenu'

/** Touch events on the map */
export type MapTouchEventType = 'touchstart' | 'touchend' | 'touchmove' | 'touchcancel'

/** Wheel events on the map */
export type MapWheelEventType = 'wheel'

/** Map lifecycle events */
export type MapLifecycleEventType =
  | 'ready'
  | 'load'
  | 'idle'
  | 'resize'
  | 'render'
  | 'movestart'
  | 'move'
  | 'moveend'
  | 'zoomstart'
  | 'zoom'
  | 'zoomend'
  | 'pitchstart'
  | 'pitch'
  | 'pitchend'
  | 'rotatestart'
  | 'rotate'
  | 'rotateend'
  | 'dragstart'
  | 'drag'
  | 'dragend'
  | 'boxzoomstart'
  | 'boxzoomend'
  | 'tokenacquired'

/** Map data events */
export type MapDataEventType = 'data' | 'sourcedata' | 'styledata'

/** Map error events */
export type MapErrorEventType = 'error'

/** Source lifecycle events */
export type SourceEventType = 'sourceadded' | 'sourceremoved'

/** DataSource data events */
export type DataSourceEventType = 'dataadded' | 'dataremoved'

/**
 * Mapped type: event name → callback signature for map-level events.
 * Provides full type safety — no more `any` escape hatches.
 */
export interface MapEventHandlers {
  // Mouse events
  click: (e: MapMouseEvent) => void
  dblclick: (e: MapMouseEvent) => void
  mousedown: (e: MapMouseEvent) => void
  mouseup: (e: MapMouseEvent) => void
  mousemove: (e: MapMouseEvent) => void
  mouseover: (e: MapMouseEvent) => void
  mouseout: (e: MapMouseEvent) => void
  mouseenter: (e: MapMouseEvent) => void
  mouseleave: (e: MapMouseEvent) => void
  contextmenu: (e: MapMouseEvent) => void

  // Touch events
  touchstart: (e: MapTouchEvent) => void
  touchend: (e: MapTouchEvent) => void
  touchmove: (e: MapTouchEvent) => void
  touchcancel: (e: MapTouchEvent) => void

  // Wheel events
  wheel: (e: MapMouseWheelEvent) => void

  // Lifecycle events
  ready: (e: MapEvent) => void
  load: (e: MapEvent) => void
  idle: (e: MapEvent) => void
  resize: (e: MapEvent) => void
  render: (e: MapEvent) => void
  movestart: (e: MapEvent) => void
  move: (e: MapEvent) => void
  moveend: (e: MapEvent) => void
  zoomstart: (e: MapEvent) => void
  zoom: (e: MapEvent) => void
  zoomend: (e: MapEvent) => void
  pitchstart: (e: MapEvent) => void
  pitch: (e: MapEvent) => void
  pitchend: (e: MapEvent) => void
  rotatestart: (e: MapEvent) => void
  rotate: (e: MapEvent) => void
  rotateend: (e: MapEvent) => void
  dragstart: (e: MapEvent) => void
  drag: (e: MapEvent) => void
  dragend: (e: MapEvent) => void
  boxzoomstart: (e: MapEvent) => void
  boxzoomend: (e: MapEvent) => void
  tokenacquired: (e: MapEvent) => void

  // Data events
  data: (e: MapDataEvent) => void
  sourcedata: (e: MapDataEvent) => void
  styledata: (e: MapDataEvent) => void

  // Error events
  error: (e: MapErrorEvent) => void

  // Style image missing
  styleimagemissing: (e: string) => void

  // Layer lifecycle (on map level)
  layeradded: (e: atlas.layer.Layer) => void
  layerremoved: (e: atlas.layer.Layer) => void

  // Source lifecycle (on map level)
  sourceadded: (e: atlas.source.Source) => void
  sourceremoved: (e: atlas.source.Source) => void
}

/** Partial event handlers — user provides only events they care about */
export type MapEvents = Partial<MapEventHandlers>

// ============================================================
// Layer Events
// ============================================================

/** Events that can be attached to individual layers */
export interface LayerEventHandlers {
  click: (e: MapMouseEvent) => void
  dblclick: (e: MapMouseEvent) => void
  mousedown: (e: MapMouseEvent) => void
  mouseup: (e: MapMouseEvent) => void
  mousemove: (e: MapMouseEvent) => void
  mouseover: (e: MapMouseEvent) => void
  mouseout: (e: MapMouseEvent) => void
  mouseenter: (e: MapMouseEvent) => void
  mouseleave: (e: MapMouseEvent) => void
  contextmenu: (e: MapMouseEvent) => void
  touchstart: (e: MapTouchEvent) => void
  touchend: (e: MapTouchEvent) => void
  touchmove: (e: MapTouchEvent) => void
  touchcancel: (e: MapTouchEvent) => void
  wheel: (e: MapMouseWheelEvent) => void
}

export type LayerEvents = Partial<LayerEventHandlers>

/** Layer lifecycle events */
export interface LayerLifecycleEventHandlers {
  layeradded: (e: atlas.layer.Layer) => void
  layerremoved: (e: atlas.layer.Layer) => void
}

export type LayerLifecycleEvents = Partial<LayerLifecycleEventHandlers>

// ============================================================
// Marker Events
// ============================================================

export interface MarkerEventEntry {
  eventName: keyof HtmlMarkerEvents
  callback: (e: TargetedEvent) => void
}

// ============================================================
// Popup Events
// ============================================================

export interface PopupEventEntry {
  eventName: keyof PopupEvents
  callback: (e: TargetedEvent) => void
}

// ============================================================
// DataSource Events
// ============================================================

export interface DataSourceEventHandlers {
  dataadded: (e: atlas.Shape[]) => void
  dataremoved: (e: atlas.Shape[]) => void
}

export type DataSourceEvents = Partial<DataSourceEventHandlers>

export interface VectorTileSourceEventHandlers {
  sourceadded: (e: atlas.source.VectorTileSource) => void
  sourceremoved: (e: atlas.source.VectorTileSource) => void
}

export type VectorTileSourceEvents = Partial<VectorTileSourceEventHandlers>
