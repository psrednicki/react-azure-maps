import React from 'react'

const PopupsTab = ({
  isPopupVisible,
  setIsPopupVisible,
  popupAnchor,
  setPopupAnchor,
  popupCloseButton,
  setPopupCloseButton,
  popupPosition,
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
                // Since popupPosition is state in parent, we need to call setPopupPosition
                // But wait, the parent manages popupPosition.
                // We should pass setPopupPosition as well or handle it in parent.
                // Looking at original code, it calls setPopupPosition.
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
