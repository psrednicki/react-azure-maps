import '@testing-library/jest-dom/vitest'
import { vi } from 'vitest'

// Mock crypto.randomUUID for test environment
if (!globalThis.crypto?.randomUUID) {
  Object.defineProperty(globalThis, 'crypto', {
    value: {
      ...globalThis.crypto,
      randomUUID: () => '00000000-0000-0000-0000-000000000000',
    },
  })
}

// Polyfill missing JSDOM APIs for azure-maps-control
if (typeof window !== 'undefined') {
  if (!window.URL.createObjectURL) {
    window.URL.createObjectURL = () => 'blob:mock-url'
  }
  if (!window.URL.revokeObjectURL) {
    window.URL.revokeObjectURL = () => {}
  }
  if (!window.Worker) {
    class MockWorker {
      postMessage = vi.fn()
      terminate = vi.fn()
      onmessage = vi.fn()
      onerror = vi.fn()
      addEventListener = vi.fn()
      removeEventListener = vi.fn()
    }
    (window as any).Worker = MockWorker
  }
}
