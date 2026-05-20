import type atlas from 'azure-maps-control'
import type { LayerEvents, LayerLifecycleEvents } from './events'

// ============================================================
// Base Layer Props (shared across all layer types)
// ============================================================

export interface BaseLayerProps {
  /** Unique identifier for the layer */
  id?: string
  /** Mouse/touch/wheel events on this layer */
  events?: LayerEvents
  /** Lifecycle events (layeradded, layerremoved) */
  lifecycleEvents?: LayerLifecycleEvents
  /** Insert this layer before the given layer ID (z-ordering) */
  before?: string
}

// ============================================================
// Per-Layer Props (strongly typed, no mega-interface)
// ============================================================

export interface SymbolLayerProps extends BaseLayerProps {
  options?: atlas.SymbolLayerOptions
}

export interface LineLayerProps extends BaseLayerProps {
  options?: atlas.LineLayerOptions
}

export interface PolygonLayerProps extends BaseLayerProps {
  options?: atlas.PolygonLayerOptions
}

export interface PolygonExtrusionLayerProps extends BaseLayerProps {
  options?: atlas.PolygonExtrusionLayerOptions
}

export interface HeatMapLayerProps extends BaseLayerProps {
  options?: atlas.HeatMapLayerOptions
}

export interface BubbleLayerProps extends BaseLayerProps {
  options?: atlas.BubbleLayerOptions
}

export interface ImageLayerProps extends BaseLayerProps {
  options?: atlas.ImageLayerOptions
}

export interface TileLayerProps extends BaseLayerProps {
  options?: atlas.TileLayerOptions
}

/** Custom layer — user provides a factory function */
export interface CustomLayerProps extends BaseLayerProps {
  onCreateLayer: (
    dataSource: atlas.source.DataSource | atlas.source.VectorTileSource | undefined,
    map: atlas.Map
  ) => atlas.layer.Layer
}

// ============================================================
// Legacy layer type discriminator (for backward compat)
// ============================================================

export type LegacyLayerType =
  | 'SymbolLayer'
  | 'HeatLayer'
  | 'ImageLayer'
  | 'LineLayer'
  | 'PolygonExtrusionLayer'
  | 'PolygonLayer'
  | 'TileLayer'
  | 'BubbleLayer'
  | 'HtmlMarkerLayer'
  | 'custom'
