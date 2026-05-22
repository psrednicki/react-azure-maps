import React from 'react'

interface CameraTabProps {
  applyBookmark: (city: string) => void
  center: [number, number]
  setCenter: (pos: [number, number]) => void
  zoom: number
  setZoom: (val: number) => void
  pitch: number
  setPitch: (val: number) => void
  bearing: number
  setBearing: (val: number) => void
  setCameraType: (type: 'jumpTo' | 'flyTo') => void
  mapStyle: string
  setMapStyle: (style: string) => void
  showTraffic: boolean
  setShowTraffic: (val: boolean) => void
  showTrafficIncidents: boolean
  setShowTrafficIncidents: (val: boolean) => void
  scrollZoomInteraction: boolean
  setScrollZoomInteraction: (val: boolean) => void
  dragPanInteraction: boolean
  setDragPanInteraction: (val: boolean) => void
  dragRotateInteraction: boolean
  setDragRotateInteraction: (val: boolean) => void
}

const CameraTab: React.FC<CameraTabProps> = ({
  applyBookmark,
  center,
  setCenter,
  zoom,
  setZoom,
  pitch,
  setPitch,
  bearing,
  setBearing,
  setCameraType,
  mapStyle,
  setMapStyle,
  showTraffic,
  setShowTraffic,
  showTrafficIncidents,
  setShowTrafficIncidents,
  scrollZoomInteraction,
  setScrollZoomInteraction,
  dragPanInteraction,
  setDragPanInteraction,
  dragRotateInteraction,
  setDragRotateInteraction
}) => {
  return (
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
  )
}

export default CameraTab
