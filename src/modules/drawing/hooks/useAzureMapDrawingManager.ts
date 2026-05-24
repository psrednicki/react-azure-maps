import { useEffect, useState } from 'react'
import * as atlasDrawing from 'azure-maps-drawing-tools'
import { useAzureMaps } from '../../../contexts/AzureMapContext'
import { IAzureMapDrawingManagerProps, MapType } from '../../../types'
import { useCheckRef } from '../../../hooks/useCheckRef'

const useAzureMapDrawingManager = ({ options, events }: IAzureMapDrawingManagerProps) => {
  const { mapRef } = useAzureMaps()
  const [drawingManager, setDrawingManager] = useState<atlasDrawing.drawing.DrawingManager | null>(
    null
  )

  useCheckRef<MapType, MapType>(mapRef, mapRef, (mref) => {
    const manager = new atlasDrawing.drawing.DrawingManager(mref, options)
    setDrawingManager(manager)

    return () => {
      manager.dispose()
    }
  })

  useEffect(() => {
    if (drawingManager && options) {
      drawingManager.setOptions(options)
    }
  }, [options])
  // eslint-disable-next-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (drawingManager && events && mapRef) {
      events.forEach(({ eventName, callback }) => {
        mapRef.events.add(eventName as any, drawingManager, callback)
      })

      return () => {
        events.forEach(({ eventName, callback }) => {
          mapRef.events.remove(eventName as any, drawingManager, callback)
        })
      }
    }
  }, [drawingManager, events, mapRef])

  return { drawingManager }
}

export default useAzureMapDrawingManager
