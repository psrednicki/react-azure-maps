import React, { memo, ReactNode } from 'react'
import { IAzureMapDrawingManagerProps } from '../../../types'
import useAzureMapDrawingManager from '../hooks/useAzureMapDrawingManager'
import { AzureMapDrawingContext } from '../../../contexts/AzureMapDrawingContext/AzureMapDrawingContext'

interface IAzureMapDrawingManagerComponentProps extends IAzureMapDrawingManagerProps {
  children?: ReactNode
}

const AzureMapDrawingManager = memo(
  ({ options, events, children }: IAzureMapDrawingManagerComponentProps) => {
    const { drawingManager } = useAzureMapDrawingManager({ options, events })

    return (
      <AzureMapDrawingContext.Provider value={{ drawingManager }}>
        {children}
      </AzureMapDrawingContext.Provider>
    )
  }
)

export default AzureMapDrawingManager
