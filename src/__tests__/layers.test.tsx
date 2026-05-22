import { describe, it, expect, vi, beforeEach } from 'vitest'
vi.mock('azure-maps-control')

import React from 'react'
import { render } from '@testing-library/react'
import * as atlas from 'azure-maps-control'
import {
  AzureMap,
  DataSource,
  BubbleLayer,
  CustomLayer,
  HeatMapLayer,
  ImageLayer,
  LineLayer,
  PolygonExtrusionLayer,
  PolygonLayer,
  TileLayer,
} from '../index'

beforeEach(() => {
  vi.clearAllMocks()
})

describe('react-azure-maps layer components tests', () => {
  it('should render and clean up BubbleLayer', () => {
    const { unmount } = render(
      <AzureMap id="test-map">
        <DataSource id="test-ds">
          <BubbleLayer id="test-bubble" options={{ color: 'red' }} />
        </DataSource>
      </AzureMap>
    )

    const mockMapInstance = vi.mocked(atlas.Map).mock.results[0].value
    expect(mockMapInstance.layers.add).toHaveBeenCalledTimes(1)
    const layerInstance = mockMapInstance.layers.add.mock.calls[0][0]
    expect(layerInstance.layer).toBe('BubbleLayer')

    unmount()
    expect(mockMapInstance.layers.remove).toHaveBeenCalledWith(layerInstance)
  })

  it('should render and clean up CustomLayer', () => {
    const renderMock = vi.fn()
    const { unmount } = render(
      <AzureMap id="test-map">
        <CustomLayer
          id="test-custom"
          onCreateLayer={(ds, map) => {
            return new atlas.layer.ImageLayer({ url: 't.png' }, 'test-custom')
          }}
          options={{
            onAdd: vi.fn(),
            render: renderMock,
            onRemove: vi.fn(),
          }}
        />
      </AzureMap>
    )

    const mockMapInstance = vi.mocked(atlas.Map).mock.results[0].value
    expect(mockMapInstance.layers.add).toHaveBeenCalledTimes(1)
    unmount()
  })

  it('should render and clean up HeatMapLayer', () => {
    const { unmount } = render(
      <AzureMap id="test-map">
        <DataSource id="test-ds">
          <HeatMapLayer id="test-heatmap" options={{ radius: 10 }} />
        </DataSource>
      </AzureMap>
    )

    const mockMapInstance = vi.mocked(atlas.Map).mock.results[0].value
    expect(mockMapInstance.layers.add).toHaveBeenCalledTimes(1)
    const layerInstance = mockMapInstance.layers.add.mock.calls[0][0]
    expect(layerInstance.layer).toBe('HeatMapLayer')

    unmount()
    expect(mockMapInstance.layers.remove).toHaveBeenCalledWith(layerInstance)
  })

  it('should render and clean up ImageLayer', () => {
    const { unmount } = render(
      <AzureMap id="test-map">
        <ImageLayer id="test-image" options={{ url: 'test.png' }} />
      </AzureMap>
    )

    const mockMapInstance = vi.mocked(atlas.Map).mock.results[0].value
    expect(mockMapInstance.layers.add).toHaveBeenCalledTimes(1)
    const layerInstance = mockMapInstance.layers.add.mock.calls[0][0]
    expect(layerInstance.layer).toBe('ImageLayer')

    unmount()
    expect(mockMapInstance.layers.remove).toHaveBeenCalledWith(layerInstance)
  })

  it('should render and clean up LineLayer', () => {
    const { unmount } = render(
      <AzureMap id="test-map">
        <DataSource id="test-ds">
          <LineLayer id="test-line" options={{ strokeColor: 'blue' }} />
        </DataSource>
      </AzureMap>
    )

    const mockMapInstance = vi.mocked(atlas.Map).mock.results[0].value
    expect(mockMapInstance.layers.add).toHaveBeenCalledTimes(1)
    const layerInstance = mockMapInstance.layers.add.mock.calls[0][0]
    expect(layerInstance.layer).toBe('LineLayer')

    unmount()
    expect(mockMapInstance.layers.remove).toHaveBeenCalledWith(layerInstance)
  })

  it('should render and clean up PolygonExtrusionLayer', () => {
    const { unmount } = render(
      <AzureMap id="test-map">
        <DataSource id="test-ds">
          <PolygonExtrusionLayer id="test-extrusion" options={{ height: 100 }} />
        </DataSource>
      </AzureMap>
    )

    const mockMapInstance = vi.mocked(atlas.Map).mock.results[0].value
    expect(mockMapInstance.layers.add).toHaveBeenCalledTimes(1)
    const layerInstance = mockMapInstance.layers.add.mock.calls[0][0]
    expect(layerInstance.layer).toBe('PolygonExtrusionLayer')

    unmount()
    expect(mockMapInstance.layers.remove).toHaveBeenCalledWith(layerInstance)
  })

  it('should render and clean up PolygonLayer', () => {
    const { unmount } = render(
      <AzureMap id="test-map">
        <DataSource id="test-ds">
          <PolygonLayer id="test-polygon" options={{ fillColor: 'green' }} />
        </DataSource>
      </AzureMap>
    )

    const mockMapInstance = vi.mocked(atlas.Map).mock.results[0].value
    expect(mockMapInstance.layers.add).toHaveBeenCalledTimes(1)
    const layerInstance = mockMapInstance.layers.add.mock.calls[0][0]
    expect(layerInstance.layer).toBe('PolygonLayer')

    unmount()
    expect(mockMapInstance.layers.remove).toHaveBeenCalledWith(layerInstance)
  })

  it('should render and clean up TileLayer', () => {
    const { unmount } = render(
      <AzureMap id="test-map">
        <TileLayer id="test-tile" options={{ tileUrl: 'tile.png' }} />
      </AzureMap>
    )

    const mockMapInstance = vi.mocked(atlas.Map).mock.results[0].value
    expect(mockMapInstance.layers.add).toHaveBeenCalledTimes(1)
    const layerInstance = mockMapInstance.layers.add.mock.calls[0][0]
    expect(layerInstance.layer).toBe('TileLayer')

    unmount()
    expect(mockMapInstance.layers.remove).toHaveBeenCalledWith(layerInstance)
  })
})
