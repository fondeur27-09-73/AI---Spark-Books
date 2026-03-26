import React from 'react'

export default function Topbar({ pageLabel, user }) {
  const now = new Date()
  const dateStr = now.toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })

  return (
    <div className="topbar">
      <div className="topbar-left">
        <h1>{pageLabel}</h1>
        <p style={{ textTransform: 'capitalize' }}>{dateStr}</p>
      </div>
      <div className="topbar-actions">
        <div className="notif-btn" title="Notificaciones">
          🔔
          <span className="notif-dot"></span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 12px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 20, cursor: 'pointer' }}>
          <div style={{ width: 26, height: 26, borderRadius: '50%', background: 'linear-gradient(135deg, #4f8ef7, #f5c542)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700 }}>
            {user?.initials || 'US'}
          </div>
          <span style={{ fontSize: 13, fontWeight: 500 }}>{user?.name || 'Usuario'}</span>
        </div>
      </div>
    </div>
  )
}
