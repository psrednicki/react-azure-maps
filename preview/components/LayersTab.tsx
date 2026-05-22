import React from 'react'

interface LayersTabProps {
  addPointAtCenter: () => void
  clearPointFeatures: () => void
  bubbleColor: string
  setBubbleColor: (val: string) => void
  bubbleRadius: number
  setBubbleRadius: (val: number) => void
  bubbleOpacity: number
  setBubbleOpacity: (val: number) => void
  lineColor: string
  setLineColor: (val: string) => void
  lineWidth: number
  setLineWidth: (val: number) => void
  polygonColor: string
  setPolygonColor: (val: string) => void
  polygonOpacity: number
  setPolygonOpacity: (val: number) => void
}

const LayersTab: React.FC<LayersTabProps> = ({
  addPointAtCenter,
  clearPointFeatures,
  bubbleColor,
  setBubbleColor,
  bubbleRadius,
  setBubbleRadius,
  bubbleOpacity,
  setBubbleOpacity,
  lineColor,
  setLineColor,
  lineWidth,
  setLineWidth,
  polygonColor,
  setPolygonColor,
  polygonOpacity,
  setPolygonOpacity
}) => {
  return (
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
          <input type="color" value={lineColor} onChange={(e) => setLineColor(e.target.value)} />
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
  )
}

export default LayersTab
