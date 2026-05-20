import { useContext } from 'react'
import { MapContext } from '../core/MapContext'
import type { IAzureMapsContextProps } from '../types/compat'

/**
 * @deprecated Use `useMap()` instead for direct access to the map instance.
 *
 * This hook provides backward compatibility with the v1 context shape.
 * It returns a v1-compatible object, but `setMapRef`, `removeMapRef`, and
 * `setMapReady` are no-ops since map lifecycle is now managed internally.
 */
export function useAzureMaps(): IAzureMapsContextProps {
  const mapRef = useContext(MapContext)
  return {
    mapRef,
    isMapReady: mapRef !== null,
    setMapRef: () => {
      console.warn('[react-azure-maps] setMapRef() is a no-op in v2. Map lifecycle is managed internally.')
    },
    removeMapRef: () => {
      console.warn('[react-azure-maps] removeMapRef() is a no-op in v2. Map lifecycle is managed internally.')
    },
    setMapReady: () => {
      console.warn('[react-azure-maps] setMapReady() is a no-op in v2. Map lifecycle is managed internally.')
    },
  }
}
