import { memo, useEffect, useState } from 'react'
import * as atlasDrawing from 'azure-maps-drawing-tools'
import { useAzureMapDrawing } from '../../../contexts/AzureMapDrawingContext/AzureMapDrawingContext'

export interface IAzureMapDrawingToolbarProps {
  options?: atlasDrawing.DrawingToolbarOptions
}

const AzureMapDrawingToolbar = memo(({ options }: IAzureMapDrawingToolbarProps) => {
  const { drawingManager } = useAzureMapDrawing()
  const [toolbar, setToolbar] = useState<atlasDrawing.control.DrawingToolbar | null>(null)

  useEffect(() => {
    if (drawingManager && !toolbar) {
      const newToolbar = new atlasDrawing.control.DrawingToolbar(options)
      setToolbar(newToolbar)
      drawingManager.setOptions({ toolbar: newToolbar })
    }
  }, [drawingManager])

  useEffect(() => {
    if (toolbar && options) {
      toolbar.setOptions(options)
    }
  }, [options])

  return null
})

export default AzureMapDrawingToolbar
