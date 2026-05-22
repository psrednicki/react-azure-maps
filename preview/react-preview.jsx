import React, { useState, useCallback, useEffect, useMemo } from 'react'
import { createRoot } from 'react-dom/client'
import { 
  AzureMap, 
  AzureMapsProvider, 
  AuthenticationType,
  DataSource,
  SymbolLayer,
  BubbleLayer,
  LineLayer,
  PolygonLayer,
  PolygonExtrusionLayer,
  HeatMapLayer,
  TileLayer,
  AzureMapHtmlMarker,
  AzureMapPopup,
  AzureMapFeature,
  useMapEvent,
  useMap
} from '../dist/index.js'
import 'azure-maps-control/dist/atlas.min.css'
import './preview.css'

const clientId = '2a60774c-f588-423b-b004-56d213773ee6'
const tokenUrl = 'https://anonymous-auth.azurewebsites.net/api/GetAccessToken-Prod'

const mapOptions = {
  authOptions: {
    authType: AuthenticationType.anonymous,
    clientId,
    getToken: (resolve, reject) => {
      fetch(tokenUrl, { cache: 'no-store' })
        .then(async (r) => {
          if (!r.ok) {
            throw new Error(`Token fetch failed: ${r.status} ${r.statusText}`);
          }
          const ct = r.headers.get('content-type') || '';
          if (ct.includes('application/json')) {
            const j = await r.json();
            const candidate = j.access_token || j.accessToken || j.token || (j.result && j.result.access_token) || (j.token && j.token.access_token);
            if (!candidate || typeof candidate !== 'string') {
              throw new Error('Token response JSON missing access_token');
            }
            return candidate;
          } else {
            const t = await r.text();
            const s = t.trim().replace(/^\"|\"$/g, '');
            if (!s) throw new Error('Empty token body');
            return s;
          }
        })
        .then((token) => {
          resolve(token);
        })
        .catch((err) => {
          console.error('Azure Maps token error', err);
          reject(err);
        });
    },
  },
}

// Subcomponent that registers map event listeners and sends logs up to the parent component
const MapEventLogger = ({ onLogEvent }) => {
  useMapEvent('click', (e) => {
    if (e.position) {
      onLogEvent('click', `Współrzędne: [${e.position[0].toFixed(5)}, ${e.position[1].toFixed(5)}]`)
    }
  })
  
  useMapEvent('dragend', (e) => {
    if (e.map) {
      const center = e.map.getCamera().center
      onLogEvent('dragend', `Centrum mapy: [${center[0].toFixed(5)}, ${center[1].toFixed(5)}]`)
    }
  })
  
  useMapEvent('zoomend', (e) => {
    if (e.map) {
      const zoom = e.map.getCamera().zoom
      onLogEvent('zoomend', `Zoom level: ${zoom.toFixed(2)}`)
    }
  })
  
  useMapEvent('ready', () => {
    onLogEvent('ready', 'Mapa została załadowana i jest gotowa do działania')
  })

  return null
}

// Subcomponent that handles dynamic adding and removing of controls on the map
const MapControlsController = ({ controlsConfig }) => {
  const map = useMap()
  
  useEffect(() => {
    if (!map) return
    
    const activeControls = []
    
    controlsConfig.forEach(({ type, options, controlOptions }) => {
      let ctrl;
      try {
        switch (type) {
          case 'CompassControl':
            ctrl = new window.atlas.control.CompassControl(controlOptions)
            break
          case 'PitchControl':
            ctrl = new window.atlas.control.PitchControl(controlOptions)
            break
          case 'StyleControl':
            ctrl = new window.atlas.control.StyleControl(controlOptions)
            break
          case 'ZoomControl':
            ctrl = new window.atlas.control.ZoomControl(controlOptions)
            break
          case 'ScaleControl':
            ctrl = new window.atlas.control.ScaleControl(controlOptions)
            break
          case 'TrafficControl':
            ctrl = new window.atlas.control.TrafficControl(controlOptions)
            break
          case 'FullscreenControl':
            ctrl = new window.atlas.control.FullscreenControl(controlOptions)
            break
        }
        if (ctrl) {
          map.controls.add(ctrl, options)
          activeControls.push(ctrl)
        }
      } catch (err) {
        console.error('Failed to add control', type, err)
      }
    })
    
    return () => {
      activeControls.forEach(ctrl => {
        try {
          map.controls.remove(ctrl)
        } catch {}
      })
    }
  }, [map, controlsConfig])
  
  return null
}

const PredefinedLocations = {
  seattle: { center: [-122.33, 47.60], zoom: 12, name: 'Seattle' },
  warsaw: { center: [21.01, 52.23], zoom: 12, name: 'Warszawa' },
  tokyo: { center: [139.69, 35.68], zoom: 12, name: 'Tokio' },
  newyork: { center: [-74.00, 40.71], zoom: 12, name: 'Nowy Jork' }
}

const DefaultMap = () => {
  const [activeTab, setActiveTab] = useState('default')
  const [camera, setCamera] = useState({
    center: [-122.33, 47.60],
    zoom: 12
  })
  
  // Map Style & Traffic Options
  const [mapStyle, setMapStyle] = useState('grayscale_dark')
  const [showTrafficFlow, setShowTrafficFlow] = useState(false)
  const [showTrafficIncidents, setShowTrafficIncidents] = useState(false)
  
  const trafficConfig = useMemo(() => {
    return {
      flow: showTrafficFlow ? 'relative' : 'none',
      incidents: showTrafficIncidents
    }
  }, [showTrafficFlow, showTrafficIncidents])

  const [logs, setLogs] = useState([
    { id: 1, type: 'system', message: 'Inicjalizacja środowiska testowego...', time: new Date().toLocaleTimeString() }
  ])

  const logEvent = useCallback((type, message) => {
    setLogs(prev => [
      { id: Date.now() + Math.random(), type, message, time: new Date().toLocaleTimeString() },
      ...prev.slice(0, 49) // limit to 50 logs
    ])
  }, [])

  // === Tab 1: Map Controls State ===
  const [showZoomCtrl, setShowZoomCtrl] = useState(true)
  const [showPitchCtrl, setShowPitchCtrl] = useState(true)
  const [showCompassCtrl, setShowCompassCtrl] = useState(true)
  const [showStyleCtrl, setShowStyleCtrl] = useState(true)
  const [showScaleCtrl, setShowScaleCtrl] = useState(true)
  const [showTrafficCtrl, setShowTrafficCtrl] = useState(false)
  const [showFullscreenCtrl, setShowFullscreenCtrl] = useState(false)
  
  const [controlsPosition, setControlsPosition] = useState('bottom-right')
  const [controlsStyle, setControlsStyle] = useState('dark')

  const activeControls = useMemo(() => {
    const config = []
    const pos = { position: controlsPosition }
    const opts = { style: controlsStyle }

    if (showZoomCtrl) config.push({ type: 'ZoomControl', options: pos, controlOptions: opts })
    if (showPitchCtrl) config.push({ type: 'PitchControl', options: pos, controlOptions: opts })
    if (showCompassCtrl) config.push({ type: 'CompassControl', options: pos, controlOptions: opts })
    if (showStyleCtrl) config.push({ type: 'StyleControl', options: { position: 'top-right' }, controlOptions: opts })
    if (showScaleCtrl) config.push({ type: 'ScaleControl', options: { position: 'bottom-left' }, controlOptions: opts })
    if (showTrafficCtrl) config.push({ type: 'TrafficControl', options: { position: 'top-left' }, controlOptions: opts })
    if (showFullscreenCtrl) config.push({ type: 'FullscreenControl', options: { position: 'top-left' }, controlOptions: opts })

    return config
  }, [showZoomCtrl, showPitchCtrl, showCompassCtrl, showStyleCtrl, showScaleCtrl, showTrafficCtrl, showFullscreenCtrl, controlsPosition, controlsStyle])

  // === Tab 2: Markers & Popups State ===
  const [selectedMarker, setSelectedMarker] = useState(null)
  const [pulseSpeed, setPulseSpeed] = useState(1.5)
  const [markerColor, setMarkerColor] = useState('#06b6d4')
  const [markersList, setMarkersList] = useState([
    { id: '1', position: [-122.3493, 47.6205], title: 'Space Needle', desc: 'Słynna wieża obserwacyjna w Seattle, wybudowana na wystawę World\'s Fair w 1962 roku.' },
    { id: '2', position: [-122.3421, 47.6097], title: 'Pike Place Market', desc: 'Jeden z najstarszych stale działających publicznych targów rolniczych w USA.' },
    { id: '3', position: [-122.3300, 47.6062], title: 'Seattle Downtown', desc: 'Biznesowe i kulturalne centrum miasta Seattle.' }
  ])

  // === Tab 3: Layers & Clustering State ===
  const [showBubble, setShowBubble] = useState(true)
  const [showSymbol, setShowSymbol] = useState(true)
  const [bubbleColor, setBubbleColor] = useState('#a855f7')
  const [bubbleRadius, setBubbleRadius] = useState(12)
  const [cluster, setCluster] = useState(true)

  // Stable DataSource options — avoids calling setOptions on every render
  const layerDataSourceOptions = useMemo(() => ({
    cluster,
    clusterRadius: bubbleRadius * 3
  }), [cluster, bubbleRadius])

  // Stable BubbleLayer options
  const bubbleLayerOptions = useMemo(() => ({
    color: bubbleColor,
    radius: bubbleRadius,
    strokeColor: '#ffffff',
    strokeWidth: 2
  }), [bubbleColor, bubbleRadius])

  // Stable SymbolLayer options
  const symbolLayerOptions = useMemo(() => ({
    iconOptions: {
      image: 'pin-red',
      allowOverlap: true,
      size: 1
    },
    textOptions: {
      textField: ['get', 'title'],
      offset: [0, 1.2],
      color: '#ffffff',
      size: 12
    }
  }), [])

  // Stable features data around the camera center
  const layerPoints = useMemo(() => {
    const centerLon = camera.center[0]
    const centerLat = camera.center[1]
    return [
      { id: 'l1', position: [centerLon + 0.01, centerLat + 0.01], title: 'Punkt A' },
      { id: 'l2', position: [centerLon - 0.015, centerLat - 0.01], title: 'Punkt B' },
      { id: 'l3', position: [centerLon + 0.02, centerLat - 0.015], title: 'Punkt C' },
      { id: 'l4', position: [centerLon - 0.005, centerLat + 0.02], title: 'Punkt D' },
      { id: 'l5', position: [centerLon + 0.005, centerLat - 0.005], title: 'Punkt E' },
      { id: 'l6', position: [centerLon - 0.02, centerLat + 0.01], title: 'Punkt F' },
      { id: 'l7', position: [centerLon + 0.015, centerLat - 0.02], title: 'Punkt G' },
      { id: 'l8', position: [centerLon - 0.01, centerLat - 0.025], title: 'Punkt H' }
    ]
  }, [camera.center])

  // === Tab 4: Advanced Layers State ===
  const [showLineLayer, setShowLineLayer] = useState(true)
  const [lineColor, setLineColor] = useState('#3b82f6')
  const [lineWidth, setLineWidth] = useState(5)

  const [showPolygonLayer, setShowPolygonLayer] = useState(true)
  const [polygonColor, setPolygonColor] = useState('#10b981')
  const [polygonOpacity, setPolygonOpacity] = useState(0.4)

  const [showExtrusionLayer, setShowExtrusionLayer] = useState(true)
  const [extrusionColor, setExtrusionColor] = useState('#ef4444')
  const [extrusionHeight, setExtrusionHeight] = useState(250)
  const [extrusionBaseHeight, setExtrusionBaseHeight] = useState(0)
  const [extrusionOpacity, setExtrusionOpacity] = useState(0.7)

  const [showHeatMapLayer, setShowHeatMapLayer] = useState(true)
  const [heatmapRadius, setHeatmapRadius] = useState(25)
  const [heatmapIntensity, setHeatmapIntensity] = useState(1.5)
  const [heatmapOpacity, setHeatmapOpacity] = useState(0.85)

  // Geometries for Advanced Layers
  const routeCoords = useMemo(() => [
    [-122.355, 47.618], 
    [-122.348, 47.619], 
    [-122.342, 47.615], 
    [-122.335, 47.610]
  ], [])

  const parkCoords = useMemo(() => [[
    [-122.338, 47.625], 
    [-122.325, 47.625], 
    [-122.325, 47.618], 
    [-122.338, 47.618], 
    [-122.338, 47.625]
  ]], [])

  const buildingCoords = useMemo(() => [[
    [-122.351, 47.622], 
    [-122.349, 47.622], 
    [-122.349, 47.620], 
    [-122.351, 47.620], 
    [-122.351, 47.622]
  ]], [])

  const heatPoints = useMemo(() => [
    { id: 'h1', position: [-122.345, 47.608], weight: 1.0 },
    { id: 'h2', position: [-122.344, 47.607], weight: 0.8 },
    { id: 'h3', position: [-122.343, 47.609], weight: 0.9 },
    { id: 'h4', position: [-122.346, 47.608], weight: 0.7 },
    { id: 'h5', position: [-122.345, 47.609], weight: 0.6 },
    { id: 'h6', position: [-122.352, 47.615], weight: 0.9 },
    { id: 'h7', position: [-122.351, 47.614], weight: 0.8 },
    { id: 'h8', position: [-122.353, 47.616], weight: 0.7 },
    { id: 'h9', position: [-122.340, 47.602], weight: 0.5 },
    { id: 'h10', position: [-122.341, 47.603], weight: 0.6 }
  ], [])

  // === Tab 5: Raster TileLayer State ===
  const [showTileLayer, setShowTileLayer] = useState(true)
  const [tileOpacity, setTileOpacity] = useState(0.6)
  const [tileUrl, setTileUrl] = useState('https://tile.openstreetmap.org/{z}/{x}/{y}.png')

  // Helper to handle fly to location
  const handleLocationChange = (locKey) => {
    const loc = PredefinedLocations[locKey]
    if (loc) {
      setCamera({
        center: loc.center,
        zoom: loc.zoom
      })
      logEvent('navigation', `Przeniesiono do: ${loc.name} [${loc.center.join(', ')}]`)
    }
  }

  // Handler for adding random marker
  const handleAddRandomMarker = () => {
    const randomOffsetLon = (Math.random() - 0.5) * 0.06;
    const randomOffsetLat = (Math.random() - 0.5) * 0.04;
    const newLon = camera.center[0] + randomOffsetLon;
    const newLat = camera.center[1] + randomOffsetLat;
    const newMarker = {
      id: String(Date.now()),
      position: [newLon, newLat],
      title: `Losowy Marker #${markersList.length + 1}`,
      desc: `Dynamicznie wygenerowany marker na pozycji [${newLon.toFixed(4)}, ${newLat.toFixed(4)}].`
    }
    setMarkersList(prev => [...prev, newMarker])
    logEvent('markers', `Dodano marker na pozycji: [${newLon.toFixed(5)}, ${newLat.toFixed(5)}]`)
  }

  const handleClearMarkers = () => {
    setMarkersList([])
    setSelectedMarker(null)
    logEvent('markers', 'Wyczyszczono wszystkie markery')
  }

  return (
    <div className="preview-container">
      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <div>
          <div className="brand-section">
            <div className="logo-glow"></div>
            <span className="brand-title">React Azure Maps</span>
          </div>

          <ul className="nav-links">
            <li>
              <button 
                className={`nav-button ${activeTab === 'default' ? 'active' : ''}`}
                onClick={() => { setActiveTab('default'); setSelectedMarker(null); }}
              >
                <span className="nav-icon">🗺️</span>
                Domyślna mapa
              </button>
            </li>
            <li>
              <button 
                className={`nav-button ${activeTab === 'controls' ? 'active' : ''}`}
                onClick={() => { setActiveTab('controls'); setSelectedMarker(null); }}
              >
                <span className="nav-icon">🎮</span>
                Kontrolki SDK
              </button>
            </li>
            <li>
              <button 
                className={`nav-button ${activeTab === 'markers' ? 'active' : ''}`}
                onClick={() => { setActiveTab('markers'); setSelectedMarker(null); }}
              >
                <span className="nav-icon">📍</span>
                HtmlMarkers i Popups
              </button>
            </li>
            <li>
              <button 
                className={`nav-button ${activeTab === 'layers' ? 'active' : ''}`}
                onClick={() => { setActiveTab('layers'); setSelectedMarker(null); }}
              >
                <span className="nav-icon">🔮</span>
                Klastrowanie i Bąbelki
              </button>
            </li>
            <li>
              <button 
                className={`nav-button ${activeTab === 'advanced' ? 'active' : ''}`}
                onClick={() => { setActiveTab('advanced'); setSelectedMarker(null); }}
              >
                <span className="nav-icon">🏢</span>
                Warstwy 3D / Zaawansowane
              </button>
            </li>
            <li>
              <button 
                className={`nav-button ${activeTab === 'tiles' ? 'active' : ''}`}
                onClick={() => { setActiveTab('tiles'); setSelectedMarker(null); }}
              >
                <span className="nav-icon">🧱</span>
                Kafle (TileLayer)
              </button>
            </li>
            <li>
              <button 
                className={`nav-button ${activeTab === 'events' ? 'active' : ''}`}
                onClick={() => { setActiveTab('events'); setSelectedMarker(null); }}
              >
                <span className="nav-icon">⚡</span>
                Konsola logów
              </button>
            </li>
          </ul>
        </div>

        {/* Branding Footer */}
        <div className="footer">
          <div>Wersja biblioteki: <strong>v2.0.0</strong></div>
          <div>Uwierzytelnianie: <span className="badge">Anonymous</span></div>
          <div><a href="https://github.com/Azure/react-azure-maps" target="_blank" className="footer-link">GitHub Repository</a></div>
        </div>
      </aside>

      {/* Main Panel */}
      <main className="main-content">
        <header className="header">
          <h1>
            {activeTab === 'default' && 'Domyślna mapa i parametry bazowe'}
            {activeTab === 'controls' && 'Test wbudowanych kontrolek Azure Maps SDK'}
            {activeTab === 'markers' && 'HtmlMarkers & Popups (Reaktywne portale)'}
            {activeTab === 'layers' && 'Źródła danych i warstwy Bubble/Symbol'}
            {activeTab === 'advanced' && 'Zaawansowane warstwy (3D, Line, Polygon, Heatmap)'}
            {activeTab === 'tiles' && 'Warstwa kafli zewnętrznych (TileLayer)'}
            {activeTab === 'events' && 'Logi zdarzeń mapy w czasie rzeczywistym'}
          </h1>
          <span className="badge">Microsoft SDK v3</span>
        </header>

        <div className="page-container">
          <div className="playground-grid">
            {/* Map Panel */}
            <div className="map-card">
              <div className="map-wrapper">
                <AzureMapsProvider>
                  <AzureMap 
                    options={mapOptions} 
                    camera={camera} 
                    mapStyle={mapStyle} 
                    traffic={trafficConfig}
                  >
                    {/* Always attach logger to record interactions */}
                    <MapEventLogger onLogEvent={logEvent} />

                    {/* Dynamic Map Controls Manager */}
                    <MapControlsController controlsConfig={activeControls} />

                    {/* Rendering features on Markers Tab */}
                    {activeTab === 'markers' && (
                      <>
                        {markersList.map(m => (
                          <AzureMapHtmlMarker 
                            key={m.id} 
                            options={{ position: m.position }}
                            events={[
                              {
                                eventName: 'click',
                                callback: () => {
                                  setSelectedMarker(m)
                                  logEvent('markers', `Kliknięto marker: ${m.title}`)
                                }
                              }
                            ]}
                          >
                            <div 
                              className="pulse-marker" 
                              style={{ 
                                backgroundColor: markerColor, 
                                borderColor: '#ffffff',
                                animationDuration: `${pulseSpeed}s`
                              }} 
                            />
                          </AzureMapHtmlMarker>
                        ))}

                        <AzureMapPopup 
                          isVisible={!!selectedMarker} 
                          options={{ 
                            position: selectedMarker ? selectedMarker.position : [0, 0],
                            pixelOffset: [0, -12],
                            closeButton: true
                          }}
                          events={[
                            {
                              eventName: 'close',
                              callback: () => setSelectedMarker(null)
                            }
                          ]}
                        >
                          {selectedMarker && (
                            <div className="custom-popup-content">
                              <div className="custom-popup-title">{selectedMarker.title}</div>
                              <div className="custom-popup-desc">{selectedMarker.desc}</div>
                              <button 
                                className="btn btn-secondary" 
                                style={{ marginTop: '8px', padding: '4px 8px', fontSize: '0.72rem', width: '100%' }} 
                                onClick={() => setSelectedMarker(null)}
                              >
                                Zamknij
                              </button>
                            </div>
                          )}
                        </AzureMapPopup>
                      </>
                    )}

                    {/* Rendering features on Layers Tab */}
                    {activeTab === 'layers' && (
                      <DataSource id="layer-datasource" options={layerDataSourceOptions}>
                        {showBubble && (
                          <BubbleLayer options={bubbleLayerOptions} />
                        )}
                        {showSymbol && (
                          <SymbolLayer options={symbolLayerOptions} />
                        )}
                        {layerPoints.map(p => (
                          <AzureMapFeature 
                            key={p.id}
                            type="Point"
                            coordinate={p.position}
                            properties={{ title: p.title }}
                          />
                        ))}
                      </DataSource>
                    )}

                    {/* Advanced Layers tab (Line, Polygon, Extrusion, HeatMap) */}
                    {activeTab === 'advanced' && (
                      <>
                        {/* Line & Polygon Source */}
                        <DataSource id="advanced-geom-source">
                          {showLineLayer && (
                            <LineLayer 
                              options={{
                                strokeColor: lineColor,
                                strokeWidth: lineWidth
                              }}
                            />
                          )}
                          {showPolygonLayer && (
                            <PolygonLayer 
                              options={{
                                fillColor: polygonColor,
                                fillOpacity: polygonOpacity
                              }}
                            />
                          )}
                          <AzureMapFeature 
                            type="LineString"
                            coordinates={routeCoords}
                          />
                          <AzureMapFeature 
                            type="Polygon"
                            coordinates={parkCoords}
                          />
                        </DataSource>

                        {/* Extrusion Source */}
                        {showExtrusionLayer && (
                          <DataSource id="extrusion-source">
                            <PolygonExtrusionLayer 
                              options={{
                                height: extrusionHeight,
                                baseHeight: extrusionBaseHeight,
                                color: extrusionColor,
                                fillOpacity: extrusionOpacity
                              }}
                            />
                            <AzureMapFeature 
                              type="Polygon"
                              coordinates={buildingCoords}
                            />
                          </DataSource>
                        )}

                        {/* Heatmap Source */}
                        {showHeatMapLayer && (
                          <DataSource id="heatmap-source">
                            <HeatMapLayer 
                              options={{
                                radius: heatmapRadius,
                                intensity: heatmapIntensity,
                                opacity: heatmapOpacity
                              }}
                            />
                            {heatPoints.map(h => (
                              <AzureMapFeature 
                                key={h.id}
                                type="Point"
                                coordinate={h.position}
                                properties={{ weight: h.weight }}
                              />
                            ))}
                          </DataSource>
                        )}
                      </>
                    )}

                    {/* Raster TileLayer tab */}
                    {activeTab === 'tiles' && showTileLayer && (
                      <TileLayer 
                        options={{
                          tileUrlTemplate: tileUrl,
                          opacity: tileOpacity
                        }}
                      />
                    )}
                  </AzureMap>
                </AzureMapsProvider>
              </div>
            </div>

            {/* Controls sidebar */}
            <div className="control-panel">
              <div style={{ marginBottom: '10px' }}>
                <h3 className="panel-title">Narzędzia i Kontrolki</h3>
                <p className="panel-desc">Użyj poniższych parametrów, aby przetestować działanie biblioteki.</p>
              </div>

              {/* Cameras & Style configurations (available always) */}
              <div className="control-section">
                <span className="section-label">Styl mapy i Widok</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '8px' }}>
                  <div className="form-group">
                    <label className="form-label">Predefiniowane Widoki</label>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                      <button className="btn btn-secondary" style={{ padding: '6px' }} onClick={() => handleLocationChange('seattle')}>Seattle</button>
                      <button className="btn btn-secondary" style={{ padding: '6px' }} onClick={() => handleLocationChange('warsaw')}>Warszawa</button>
                      <button className="btn btn-secondary" style={{ padding: '6px' }} onClick={() => handleLocationChange('tokyo')}>Tokio</button>
                      <button className="btn btn-secondary" style={{ padding: '6px' }} onClick={() => handleLocationChange('newyork')}>Nowy Jork</button>
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Styl mapy bazowej</label>
                    <select 
                      className="select-input" 
                      value={mapStyle} 
                      onChange={(e) => {
                        setMapStyle(e.target.value)
                        logEvent('style', `Zmieniono styl mapy na: ${e.target.value}`)
                      }}
                    >
                      <option value="grayscale_dark">Grayscale Dark</option>
                      <option value="road">Road</option>
                      <option value="road_shaded_relief">Road Shaded Relief</option>
                      <option value="night">Night</option>
                      <option value="satellite">Satellite</option>
                      <option value="satellite_road_labels">Satellite with Labels</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Natężenie ruchu drogowego</label>
                    <div style={{ display: 'flex', gap: '16px', marginTop: '4px' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.82rem', cursor: 'pointer' }}>
                        <input type="checkbox" checked={showTrafficFlow} onChange={(e) => setShowTrafficFlow(e.target.checked)} />
                        Przepływ
                      </label>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.82rem', cursor: 'pointer' }}>
                        <input type="checkbox" checked={showTrafficIncidents} onChange={(e) => setShowTrafficIncidents(e.target.checked)} />
                        Wydarzenia
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              {/* Tab specific configuration panels */}
              {activeTab === 'default' && (
                <div className="control-section">
                  <span className="section-label">Opis Domyślnej Mapy</span>
                  <p className="panel-desc" style={{ marginTop: '8px' }}>
                    Jest to czysta mapa ładująca się za pomocą uwierzytelniania anonimowego z tokenem pobieranym z Azure Functions.
                  </p>
                  <p className="panel-desc" style={{ marginTop: '8px' }}>
                    Wybierz dowolną zakładkę z menu bocznego, aby przetestować pełen zestaw funkcjonalności biblioteki (HtmlMarkers, klastrowanie, warstwy 3D, klastry kropel, wbudowane kontrolki, kafle rastrowe oraz nasłuchiwanie zdarzeń).
                  </p>
                </div>
              )}

              {activeTab === 'controls' && (
                <div className="control-section">
                  <span className="section-label">Wyświetlane kontrolki SDK</span>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '8px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', cursor: 'pointer' }}>
                      <input type="checkbox" checked={showZoomCtrl} onChange={(e) => setShowZoomCtrl(e.target.checked)} />
                      Zoom Control (Powiększenie)
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', cursor: 'pointer' }}>
                      <input type="checkbox" checked={showPitchCtrl} onChange={(e) => setShowPitchCtrl(e.target.checked)} />
                      Pitch Control (Nachylenie)
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', cursor: 'pointer' }}>
                      <input type="checkbox" checked={showCompassCtrl} onChange={(e) => setShowCompassCtrl(e.target.checked)} />
                      Compass Control (Kompas)
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', cursor: 'pointer' }}>
                      <input type="checkbox" checked={showStyleCtrl} onChange={(e) => setShowStyleCtrl(e.target.checked)} />
                      Style Control (Przełącznik stylów)
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', cursor: 'pointer' }}>
                      <input type="checkbox" checked={showScaleCtrl} onChange={(e) => setShowScaleCtrl(e.target.checked)} />
                      Scale Control (Podziałka liniowa)
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', cursor: 'pointer' }}>
                      <input type="checkbox" checked={showTrafficCtrl} onChange={(e) => setShowTrafficCtrl(e.target.checked)} />
                      Traffic Control (Kontrola ruchu)
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', cursor: 'pointer' }}>
                      <input type="checkbox" checked={showFullscreenCtrl} onChange={(e) => setShowFullscreenCtrl(e.target.checked)} />
                      Fullscreen Control (Pełny ekran)
                    </label>

                    <div className="form-group" style={{ marginTop: '8px' }}>
                      <label className="form-label">Pozycja kontrolek głównych</label>
                      <select className="select-input" value={controlsPosition} onChange={(e) => setControlsPosition(e.target.value)}>
                        <option value="bottom-right">Bottom Right (Prawy Dół)</option>
                        <option value="bottom-left">Bottom Left (Lewy Dół)</option>
                        <option value="top-right">Top Right (Prawa Góra)</option>
                        <option value="top-left">Top Left (Lewa Góra)</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Motyw kontrolek</label>
                      <select className="select-input" value={controlsStyle} onChange={(e) => setControlsStyle(e.target.value)}>
                        <option value="dark">Dark (Ciemny)</option>
                        <option value="light">Light (Jasny)</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'markers' && (
                <div className="control-section">
                  <span className="section-label">Markery i Okienka Popup</span>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '8px' }}>
                    <button className="btn btn-accent" onClick={handleAddRandomMarker}>
                      ➕ Dodaj losowy marker
                    </button>
                    <button className="btn btn-secondary" onClick={handleClearMarkers}>
                      🗑️ Wyczyść markery
                    </button>

                    <div className="form-group">
                      <label className="form-label">Prędkość pulsowania markera: {pulseSpeed}s</label>
                      <input 
                        type="range" 
                        min="0.5" 
                        max="3.0" 
                        step="0.1"
                        value={pulseSpeed} 
                        onChange={(e) => setPulseSpeed(Number(e.target.value))} 
                        style={{ accentColor: 'var(--primary)' }}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Kolor markera</label>
                      <select className="select-input" value={markerColor} onChange={(e) => setMarkerColor(e.target.value)}>
                        <option value="#06b6d4">Cyan (Błękitny)</option>
                        <option value="#a855f7">Purple (Fioletowy)</option>
                        <option value="#ef4444">Red (Czerwony)</option>
                        <option value="#10b981">Green (Zielony)</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'layers' && (
                <div className="control-section">
                  <span className="section-label">Klastrowanie i Bąbelki</span>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '8px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', cursor: 'pointer' }}>
                      <input type="checkbox" checked={showBubble} onChange={(e) => setShowBubble(e.target.checked)} />
                      Włącz BubbleLayer (Kropki)
                    </label>

                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', cursor: 'pointer' }}>
                      <input type="checkbox" checked={showSymbol} onChange={(e) => setShowSymbol(e.target.checked)} />
                      Włącz SymbolLayer (Piny tekstowe)
                    </label>

                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', cursor: 'pointer' }}>
                      <input type="checkbox" checked={cluster} onChange={(e) => setCluster(e.target.checked)} />
                      Klastrowanie (cluster)
                    </label>

                    <div className="form-group">
                      <label className="form-label">Promień Bubble (Wielkość): {bubbleRadius}px</label>
                      <input 
                        type="range" 
                        min="5" 
                        max="30" 
                        value={bubbleRadius} 
                        onChange={(e) => setBubbleRadius(Number(e.target.value))} 
                        style={{ accentColor: 'var(--primary)' }}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Kolor Bubble</label>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <input 
                          type="color" 
                          value={bubbleColor} 
                          onChange={(e) => setBubbleColor(e.target.value)} 
                          style={{ border: 'none', background: 'transparent', width: '40px', height: '36px', cursor: 'pointer' }}
                        />
                        <input type="text" className="input-text" value={bubbleColor} onChange={(e) => setBubbleColor(e.target.value)} />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'advanced' && (
                <div className="control-section">
                  <span className="section-label">Zaawansowane warstwy wizualne</span>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '8px' }}>
                    
                    {/* Line Layer Panel */}
                    <div style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '12px' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', fontWeight: 'bold', cursor: 'pointer', marginBottom: '8px' }}>
                        <input type="checkbox" checked={showLineLayer} onChange={(e) => setShowLineLayer(e.target.checked)} />
                        LineLayer (Trasa - niebieska)
                      </label>
                      {showLineLayer && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', paddingLeft: '20px' }}>
                          <div className="form-group">
                            <label className="form-label">Szerokość linii: {lineWidth}px</label>
                            <input type="range" min="1" max="15" value={lineWidth} onChange={(e) => setLineWidth(Number(e.target.value))} style={{ accentColor: 'var(--primary)' }} />
                          </div>
                          <div className="form-group">
                            <label className="form-label">Kolor linii</label>
                            <input type="text" className="input-text" value={lineColor} onChange={(e) => setLineColor(e.target.value)} />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Polygon Layer Panel */}
                    <div style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '12px' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', fontWeight: 'bold', cursor: 'pointer', marginBottom: '8px' }}>
                        <input type="checkbox" checked={showPolygonLayer} onChange={(e) => setShowPolygonLayer(e.target.checked)} />
                        PolygonLayer (Obszar - zielony)
                      </label>
                      {showPolygonLayer && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', paddingLeft: '20px' }}>
                          <div className="form-group">
                            <label className="form-label">Przezroczystość: {polygonOpacity}</label>
                            <input type="range" min="0.1" max="1.0" step="0.05" value={polygonOpacity} onChange={(e) => setPolygonOpacity(Number(e.target.value))} style={{ accentColor: 'var(--primary)' }} />
                          </div>
                          <div className="form-group">
                            <label className="form-label">Kolor wypełnienia</label>
                            <input type="text" className="input-text" value={polygonColor} onChange={(e) => setPolygonColor(e.target.value)} />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Polygon Extrusion Layer Panel */}
                    <div style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '12px' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', fontWeight: 'bold', cursor: 'pointer', marginBottom: '8px' }}>
                        <input type="checkbox" checked={showExtrusionLayer} onChange={(e) => setShowExtrusionLayer(e.target.checked)} />
                        PolygonExtrusionLayer (Budynek 3D)
                      </label>
                      {showExtrusionLayer && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', paddingLeft: '20px' }}>
                          <div className="form-group">
                            <label className="form-label">Wysokość extrude: {extrusionHeight}m</label>
                            <input type="range" min="10" max="600" step="10" value={extrusionHeight} onChange={(e) => setExtrusionHeight(Number(e.target.value))} style={{ accentColor: 'var(--primary)' }} />
                          </div>
                          <div className="form-group">
                            <label className="form-label">Kolor extrude</label>
                            <input type="text" className="input-text" value={extrusionColor} onChange={(e) => setExtrusionColor(e.target.value)} />
                          </div>
                          <p className="panel-desc" style={{ fontSize: '0.75rem' }}>
                            Przekręć mapę (użyj prawego przycisku myszy / klawisza Ctrl), aby zobaczyć efekt trójwymiarowości budynku.
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Heatmap Layer Panel */}
                    <div>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', fontWeight: 'bold', cursor: 'pointer', marginBottom: '8px' }}>
                        <input type="checkbox" checked={showHeatMapLayer} onChange={(e) => setShowHeatMapLayer(e.target.checked)} />
                        HeatMapLayer (Gęstość - czerwona)
                      </label>
                      {showHeatMapLayer && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', paddingLeft: '20px' }}>
                          <div className="form-group">
                            <label className="form-label">Promień plam: {heatmapRadius}px</label>
                            <input type="range" min="5" max="60" value={heatmapRadius} onChange={(e) => setHeatmapRadius(Number(e.target.value))} style={{ accentColor: 'var(--primary)' }} />
                          </div>
                          <div className="form-group">
                            <label className="form-label">Intensywność mapy ciepła: {heatmapIntensity}</label>
                            <input type="range" min="0.5" max="5.0" step="0.1" value={heatmapIntensity} onChange={(e) => setHeatmapIntensity(Number(e.target.value))} style={{ accentColor: 'var(--primary)' }} />
                          </div>
                        </div>
                      )}
                    </div>

                  </div>
                </div>
              )}

              {activeTab === 'tiles' && (
                <div className="control-section">
                  <span className="section-label">Renderowanie kafli (TileLayer)</span>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '8px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', cursor: 'pointer' }}>
                      <input type="checkbox" checked={showTileLayer} onChange={(e) => setShowTileLayer(e.target.checked)} />
                      Włącz nakładkę TileLayer
                    </label>

                    <div className="form-group">
                      <label className="form-label">Przezroczystość kafli: {tileOpacity}</label>
                      <input 
                        type="range" 
                        min="0.0" 
                        max="1.0" 
                        step="0.05"
                        value={tileOpacity} 
                        onChange={(e) => setTileOpacity(Number(e.target.value))} 
                        style={{ accentColor: 'var(--primary)' }}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Adres URL źródła kafli (Template)</label>
                      <select className="select-input" value={tileUrl} onChange={(e) => setTileUrl(e.target.value)}>
                        <option value="https://tile.openstreetmap.org/{z}/{x}/{y}.png">OpenStreetMap (Satelitarna/Szkic)</option>
                        <option value="https://mesonet.agron.iastate.edu/cache/tile.py/1.0.0/nexrad-n0q-900913/{z}/{x}/{y}.png">Kafle radaru pogodowego (USA NEXRAD)</option>
                      </select>
                    </div>

                    <p className="panel-desc">
                      Komponent &lt;TileLayer&gt; ładuje bezpośrednio rastrowe obrazy kafli z zewnętrznego serwisu i nakłada je na warstwę podstawową mapy.
                    </p>
                  </div>
                </div>
              )}

              {/* Event Logs terminal display (always at bottom) */}
              <div className="control-section" style={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span className="section-label">Dziennik zdarzeń mapy</span>
                  <button 
                    onClick={() => setLogs([{ id: 1, type: 'system', message: 'Wyczyszczono konsolę.', time: new Date().toLocaleTimeString() }])}
                    style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '0.75rem' }}
                  >
                    Wyczyść
                  </button>
                </div>
                <div className="events-console">
                  {logs.map(log => (
                    <div key={log.id} className="log-entry">
                      <span className="log-time">[{log.time}]</span>
                      <span className="log-type">{log.type}</span>
                      <span className="log-msg">{log.message}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

export default DefaultMap

createRoot(document.getElementById('root')).render(<DefaultMap />)
