import { createContext, useContext } from 'react'
import type atlas from 'azure-maps-control'

/**
 * Context holding the Azure Maps instance.
 * null when map is not yet initialized or disposed.
 */
export const MapContext = createContext<atlas.Map | null>(null)

/**
 * Returns the Azure Maps map instance.
 *
 * Must be used within the tree rendered by `<AzureMap>` — children are
 * only rendered after the map fires its `'ready'` event, so the context
 * value is guaranteed to be non-null.
 *
 * @throws Error if used outside `<AzureMap>` or before the map is ready
 *
 * @example
 * ```tsx
 * function MyComponent() {
 *   const map = useMap()
 *   // map is atlas.Map — safe to use
 * }
 * ```
 */
export function useMap(): atlas.Map {
  const map = useContext(MapContext)
  if (!map) {
    throw new Error(
      '[react-azure-maps] useMap() must be used within <AzureMap>. ' +
        'The map instance is only available after initialization.'
    )
  }
  return map
}
