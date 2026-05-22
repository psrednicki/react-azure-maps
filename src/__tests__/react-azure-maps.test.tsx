import { describe, it, expect, vi, beforeEach } from 'vitest'
vi.mock('azure-maps-control')

import { render, screen } from '@testing-library/react'
import React, { useState } from 'react'
import * as atlas from 'azure-maps-control'

import {
  AzureMap,
  DataSource,
  SymbolLayer,
  AzureMapHtmlMarker,
  AzureMapPopup,
  AzureMapFeature,
  useMap,
  useDataSource,
} from '../index'

// Clean up mocks and state before each test
beforeEach(() => {
  vi.clearAllMocks()
})

// Helper component to assert useMap hook is functioning
function MapConsumer({ onMap }: { onMap: (map: any) => void }) {
  const map = useMap()
  onMap(map)
  return <div data-testid="map-consumer">Map active</div>
}

// Helper component to assert useDataSource hook is functioning
function DataSourceConsumer({ onDataSource }: { onDataSource: (ds: any) => void }) {
  const ds = useDataSource()
  onDataSource(ds)
  return <div data-testid="ds-consumer">DataSource active</div>
}

describe('react-azure-maps v2.0 core tests', () => {
  it('should render the map container and call atlas.Map constructor', () => {
    const { container } = render(
      <AzureMap
        id="test-map"
        options={{
          authOptions: {
            authType: atlas.AuthenticationType.subscriptionKey,
            subscriptionKey: 'mock-key',
          },
        }}
      />
    )

    // Verify div is rendered
    const mapDiv = container.querySelector('#test-map')
    expect(mapDiv).toBeInTheDocument()

    // Verify atlas.Map constructor was called
    expect(atlas.Map).toHaveBeenCalledTimes(1)
    expect(atlas.Map).toHaveBeenCalledWith('test-map', expect.objectContaining({
      authOptions: {
        authType: 'subscriptionKey',
        subscriptionKey: 'mock-key',
      },
    }))
  })

  it('should clean up map instance on unmount', () => {
    const { unmount } = render(
      <AzureMap
        id="test-map"
        options={{
          authOptions: {
            authType: atlas.AuthenticationType.subscriptionKey,
            subscriptionKey: 'mock-key',
          },
        }}
      />
    )

    // Find the mock map instance created
    const mockMapInstance = vi.mocked(atlas.Map).mock.results[0].value

    unmount()

    // Verify dispose was called on map instance
    expect(mockMapInstance.dispose).toHaveBeenCalledTimes(1)
  })

  it('should provide the map instance to children after ready event', () => {
    const mapCallback = vi.fn()
    render(
      <AzureMap
        id="test-map"
        options={{
          authOptions: {
            authType: atlas.AuthenticationType.subscriptionKey,
            subscriptionKey: 'mock-key',
          },
        }}
      >
        <MapConsumer onMap={mapCallback} />
      </AzureMap>
    )

    expect(screen.getByTestId('map-consumer')).toBeInTheDocument()
    expect(mapCallback).toHaveBeenCalledTimes(1)
    expect(mapCallback).toHaveBeenCalledWith(expect.any(Object))
  })

  it('should mount DataSource and clean it up properly', () => {
    const dsCallback = vi.fn()
    const { unmount } = render(
      <AzureMap
        id="test-map"
        options={{
          authOptions: {
            authType: atlas.AuthenticationType.subscriptionKey,
            subscriptionKey: 'mock-key',
          },
        }}
      >
        <DataSource id="test-ds" options={{ cluster: true }}>
          <DataSourceConsumer onDataSource={dsCallback} />
        </DataSource>
      </AzureMap>
    )

    const mockMapInstance = vi.mocked(atlas.Map).mock.results[0].value

    // Verify DataSource context is active
    expect(screen.getByTestId('ds-consumer')).toBeInTheDocument()
    expect(dsCallback).toHaveBeenCalledTimes(1)

    // Verify data source added to the map
    expect(mockMapInstance.sources.add).toHaveBeenCalledTimes(1)
    const dsInstance = mockMapInstance.sources.add.mock.calls[0][0]
    expect(dsInstance.getId()).toBe('test-ds')

    unmount()

    // Verify cleanups
    expect(mockMapInstance.sources.remove).toHaveBeenCalledWith(dsInstance)
  })

  it('should mount layers and clean them up properly', () => {
    const { unmount } = render(
      <AzureMap id="test-map">
        <DataSource id="test-ds">
          <SymbolLayer id="test-symbol-layer" options={{ textOptions: { textField: 'name' } }} />
        </DataSource>
      </AzureMap>
    )

    const mockMapInstance = vi.mocked(atlas.Map).mock.results[0].value

    // Verify symbol layer is created and added to map layers
    expect(mockMapInstance.layers.add).toHaveBeenCalledTimes(1)
    const layerInstance = mockMapInstance.layers.add.mock.calls[0][0]
    expect(layerInstance.getId()).toBe('test-symbol-layer')

    unmount()

    // Verify cleanup
    expect(mockMapInstance.layers.remove).toHaveBeenCalledWith(layerInstance)
  })

  it('should render HTML Marker children inside portal and mount/unmount correctly', () => {
    const clickHandler = vi.fn()
    const { unmount } = render(
      <AzureMap id="test-map">
        <AzureMapHtmlMarker
          options={{ position: [21, 52] }}
          events={[{ eventName: 'click', callback: clickHandler }]}
        >
          <div data-testid="marker-content">My Custom Pin</div>
        </AzureMapHtmlMarker>
      </AzureMap>
    )

    const mockMapInstance = vi.mocked(atlas.Map).mock.results[0].value

    // Verify portal content exists in rendering
    expect(screen.getByTestId('marker-content')).toHaveTextContent('My Custom Pin')

    // Verify HTML Marker added to the map markers list
    expect(mockMapInstance.markers.add).toHaveBeenCalledTimes(1)
    const markerInstance = mockMapInstance.markers.add.mock.calls[0][0]

    // Verify event handler registration
    expect(mockMapInstance.events.add).toHaveBeenCalledWith('click', markerInstance, expect.any(Function))

    // Fire the registered event and check if clickHandler is called
    const clickCall = mockMapInstance.events.add.mock.calls.find(
      (call: any) => call[0] === 'click' && call[1] === markerInstance
    )
    expect(clickCall).toBeDefined()
    clickHandler.mockClear()
    clickCall[2]()
    expect(clickHandler).toHaveBeenCalledTimes(1)

    unmount()

    // Verify cleanup
    expect(mockMapInstance.markers.remove).toHaveBeenCalledWith(markerInstance)
  })

  it('should control popup visibility based on isVisible prop', () => {
    const { rerender } = render(
      <AzureMap id="test-map">
        <AzureMapPopup isVisible={false} options={{ position: [21, 52] }}>
          <div data-testid="popup-content">Popup Details</div>
        </AzureMapPopup>
      </AzureMap>
    )

    const mockMapInstance = vi.mocked(atlas.Map).mock.results[0].value
    expect(mockMapInstance.popups.add).toHaveBeenCalledTimes(1)
    const popupInstance = mockMapInstance.popups.add.mock.calls[0][0]

    // Initially popup is closed
    expect(popupInstance.open).not.toHaveBeenCalled()

    // Rerender with isVisible: true
    rerender(
      <AzureMap id="test-map">
        <AzureMapPopup isVisible={true} options={{ position: [21, 52] }}>
          <div data-testid="popup-content">Popup Details</div>
        </AzureMapPopup>
      </AzureMap>
    )

    expect(popupInstance.open).toHaveBeenCalledWith(mockMapInstance)

    // Rerender with isVisible: false
    rerender(
      <AzureMap id="test-map">
        <AzureMapPopup isVisible={false} options={{ position: [21, 52] }}>
          <div data-testid="popup-content">Popup Details</div>
        </AzureMapPopup>
      </AzureMap>
    )

    expect(popupInstance.close).toHaveBeenCalled()
  })

  it('should render features in DataSource', () => {
    render(
      <AzureMap id="test-map">
        <DataSource id="test-ds">
          <AzureMapFeature
            type="Point"
            coordinate={[21, 52]}
            variant="shape"
            setCoords={[22, 53]}
          />
        </DataSource>
      </AzureMap>
    )

    const mockMapInstance = vi.mocked(atlas.Map).mock.results[0].value
    const dsInstance = mockMapInstance.sources.add.mock.calls[0][0]

    // Verify feature (Shape/Feature) is added to the data source
    expect(dsInstance.add).toHaveBeenCalledTimes(1)
    const shapeInstance = dsInstance.add.mock.calls[0][0]

    // Verify coordinate updates are propagated to the shape
    expect(shapeInstance.setCoordinates).toHaveBeenCalledWith([22, 53])
  })
})
