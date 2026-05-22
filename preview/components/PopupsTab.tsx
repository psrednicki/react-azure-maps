import React from 'react'

interface PopupsTabProps {
  isPopupVisible: boolean
  setIsPopupVisible: (val: boolean) => void
  popupAnchor: string
  setPopupAnchor: (val: string) => void
  popupCloseButton: boolean
  setPopupCloseButton: (val: boolean) => void
  popupPosition: [number, number]
  setPopupPosition: (pos: [number, number]) => void
  mapRef: any // We'll keep it as any for now or use Map from atlas if available
  addLog: (type: string, msg: string) => void
}

const PopupsTab: React.FC<PopupsTabProps> = ({
  isPopupVisible,
  setIsPopupVisible,
  popupAnchor,
  setPopupAnchor,
  popupCloseButton,
  setPopupCloseButton,
  popupPosition,
  setPopupPosition,
  mapRef,
  addLog
}) => {
  return (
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
        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: '1.4' }}>
          <p>
            <strong>Position:</strong> {popupPosition[0].toFixed(5)}, {popupPosition[1].toFixed(5)}
          </p>
          <p style={{ marginTop: '8px', fontStyle: 'italic' }}>
            Tip: Click anywhere on the map to automatically position and open this popup.
          </p>
        </div>
      </div>
    </>
  )
}

export default PopupsTab
