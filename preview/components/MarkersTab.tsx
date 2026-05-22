import React from 'react'
import { MarkerData } from '../types'

interface MarkersTabProps {
  markers: MarkerData[]
  setMarkers: React.Dispatch<React.SetStateAction<MarkerData[]>>
  addMarkerAtCenter: () => void
  clearAllMarkers: () => void
  activeMarkerIdForPopup: string | null
  setActiveMarkerIdForPopup: (id: string | null) => void
}

const MarkersTab: React.FC<MarkersTabProps> = ({
  markers,
  setMarkers,
  addMarkerAtCenter,
  clearAllMarkers,
  activeMarkerIdForPopup,
  setActiveMarkerIdForPopup
}) => {
  return (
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
                          prev.map((item) => (item.id === m.id ? { ...item, color: val } : item))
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
  )
}

export default MarkersTab
