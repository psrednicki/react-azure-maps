import { vi } from 'vitest'

class DataSource {
  id: string
  options: any

  constructor(id: string, options?: any) {
    this.id = id
    this.options = options
  }

  add = vi.fn()
  clear = vi.fn()
  remove = vi.fn()
  importDataFromUrl = vi.fn()
  setOptions = vi.fn((options: any) => (this.options = options))
  getId = () => this.id
}

class VectorTileSource {
  id: string
  options: any

  constructor(id: string, options?: any) {
    this.id = id
    this.options = options
  }

  getId = () => this.id
  getOptions = () => this.options
}

const createMockMap = () => {
  const mapLayers: any[] = []
  return {
    controls: {
      add: vi.fn(),
      remove: vi.fn(),
    },
    events: {
      add: vi.fn((_eventName: string, _targetOrCallback: any, callback?: any) => {
        // Auto-fire 'ready' event for testing
        if (_eventName === 'ready' && typeof _targetOrCallback === 'function') {
          _targetOrCallback()
        } else if (typeof callback === 'function') {
          callback()
        }
      }),
      addOnce: vi.fn(),
      remove: vi.fn(),
    },
    imageSprite: {
      add: vi.fn(),
      createFromTemplate: vi.fn(),
    },
    sources: {
      add: vi.fn(),
      remove: vi.fn(),
    },
    layers: {
      add: vi.fn((l) => mapLayers.push(l)),
      remove: vi.fn((l) => {
        const idx = mapLayers.indexOf(l)
        if (idx > -1) mapLayers.splice(idx, 1)
      }),
      getLayers: vi.fn(() => mapLayers),
      getLayerById: vi.fn((id: string) => mapLayers.find(l => l.getId() === id) || { getId: () => id }),
    },
    popups: {
      add: vi.fn(),
      remove: vi.fn(),
      getPopups: vi.fn(() => []),
    },
    markers: {
      add: vi.fn((marker: any) => {
        const options = marker.getOptions ? marker.getOptions() : {}
        if (options.htmlContent && typeof document !== 'undefined') {
          document.body.appendChild(options.htmlContent)
        }
      }),
      remove: vi.fn((marker: any) => {
        const options = marker.getOptions ? marker.getOptions() : {}
        if (options.htmlContent && options.htmlContent.parentNode) {
          options.htmlContent.parentNode.removeChild(options.htmlContent)
        }
      }),
    },
    setTraffic: vi.fn(),
    setUserInteraction: vi.fn(),
    setCamera: vi.fn(),
    setStyle: vi.fn(),
    setServiceOptions: vi.fn(),
    dispose: vi.fn(),
  }
}

export const Map = vi.fn(createMockMap)

export const HtmlMarker = vi.fn((options: any = {}) => {
  let markerOptions = { ...options }
  return {
    setOptions: vi.fn((opts) => {
      markerOptions = { ...markerOptions, ...opts }
    }),
    getOptions: vi.fn(() => ({
      ...markerOptions,
      popup: markerOptions.popup || {
        isOpen: vi.fn(() => false),
        open: vi.fn(),
        close: vi.fn(),
        setOptions: vi.fn(),
      },
    })),
  }
})

export const Popup = vi.fn((options: any = {}) => {
  let isOpenState = false
  let popupOptions = { ...options }
  return {
    setOptions: vi.fn((opts) => {
      popupOptions = { ...popupOptions, ...opts }
    }),
    isOpen: vi.fn(() => isOpenState),
    open: vi.fn(() => {
      isOpenState = true
    }),
    close: vi.fn(() => {
      isOpenState = false
    }),
    getOptions: vi.fn(() => popupOptions),
  }
})

export class Shape {
  geometry: any
  id: string | undefined
  properties: any

  constructor(geometry: any, id?: string, properties?: any) {
    this.geometry = geometry
    this.id = id
    this.properties = properties
  }

  setCoordinates = vi.fn()
  setProperties = vi.fn()
  getId = vi.fn(() => this.id || 'shape-id')
}

export const Pixel = {
  getHeading: vi.fn(() => 45),
}

export const control = {
  CompassControl: vi.fn(() => ({ type: 'CompassControl' })),
  PitchControl: vi.fn(() => ({ type: 'PitchControl' })),
  StyleControl: vi.fn(() => ({ type: 'StyleControl' })),
  ZoomControl: vi.fn(() => ({ type: 'ZoomControl' })),
  TrafficControl: vi.fn(() => ({ type: 'TrafficControl' })),
  TrafficLegendControl: vi.fn(() => ({ type: 'TrafficLegendControl' })),
  ScaleControl: vi.fn(() => ({ type: 'ScaleControl' })),
  FullscreenControl: vi.fn(() => ({ type: 'FullscreenControl' })),
}

export const layer = {
  ImageLayer: vi.fn((options: any, id: any) => ({
    layer: 'ImageLayer', options, id,
    setOptions: vi.fn(), getId: vi.fn(() => id ?? 'image-layer'),
  })),
  TileLayer: vi.fn((options: any, id: any) => ({
    layer: 'TileLayer', options, id,
    setOptions: vi.fn(), getId: vi.fn(() => id ?? 'tile-layer'),
  })),
  SymbolLayer: vi.fn((ds: any, id: any, options: any) => ({
    layer: 'SymbolLayer', ds, id, options,
    setOptions: vi.fn(), getId: vi.fn(() => id ?? 'symbol-layer'),
    getSource: vi.fn(() => ds),
  })),
  HeatMapLayer: vi.fn((ds: any, id: any, options: any) => ({
    layer: 'HeatMapLayer', ds, id, options,
    setOptions: vi.fn(), getId: vi.fn(() => id ?? 'heat-layer'),
    getSource: vi.fn(() => ds),
  })),
  LineLayer: vi.fn((ds: any, id: any, options: any) => ({
    layer: 'LineLayer', ds, id, options,
    setOptions: vi.fn(), getId: vi.fn(() => id ?? 'line-layer'),
    getSource: vi.fn(() => ds),
  })),
  PolygonExtrusionLayer: vi.fn((ds: any, id: any, options: any) => ({
    layer: 'PolygonExtrusionLayer', ds, id, options,
    setOptions: vi.fn(), getId: vi.fn(() => id ?? 'extrusion-layer'),
    getSource: vi.fn(() => ds),
  })),
  PolygonLayer: vi.fn((ds: any, id: any, options: any) => ({
    layer: 'PolygonLayer', ds, id, options,
    setOptions: vi.fn(), getId: vi.fn(() => id ?? 'polygon-layer'),
    getSource: vi.fn(() => ds),
  })),
  BubbleLayer: vi.fn((ds: any, id: any, options: any) => ({
    layer: 'BubbleLayer', ds, id, options,
    setOptions: vi.fn(), getId: vi.fn(() => id ?? 'bubble-layer'),
    getSource: vi.fn(() => ds),
  })),
}

export const source = {
  DataSource,
  VectorTileSource,
}

export const data = {
  Position: vi.fn((...args: any[]) => args),
  BoundingBox: vi.fn((...args: any[]) => args),
  Point: vi.fn((coords: any) => ({ coords, type: 'Point' })),
  MultiPoint: vi.fn((coords: any, bbox: any) => ({ coords, bbox, type: 'MultiPoint' })),
  LineString: vi.fn((coords: any, bbox: any) => ({ coords, bbox, type: 'LineString' })),
  MultiLineString: vi.fn((coords: any, bbox: any) => ({ coords, bbox, type: 'MultiLineString' })),
  Polygon: vi.fn((coords: any, bbox: any) => ({ coords, bbox, type: 'Polygon' })),
  MultiPolygon: vi.fn((coords: any, bbox: any) => ({ coords, bbox, type: 'MultiPolygon' })),
  Feature: vi.fn((geometry: any, properties: any, id: any) => ({ geometry, properties, id, type: 'Feature' })),
  FeatureCollection: vi.fn(),
  Geometry: vi.fn(),
  GeometryCollection: vi.fn(),
}

export const AuthenticationType = {
  subscriptionKey: 'subscriptionKey',
  aad: 'aad',
  anonymous: 'anonymous',
  sas: 'sas',
}

// Default export for `import atlas from 'azure-maps-control'`
export default {
  Map,
  HtmlMarker,
  Popup,
  Shape,
  Pixel,
  control,
  layer,
  source,
  data,
  AuthenticationType,
}
