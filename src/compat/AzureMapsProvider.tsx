import type { ReactNode } from 'react'

/**
 * @deprecated `AzureMapsProvider` is no longer needed in v2.
 * `<AzureMap>` now includes the provider automatically.
 * Simply remove the wrapping `<AzureMapsProvider>`.
 *
 * This component is a pass-through for backward compatibility.
 */
export function AzureMapsProvider({ children }: { children?: ReactNode }) {
  if (typeof globalThis !== 'undefined' && (globalThis as any).process?.env?.NODE_ENV === 'development') {
    console.warn(
      '[react-azure-maps] AzureMapsProvider is deprecated in v2. ' +
        '<AzureMap> now includes the provider. Remove the wrapping <AzureMapsProvider>.'
    )
  }
  return <>{children}</>
}
