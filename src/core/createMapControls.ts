import * as atlas from 'azure-maps-control'
import type {
  CompassControlOptions,
  ControlOptions,
  FullscreenControlOptions,
  PitchControlOptions,
  ScaleControlOptions,
  StyleControlOptions,
  TrafficControlOptions,
  ZoomControlOptions,
} from 'azure-maps-control'
import type { ControlConfig, ControlType, CustomControlConfig } from '../types/map'

/**
 * Creates a built-in Azure Maps control instance by type name.
 */
function createControl(
  type: ControlType,
  controlOptions?: ControlOptions
): atlas.control.ControlBase | undefined {
  switch (type) {
    case 'CompassControl':
      return new atlas.control.CompassControl(controlOptions as CompassControlOptions)
    case 'PitchControl':
      return new atlas.control.PitchControl(controlOptions as PitchControlOptions)
    case 'StyleControl':
      return new atlas.control.StyleControl(controlOptions as StyleControlOptions)
    case 'ZoomControl':
      return new atlas.control.ZoomControl(controlOptions as ZoomControlOptions)
    case 'TrafficControl':
      return new atlas.control.TrafficControl(controlOptions as TrafficControlOptions)
    case 'TrafficLegendControl':
      return new atlas.control.TrafficLegendControl()
    case 'ScaleControl':
      return new atlas.control.ScaleControl(controlOptions as ScaleControlOptions)
    case 'FullscreenControl':
      return new atlas.control.FullscreenControl(controlOptions as FullscreenControlOptions)
    default:
      console.warn(`[react-azure-maps] Unknown control type: ${type}`)
      return undefined
  }
}

/**
 * Adds built-in controls to the map.
 */
export function createMapControls(map: atlas.Map, controls: ControlConfig[]): void {
  controls.forEach(({ type, options, controlOptions }) => {
    const control = createControl(type, controlOptions)
    if (control) {
      map.controls.add(control as atlas.control.ControlBase, options as ControlOptions)
    }
  })
}

/**
 * Adds custom controls to the map.
 */
export function createMapCustomControls(
  map: atlas.Map,
  customControls: CustomControlConfig[]
): void {
  customControls.forEach(({ control, options }) => {
    map.controls.add(control, options)
  })
}
