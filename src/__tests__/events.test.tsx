import { describe, it, expect, vi, beforeEach } from 'vitest'
vi.mock('azure-maps-control')

import { render, act } from '@testing-library/react'
import React, { useState } from 'react'
import * as atlas from 'azure-maps-control'

import {
  AzureMap,
  DataSource,
  AzureMapHtmlMarker,
} from '../index'

beforeEach(() => {
  vi.clearAllMocks()
})

describe('Event listener stability and closure correctness', () => {
  it('should call the latest event handler callback without re-registering it on marker', () => {
    let mockCallback = vi.fn()

    const TestComponent = ({ onCheck }: { onCheck: () => void }) => {
      const [count, setCount] = useState(0)

      mockCallback = vi.fn(() => {
        onCheck()
        setCount((c) => c + 1)
      })

      return (
        <AzureMap id="test-map">
          <AzureMapHtmlMarker
            options={{ position: [21, 52] }}
            events={[{ eventName: 'click', callback: mockCallback }]}
          />
        </AzureMap>
      )
    }

    const onCheck = vi.fn()
    const { rerender } = render(<TestComponent onCheck={onCheck} />)

    const mockMapInstance = vi.mocked(atlas.Map).mock.results[0].value
    const markerInstance = mockMapInstance.markers.add.mock.calls[0][0]

    // Verify first event registration
    const clickCalls = mockMapInstance.events.add.mock.calls.filter((c: any) => c[0] === 'click')
    expect(clickCalls).toHaveLength(1)
    const firstCallArgs = clickCalls[0]
    expect(firstCallArgs[0]).toBe('click')
    expect(firstCallArgs[1]).toBe(markerInstance)
    const registeredHandler = firstCallArgs[2]

    // Clear auto-fire calls from initialization
    onCheck.mockClear()

    // Simulate clicking/firing the registered handler once
    act(() => {
      registeredHandler()
    })
    expect(onCheck).toHaveBeenCalledTimes(1)

    // Trigger state change or prop change to see if it updates the callback in ref
    rerender(<TestComponent onCheck={onCheck} />)

    // Verify events.add was NOT called a second time for 'click'
    const afterRerenderClickCalls = mockMapInstance.events.add.mock.calls.filter((c: any) => c[0] === 'click')
    expect(afterRerenderClickCalls).toHaveLength(1)

    // Clear history again
    onCheck.mockClear()

    // Simulate clicking/firing the registered handler a second time
    act(() => {
      registeredHandler()
    })
    expect(onCheck).toHaveBeenCalledTimes(1)
  })

  it('should handle object-based events on DataSource with stable callbacks', () => {
    let mockCallback = vi.fn()

    const TestComponent = ({ onCheck }: { onCheck: () => void }) => {
      const [count, setCount] = useState(0)

      mockCallback = vi.fn(() => {
        onCheck()
        setCount((c) => c + 1)
      })

      return (
        <AzureMap id="test-map">
          <DataSource id="test-ds" events={{ click: mockCallback }} />
        </AzureMap>
      )
    }

    const onCheck = vi.fn()
    const { rerender } = render(<TestComponent onCheck={onCheck} />)

    const mockMapInstance = vi.mocked(atlas.Map).mock.results[0].value
    const dsInstance = mockMapInstance.sources.add.mock.calls[0][0]

    // Verify first event registration
    const clickCalls = mockMapInstance.events.add.mock.calls.filter((c: any) => c[0] === 'click')
    expect(clickCalls).toHaveLength(1)
    const firstCallArgs = clickCalls[0]
    expect(firstCallArgs[0]).toBe('click')
    expect(firstCallArgs[1]).toBe(dsInstance)
    const registeredHandler = firstCallArgs[2]

    // Clear auto-fire calls from initialization
    onCheck.mockClear()

    // Fire the handler
    act(() => {
      registeredHandler()
    })
    expect(onCheck).toHaveBeenCalledTimes(1)

    // Rerender to simulate callback ref change
    rerender(<TestComponent onCheck={onCheck} />)

    // Verify events.add was NOT called again for 'click'
    const afterRerenderClickCalls = mockMapInstance.events.add.mock.calls.filter((c: any) => c[0] === 'click')
    expect(afterRerenderClickCalls).toHaveLength(1)

    // Clear history again
    onCheck.mockClear()

    // Fire again
    act(() => {
      registeredHandler()
    })
    expect(onCheck).toHaveBeenCalledTimes(1)
  })
})
