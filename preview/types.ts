import { AuthenticationType } from '../src/types'

export interface LogEntry {
  id: string
  time: string
  type: string
  msg: string
}

export interface MarkerData {
  id: string
  position: [number, number]
  color: string
  draggable: boolean
  clickCount: number
}

export interface PointFeature {
  id: string
  coord: [number, number]
}

export interface AuthState {
  authMethod: 'subscriptionKey' | 'anonymous'
  subscriptionKey: string
  clientId: string
  tokenUrl: string
}
