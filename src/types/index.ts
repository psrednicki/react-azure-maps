// ============================================================
// Public Type API — v2
// ============================================================

// Map
export type { MapProps, MapOptions, CameraUpdate, ImageSprite, ControlConfig, CustomControlConfig, ControlType } from './map'

// Events
export type {
  MapEvents,
  MapEventHandlers,
  LayerEvents,
  LayerEventHandlers,
  LayerLifecycleEvents,
  LayerLifecycleEventHandlers,
  MarkerEventEntry,
  PopupEventEntry,
  DataSourceEvents,
  DataSourceEventHandlers,
  VectorTileSourceEvents,
  VectorTileSourceEventHandlers,
} from './events'

// Layers
export type {
  BaseLayerProps,
  SymbolLayerProps,
  LineLayerProps,
  PolygonLayerProps,
  PolygonExtrusionLayerProps,
  HeatMapLayerProps,
  BubbleLayerProps,
  ImageLayerProps,
  TileLayerProps,
  CustomLayerProps,
  LegacyLayerType,
} from './layers'

// Sources
export type { DataSourceProps, VectorTileSourceProps } from './sources'

// Marker
export type { MarkerProps } from './marker'

// Popup
export type { PopupProps } from './popup'

// Feature
export type { FeatureProps, FeatureType, FeatureVariant } from './feature'

// ============================================================
// Backward Compatibility Aliases (all @deprecated)
// ============================================================
export type {
  IAzureMapOptions,
  IAzureMap,
  IAzureMapImageSprite,
  IAzureMapControls,
  IAzureCustomControls,
  IAzureMapHtmlMarker,
  IAzureMapPopup,
  IAzureMapHtmlMarkerEvent,
  IAzureMapPopupEvent,
  IAzureMapEvent,
  IAzureMapLayerEvent,
  IAzureMapLifecycleEvent,
  IAzureMapFeature,
  IAzureMapFeatureType,
  IAzureMapFeatureVariant,
  IAzureMapContextState,
  IAzureDataSourceStatefulProviderProps,
  IAzureVectorTileSourceStatefulProviderProps,
  IAzureLayerStatefulProviderProps,
  IAzureMapDataSourceContextState,
  IAzureMapLayerContextState,
  IAzureMapsContextProps,
  IAzureMapDataSourceProps,
  IAzureMapLayerProps,
  AzureSetCameraOptions,
  DataSourceType,
  LayerType,
  MapType,
  GeometryType,
  FeatureDataType,
  ShapeType,
  AzureDataLineString,
  AzureDataPosition,
  ControlOptions,
} from './compat'
