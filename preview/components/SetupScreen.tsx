import React, { useState, useEffect } from 'react'
import { AuthState } from '../types'

interface SetupScreenProps {
  onSetAuth: (auth: AuthState) => void
}

const SetupScreen: React.FC<SetupScreenProps> = ({ onSetAuth }) => {
  const [authMethod, setAuthMethod] = useState<AuthState['authMethod']>('subscriptionKey')
  const [subscriptionKey, setSubscriptionKey] = useState('')
  const [clientId, setClientId] = useState('')
  const [tokenUrl, setTokenUrl] = useState('')

  // Load defaults from environment variables if present
  useEffect(() => {
    const getEnv = (key: string): string => {
      if (typeof process !== 'undefined' && process.env && process.env[key]) {
        return process.env[key] as string
      }
      try {
        const metaEnv = new Function('return import.meta.env')()
        if (metaEnv && metaEnv[key]) {
          return metaEnv[key]
        }
      } catch (e) {}
      return ''
    }

    const envSubKey =
      getEnv('VITE_AZURE_MAPS_SUB_KEY') || getEnv('VITE_AZURE_MAPS_SUBSCRIPTION_KEY')
    const envClientId = getEnv('VITE_AZURE_MAPS_CLIENT_ID')
    const envTokenUrl = getEnv('VITE_AZURE_MAPS_TOKEN_URL')

    if (envSubKey) setSubscriptionKey(envSubKey)
    if (envClientId) setClientId(envClientId)
    if (envTokenUrl) setTokenUrl(envTokenUrl)
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (authMethod === 'subscriptionKey') {
      if (subscriptionKey.trim()) {
        onSetAuth({
          authMethod: 'subscriptionKey',
          subscriptionKey: subscriptionKey.trim(),
          clientId: '',
          tokenUrl: ''
        })
      }
    } else {
      if (clientId.trim() && tokenUrl.trim()) {
        onSetAuth({
          authMethod: 'anonymous',
          subscriptionKey: '',
          clientId: clientId.trim(),
          tokenUrl: tokenUrl.trim()
        })
      }
    }
  }

  return (
    <div className="setup-screen">
      <div className="setup-card" style={{ maxWidth: '520px', width: '100%' }}>
        <h2>Azure Maps API Setup</h2>
        <p>Choose an authentication method to load the map.</p>

        <div
          style={{
            display: 'flex',
            gap: '8px',
            marginBottom: '16px',
            borderBottom: '1px solid var(--border-color)',
            paddingBottom: '12px'
          }}
        >
          <button
            type="button"
            className={`btn ${authMethod === 'subscriptionKey' ? 'btn-primary' : ''}`}
            style={{ flex: 1 }}
            onClick={() => setAuthMethod('subscriptionKey')}
          >
            Subscription Key
          </button>
          <button
            type="button"
            className={`btn ${authMethod === 'anonymous' ? 'btn-primary' : ''}`}
            style={{ flex: 1 }}
            onClick={() => setAuthMethod('anonymous')}
          >
            Anonymous Token
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}
        >
          {authMethod === 'subscriptionKey' ? (
            <div className="form-group">
              <label className="form-label" style={{ textAlign: 'left' }}>
                Subscription Key
              </label>
              <input
                type="password"
                className="auth-input"
                style={{ width: '100%', fontSize: '0.9rem', padding: '10px' }}
                placeholder="Enter subscription key (or VITE_AZURE_MAPS_SUB_KEY)..."
                value={subscriptionKey}
                onChange={(e) => setSubscriptionKey(e.target.value)}
                required
              />
            </div>
          ) : (
            <>
              <div className="form-group">
                <label className="form-label" style={{ textAlign: 'left' }}>
                  Client ID
                </label>
                <input
                  type="text"
                  className="auth-input"
                  style={{ width: '100%', fontSize: '0.9rem', padding: '10px' }}
                  placeholder="Enter Client ID (or VITE_AZURE_MAPS_CLIENT_ID)..."
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" style={{ textAlign: 'left' }}>
                  Token Service URL
                </label>
                <input
                  type="url"
                  className="auth-input"
                  style={{ width: '100%', fontSize: '0.9rem', padding: '10px' }}
                  placeholder="https://example.com/api/token (or VITE_AZURE_MAPS_TOKEN_URL)..."
                  value={tokenUrl}
                  onChange={(e) => setTokenUrl(e.target.value)}
                  required
                />
              </div>
            </>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', padding: '10px', marginTop: '8px' }}
          >
            Get Started
          </button>
        </form>
      </div>
    </div>
  )
}

export default SetupScreen
