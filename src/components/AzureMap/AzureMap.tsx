import React, { memo, useRef, useEffect, useState } from 'react'
import atlas, { Map } from 'azure-maps-control'
import { IAzureMap, MapType } from '../../types'
import { useAzureMaps } from '../../contexts/AzureMapContext'
import { Guid } from 'guid-typescript'
import { useCheckRef } from '../../hooks/useCheckRef'
import { createImageSprites } from './useCreateSprites'
import { createMapControls, createMapCustomControls } from './useCreateMapControls'

const AzureMap = memo(
  ({
    children, // @TODO We need to cover and type all possible childrens that we can pass to this component as child for. ex. Markers etc
    LoaderComponent = () => <div>Loading ...</div>,
    providedMapId,
    containerClassName,
    styles,
    options = {},
    imageSprites,
    controls,
    customControls,
    events,
    cameraOptions,
    trafficOptions,
    userInteraction,
    styleOptions,
    serviceOptions
  }: IAzureMap) => {
    const { setMapRef, removeMapRef, mapRef, setMapReady, isMapReady } = useAzureMaps()
    const [mapId] = useState(providedMapId || Guid.create().toString())
    const mapRefSource = useRef<Map | null>(null)

    useEffect(() => {
      if (mapRef) {
        mapRef.setTraffic(trafficOptions)
      }
    }, [trafficOptions])

    useEffect(() => {
      if (mapRef) {
        mapRef.setUserInteraction(userInteraction)
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [userInteraction])

    useEffect(() => {
      if (mapRef) {
        mapRef.setCamera(cameraOptions)
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [cameraOptions])

    useEffect(() => {
      if (mapRef) {
        mapRef.setStyle(styleOptions)
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [styleOptions])

    useEffect(() => {
      if (mapRef && serviceOptions) {
        mapRef.setServiceOptions(serviceOptions)
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [serviceOptions])

    useCheckRef<MapType, MapType>(mapRef, mapRef, (mref) => {
      mref.events.add('ready', () => {
        if (imageSprites) {
          createImageSprites(mref, imageSprites)
          // eslint-disable-next-line react-hooks/exhaustive-deps
        }
        if (controls) {
          createMapControls(mref, controls)
        }
        if (customControls) {
          createMapCustomControls(mref, customControls)
        }
        if (trafficOptions) {
          mref.setTraffic(trafficOptions)
        }
        if (userInteraction) {
          mref.setUserInteraction(userInteraction)
        }
        if (cameraOptions) {
          mref.setCamera(cameraOptions)
        }
        if (styleOptions) {
          mref.setStyle(styleOptions)
        }
        if (serviceOptions) {
          mref.setServiceOptions(serviceOptions)
        }
        setMapReady(true)
      })
      for (const eventType in events) {
        mref.events.add(eventType as any, events[eventType])
      }
    })

    useEffect(() => {
      if (mapRefSource.current === null) {
        mapRefSource.current = new atlas.Map(mapId, {
          ...(options || {}),
          // Assign default session ID with a prefix
          sessionId: options?.sessionId || `react-azure-maps:${Guid.create().toString()}`
        })
      }
      setMapRef(mapRefSource.current)
      return () => {
        removeMapRef()
      }
    }, [])

    return (
      <>
        {!isMapReady && LoaderComponent && <LoaderComponent />}
        <div className={containerClassName} id={mapId} style={{ ...styles, height: '100%' }}>
          // eslint-disable-next-line react-hooks/exhaustive-deps
          {isMapReady && children}
        </div>
      </>
    )
  }
)

export default AzureMap
