# React-Azure-Maps v2.0

This project is a community-driven initiative originally created by [@psrednicki](https://github.com/psrednicki), [@msasinowski](https://github.com/msasinowski) and [@tbajda](https://github.com/tbajda) and is now maintained by the Azure Maps team.

[![npm](https://img.shields.io/npm/v/react-azure-maps.svg) [![npm](https://img.shields.io/npm/dm/react-azure-maps.svg)](https://www.npmjs.com/package/react-azure-maps) [![license](https://img.shields.io/npm/l/react-azure-maps.svg)](https://github.com/Azure/react-azure-maps/blob/master/LICENSE)

`React Azure Maps` is a modern, fully-typed React wrapper for [Azure Maps Web SDK](https://learn.microsoft.com/azure/azure-maps/).

---

## What's New in v2.0? 🚀

- **React Portals integration:** Marker children and Popups are now rendered via React Portals, meaning they retain full React interactivity (state, onClick, context, refs, animations, etc.).
- **Zero wrapping boilerplate:** `<AzureMap>` manages its own lifecycle and context. No more `<AzureMapsProvider>` wrapping required.
- **Dedicated layer components:** Replaced the generic `<AzureMapLayerProvider>` with typed components like `<SymbolLayer />`, `<LineLayer />`, etc., giving you complete IDE autocomplete.
- **Granular reactivity & no memory leaks:** `map.dispose()` is correctly called on unmount. Map options update reactively and safely.
- **Modern tooling:** Built with TypeScript 5, Vite, and `tsup` for rapid development and ESM/CJS support.

---

## Installation

Install using npm, yarn, or pnpm:

```bash
npm install react-azure-maps azure-maps-control
```

## Styling

Include the stylesheet from `azure-maps-control` in your application (e.g. in your main entry file). The stylesheet is required for the marker, popup, and control components to function:

```javascript
import 'azure-maps-control/dist/atlas.min.css'
```

---

## Basic Usage

```tsx
import React from 'react'
import { AzureMap, MapOptions, AuthenticationType } from 'react-azure-maps'

const mapOptions: MapOptions = {
  authOptions: {
    authType: AuthenticationType.subscriptionKey,
    subscriptionKey: 'YOUR_AZURE_MAPS_SUBSCRIPTION_KEY'
  },
}

const App = () => (
  <div style={{ height: '500px', width: '100%' }}>
    <AzureMap options={mapOptions} />
  </div>
)

export default App
```

---

## Advanced Usage: Data Sources & Layers

To add shapes or layers, render them inside a `<DataSource>` component:

```tsx
import React from 'react'
import { AzureMap, DataSource, SymbolLayer, AzureMapFeature, MapOptions, AuthenticationType } from 'react-azure-maps'

const mapOptions: MapOptions = {
  authOptions: {
    authType: AuthenticationType.subscriptionKey,
    subscriptionKey: 'YOUR_KEY'
  }
}

const MapWithMarkers = () => (
  <div style={{ height: '500px' }}>
    <AzureMap options={mapOptions}>
      <DataSource id="marker-source" options={{ cluster: false }}>
        <SymbolLayer
          id="marker-layer"
          options={{
            iconOptions: {
              image: 'pin-red'
            }
          }}
        />
        <AzureMapFeature
          id="london-pin"
          type="Point"
          coordinate={[-0.1278, 51.5074]}
          properties={{ title: 'London' }}
        />
      </DataSource>
    </AzureMap>
  </div>
)
```

---

## Interactive HTML Markers (React Portal)

With v2.0, marker children are fully interactive React nodes:

```tsx
import React, { useState } from 'react'
import { AzureMap, AzureMapHtmlMarker } from 'react-azure-maps'

const MyMarker = () => {
  const [clickedCount, setClickedCount] = useState(0)

  return (
    <AzureMapHtmlMarker options={{ position: [-0.1278, 51.5074] }}>
      <button 
        style={{ padding: '8px', borderRadius: '4px', background: 'blue', color: 'white' }}
        onClick={() => setClickedCount(c => c + 1)}
      >
        Clicked: {clickedCount}
      </button>
    </AzureMapHtmlMarker>
  )
}
```

---

## Authentication

Azure Maps supports multiple authentication types. You can configure them in the `options` prop of your `<AzureMap>` component:

```javascript
// Azure Active Directory (AAD)
authOptions: {
  authType: AuthenticationType.aad,
  clientId: '...',
  aadAppId: '...',
  aadTenant: '...'
}

// SAS Token
authOptions: {
  authType: AuthenticationType.sas,
  getToken: (resolve, reject) => {
    fetch('/api/GetSASToken')
      .then(r => r.text())
      .then(token => resolve(token))
  }
}
```

---

## Migration Guide

Upgrading from v1.x? Check out the [MIGRATION.md](file:///c:/Users/venos/Projects/react-azure-maps/MIGRATION.md) for a detailed upgrade guide.

## Contributing

Pull requests are welcome! Feel free to open issues or contribute features.

## License

[MIT](https://choosealicense.com/licenses/mit/)
