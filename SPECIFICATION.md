# Technical Specification: react-azure-maps v2.0

This document defines the technical design, component hierarchy, lifecycle rules, and state propagation model for **react-azure-maps v2.0**.

---

## 1. Design Principles & Goals

- **React 18+ First:** Designed around modern React paradigms, utilizing React Portals, Context, and unified effect synchronization.
- **Zero Runtime Dependencies:** Zero external utilities (e.g., removed `guid-typescript`) for a minimal bundle size and direct browser/bundler execution.
- **Type-Safe Layers:** Granular types replace generic, type-unsafe providers, allowing IDE autocomplete to correctly enforce parameters for specific Azure Maps layer types.
- **Strict Memory Safety:** Any instance created on the map (such as layers, sources, markers, popups, or events) must be unregistered and disposed of during component unmounting.

---

## 2. Architecture & State Model

The library operates as a declarative React tree mapping to an imperative Azure Maps SDK instance (`atlas.Map`).

### 2.1 The Context Hierarchy

```mermaid
graph TD
    A[AzureMap] -->|Provides atlas.Map| B(MapContext)
    B --> C[DataSource]
    B --> D[AzureMapHtmlMarker]
    B --> E[AzureMapPopup]
    C -->|Provides atlas.source.Source| F(DataSourceContext)
    F --> G[SymbolLayer]
    F --> H[LineLayer]
    F --> I[AzureMapFeature]
```

1. **`MapContext`**: Holds the initialized `atlas.Map` instance. Components below `AzureMap` only render once this instance is ready.
2. **`DataSourceContext`**: Holds the parent `atlas.source.DataSource` or `atlas.source.VectorTileSource` reference. Custom layer components and features consume this context to attach themselves to the correct source.

---

## 3. Core Component Lifecycle

### 3.1 `<AzureMap>`
- **Initialization:** Created once per mount inside a `useEffect` targeting a container `div` ref.
- **Options Updates:** Re-evaluates options reactively using a custom deep-comparison utility, calling `map.setStyle()`, `map.setCamera()`, `map.setTraffic()`, or `map.setUserInteraction()` as appropriate.
- **Disposal:** The map instance is fully garbage-collected on unmount via `map.dispose()`.

### 3.2 `<DataSource>`
- **Lazy Attachment:** Mounts the `atlas.source.DataSource` inside a `useEffect`.
- **Cleanup:** On unmount, removes all child layers associated with this source (via `removeDependentLayers`) before removing the data source itself, preventing SDK reference errors.

### 3.3 Layer Components (e.g., `<SymbolLayer />`, `<LineLayer />`)
- **Base Hook (`useLayer`):** Shared hook that registers the layer inside the map's layer stack, handles event delegation, and manages unmounting logic.
- **Type safety:** Each layer component has a dedicated TS schema (e.g. `SymbolLayerOptions` for `SymbolLayerProps`).

### 3.4 `<AzureMapHtmlMarker>`
- **React Portal:** Utilizes `ReactDOM.createPortal` to render its children.
- **Positioning:** An empty wrapper container `div` is created in memory and passed to the `atlas.HtmlMarker` constructor. This element is then mounted in the map, and React Portals mounts your component into it.

### 3.5 `<AzureMapPopup>`
- **Visibility:** Listens to `isVisible` props. Calls `popup.open(map)` and `popup.close()` dynamically.
- **Portal Rendering:** Renders popup content inside a portal pointing to the popup container element.

---

## 4. Public API Exports

```typescript
// Core
export { AzureMap } from './core/AzureMap'
export { useMap } from './core/MapContext'

// Sources
export { DataSource } from './sources/DataSource'
export { VectorTileSource } from './sources/VectorTileSource'
export { useDataSource } from './sources/DataSourceContext'

// Dedicated Layers
export {
  SymbolLayer,
  LineLayer,
  PolygonLayer,
  PolygonExtrusionLayer,
  HeatMapLayer,
  BubbleLayer,
  ImageLayer,
  TileLayer,
  CustomLayer
} from './layers'

// Elements
export { AzureMapHtmlMarker } from './components/Marker'
export { AzureMapPopup } from './components/Popup'
export { AzureMapFeature } from './components/Feature'
```
