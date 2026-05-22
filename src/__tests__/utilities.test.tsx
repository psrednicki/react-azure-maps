import { describe, it, expect, vi, beforeEach } from 'vitest'
vi.mock('azure-maps-control')

import React from 'react'
import { render, renderHook, screen } from '@testing-library/react'
import * as atlas from 'azure-maps-control'
import {
  AzureMap,
  DataSource,
  useCreatePopup,
  useMapEvent,
  generateLinesFromArrayOfPosition,
  generatePixelHeading,
  AzureMapsProvider,
  useAzureMaps,
  AzureMapLayerProvider,
  VectorTileSource,
} from '../index'
import { createImageSprites } from '../core/createImageSprites'
import { createMapControls, createMapCustomControls } from '../core/createMapControls'

beforeEach(() => {
  vi.clearAllMocks()
})

// Helper component to test useMapEvent hook
function EventTester({ eventName, handler }: { eventName: any; handler: any }) {
  useMapEvent(eventName, handler)
  return <div data-testid="event-tester">Active</div>
}

// Helper component to test useAzureMaps compat hook
function CompatTester({ onMap }: { onMap: (map: any) => void }) {
  const { mapRef } = useAzureMaps()
  onMap(mapRef)
  return <div>Compat Active</div>
}

describe('react-azure-maps utilities, helpers, hooks & compat tests', () => {
  it('should test generateLinesFromArrayOfPosition helper', () => {
    const coords = [[1, 2], [3, 4]]
    const line = generateLinesFromArrayOfPosition(coords)
    expect(atlas.data.LineString).toHaveBeenCalledWith(coords)
    expect(line.type).toBe('LineString')
  })

  it('should test generatePixelHeading helper', () => {
    const p1 = { x: 0, y: 0 } as any
    const p2 = { x: 10, y: 10 } as any
    const heading = generatePixelHeading(p1, p2)
    expect(atlas.Pixel.getHeading).toHaveBeenCalledWith(p1, p2)
    expect(heading).toBe(45)
  })

  it('should create image sprites', async () => {
    const mapMock = {
      imageSprite: {
        add: vi.fn().mockResolvedValue(undefined),
        createFromTemplate: vi.fn().mockResolvedValue(undefined),
      },
    } as any

    const sprites = [
      { id: 'test-icon', icon: 'data:image/png;base64,...' },
      { id: 'test-template', templateName: 'marker' },
    ]

    await createImageSprites(mapMock, sprites)

    expect(mapMock.imageSprite.add).toHaveBeenCalledTimes(1)
    expect(mapMock.imageSprite.add).toHaveBeenCalledWith('test-icon', 'data:image/png;base64,...')
    expect(mapMock.imageSprite.createFromTemplate).toHaveBeenCalledTimes(2)
  })

  it('should create built-in map controls', () => {
    const mapMock = {
      controls: {
        add: vi.fn(),
      },
    } as any

    const controls = [
      { type: 'CompassControl' as const },
      { type: 'PitchControl' as const },
      { type: 'StyleControl' as const },
      { type: 'ZoomControl' as const },
      { type: 'TrafficControl' as const },
      { type: 'TrafficLegendControl' as const },
      { type: 'ScaleControl' as const },
      { type: 'FullscreenControl' as const },
      { type: 'InvalidControl' as any }, // Should log warning and not crash
    ]

    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})

    createMapControls(mapMock, controls)

    expect(mapMock.controls.add).toHaveBeenCalledTimes(8)
    expect(warnSpy).toHaveBeenCalledWith('[react-azure-maps] Unknown control type: InvalidControl')
    warnSpy.mockRestore()
  })

  it('should create custom map controls', () => {
    const mapMock = {
      controls: {
        add: vi.fn(),
      },
    } as any

    const customControl = { type: 'custom' } as any
    createMapCustomControls(mapMock, [{ control: customControl, options: { position: 'top-left' } }])

    expect(mapMock.controls.add).toHaveBeenCalledWith(customControl, { position: 'top-left' })
  })

  it('should test useCreatePopup hook', () => {
    const { result } = renderHook(() => useCreatePopup({ closeButton: true }))
    expect(atlas.Popup).toHaveBeenCalledWith({ closeButton: true })
    expect(result.current).toBeDefined()
  })

  it('should test useMapEvent hook', () => {
    const clickHandler = vi.fn()
    const { unmount } = render(
      <AzureMap id="test-map">
        <EventTester eventName="click" handler={clickHandler} />
      </AzureMap>
    )

    const mockMapInstance = vi.mocked(atlas.Map).mock.results[0].value
    expect(mockMapInstance.events.add).toHaveBeenCalledWith('click', expect.any(Function))

    // Retrieve the registered function reference
    const registeredFn = mockMapInstance.events.add.mock.calls.find(
      (call: any) => call[0] === 'click'
    )[1]

    // Simulate map event trigger
    registeredFn({ position: [1, 2] })
    expect(clickHandler).toHaveBeenCalledWith({ position: [1, 2] })

    unmount()
    expect(mockMapInstance.events.remove).toHaveBeenCalledWith('click', registeredFn)
  })

  it('should test compat AzureMapsProvider and useAzureMaps hooks', () => {
    const mapSpy = vi.fn()
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})

    // Set NODE_ENV to development to trigger deprecation warning
    const oldNodeEnv = (globalThis as any).process?.env?.NODE_ENV
    if ((globalThis as any).process?.env) {
      (globalThis as any).process.env.NODE_ENV = 'development'
    }

    render(
      <AzureMapsProvider>
        <AzureMap id="test-map">
          <CompatTester onMap={mapSpy} />
        </AzureMap>
      </AzureMapsProvider>
    )

    expect(mapSpy).toHaveBeenCalledWith(expect.any(Object))
    expect(warnSpy).toHaveBeenCalled()

    // Restore NODE_ENV
    if ((globalThis as any).process?.env) {
      (globalThis as any).process.env.NODE_ENV = oldNodeEnv
    }
    warnSpy.mockRestore()
  })

  it('should test compat AzureMapLayerProvider component', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})

    // Set NODE_ENV to development to trigger deprecation warning
    const oldNodeEnv = (globalThis as any).process?.env?.NODE_ENV
    if ((globalThis as any).process?.env) {
      (globalThis as any).process.env.NODE_ENV = 'development'
    }

    render(
      <AzureMap id="test-map">
        <DataSource id="test-ds">
          <AzureMapLayerProvider
            id="compat-layer"
            type="SymbolLayer"
            options={{ iconOptions: { image: 'pin' } }}
          />
        </DataSource>
      </AzureMap>
    )

    const mockMapInstance = vi.mocked(atlas.Map).mock.results[0].value
    expect(mockMapInstance.layers.add).toHaveBeenCalledTimes(1)
    const layer = mockMapInstance.layers.add.mock.calls[0][0]
    expect(layer.getId()).toBe('compat-layer')

    expect(warnSpy).toHaveBeenCalled()

    // Restore NODE_ENV
    if ((globalThis as any).process?.env) {
      (globalThis as any).process.env.NODE_ENV = oldNodeEnv
    }
    warnSpy.mockRestore()
  })

  it('should test VectorTileSource source', () => {
    const { unmount } = render(
      <AzureMap id="test-map">
        <VectorTileSource id="tile-source" options={{ tiles: ['http://tile.url'] }} />
      </AzureMap>
    )

    const mockMapInstance = vi.mocked(atlas.Map).mock.results[0].value
    expect(mockMapInstance.sources.add).toHaveBeenCalledTimes(1)
    const sourceInstance = mockMapInstance.sources.add.mock.calls[0][0]
    expect(sourceInstance.getId()).toBe('tile-source')

    unmount()
    expect(mockMapInstance.sources.remove).toHaveBeenCalledWith(sourceInstance)
  })
})
