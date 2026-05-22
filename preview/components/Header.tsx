import React from 'react'
import { AuthState } from '../types'

interface HeaderProps {
  authMethod: AuthState['authMethod']
  onClearKey: () => void
}

const Header: React.FC<HeaderProps> = ({ authMethod, onClearKey }) => {
  return (
    <header className="header">
      <div className="header-title">
        <h1>React Azure Maps</h1>
        <span className="tag">Developer Playground</span>
      </div>
      <div className="auth-panel">
        <span>Auth: {authMethod === 'anonymous' ? 'Anonymous Token' : 'Subscription Key'}</span>
        <button
          className="btn btn-danger"
          style={{ padding: '4px 10px', fontSize: '0.75rem' }}
          onClick={onClearKey}
        >
          Change Auth / Key
        </button>
      </div>
    </header>
  )
}

export default Header
