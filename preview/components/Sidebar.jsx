import React from 'react'

const Sidebar = ({ activeTab, setActiveTab, children }) => {
  return (
    <aside className="sidebar">
      <nav className="tab-nav">
        {['camera', 'markers', 'popups', 'layers', 'controls'].map((tab) => (
          <button
            key={tab}
            className={`tab-button ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab.charAt(0).toUpperCase() +
              tab.slice(1).replace('camera', 'Camera & Style').replace('layers', 'Data & Layers')}
          </button>
        ))}
      </nav>
      <div className="tab-content">{children}</div>
    </aside>
  )
}

export default Sidebar
