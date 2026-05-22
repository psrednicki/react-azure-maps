import React from 'react'

interface ControlsTabProps {
  hasZoom: boolean
  setHasZoom: (val: boolean) => void
  hasPitch: boolean
  setHasPitch: (val: boolean) => void
  hasCompass: boolean
  setHasCompass: (val: boolean) => void
  hasStyle: boolean
  setHasStyle: (val: boolean) => void
  hasTraffic: boolean
  setHasTraffic: (val: boolean) => void
  setControlsKey: React.Dispatch<React.SetStateAction<number>>
  controlPosition: string
  setControlPosition: (val: string) => void
}

const ControlsTab: React.FC<ControlsTabProps> = ({
  hasZoom,
  setHasZoom,
  hasPitch,
  setHasPitch,
  hasCompass,
  setHasCompass,
  hasStyle,
  setHasStyle,
  hasTraffic,
  setHasTraffic,
  setControlsKey,
  controlPosition,
  setControlPosition
}) => {
  return (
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
  )
}

export default ControlsTab
