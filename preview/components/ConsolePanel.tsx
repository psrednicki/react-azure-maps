import React from 'react'
import { LogEntry } from '../types'

interface ConsolePanelProps {
  logs: LogEntry[]
  onClear: () => void
}

const ConsolePanel: React.FC<ConsolePanelProps> = ({ logs, onClear }) => {
  return (
    <div className="console-panel">
      <div className="console-header">
        <span>Event Logs / Console</span>
        <button
          className="btn"
          style={{ padding: '2px 8px', fontSize: '0.7rem' }}
          onClick={onClear}
        >
          Clear Console
        </button>
      </div>
      <div className="console-logs">
        {logs.length === 0 ? (
          <div style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>
            Console empty. Pan the map, click, or drag markers to log events...
          </div>
        ) : (
          logs.map((l) => (
            <div key={l.id} className="console-log-line">
              <span className="console-log-time">[{l.time}]</span>
              <span className={`console-log-type ${l.type}`}>{l.type}</span>
              <span className="console-log-msg">{l.msg}</span>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default ConsolePanel
