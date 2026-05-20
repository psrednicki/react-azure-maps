import { createContext, useContext } from 'react'
import type atlas from 'azure-maps-control'

export type DataSourceRef = atlas.source.DataSource | atlas.source.VectorTileSource

/**
 * Context holding the current data source reference.
 * Used by layers and features to register themselves.
 */
export const DataSourceContext = createContext<DataSourceRef | null>(null)

/**
 * Returns the current data source instance.
 *
 * Must be used within `<DataSource>` or `<VectorTileSource>`.
 *
 * @throws Error if used outside a data source provider
 */
export function useDataSource(): DataSourceRef {
  const ds = useContext(DataSourceContext)
  if (!ds) {
    throw new Error(
      '[react-azure-maps] useDataSource() must be used within <DataSource> or <VectorTileSource>.'
    )
  }
  return ds
}
