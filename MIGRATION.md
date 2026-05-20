# Migration Guide (react-azure-maps v1.x → v2.0)

Version v2.0 introduces a completely rewritten, modern codebase with full support for React 18+ and an improved architecture based on React Portals. Below is the list of changes and instructions on how to adapt your application.

---

## 1. Removal of `AzureMapsProvider` Requirement

In v1.x, every map component had to be wrapped in an `AzureMapsProvider`. In v2.0, the `<AzureMap>` component manages its own context and provides the map instance directly to its children.

### Before (v1.x)
```tsx
import { AzureMapsProvider, AzureMap } from 'react-azure-maps'

function App() {
  return (
    <AzureMapsProvider>
      <AzureMap options={mapOptions} />
    </AzureMapsProvider>
  )
}
```

### After (v2.0)
```tsx
import { AzureMap } from 'react-azure-maps'

function App() {
  return (
    <AzureMap options={mapOptions} />
  )
}
```
> [!NOTE]
> The `AzureMapsProvider` export still exists as a pass-through to maintain backward compatibility (it will be removed in the next major version).

---

## 2. New Dedicated Layer Components

Instead of using a generic `<AzureMapLayerProvider type="..." />` component with a bloated options interface, v2.0 introduces dedicated components for each type of layer. This ensures 100% type safety, allowing your IDE to autocomplete and validate only the options relevant to the selected layer.

### Before (v1.x)
```tsx
<AzureMapDataSourceProvider id="points">
  <AzureMapLayerProvider
    id="symbol-layer"
    type="SymbolLayer"
    options={{
      iconOptions: { image: 'pin-red' },
      textOptions: { textField: ['get', 'title'] }
    }}
  />
</AzureMapDataSourceProvider>
```

### After (v2.0)
```tsx
import { DataSource, SymbolLayer } from 'react-azure-maps'

<DataSource id="points">
  <SymbolLayer
    id="symbol-layer"
    options={{
      iconOptions: { image: 'pin-red' },
      textOptions: { textField: ['get', 'title'] }
    }}
  />
</DataSource>
```

### Available Layer Components in v2.0:
- `<SymbolLayer />`
- `<LineLayer />`
- `<PolygonLayer />`
- `<PolygonExtrusionLayer />`
- `<HeatMapLayer />`
- `<BubbleLayer />`
- `<ImageLayer />`
- `<TileLayer />`
- `<CustomLayer />`

---

## 3. Full Reactivity for Markers and Popups (React Portals)

In v1.x, children passed to `<AzureMapHtmlMarker>` and `<AzureMapPopup>` were rendered via `renderToStaticMarkup` and injected into the map as static HTML. As a result, React state, events (`onClick`), hooks, context, and animations did not work inside them.

In v2.0, these components use **React Portals** (`createPortal`). Children remain part of the active React tree, preserving full interactivity.

### Example of an Interactive Marker (v2.0):
```tsx
import { AzureMapHtmlMarker } from 'react-azure-maps'

function MyInteractiveMarker() {
  const [count, setCount] = useState(0)

  return (
    <AzureMapHtmlMarker options={{ position: [21.0122, 52.2297] }}>
      <div style={{ background: 'white', padding: '8px', borderRadius: '50%' }}>
        <button onClick={() => setCount(c => c + 1)}>
          Clicked: {count}
        </button>
      </div>
    </AzureMapHtmlMarker>
  )
}
```

---

## 4. Correct Lifecycle & No Memory Leaks

- **Proper Map Disposal:** The `<AzureMap>` component now calls `map.dispose()` on unmount, preventing memory leaks in Single Page Applications (SPAs).
- **Lazy Initialization:** Data sources (`DataSource`) and layers are initialized lazily and added to the map only when mounted, eliminating race conditions and `null reference` errors.

---

## 5. TypeScript Changes

All types prefixed with `I` (e.g., `IAzureMapOptions`, `IAzureMapFeature`) are now marked as `@deprecated` and will be removed in a future release. The new types do not have the prefix:

| Old Type (v1.x) | New Type (v2.0) |
|---|---|
| `IAzureMapOptions` | `MapOptions` |
| `IAzureMap` | `MapProps` |
| `IAzureMapHtmlMarker` | `MarkerProps` |
| `IAzureMapPopup` | `PopupProps` |
| `IAzureMapFeature` | `FeatureProps` |
| `IAzureMapEvent` | `MapEvents` |
| `IAzureMapLayerEvent` | `LayerEvents` |