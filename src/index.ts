// ============================================================
// react-azure-maps v2.0 — Public API
// ============================================================

// === Core ===
export { AzureMap } from './core/AzureMap'
export { useMap } from './core/MapContext'

// === Sources ===
export { DataSource } from './sources/DataSource'
export { VectorTileSource } from './sources/VectorTileSource'
export { useDataSource } from './sources/DataSourceContext'

// === Layers (new API — dedicated components) ===
export {
  SymbolLayer,
  LineLayer,
  PolygonLayer,
  PolygonExtrusionLayer,
  HeatMapLayer,
  BubbleLayer,
  ImageLayer,
  TileLayer,
  CustomLayer,
} from './layers'

// === Components ===
export { AzureMapHtmlMarker } from './components/Marker'
export { AzureMapPopup } from './components/Popup'
export { AzureMapFeature } from './components/Feature'

// === Hooks ===
export { useMapEvent } from './hooks/useMapEvent'
export { useCreatePopup } from './hooks/useCreatePopup'

// === Helpers ===
export { generateLinesFromArrayOfPosition, generatePixelHeading } from './helpers/mapHelper'

// === Types ===
export * from './types'

// === Backward Compatibility (deprecated) ===
// These exports ensure v1 code continues to compile after upgrade.
// They emit deprecation warnings in development.

/** @deprecated Use <AzureMap> directly — it now includes the provider */
export { AzureMapsProvider } from './compat/AzureMapsProvider'

/** @deprecated Use useMap() for map access */
export { useAzureMaps } from './compat/useAzureMaps'

/** @deprecated Use <DataSource> */
export { AzureMapDataSourceProvider } from './compat/DataSourceProvider'

/** @deprecated Use dedicated layer components (<SymbolLayer>, etc.) */
export { AzureMapLayerProvider } from './compat/LayerProvider'

/** @deprecated Use <VectorTileSource> */
export { VectorTileSource as AzureMapVectorTileSourceProvider } from './sources/VectorTileSource'

// Azure Maps SDK re-exports
export { AuthenticationType } from 'azure-maps-control'

// Legacy context re-exports (deprecated — these are now internal)
export { MapContext as AzureMapsContext } from './core/MapContext'
export { DataSourceContext as AzureMapDataSourceContext } from './sources/DataSourceContext'
