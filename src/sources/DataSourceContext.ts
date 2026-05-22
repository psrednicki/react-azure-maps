import { createContext, useContext } from 'react'
import type atlas from 'azure-maps-control'

export type DataSourceRef = atlas.source.DataSource | atlas.source.VectorTileSource

/**
 * Value held in DataSourceContext.
 *
 * `source`    – the raw atlas DataSource / VectorTileSource instance.
 * `isMounted` – ref-like getter; returns true once the source has been added
 *               to the map (after its own useEffect runs).
 * `subscribe` – layers call this to register a callback that is invoked once
 *               the source is mounted.  If the source is already mounted the
 *               callback is called synchronously.
 */
export interface DataSourceContextValue {
  source: DataSourceRef
  isMounted: () => boolean
  subscribe: (cb: () => void) => () => void
}

export const DataSourceContext = createContext<DataSourceContextValue | null>(null)

/**
 * Returns the current data source instance.
 * Must be used within `<DataSource>` or `<VectorTileSource>`.
 */
export function useDataSource(): DataSourceRef {
  const ctx = useContext(DataSourceContext)
  if (!ctx) {
    throw new Error(
      '[react-azure-maps] useDataSource() must be used within <DataSource> or <VectorTileSource>.'
    )
  }
  return ctx.source
}
