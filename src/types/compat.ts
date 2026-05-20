// Backward compatibility type aliases
// These map old v1 type names to v2 equivalents with @deprecated markers

import type atlas from 'azure-maps-control'
import type { MapOptions, MapProps, ImageSprite, ControlConfig, CustomControlConfig, CameraUpdate } from './map'
import type { MarkerProps } from './marker'
import type { PopupProps } from './popup'
import type { DataSourceProps, VectorTileSourceProps } from './sources'
import type { FeatureProps, FeatureType, FeatureVariant } from './feature'
import type { MapEvents, LayerEvents, LayerLifecycleEvents, MarkerEventEntry, PopupEventEntry } from './events'
import type { BaseLayerProps, LegacyLayerType } from './layers'

// ============================================================
// v1 → v2 Type Aliases (all deprecated)
// ============================================================

/** @deprecated Use MapOptions */
export type IAzureMapOptions = MapOptions

/** @deprecated Use MapProps */
export type IAzureMap = MapProps

/** @deprecated Use ImageSprite */
export type IAzureMapImageSprite = ImageSprite

/** @deprecated Use ControlConfig */
export type IAzureMapControls = ControlConfig

/** @deprecated Use CustomControlConfig */
export type IAzureCustomControls = CustomControlConfig

/** @deprecated Use MarkerProps */
export type IAzureMapHtmlMarker = MarkerProps

/** @deprecated Use PopupProps */
export type IAzureMapPopup = PopupProps

/** @deprecated Use MarkerEventEntry */
export type IAzureMapHtmlMarkerEvent = MarkerEventEntry

/** @deprecated Use PopupEventEntry */
export type IAzureMapPopupEvent = PopupEventEntry

/** @deprecated Use MapEvents */
export type IAzureMapEvent = MapEvents

/** @deprecated Use LayerEvents */
export type IAzureMapLayerEvent = LayerEvents

/** @deprecated Use LayerLifecycleEvents */
export type IAzureMapLifecycleEvent = LayerLifecycleEvents

/** @deprecated Use FeatureProps */
export type IAzureMapFeature = FeatureProps

/** @deprecated Use FeatureType */
export type IAzureMapFeatureType = FeatureType

/** @deprecated Use FeatureVariant */
export type IAzureMapFeatureVariant = FeatureVariant

/** @deprecated Access map via useMap() hook instead */
export type IAzureMapContextState = {
  mapRef: atlas.Map | null
  isMapReady: boolean
  setMapRef(mapRef: atlas.Map): void
  removeMapRef(): void
  setMapReady(isMapReady: boolean): void
}

/** @deprecated Use DataSourceProps */
export type IAzureDataSourceStatefulProviderProps = DataSourceProps

/** @deprecated Use VectorTileSourceProps */
export type IAzureVectorTileSourceStatefulProviderProps = VectorTileSourceProps

/** @deprecated Use the dedicated layer component props instead */
export type IAzureLayerStatefulProviderProps = BaseLayerProps & {
  type: LegacyLayerType
  options?: any
  onCreateCustomLayer?: (
    dataSourceRef: atlas.source.DataSource | atlas.source.VectorTileSource,
    mapRef: atlas.Map | null
  ) => atlas.layer.Layer
}

/** @deprecated Use CameraUpdate */
export type AzureSetCameraOptions = CameraUpdate

/** @deprecated Access dataSourceRef via useDataSource() hook instead */
export type IAzureMapDataSourceContextState = {
  dataSourceRef: atlas.source.DataSource | atlas.source.VectorTileSource | null
}

/** @deprecated No longer needed — layers are standalone components */
export type IAzureMapLayerContextState = {
  layerRef: atlas.layer.SymbolLayer | atlas.layer.ImageLayer | atlas.layer.TileLayer | null
}

// Azure Maps re-exports for convenience
/** @deprecated Import directly from 'azure-maps-control' */
export type IAzureMapsContextProps = IAzureMapContextState
/** @deprecated Import directly from 'azure-maps-control' */
export type IAzureMapDataSourceProps = IAzureMapDataSourceContextState
/** @deprecated Import directly from 'azure-maps-control' */
export type IAzureMapLayerProps = IAzureMapLayerContextState

// Direct type re-exports
export type DataSourceType = atlas.source.DataSource | atlas.source.VectorTileSource
export type LayerType = atlas.layer.SymbolLayer | atlas.layer.ImageLayer | atlas.layer.TileLayer
export type MapType = atlas.Map
export type GeometryType = atlas.data.Geometry
export type FeatureDataType = atlas.data.Feature<atlas.data.Geometry, any>
export type ShapeType = atlas.Shape
export type AzureDataLineString = atlas.data.LineString
export type AzureDataPosition = atlas.data.Position
export type ControlOptions = atlas.ControlOptions
