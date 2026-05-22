import { memo, useEffect, useRef } from 'react'
import * as atlas from 'azure-maps-control'
import { useDataSource } from '../sources/DataSourceContext'
import { createGeometry } from './geometry'
import type { FeatureProps } from '../types/feature'

/**
 * Declarative feature component.
 *
 * Creates a geometry (Point, LineString, Polygon, etc.) and adds it to
 * the parent DataSource as either a Shape (mutable) or Feature (static).
 *
 * @example
 * ```tsx
 * <DataSource id="points">
 *   <AzureMapFeature
 *     type="Point"
 *     coordinate={[0, 51.5]}
 *     variant="shape"
 *     properties={{ title: "London" }}
 *   />
 *   <SymbolLayer />
 * </DataSource>
 * ```
 */
export const AzureMapFeature = memo(function AzureMapFeature({
  type,
  coordinate,
  coordinates,
  multipleCoordinates,
  multipleDimensionCoordinates,
  bbox,
  id,
  properties,
  variant = 'feature',
  setCoords,
  setProperties,
}: FeatureProps) {
  const dataSource = useDataSource()
  const entityRef = useRef<atlas.Shape | atlas.data.Feature<atlas.data.Geometry, any> | null>(null)

  // Create geometry and entity on mount, remove on unmount
  useEffect(() => {
    if (!(dataSource instanceof atlas.source.DataSource)) {
      console.error(
        `[react-azure-maps] AzureMapFeature requires a DataSource parent, not VectorTileSource.`
      )
      return
    }

    const geometry = createGeometry(type, {
      coordinate,
      coordinates,
      multipleCoordinates,
      multipleDimensionCoordinates,
      bbox,
    })

    if (!geometry) return

    const entity =
      variant === 'shape'
        ? new atlas.Shape(geometry, id, properties)
        : new atlas.data.Feature(geometry, properties, id)

    entityRef.current = entity
    dataSource.add(entity)

    return () => {
      if (entityRef.current) {
        dataSource.remove(entityRef.current)
        entityRef.current = null
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataSource])

  // Dynamic coordinate update (Shape variant only)
  useEffect(() => {
    if (entityRef.current instanceof atlas.Shape && setCoords) {
      entityRef.current.setCoordinates(setCoords)
    }
  }, [setCoords])

  // Dynamic properties update (Shape variant only)
  useEffect(() => {
    if (entityRef.current instanceof atlas.Shape && setProperties) {
      entityRef.current.setProperties(setProperties)
    }
  }, [setProperties])

  return null
})
