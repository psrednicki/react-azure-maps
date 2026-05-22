import React, { useState, useEffect, useRef, useMemo, memo } from 'react'
import { createRoot } from 'react-dom/client'
import {
  AzureMap,
  AzureMapsProvider,
  AuthenticationType,
  AzureMapHtmlMarker,
  AzureMapPopup,
  AzureMapDataSourceProvider,
  AzureMapLayerProvider,
  AzureMapFeature,
  useAzureMaps
} from '../dist/react-azure-maps.es5.js'
import 'azure-maps-control/dist/atlas.min.css'
import './react-preview.css'

// Default locations
const BOOKMARKS = {
  Warsaw: { center: [21.0122, 52.2297], zoom: 12 },
  Seattle: { center: [-122.3321, 47.6062], zoom: 11 },
  Tokyo: { center: [139.6917, 35.6895], zoom: 10 }
}

const DashboardContent = ({ authMethod, subscriptionKey, clientId, tokenUrl, onClearKey }) => {
  const { mapRef, isMapReady } = useAzureMaps()

  // Tabs: 'camera' | 'markers' | 'popups' | 'layers' | 'controls'
  const [activeTab, setActiveTab] = useState('camera')
  const [logs, setLogs] = useState([])
  const [controlsKey, setControlsKey] = useState(0)

  // 1. Camera & Style State
  const [center, setCenter] = useState([21.0122, 52.2297]) // [lng, lat]
  const [zoom, setZoom] = useState(12)
  const [pitch, setPitch] = useState(0)
  const [bearing, setBearing] = useState(0)
  const [cameraType, setCameraType] = useState('jumpTo') // 'jumpTo' or 'flyTo'
  const [mapStyle, setMapStyle] = useState('road')
  const [showTraffic, setShowTraffic] = useState(false)
  const [showTrafficIncidents, setShowTrafficIncidents] = useState(false)

  // Interaction Toggles
  const [scrollZoomInteraction, setScrollZoomInteraction] = useState(true)
  const [dragPanInteraction, setDragPanInteraction] = useState(true)
  const [dragRotateInteraction, setDragRotateInteraction] = useState(true)

  // 2. HTML Markers State
  const [markers, setMarkers] = useState([
    {
      id: 'warsaw-marker-1',
      position: [21.0122, 52.2297],
      color: '#3b82f6',
      draggable: true,
      clickCount: 0
    },
    {
      id: 'warsaw-marker-2',
      position: [21.035, 52.235],
      color: '#8b5cf6',
      draggable: true,
      clickCount: 0
    }
  ])
  const [activeMarkerIdForPopup, setActiveMarkerIdForPopup] = useState(null)

  // 3. Popups State
  const [isPopupVisible, setIsPopupVisible] = useState(false)
  const [popupPosition, setPopupPosition] = useState([21.0122, 52.2297])
  const [popupAnchor, setPopupAnchor] = useState('bottom')
  const [popupCloseButton, setPopupCloseButton] = useState(true)

  // 4. Data Sources & Layers State
  const [bubbleColor, setBubbleColor] = useState('#ef4444')
  const [bubbleRadius, setBubbleRadius] = useState(12)
  const [bubbleOpacity, setBubbleOpacity] = useState(0.8)
  const [lineColor, setLineColor] = useState('#3b82f6')
  const [lineWidth, setLineWidth] = useState(4)
  const [polygonColor, setPolygonColor] = useState('#10b981')
  const [polygonOpacity, setPolygonOpacity] = useState(0.4)

  const [pointFeatures, setPointFeatures] = useState([
    { id: 'pt-feat-1', coord: [21.0, 52.24] },
    { id: 'pt-feat-2', coord: [21.05, 52.22] }
  ])

  // 5. Controls State
  const [hasZoom, setHasZoom] = useState(true)
  const [hasPitch, setHasPitch] = useState(true)
  const [hasCompass, setHasCompass] = useState(true)
  const [hasStyle, setHasStyle] = useState(true)
  const [hasTraffic, setHasTraffic] = useState(true)
  const [controlPosition, setControlPosition] = useState('bottom-right')

  // Log management helper
  const addLog = (type, msg) => {
    setLogs((prev) => [
      {
        id: Date.now() + Math.random().toString(),
        time: new Date().toLocaleTimeString(),
        type,
        msg
      },
      ...prev.slice(0, 99)
    ])
  }

  // Ref-based log callbacks to prevent stale state references in map events
  const addLogRef = useRef(addLog)
  addLogRef.current = addLog

  const setCenterRef = useRef(setCenter)
  setCenterRef.current = setCenter
  const setZoomRef = useRef(setZoom)
  setZoomRef.current = setZoom
  const setPitchRef = useRef(setPitch)
  setPitchRef.current = setPitch
  const setBearingRef = useRef(setBearing)
  setBearingRef.current = setBearing
  const setPopupPositionRef = useRef(setPopupPosition)
  setPopupPositionRef.current = setPopupPosition

  // Map settings
  const mapOptions = useMemo(() => {
    if (authMethod === 'anonymous') {
      return {
        authOptions: {
          authType: AuthenticationType.anonymous,
          clientId,
          getToken: (resolve, reject) => {
            fetch(tokenUrl, { cache: 'no-store' })
              .then(async (r) => {
                if (!r.ok) {
                  throw new Error(`Token fetch failed: ${r.status} ${r.statusText}`)
                }
                const ct = r.headers.get('content-type') || ''
                if (ct.includes('application/json')) {
                  const j = await r.json()
                  const candidate =
                    j.access_token ||
                    j.accessToken ||
                    j.token ||
                    (j.result && j.result.access_token) ||
                    (j.token && j.token.access_token)
                  if (!candidate || typeof candidate !== 'string') {
                    throw new Error('Token response JSON missing access_token')
                  }
                  return candidate
                } else {
                  const t = await r.text()
                  const s = t.trim().replace(/^\"|\"$/g, '')
                  if (!s) throw new Error('Empty token body')
                  return s
                }
              })
              .then((token) => {
                let isDev = false
                try {
                  if (
                    typeof process !== 'undefined' &&
                    process.env &&
                    process.env.NODE_ENV !== 'production'
                  ) {
                    isDev = true
                  } else {
                    const metaEnv = new Function('return import.meta.env')()
                    if (metaEnv && metaEnv.DEV) {
                      isDev = true
                    }
                  }
                } catch (e) {}
                resolve(token)
              })
              .catch((err) => {
                console.error('Azure Maps token error', err)
                reject(err)
              })
          }
        }
      }
    }

    return {
      authOptions: {
        authType: AuthenticationType.subscriptionKey,
        subscriptionKey
      }
    }
  }, [authMethod, subscriptionKey, clientId, tokenUrl])

  const cameraOptions = useMemo(
    () => ({
      center,
      zoom,
      pitch,
      bearing,
      type: cameraType,
      duration: cameraType === 'flyTo' ? 1500 : 0
    }),
    [center, zoom, pitch, bearing, cameraType]
  )

  const styleOptions = useMemo(
    () => ({
      style: mapStyle
    }),
    [mapStyle]
  )

  const trafficOptions = useMemo(
    () => ({
      flow: showTraffic ? 'relative' : 'none',
      incidents: showTrafficIncidents
    }),
    [showTraffic, showTrafficIncidents]
  )

  const userInteraction = useMemo(
    () => ({
      scrollZoomInteraction,
      dragPanInteraction,
      dragRotateInteraction
    }),
    [scrollZoomInteraction, dragPanInteraction, dragRotateInteraction]
  )

  const mapControls = useMemo(() => {
    const list = []
    if (hasZoom) list.push({ controlName: 'ZoomControl', options: { position: controlPosition } })
    if (hasPitch) list.push({ controlName: 'PitchControl', options: { position: controlPosition } })
    if (hasCompass)
      list.push({ controlName: 'CompassControl', options: { position: controlPosition } })
    if (hasStyle) list.push({ controlName: 'StyleControl', options: { position: controlPosition } })
    if (hasTraffic)
      list.push({ controlName: 'TrafficControl', options: { position: controlPosition } })
    return list
  }, [hasZoom, hasPitch, hasCompass, hasStyle, hasTraffic, controlPosition])

  // Map Event Bindings
  const mapEvents = useMemo(
    () => ({
      ready: () => addLogRef.current('success', 'Map fully loaded and ready!'),
      click: (e) => {
        if (e.position) {
          addLogRef.current(
            'event',
            `Map Clicked: Lng ${e.position[0].toFixed(4)}, Lat ${e.position[1].toFixed(4)}`
          )
          setPopupPositionRef.current(e.position)
        }
      },
      movestart: () => addLogRef.current('info', 'Camera started moving'),
      moveend: () => {
        addLogRef.current('info', 'Camera stopped moving')
        if (mapRef) {
          const cam = mapRef.getCamera()
          if (cam.center) setCenterRef.current(cam.center)
          if (cam.zoom !== undefined) setZoomRef.current(cam.zoom)
          if (cam.pitch !== undefined) setPitchRef.current(cam.pitch)
          if (cam.bearing !== undefined) setBearingRef.current(cam.bearing)
        }
      }
    }),
    [mapRef]
  )

  // Bookmarking flyTo
  const applyBookmark = (city) => {
    const bookmark = BOOKMARKS[city]
    if (bookmark) {
      addLog('info', `Flying to ${city}...`)
      setCameraType('flyTo')
      setCenter(bookmark.center)
      setZoom(bookmark.zoom)
      // reset back to jumpTo after delay so sliders are fast
      setTimeout(() => setCameraType('jumpTo'), 1600)
    }
  }

  // HTML Marker handlers
  const addMarkerAtCenter = () => {
    if (mapRef) {
      const currentCenter = mapRef.getCamera().center
      const id = `marker-${Date.now()}`
      const colors = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6']
      const randomColor = colors[Math.floor(Math.random() * colors.length)]
      setMarkers((prev) => [
        ...prev,
        { id, position: currentCenter, color: randomColor, draggable: true, clickCount: 0 }
      ])
      addLog(
        'success',
        `Added marker at [${currentCenter[0].toFixed(4)}, ${currentCenter[1].toFixed(4)}]`
      )
    }
  }

  const clearAllMarkers = () => {
    setMarkers([])
    setActiveMarkerIdForPopup(null)
    addLog('info', 'All markers removed')
  }

  const incrementMarkerClick = (markerId) => {
    setMarkers((prev) =>
      prev.map((m) => {
        if (m.id === markerId) {
          addLog('event', `Marker ${markerId} interactive click count: ${m.clickCount + 1}`)
          return { ...m, clickCount: m.clickCount + 1 }
        }
        return m
      })
    )
  }

  // Data Source Point handlers
  const addPointAtCenter = () => {
    if (mapRef) {
      const currentCenter = mapRef.getCamera().center
      const newPt = {
        id: `pt-${Date.now()}`,
        coord: [
          currentCenter[0] + (Math.random() - 0.5) * 0.02,
          currentCenter[1] + (Math.random() - 0.5) * 0.02
        ]
      }
      setPointFeatures((prev) => [...prev, newPt])
      addLog(
        'success',
        `Added point feature at [${newPt.coord[0].toFixed(4)}, ${newPt.coord[1].toFixed(4)}]`
      )
    }
  }

  const clearPointFeatures = () => {
    setPointFeatures([])
    addLog('info', 'Cleared all points from data source')
  }

  return (
    <div className="dashboard">
      {/* Header */}
      <header className="header">
        <div className="header-title">
          <h1>React Azure Maps</h1>
          <span className="tag">Developer Playground</span>
        </div>
        <div className="auth-panel">
          <span>Auth: {authMethod === 'anonymous' ? 'Anonymous Token' : 'Subscription Key'}</span>
          <button
            className="btn btn-danger"
            style={{ padding: '4px 10px', fontSize: '0.75rem' }}
            onClick={onClearKey}
          >
            Change Auth / Key
          </button>
        </div>
      </header>

      {/* Main Panel split */}
      <main className="main-content">
        {/* Sidebar Controls */}
        <aside className="sidebar">
          {/* Tab Selection */}
          <nav className="tab-nav">
            <button
              className={`tab-button ${activeTab === 'camera' ? 'active' : ''}`}
              onClick={() => setActiveTab('camera')}
            >
              Camera & Style
            </button>
            <button
              className={`tab-button ${activeTab === 'markers' ? 'active' : ''}`}
              onClick={() => setActiveTab('markers')}
            >
              Markers
            </button>
            <button
              className={`tab-button ${activeTab === 'popups' ? 'active' : ''}`}
              onClick={() => setActiveTab('popups')}
            >
              Popups
            </button>
            <button
              className={`tab-button ${activeTab === 'layers' ? 'active' : ''}`}
              onClick={() => setActiveTab('layers')}
            >
              Data & Layers
            </button>
            <button
              className={`tab-button ${activeTab === 'controls' ? 'active' : ''}`}
              onClick={() => setActiveTab('controls')}
            >
              Controls
            </button>
          </nav>

          {/* Tab Details */}
          <div className="tab-content">
            {activeTab === 'camera' && (
              <>
                <div className="form-group">
                  <span className="form-label">Bookmarks</span>
                  <div className="btn-group">
                    <button className="btn" onClick={() => applyBookmark('Warsaw')}>
                      Warsaw
                    </button>
                    <button className="btn" onClick={() => applyBookmark('Seattle')}>
                      Seattle
                    </button>
                    <button className="btn" onClick={() => applyBookmark('Tokyo')}>
                      Tokyo
                    </button>
                  </div>
                </div>

                <div className="control-card">
                  <span className="section-title">Camera Position</span>
                  <div className="form-group">
                    <label className="form-label">Longitude</label>
                    <input
                      type="number"
                      step="0.0001"
                      className="form-control"
                      value={center[0]}
                      onChange={(e) => {
                        setCameraType('jumpTo')
                        setCenter([parseFloat(e.target.value) || 0, center[1]])
                      }}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Latitude</label>
                    <input
                      type="number"
                      step="0.0001"
                      className="form-control"
                      value={center[1]}
                      onChange={(e) => {
                        setCameraType('jumpTo')
                        setCenter([center[0], parseFloat(e.target.value) || 0])
                      }}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Zoom ({zoom.toFixed(1)})</label>
                    <div className="range-slider">
                      <input
                        type="range"
                        min="1"
                        max="20"
                        step="0.1"
                        value={zoom}
                        onChange={(e) => {
                          setCameraType('jumpTo')
                          setZoom(parseFloat(e.target.value))
                        }}
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Pitch ({pitch}°)</label>
                    <div className="range-slider">
                      <input
                        type="range"
                        min="0"
                        max="80"
                        step="1"
                        value={pitch}
                        onChange={(e) => {
                          setCameraType('jumpTo')
                          setPitch(parseInt(e.target.value))
                        }}
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Bearing ({bearing}°)</label>
                    <div className="range-slider">
                      <input
                        type="range"
                        min="0"
                        max="360"
                        step="1"
                        value={bearing}
                        onChange={(e) => {
                          setCameraType('jumpTo')
                          setBearing(parseInt(e.target.value))
                        }}
                      />
                    </div>
                  </div>
                </div>

                <div className="control-card">
                  <span className="section-title">Map Style</span>
                  <div className="form-group">
                    <select
                      className="form-control"
                      value={mapStyle}
                      onChange={(e) => setMapStyle(e.target.value)}
                    >
                      <option value="road">Road</option>
                      <option value="road_shaded_relief">Road Shaded Relief</option>
                      <option value="satellite">Satellite</option>
                      <option value="satellite_road_labels">Satellite with Labels</option>
                      <option value="grayscale_dark">Grayscale Dark</option>
                      <option value="grayscale_light">Grayscale Light</option>
                      <option value="night">Night Mode</option>
                      <option value="terrain">Terrain</option>
                    </select>
                  </div>
                </div>

                <div className="control-card">
                  <span className="section-title">Traffic Overlay</span>
                  <div className="form-group row">
                    <label className="form-label">Show Flow</label>
                    <label className="switch">
                      <input
                        type="checkbox"
                        checked={showTraffic}
                        onChange={(e) => setShowTraffic(e.target.checked)}
                      />
                      <span className="slider"></span>
                    </label>
                  </div>
                  <div className="form-group row">
                    <label className="form-label">Show Incidents</label>
                    <label className="switch">
                      <input
                        type="checkbox"
                        checked={showTrafficIncidents}
                        onChange={(e) => setShowTrafficIncidents(e.target.checked)}
                      />
                      <span className="slider"></span>
                    </label>
                  </div>
                </div>

                <div className="control-card">
                  <span className="section-title">Interactions</span>
                  <div className="form-group row">
                    <label className="form-label">Scroll Zoom</label>
                    <label className="switch">
                      <input
                        type="checkbox"
                        checked={scrollZoomInteraction}
                        onChange={(e) => setScrollZoomInteraction(e.target.checked)}
                      />
                      <span className="slider"></span>
                    </label>
                  </div>
                  <div className="form-group row">
                    <label className="form-label">Drag Pan</label>
                    <label className="switch">
                      <input
                        type="checkbox"
                        checked={dragPanInteraction}
                        onChange={(e) => setDragPanInteraction(e.target.checked)}
                      />
                      <span className="slider"></span>
                    </label>
                  </div>
                  <div className="form-group row">
                    <label className="form-label">Drag Rotate</label>
                    <label className="switch">
                      <input
                        type="checkbox"
                        checked={dragRotateInteraction}
                        onChange={(e) => setDragRotateInteraction(e.target.checked)}
                      />
                      <span className="slider"></span>
                    </label>
                  </div>
                </div>
              </>
            )}

            {activeTab === 'markers' && (
              <>
                <div className="form-group">
                  <span className="form-label">Actions</span>
                  <div className="btn-group">
                    <button className="btn btn-primary" onClick={addMarkerAtCenter}>
                      Add at Map Center
                    </button>
                    <button className="btn btn-danger" onClick={clearAllMarkers}>
                      Clear All
                    </button>
                  </div>
                </div>

                <div className="control-card">
                  <span className="section-title">Active Markers ({markers.length})</span>
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '10px',
                      maxHeight: '350px',
                      overflowY: 'auto'
                    }}
                  >
                    {markers.length === 0 ? (
                      <span
                        className="form-label"
                        style={{ fontStyle: 'italic', textAlign: 'center', padding: '12px' }}
                      >
                        No markers added. Click above to add some!
                      </span>
                    ) : (
                      markers.map((m) => (
                        <div
                          key={m.id}
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '8px',
                            padding: '10px',
                            backgroundColor: 'rgba(255,255,255,0.03)',
                            borderRadius: '6px',
                            border: '1px solid var(--border-color)'
                          }}
                        >
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center'
                            }}
                          >
                            <span
                              className="form-label"
                              style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem' }}
                            >
                              {m.id.substring(0, 15)}
                            </span>
                            <button
                              className="btn btn-danger"
                              style={{ padding: '2px 8px', fontSize: '0.7rem' }}
                              onClick={() => {
                                setMarkers((prev) => prev.filter((item) => item.id !== m.id))
                                if (activeMarkerIdForPopup === m.id) setActiveMarkerIdForPopup(null)
                              }}
                            >
                              Delete
                            </button>
                          </div>
                          <div
                            style={{
                              display: 'flex',
                              gap: '8px',
                              alignItems: 'center',
                              justifyContent: 'space-between'
                            }}
                          >
                            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                              <label className="form-label">Color:</label>
                              <input
                                type="color"
                                value={m.color}
                                style={{
                                  width: '28px',
                                  height: '20px',
                                  border: 'none',
                                  cursor: 'pointer',
                                  background: 'transparent'
                                }}
                                onChange={(e) => {
                                  const val = e.target.value
                                  setMarkers((prev) =>
                                    prev.map((item) =>
                                      item.id === m.id ? { ...item, color: val } : item
                                    )
                                  )
                                }}
                              />
                            </div>
                            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                              <label className="form-label">Draggable:</label>
                              <label className="switch">
                                <input
                                  type="checkbox"
                                  checked={m.draggable}
                                  onChange={(e) => {
                                    const val = e.target.checked
                                    setMarkers((prev) =>
                                      prev.map((item) =>
                                        item.id === m.id ? { ...item, draggable: val } : item
                                      )
                                    )
                                  }}
                                />
                                <span className="slider"></span>
                              </label>
                            </div>
                          </div>
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              fontSize: '0.75rem',
                              color: 'var(--text-muted)'
                            }}
                          >
                            <span>
                              Pos: {m.position[0].toFixed(3)}, {m.position[1].toFixed(3)}
                            </span>
                            <span>Clicks: {m.clickCount}</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </>
            )}

            {activeTab === 'popups' && (
              <>
                <div className="control-card">
                  <span className="section-title">Popup Control</span>
                  <div className="form-group row">
                    <label className="form-label">Render Popup</label>
                    <label className="switch">
                      <input
                        type="checkbox"
                        checked={isPopupVisible}
                        onChange={(e) => setIsPopupVisible(e.target.checked)}
                      />
                      <span className="slider"></span>
                    </label>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Anchor position</label>
                    <select
                      className="form-control"
                      value={popupAnchor}
                      onChange={(e) => setPopupAnchor(e.target.value)}
                    >
                      <option value="top">Top</option>
                      <option value="bottom">Bottom</option>
                      <option value="left">Left</option>
                      <option value="right">Right</option>
                      <option value="center">Center</option>
                      <option value="top-left">Top-Left</option>
                      <option value="top-right">Top-Right</option>
                    </select>
                  </div>
                  <div className="form-group row">
                    <label className="form-label">Close Button</label>
                    <label className="switch">
                      <input
                        type="checkbox"
                        checked={popupCloseButton}
                        onChange={(e) => setPopupCloseButton(e.target.checked)}
                      />
                      <span className="slider"></span>
                    </label>
                  </div>
                  <div className="form-group">
                    <button
                      className="btn btn-primary"
                      onClick={() => {
                        if (mapRef) {
                          const currentCenter = mapRef.getCamera().center
                          setPopupPosition(currentCenter)
                          setIsPopupVisible(true)
                          addLog('info', 'Moved popup to map center')
                        }
                      }}
                    >
                      Move to Map Center
                    </button>
                  </div>
                </div>

                <div className="control-card">
                  <span className="section-title">Popup Info</span>
                  <div
                    style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: '1.4' }}
                  >
                    <p>
                      <strong>Position:</strong> {popupPosition[0].toFixed(5)},{' '}
                      {popupPosition[1].toFixed(5)}
                    </p>
                    <p style={{ marginTop: '8px', fontStyle: 'italic' }}>
                      Tip: Click anywhere on the map to automatically position and open this popup.
                    </p>
                  </div>
                </div>
              </>
            )}

            {activeTab === 'layers' && (
              <>
                <div className="form-group">
                  <span className="form-label">Points Data Source</span>
                  <div className="btn-group">
                    <button className="btn btn-primary" onClick={addPointAtCenter}>
                      Add Random Point
                    </button>
                    <button className="btn btn-danger" onClick={clearPointFeatures}>
                      Clear Points
                    </button>
                  </div>
                </div>

                <div className="control-card">
                  <span className="section-title">Points Layer Style (Bubble)</span>
                  <div className="form-group row">
                    <label className="form-label">Color</label>
                    <input
                      type="color"
                      value={bubbleColor}
                      onChange={(e) => setBubbleColor(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Radius ({bubbleRadius}px)</label>
                    <div className="range-slider">
                      <input
                        type="range"
                        min="5"
                        max="30"
                        step="1"
                        value={bubbleRadius}
                        onChange={(e) => setBubbleRadius(parseInt(e.target.value))}
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Opacity ({bubbleOpacity})</label>
                    <div className="range-slider">
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.1"
                        value={bubbleOpacity}
                        onChange={(e) => setBubbleOpacity(parseFloat(e.target.value))}
                      />
                    </div>
                  </div>
                </div>

                <div className="control-card">
                  <span className="section-title">Line Layer Style</span>
                  <div className="form-group row">
                    <label className="form-label">Stroke Color</label>
                    <input
                      type="color"
                      value={lineColor}
                      onChange={(e) => setLineColor(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Width ({lineWidth}px)</label>
                    <div className="range-slider">
                      <input
                        type="range"
                        min="1"
                        max="12"
                        step="1"
                        value={lineWidth}
                        onChange={(e) => setLineWidth(parseInt(e.target.value))}
                      />
                    </div>
                  </div>
                </div>

                <div className="control-card">
                  <span className="section-title">Polygon Layer Style</span>
                  <div className="form-group row">
                    <label className="form-label">Fill Color</label>
                    <input
                      type="color"
                      value={polygonColor}
                      onChange={(e) => setPolygonColor(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Opacity ({polygonOpacity})</label>
                    <div className="range-slider">
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.1"
                        value={polygonOpacity}
                        onChange={(e) => setPolygonOpacity(parseFloat(e.target.value))}
                      />
                    </div>
                  </div>
                </div>
              </>
            )}

            {activeTab === 'controls' && (
              <>
                <div className="control-card">
                  <span className="section-title">Toggle Controls</span>
                  <div className="form-group row">
                    <label className="form-label">Zoom Control</label>
                    <label className="switch">
                      <input
                        type="checkbox"
                        checked={hasZoom}
                        onChange={(e) => {
                          setHasZoom(e.target.checked)
                          setControlsKey((k) => k + 1)
                        }}
                      />
                      <span className="slider"></span>
                    </label>
                  </div>
                  <div className="form-group row">
                    <label className="form-label">Pitch Control</label>
                    <label className="switch">
                      <input
                        type="checkbox"
                        checked={hasPitch}
                        onChange={(e) => {
                          setHasPitch(e.target.checked)
                          setControlsKey((k) => k + 1)
                        }}
                      />
                      <span className="slider"></span>
                    </label>
                  </div>
                  <div className="form-group row">
                    <label className="form-label">Compass Control</label>
                    <label className="switch">
                      <input
                        type="checkbox"
                        checked={hasCompass}
                        onChange={(e) => {
                          setHasCompass(e.target.checked)
                          setControlsKey((k) => k + 1)
                        }}
                      />
                      <span className="slider"></span>
                    </label>
                  </div>
                  <div className="form-group row">
                    <label className="form-label">Style Control</label>
                    <label className="switch">
                      <input
                        type="checkbox"
                        checked={hasStyle}
                        onChange={(e) => {
                          setHasStyle(e.target.checked)
                          setControlsKey((k) => k + 1)
                        }}
                      />
                      <span className="slider"></span>
                    </label>
                  </div>
                  <div className="form-group row">
                    <label className="form-label">Traffic Control</label>
                    <label className="switch">
                      <input
                        type="checkbox"
                        checked={hasTraffic}
                        onChange={(e) => {
                          setHasTraffic(e.target.checked)
                          setControlsKey((k) => k + 1)
                        }}
                      />
                      <span className="slider"></span>
                    </label>
                  </div>
                </div>

                <div className="control-card">
                  <span className="section-title">Layout & Position</span>
                  <div className="form-group">
                    <label className="form-label">Control Position</label>
                    <select
                      className="form-control"
                      value={controlPosition}
                      onChange={(e) => {
                        setControlPosition(e.target.value)
                        setControlsKey((k) => k + 1)
                      }}
                    >
                      <option value="top-left">Top Left</option>
                      <option value="top-right">Top Right</option>
                      <option value="bottom-left">Bottom Left</option>
                      <option value="bottom-right">Bottom Right</option>
                      <option value="non-fixed">Non-Fixed</option>
                    </select>
                  </div>
                </div>
              </>
            )}
          </div>
        </aside>

        {/* Map Viewport & Logs */}
        <section className="map-container-wrapper">
          <div className="map-viewport">
            <AzureMap
              key={
                authMethod +
                '-' +
                (authMethod === 'anonymous' ? clientId + '-' + tokenUrl : subscriptionKey) +
                '-' +
                controlsKey
              }
              options={mapOptions}
              cameraOptions={cameraOptions}
              styleOptions={styleOptions}
              trafficOptions={trafficOptions}
              userInteraction={userInteraction}
              controls={mapControls}
              events={mapEvents}
            >
              {isMapReady && (
                <>
                  {/* HTML Markers */}
                  {markers.map((m) => (
                    <AzureMapHtmlMarker
                      key={m.id}
                      id={m.id}
                      isPopupVisible={activeMarkerIdForPopup === m.id}
                      options={{
                        position: m.position,
                        draggable: m.draggable,
                        color: m.color
                      }}
                      events={[
                        {
                          eventName: 'click',
                          callback: () => {
                            addLog('event', `HTML Marker ${m.id} Clicked`)
                            incrementMarkerClick(m.id)
                            setActiveMarkerIdForPopup(activeMarkerIdForPopup === m.id ? null : m.id)
                          }
                        },
                        {
                          eventName: 'dragend',
                          callback: (e) => {
                            const newPos = e.target.getOptions().position
                            addLog(
                              'event',
                              `HTML Marker ${m.id} dragged to [${newPos[0].toFixed(
                                5
                              )}, ${newPos[1].toFixed(5)}]`
                            )
                            setMarkers((prev) =>
                              prev.map((item) =>
                                item.id === m.id ? { ...item, position: newPos } : item
                              )
                            )
                          }
                        }
                      ]}
                      markerContent={
                        <div className="custom-html-marker" style={{ backgroundColor: m.color }}>
                          📍
                          <span
                            style={{
                              fontSize: '0.6rem',
                              position: 'absolute',
                              top: '-10px',
                              right: '-10px',
                              background: 'white',
                              color: 'black',
                              borderRadius: '50%',
                              width: '16px',
                              height: '16px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: 'bold',
                              border: '1px solid black'
                            }}
                          >
                            {m.clickCount}
                          </span>
                        </div>
                      }
                    />
                  ))}

                  {/* Standalone Interactive Popup */}
                  <AzureMapPopup
                    isVisible={isPopupVisible}
                    options={{
                      position: popupPosition,
                      anchor: popupAnchor,
                      closeButton: popupCloseButton,
                      pixelOffset: [0, -20]
                    }}
                    events={[
                      {
                        eventName: 'close',
                        callback: () => {
                          addLog('event', 'Popup Closed')
                          setIsPopupVisible(false)
                        }
                      },
                      {
                        eventName: 'open',
                        callback: () => {
                          addLog('event', 'Popup Opened')
                        }
                      }
                    ]}
                    popupContent={
                      <div className="custom-popup-content">
                        <h3>Map Interactive Popup</h3>
                        <p>Lng: {popupPosition[0].toFixed(5)}</p>
                        <p>Lat: {popupPosition[1].toFixed(5)}</p>
                        <div style={{ marginTop: '6px', fontSize: '0.75rem', color: '#475569' }}>
                          Rendered using standard React children!
                        </div>
                      </div>
                    }
                  />

                  {/* Data Sources and styling Layers */}
                  <AzureMapDataSourceProvider id="playground-datasource">
                    {/* Style Layers mapped to this source */}
                    <AzureMapLayerProvider
                      id="playground-bubble-layer"
                      type="BubbleLayer"
                      options={{
                        color: bubbleColor,
                        radius: bubbleRadius,
                        opacity: bubbleOpacity,
                        strokeColor: '#ffffff',
                        strokeWidth: 2
                      }}
                    />
                    <AzureMapLayerProvider
                      id="playground-line-layer"
                      type="LineLayer"
                      options={{
                        strokeColor: lineColor,
                        strokeWidth: lineWidth
                      }}
                    />
                    <AzureMapLayerProvider
                      id="playground-polygon-layer"
                      type="PolygonLayer"
                      options={{
                        fillColor: polygonColor,
                        fillOpacity: polygonOpacity
                      }}
                    />

                    {/* Features (Points) */}
                    {pointFeatures.map((pt) => (
                      <AzureMapFeature key={pt.id} id={pt.id} type="Point" coordinate={pt.coord} />
                    ))}

                    {/* Static LineString Connecting Warsaw points */}
                    <AzureMapFeature
                      id="polygon-connector-line"
                      type="LineString"
                      coordinates={[
                        [21.0122, 52.2297],
                        [21.035, 52.235],
                        [21.05, 52.22]
                      ]}
                    />

                    {/* Static Polygon in Warsaw area */}
                    <AzureMapFeature
                      id="warsaw-region-poly"
                      type="Polygon"
                      coordinates={[
                        [
                          [20.98, 52.21],
                          [21.0, 52.2],
                          [21.02, 52.2],
                          [21.01, 52.22],
                          [20.98, 52.21] // Close loop
                        ]
                      ]}
                    />
                  </AzureMapDataSourceProvider>
                </>
              )}
            </AzureMap>
          </div>

          {/* Console Log Footer */}
          <div className="console-panel">
            <div className="console-header">
              <span>Event Logs / Console</span>
              <button
                className="btn"
                style={{ padding: '2px 8px', fontSize: '0.7rem' }}
                onClick={() => setLogs([])}
              >
                Clear Console
              </button>
            </div>
            <div className="console-logs">
              {logs.length === 0 ? (
                <div style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>
                  Console empty. Pan the map, click, or drag markers to log events...
                </div>
              ) : (
                logs.map((l) => (
                  <div key={l.id} className="console-log-line">
                    <span className="console-log-time">[{l.time}]</span>
                    <span className={`console-log-type ${l.type}`}>{l.type}</span>
                    <span className="console-log-msg">{l.msg}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}

const SetupScreen = ({ onSetAuth }) => {
  const [authMethod, setAuthMethod] = useState('subscriptionKey')
  const [subscriptionKey, setSubscriptionKey] = useState('')
  const [clientId, setClientId] = useState('')
  const [tokenUrl, setTokenUrl] = useState('')

  // Load defaults from environment variables if present
  useEffect(() => {
    const getEnv = (key) => {
      if (typeof process !== 'undefined' && process.env && process.env[key]) {
        return process.env[key]
      }
      try {
        const metaEnv = new Function('return import.meta.env')()
        if (metaEnv && metaEnv[key]) {
          return metaEnv[key]
        }
      } catch (e) {}
      return ''
    }

    const envSubKey =
      getEnv('VITE_AZURE_MAPS_SUB_KEY') || getEnv('VITE_AZURE_MAPS_SUBSCRIPTION_KEY')
    const envClientId = getEnv('VITE_AZURE_MAPS_CLIENT_ID')
    const envTokenUrl = getEnv('VITE_AZURE_MAPS_TOKEN_URL')

    if (envSubKey) setSubscriptionKey(envSubKey)
    if (envClientId) setClientId(envClientId)
    if (envTokenUrl) setTokenUrl(envTokenUrl)
  }, [])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (authMethod === 'subscriptionKey') {
      if (subscriptionKey.trim()) {
        onSetAuth({
          authMethod: 'subscriptionKey',
          subscriptionKey: subscriptionKey.trim(),
          clientId: '',
          tokenUrl: ''
        })
      }
    } else {
      if (clientId.trim() && tokenUrl.trim()) {
        onSetAuth({
          authMethod: 'anonymous',
          subscriptionKey: '',
          clientId: clientId.trim(),
          tokenUrl: tokenUrl.trim()
        })
      }
    }
  }

  return (
    <div className="setup-screen">
      <div className="setup-card" style={{ maxWidth: '520px', width: '100%' }}>
        <h2>Azure Maps API Setup</h2>
        <p>Choose an authentication method to load the map.</p>

        {/* Tab selection inside card */}
        <div
          style={{
            display: 'flex',
            gap: '8px',
            marginBottom: '16px',
            borderBottom: '1px solid var(--border-color)',
            paddingBottom: '12px'
          }}
        >
          <button
            type="button"
            className={`btn ${authMethod === 'subscriptionKey' ? 'btn-primary' : ''}`}
            style={{ flex: 1 }}
            onClick={() => setAuthMethod('subscriptionKey')}
          >
            Subscription Key
          </button>
          <button
            type="button"
            className={`btn ${authMethod === 'anonymous' ? 'btn-primary' : ''}`}
            style={{ flex: 1 }}
            onClick={() => setAuthMethod('anonymous')}
          >
            Anonymous Token
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}
        >
          {authMethod === 'subscriptionKey' ? (
            <div className="form-group">
              <label className="form-label" style={{ textAlign: 'left' }}>
                Subscription Key
              </label>
              <input
                type="password"
                className="auth-input"
                style={{ width: '100%', fontSize: '0.9rem', padding: '10px' }}
                placeholder="Enter subscription key (or VITE_AZURE_MAPS_SUB_KEY)..."
                value={subscriptionKey}
                onChange={(e) => setSubscriptionKey(e.target.value)}
                required
              />
            </div>
          ) : (
            <>
              <div className="form-group">
                <label className="form-label" style={{ textAlign: 'left' }}>
                  Client ID
                </label>
                <input
                  type="text"
                  className="auth-input"
                  style={{ width: '100%', fontSize: '0.9rem', padding: '10px' }}
                  placeholder="Enter Client ID (or VITE_AZURE_MAPS_CLIENT_ID)..."
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" style={{ textAlign: 'left' }}>
                  Token Service URL
                </label>
                <input
                  type="url"
                  className="auth-input"
                  style={{ width: '100%', fontSize: '0.9rem', padding: '10px' }}
                  placeholder="https://example.com/api/token (or VITE_AZURE_MAPS_TOKEN_URL)..."
                  value={tokenUrl}
                  onChange={(e) => setTokenUrl(e.target.value)}
                  required
                />
              </div>
            </>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', padding: '10px', marginTop: '8px' }}
          >
            Get Started
          </button>
        </form>
        <p style={{ fontSize: '0.75rem', marginTop: '8px' }}>
          Your credentials are saved locally in your browser's <code>localStorage</code> and are
          loaded automatically if environment variables are set.
        </p>
      </div>
    </div>
  )
}

const DefaultMap = () => {
  const getEnv = (key) => {
    if (typeof process !== 'undefined' && process.env && process.env[key]) {
      return process.env[key]
    }
    try {
      const metaEnv = new Function('return import.meta.env')()
      if (metaEnv && metaEnv[key]) {
        return metaEnv[key]
      }
    } catch (e) {}
    return ''
  }

  const [authMethod, setAuthMethod] = useState(
    localStorage.getItem('azure_maps_auth_method') || 'subscriptionKey'
  )
  const [subscriptionKey, setSubscriptionKey] = useState(
    localStorage.getItem('azure_maps_sub_key') ||
      getEnv('VITE_AZURE_MAPS_SUB_KEY') ||
      getEnv('VITE_AZURE_MAPS_SUBSCRIPTION_KEY') ||
      ''
  )
  const [clientId, setClientId] = useState(
    localStorage.getItem('azure_maps_client_id') || getEnv('VITE_AZURE_MAPS_CLIENT_ID') || ''
  )
  const [tokenUrl, setTokenUrl] = useState(
    localStorage.getItem('azure_maps_token_url') || getEnv('VITE_AZURE_MAPS_TOKEN_URL') || ''
  )

  // Determine if credentials exist
  const hasCredentials =
    authMethod === 'subscriptionKey' ? !!subscriptionKey : !!clientId && !!tokenUrl

  const handleSetAuth = ({ authMethod, subscriptionKey, clientId, tokenUrl }) => {
    localStorage.setItem('azure_maps_auth_method', authMethod)
    localStorage.setItem('azure_maps_sub_key', subscriptionKey)
    localStorage.setItem('azure_maps_client_id', clientId)
    localStorage.setItem('azure_maps_token_url', tokenUrl)
    setAuthMethod(authMethod)
    setSubscriptionKey(subscriptionKey)
    setClientId(clientId)
    setTokenUrl(tokenUrl)
  }

  const handleClearAuth = () => {
    localStorage.removeItem('azure_maps_auth_method')
    localStorage.removeItem('azure_maps_sub_key')
    localStorage.removeItem('azure_maps_client_id')
    localStorage.removeItem('azure_maps_token_url')
    setAuthMethod('subscriptionKey')
    setSubscriptionKey('')
    setClientId('')
    setTokenUrl('')
  }

  return (
    <AzureMapsProvider>
      {hasCredentials ? (
        <DashboardContent
          authMethod={authMethod}
          subscriptionKey={subscriptionKey}
          clientId={clientId}
          tokenUrl={tokenUrl}
          onClearKey={handleClearAuth}
        />
      ) : (
        <SetupScreen onSetAuth={handleSetAuth} />
      )}
    </AzureMapsProvider>
  )
}

export default DefaultMap

const container = document.getElementById('root')
const root = createRoot(container)
root.render(<DefaultMap />)
