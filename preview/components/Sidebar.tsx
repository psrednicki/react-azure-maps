import React from 'react'

interface SidebarProps {
  activeTab: string
  setActiveTab: (tab: string) => void
  children: React.ReactNode
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, children }) => {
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
