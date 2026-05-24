import React, { createContext, useContext } from 'react'
import * as atlasDrawing from 'azure-maps-drawing-tools'

export type IAzureMapDrawingContextState = {
  drawingManager: atlasDrawing.drawing.DrawingManager | null
}

export const AzureMapDrawingContext = createContext<IAzureMapDrawingContextState>({
  drawingManager: null
})

export const AzureMapDrawingConsumer = AzureMapDrawingContext.Consumer

export const useAzureMapDrawing = () => useContext(AzureMapDrawingContext)
