import atlas from 'azure-maps-control'
import React, { memo, useEffect } from 'react'

import { IAzureMapPopup } from '../../types'
import { useCreatePopup } from './useCreateAzureMapPopup'
import { useAzureMaps } from '../../contexts/AzureMapContext'
import { useCheckRefMount } from '../../hooks/useCheckRef'

const AzureMapPopup = memo(({ isVisible, popupContent, options, events }: IAzureMapPopup) => {
  const { mapRef } = useAzureMaps()
  const popupRef = useCreatePopup({ options, popupContent, isVisible })

  useCheckRefMount<atlas.Map, boolean>(mapRef, true, (mref) => {
    events &&
      events.forEach(({ eventName, callback }) => {
        mref.events.add(eventName, popupRef, callback)
      })
    return () => {
      mref.popups.remove(popupRef)
    }
  })

  useEffect(() => {
    if (mapRef) {
      if (isVisible && !popupRef.isOpen()) {
        popupRef.open(mapRef)
      } else if (mapRef.popups.getPopups().length && !isVisible && popupRef.isOpen()) {
        popupRef.close()
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isVisible])

  return null
})

export default AzureMapPopup
