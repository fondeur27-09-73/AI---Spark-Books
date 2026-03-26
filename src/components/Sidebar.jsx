import React from 'react'

const NAV = [
  { key: 'dashboard', icon: '📊', label: 'Dashboard' },
  { key: 'facturas', icon: '📄', label: 'Facturas' },
  { key: 'transacciones', icon: '💳', label: 'Transacciones' },
  { key: 'reportes', icon: '📈', label: 'Reportes' },
  { section: 'Herramientas' },
  { key: 'asistente', icon: '🤖', label: 'Asistente IA' },
  { key: 'conexiones', icon: '🔗', label: 'Conexiones' },
]

export default function Sidebar({ activePage, onNavigate, user, onLogout }) {
  return (
    <nav className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">⚡</div>
        <div className="sidebar-logo-text">
          <div className="brand">AI Spark</div>
          <div className="product">Books</div>
        </div>
      </div>

      <div className="sidebar-nav">
        <div className="nav-section-label">Principal</div>
        {NAV.map((item, i) =>
          item.section
            ? <div key={i} className="nav-section-label" style={{ marginTop: 20 }}>{item.section}</div>
            : (
              <div
                key={item.key}
                className={`nav-item ${activePage === item.key ? 'active' : ''}`}
                onClick={() => onNavigate(item.key)}
              >
                <span className="nav-icon">{item.icon}</span>
                {item.label}
              </div>
            )
        )}
      </div>

      <div className="sidebar-footer">
        <div className="user-card" onClick={onLogout} title="Cerrar sesión">
          <div className="user-avatar">{user?.initials || 'US'}</div>
          <div className="user-info">
            <div className="name">{user?.name || 'Usuario'}</div>
            <div className="role">Cerrar sesión →</div>
          </div>
        </div>
      </div>
    </nav>
  )
}
