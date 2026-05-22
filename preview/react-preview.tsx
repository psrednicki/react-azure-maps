import React, { useState, useEffect, useRef, useMemo } from 'react'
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
  useAzureMaps,
  IAzureMapOptions,
  IAzureMapCameraOptions,
  IAzureMapStyleOptions,
  IAzureMapTrafficOptions,
  IAzureMapUserInteractionOptions,
  IAzureMapControlsConfig
} from '../src/react-azure-maps'
import 'azure-maps-control/dist/atlas.min.css'
import './react-preview.css'

import { BOOKMARKS, getEnv } from './constants'
import { LogEntry, MarkerData, PointFeature, AuthState } from './types'
import SetupScreen from './components/SetupScreen'
import Header from './components/Header'
import Sidebar from './components/Sidebar'
import ConsolePanel from './components/ConsolePanel'
import CameraTab from './components/CameraTab'
import MarkersTab from './components/MarkersTab'
import PopupsTab from './components/PopupsTab'
import LayersTab from './components/LayersTab'
import ControlsTab from './components/ControlsTab'

const DashboardContent: React.FC<AuthState & { onClearKey: () => void }> = ({
  authMethod,
  subscriptionKey,
  clientId,
  tokenUrl,
  onClearKey
}) => {
  const { mapRef, isMapReady } = useAzureMaps()

  const [activeTab, setActiveTab] = useState('camera')
  const [logs, setLogs] = useState<LogEntry[]>([])
  const [controlsKey, setControlsKey] = useState(0)

  // 1. Camera & Style State
  const [center, setCenter] = useState<[number, number]>([21.0122, 52.2297])
  const [zoom, setZoom] = useState(12)
  const [pitch, setPitch] = useState(0)
  const [bearing, setBearing] = useState(0)
  const [cameraType, setCameraType] = useState<'jumpTo' | 'flyTo'>('jumpTo')
  const [mapStyle, setMapStyle] = useState('road')
  const [showTraffic, setShowTraffic] = useState(false)
  const [showTrafficIncidents, setShowTrafficIncidents] = useState(false)

  // Interaction Toggles
  const [scrollZoomInteraction, setScrollZoomInteraction] = useState(true)
  const [dragPanInteraction, setDragPanInteraction] = useState(true)
  const [dragRotateInteraction, setDragRotateInteraction] = useState(true)

  // 2. HTML Markers State
  const [markers, setMarkers] = useState<MarkerData[]>([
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
  const [activeMarkerIdForPopup, setActiveMarkerIdForPopup] = useState<string | null>(null)

  // 3. Popups State
  const [isPopupVisible, setIsPopupVisible] = useState(false)
  const [popupPosition, setPopupPosition] = useState<[number, number]>([21.0122, 52.2297])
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

  const [pointFeatures, setPointFeatures] = useState<PointFeature[]>([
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

  const addLog = (type: string, msg: string) => {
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

  const mapOptions = useMemo<IAzureMapOptions>(() => {
    if (authMethod === 'anonymous') {
      return {
        authOptions: {
          authType: AuthenticationType.anonymous,
          clientId,
          getToken: (resolve, reject) => {
            fetch(tokenUrl, { cache: 'no-store' })
              .then(async (r) => {
                if (!r.ok) throw new Error(`Token fetch failed: ${r.status}`)
                const ct = r.headers.get('content-type') || ''
                if (ct.includes('application/json')) {
                  const j = await r.json()
                  return j.access_token || j.accessToken || j.token
                } else {
                  const t = await r.text()
                  return t.trim().replace(/^\"|\"$/g, '')
                }
              })
              .then(resolve)
              .catch(reject)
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

  const cameraOptions = useMemo<IAzureMapCameraOptions>(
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

  const styleOptions = useMemo<IAzureMapStyleOptions>(() => ({ style: mapStyle }), [mapStyle])
  const trafficOptions = useMemo<IAzureMapTrafficOptions>(
    () => ({ flow: showTraffic ? 'relative' : 'none', incidents: showTrafficIncidents }),
    [showTraffic, showTrafficIncidents]
  )
  const userInteraction = useMemo<IAzureMapUserInteractionOptions>(
    () => ({ scrollZoomInteraction, dragPanInteraction, dragRotateInteraction }),
    [scrollZoomInteraction, dragPanInteraction, dragRotateInteraction]
  )

  const mapControls = useMemo<IAzureMapControlsConfig[]>(() => {
    const list: IAzureMapControlsConfig[] = []
    const opts = { position: controlPosition as any }
    if (hasZoom) list.push({ controlName: 'ZoomControl', options: opts })
    if (hasPitch) list.push({ controlName: 'PitchControl', options: opts })
    if (hasCompass) list.push({ controlName: 'CompassControl', options: opts })
    if (hasStyle) list.push({ controlName: 'StyleControl', options: opts })
    if (hasTraffic) list.push({ controlName: 'TrafficControl', options: opts })
    return list
  }, [hasZoom, hasPitch, hasCompass, hasStyle, hasTraffic, controlPosition])

  const mapEvents = useMemo(
    () => ({
      ready: () => addLogRef.current('success', 'Map fully loaded and ready!'),
      click: (e: any) => {
        if (e.position) {
          addLogRef.current(
            'event',
            `Map Clicked: Lng ${e.position[0].toFixed(4)}, Lat ${e.position[1].toFixed(4)}`
          )
          setPopupPositionRef.current(e.position as [number, number])
        }
      },
      moveend: () => {
        if (mapRef) {
          const cam = mapRef.getCamera()
          if (cam.center) setCenterRef.current(cam.center as [number, number])
          if (cam.zoom !== undefined) setZoomRef.current(cam.zoom)
          if (cam.pitch !== undefined) setPitchRef.current(cam.pitch)
          if (cam.bearing !== undefined) setBearingRef.current(cam.bearing)
        }
      }
    }),
    [mapRef]
  )

  const applyBookmark = (city: string) => {
    const bookmark = (BOOKMARKS as any)[city]
    if (bookmark) {
      addLog('info', `Flying to ${city}...`)
      setCameraType('flyTo')
      setCenter(bookmark.center)
      setZoom(bookmark.zoom)
      setTimeout(() => setCameraType('jumpTo'), 1600)
    }
  }

  const addMarkerAtCenter = () => {
    if (mapRef) {
      const currentCenter = mapRef.getCamera().center as [number, number]
      const id = `marker-${Date.now()}`
      setMarkers((prev) => [
        ...prev,
        { id, position: currentCenter, color: '#3b82f6', draggable: true, clickCount: 0 }
      ])
      addLog(
        'success',
        `Added marker at [${currentCenter[0].toFixed(4)}, ${currentCenter[1].toFixed(4)}]`
      )
    }
  }

  const addPointAtCenter = () => {
    if (mapRef) {
      const currentCenter = mapRef.getCamera().center as [number, number]
      const newPt: PointFeature = {
        id: `pt-${Date.now()}`,
        coord: [
          currentCenter[0] + (Math.random() - 0.5) * 0.02,
          currentCenter[1] + (Math.random() - 0.5) * 0.02
        ]
      }
      setPointFeatures((prev) => [...prev, newPt])
    }
  }

  return (
    <div className="dashboard">
      <Header authMethod={authMethod} onClearKey={onClearKey} />
      <main className="main-content">
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab}>
          {activeTab === 'camera' && (
            <CameraTab
              applyBookmark={applyBookmark}
              center={center}
              setCenter={setCenter}
              zoom={zoom}
              setZoom={setZoom}
              pitch={pitch}
              setPitch={setPitch}
              bearing={bearing}
              setBearing={setBearing}
              setCameraType={setCameraType}
              mapStyle={mapStyle}
              setMapStyle={setMapStyle}
              showTraffic={showTraffic}
              setShowTraffic={setShowTraffic}
              showTrafficIncidents={showTrafficIncidents}
              setShowTrafficIncidents={setShowTrafficIncidents}
              scrollZoomInteraction={scrollZoomInteraction}
              setScrollZoomInteraction={setScrollZoomInteraction}
              dragPanInteraction={dragPanInteraction}
              setDragPanInteraction={setDragPanInteraction}
              dragRotateInteraction={dragRotateInteraction}
              setDragRotateInteraction={setDragRotateInteraction}
            />
          )}
          {activeTab === 'markers' && (
            <MarkersTab
              markers={markers}
              setMarkers={setMarkers}
              addMarkerAtCenter={addMarkerAtCenter}
              clearAllMarkers={() => setMarkers([])}
              activeMarkerIdForPopup={activeMarkerIdForPopup}
              setActiveMarkerIdForPopup={setActiveMarkerIdForPopup}
            />
          )}
          {activeTab === 'popups' && (
            <PopupsTab
              isPopupVisible={isPopupVisible}
              setIsPopupVisible={setIsPopupVisible}
              popupAnchor={popupAnchor}
              setPopupAnchor={setPopupAnchor}
              popupCloseButton={popupCloseButton}
              setPopupCloseButton={setPopupCloseButton}
              popupPosition={popupPosition}
              setPopupPosition={setPopupPosition}
              mapRef={mapRef}
              addLog={addLog}
            />
          )}
          {activeTab === 'layers' && (
            <LayersTab
              addPointAtCenter={addPointAtCenter}
              clearPointFeatures={() => setPointFeatures([])}
              bubbleColor={bubbleColor}
              setBubbleColor={setBubbleColor}
              bubbleRadius={bubbleRadius}
              setBubbleRadius={setBubbleRadius}
              bubbleOpacity={bubbleOpacity}
              setBubbleOpacity={setBubbleOpacity}
              lineColor={lineColor}
              setLineColor={setLineColor}
              lineWidth={lineWidth}
              setLineWidth={setLineWidth}
              polygonColor={polygonColor}
              setPolygonColor={setPolygonColor}
              polygonOpacity={polygonOpacity}
              setPolygonOpacity={setPolygonOpacity}
            />
          )}
          {activeTab === 'controls' && (
            <ControlsTab
              hasZoom={hasZoom}
              setHasZoom={setHasZoom}
              hasPitch={hasPitch}
              setHasPitch={setHasPitch}
              hasCompass={hasCompass}
              setHasCompass={setHasCompass}
              hasStyle={hasStyle}
              setHasStyle={setHasStyle}
              hasTraffic={hasTraffic}
              setHasTraffic={setHasTraffic}
              setControlsKey={setControlsKey}
              controlPosition={controlPosition}
              setControlPosition={setControlPosition}
            />
          )}
        </Sidebar>

        <section className="map-container-wrapper">
          <div className="map-viewport">
            <AzureMap
              key={authMethod + '-' + controlsKey}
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
                  {markers.map((m) => (
                    <AzureMapHtmlMarker
                      key={m.id}
                      id={m.id}
                      isPopupVisible={activeMarkerIdForPopup === m.id}
                      options={{ position: m.position, draggable: m.draggable, color: m.color }}
                      events={[
                        {
                          eventName: 'click',
                          callback: () => {
                            addLog('event', `HTML Marker ${m.id} Clicked`)
                            setMarkers((prev) =>
                              prev.map((item) =>
                                item.id === m.id
                                  ? { ...item, clickCount: item.clickCount + 1 }
                                  : item
                              )
                            )
                            setActiveMarkerIdForPopup(activeMarkerIdForPopup === m.id ? null : m.id)
                          }
                        },
                        {
                          eventName: 'dragend',
                          callback: (e: any) => {
                            const newPos = e.target.getOptions().position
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
                          <span className="marker-badge">{m.clickCount}</span>
                        </div>
                      }
                    />
                  ))}

                  <AzureMapPopup
                    isVisible={isPopupVisible}
                    options={{
                      position: popupPosition,
                      anchor: popupAnchor as any,
                      closeButton: popupCloseButton,
                      pixelOffset: [0, -20]
                    }}
                    events={[{ eventName: 'close', callback: () => setIsPopupVisible(false) }]}
                    popupContent={
                      <div className="custom-popup-content">
                        <h3>Map Interactive Popup</h3>
                        <p>Lng: {popupPosition[0].toFixed(5)}</p>
                        <p>Lat: {popupPosition[1].toFixed(5)}</p>
                      </div>
                    }
                  />

                  <AzureMapDataSourceProvider id="playground-datasource">
                    <AzureMapLayerProvider
                      id="playground-bubble-layer"
                      type="BubbleLayer"
                      options={{ color: bubbleColor, radius: bubbleRadius, opacity: bubbleOpacity }}
                    />
                    <AzureMapLayerProvider
                      id="playground-line-layer"
                      type="LineLayer"
                      options={{ strokeColor: lineColor, strokeWidth: lineWidth }}
                    />
                    <AzureMapLayerProvider
                      id="playground-polygon-layer"
                      type="PolygonLayer"
                      options={{ fillColor: polygonColor, fillOpacity: polygonOpacity }}
                    />
                    {pointFeatures.map((pt) => (
                      <AzureMapFeature key={pt.id} id={pt.id} type="Point" coordinate={pt.coord} />
                    ))}
                  </AzureMapDataSourceProvider>
                </>
              )}
            </AzureMap>
          </div>
          <ConsolePanel logs={logs} onClear={() => setLogs([])} />
        </section>
      </main>
    </div>
  )
}

const DefaultMap: React.FC = () => {
  const [authMethod, setAuthMethod] = useState<AuthState['authMethod']>(
    (localStorage.getItem('azure_maps_auth_method') as any) || 'subscriptionKey'
  )
  const [subscriptionKey, setSubscriptionKey] = useState(
    localStorage.getItem('azure_maps_sub_key') || getEnv('VITE_AZURE_MAPS_SUB_KEY') || ''
  )
  const [clientId, setClientId] = useState(
    localStorage.getItem('azure_maps_client_id') || getEnv('VITE_AZURE_MAPS_CLIENT_ID') || ''
  )
  const [tokenUrl, setTokenUrl] = useState(
    localStorage.getItem('azure_maps_token_url') || getEnv('VITE_AZURE_MAPS_TOKEN_URL') || ''
  )

  const hasCredentials =
    authMethod === 'subscriptionKey' ? !!subscriptionKey : !!clientId && !!tokenUrl

  const handleSetAuth = (auth: AuthState) => {
    localStorage.setItem('azure_maps_auth_method', auth.authMethod)
    localStorage.setItem('azure_maps_sub_key', auth.subscriptionKey)
    localStorage.setItem('azure_maps_client_id', auth.clientId)
    localStorage.setItem('azure_maps_token_url', auth.tokenUrl)
    setAuthMethod(auth.authMethod)
    setSubscriptionKey(auth.subscriptionKey)
    setClientId(auth.clientId)
    setTokenUrl(auth.tokenUrl)
  }

  const handleClearAuth = () => {
    localStorage.removeItem('azure_maps_auth_method')
    localStorage.removeItem('azure_maps_sub_key')
    localStorage.removeItem('azure_maps_client_id')
    localStorage.removeItem('azure_maps_token_url')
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
if (container) {
  const root = createRoot(container)
  root.render(<DefaultMap />)
}
