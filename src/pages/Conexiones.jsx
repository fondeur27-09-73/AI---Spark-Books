import React, { useState } from 'react'
import { getApiKey, setApiKey } from '../services/claude'

const CONNECTIONS = [
  {
    key: 'google',
    name: 'Google',
    desc: 'Google Drive + Google Sheets',
    emoji: (
      <svg width="36" height="36" viewBox="0 0 48 48">
        <path fill="#4285F4" d="M43.6 20.1H42V20H24v8h11.3C33.6 33.1 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.1 7.9 2.9l5.7-5.7C34 6.7 29.3 4.5 24 4.5 12.7 4.5 3.5 13.7 3.5 25S12.7 45.5 24 45.5 44.5 36.3 44.5 25c0-1.6-.2-3.2-.9-4.9z"/>
        <path fill="#34A853" d="M6.3 15.6l6.6 4.8C14.7 16.2 19 13 24 13c3.1 0 5.8 1.1 7.9 2.9l5.7-5.7C34 6.7 29.3 4.5 24 4.5c-7.6 0-14.2 4.3-17.7 11.1z"/>
        <path fill="#FBBC05" d="M24 45.5c5.2 0 9.9-1.9 13.5-5l-6.2-5.3C29.4 36.8 26.8 38 24 38c-5.2 0-9.6-3.5-11.2-8.3l-6.5 5C9.6 41.1 16.3 45.5 24 45.5z"/>
        <path fill="#EA4335" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.3-2.3 4.2-4.2 5.6l6.2 5.3c-.4.4 6.7-4.9 6.7-13.9 0-1.6-.2-3.2-.4-4.9z"/>
      </svg>
    ),
    features: ['Google Drive: almacenamiento de facturas', 'Google Sheets: base de datos automática', 'Sincronización en tiempo real'],
    connected: false,
  },
  {
    key: 'email',
    name: 'Email / SMTP',
    desc: 'Envío automático de reportes',
    emoji: <span style={{ fontSize: 36 }}>📧</span>,
    features: ['Reportes mensuales automáticos', 'Alertas de transacciones', 'Envío de facturas por correo'],
    connected: false,
  },
]

export default function Conexiones() {
  const [conns, setConns] = useState(CONNECTIONS)
  const [connecting, setConnecting] = useState(null)

  // Claude API Key
  const [apiKey, setApiKeyState] = useState(getApiKey())
  const [showKey, setShowKey] = useState(false)
  const [saved, setSaved] = useState(false)

  const saveApiKey = () => {
    setApiKey(apiKey)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const toggle = (key) => {
    const c = conns.find(c => c.key === key)
    if (c.connected) {
      setConns(prev => prev.map(x => x.key === key ? { ...x, connected: false } : x))
    } else {
      setConnecting(key)
      setTimeout(() => {
        setConnecting(null)
        setConns(prev => prev.map(x => x.key === key ? { ...x, connected: true } : x))
      }, 2000)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

      {/* ── Claude API Key ── */}
      <div className="card card-pad" style={{ borderColor: 'rgba(79,142,247,0.3)', background: 'rgba(79,142,247,0.04)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <span style={{ fontSize: 28 }}>⚡</span>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15 }}>Claude AI — Motor de análisis</div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
              Tu API Key de Anthropic para analizar facturas automáticamente
            </div>
          </div>
          <span className={`badge ${getApiKey() ? 'badge-green' : 'badge-red'}`} style={{ marginLeft: 'auto' }}>
            {getApiKey() ? '✅ Activo' : '⬜ Sin configurar'}
          </span>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <div style={{ flex: 1, position: 'relative' }}>
            <input
              className="input"
              type={showKey ? 'text' : 'password'}
              placeholder="sk-ant-api03-..."
              value={apiKey}
              onChange={e => setApiKeyState(e.target.value)}
              style={{ paddingRight: 40 }}
            />
            <button
              onClick={() => setShowKey(s => !s)}
              style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: 16 }}
            >{showKey ? '🙈' : '👁️'}</button>
          </div>
          <button className={`btn ${saved ? 'btn-gold' : 'btn-primary'}`} onClick={saveApiKey} style={{ flexShrink: 0 }}>
            {saved ? '✅ Guardado' : 'Guardar'}
          </button>
        </div>

        <div style={{ marginTop: 12, fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.6 }}>
          💡 Obtén tu API Key en{' '}
          <a href="https://console.anthropic.com" target="_blank" rel="noreferrer" style={{ color: 'var(--accent-blue)' }}>
            console.anthropic.com
          </a>
          {' '}· Costo estimado: ~$0.01–$0.05 por factura analizada
        </div>
      </div>

      {/* ── Cloud Integrations ── */}
      <div className="card card-pad" style={{ background: 'rgba(255,255,255,0.02)', borderColor: 'var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, marginBottom: 20 }}>
          <span style={{ fontSize: 26 }}>🔗</span>
          <div>
            <div style={{ fontWeight: 700, marginBottom: 4 }}>Integra tu nube</div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              Conecta Google para que las facturas y reportes se guarden automáticamente en Drive y Sheets.
            </div>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
          {conns.map(c => (
            <div key={c.key} className="card connect-card">
              <div className="connect-logo">{c.emoji}</div>
              <div className="connect-name">{c.name}</div>
              <div className="connect-status" style={{ color: c.connected ? 'var(--accent-green)' : 'var(--text-muted)' }}>
                {c.connected ? '✅ Conectado' : '⬜ No conectado'}
              </div>
              <div style={{ marginBottom: 16 }}>
                {c.features.map(f => (
                  <div key={f} style={{ fontSize: 11, color: 'var(--text-secondary)', textAlign: 'left', padding: '3px 0', borderBottom: '1px solid var(--border)', display: 'flex', gap: 6 }}>
                    <span style={{ color: 'var(--accent-blue)', fontSize: 10 }}>●</span>{f}
                  </div>
                ))}
              </div>
              <button
                className={`btn ${c.connected ? 'btn-danger' : 'btn-primary'} btn-sm`}
                style={{ width: '100%', justifyContent: 'center' }}
                onClick={() => toggle(c.key)}
                disabled={connecting === c.key}
              >
                {connecting === c.key ? <span className="spin">⟳</span> : null}
                &nbsp;{connecting === c.key ? 'Conectando...' : c.connected ? 'Desconectar' : `Conectar ${c.name}`}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Google Sheets Preview */}
      <div className="card card-pad">
        <div className="section-header">
          <div>
            <div className="section-title">📊 Vista previa · Google Sheets</div>
            <div className="section-sub">Así verás tus datos exportados automáticamente</div>
          </div>
        </div>
        <div style={{ background: 'rgba(255,255,255,0.02)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--border)' }}>
          <div style={{ background: '#1a6634', padding: '8px 16px', display: 'flex', alignItems: 'center', gap: 8 }}>
            <span>📗</span><span style={{ fontSize: 13, fontWeight: 600 }}>AI_Spark_Books_2025.gsheet</span>
          </div>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>{['Fecha', 'Descripción', 'Categoría', 'Monto', 'Referencia', 'Método'].map(h => <th key={h}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {[
                  ['2025-03-24', 'Factura cliente Omega Corp', 'Ingreso', '$12,500.00', 'OC-2025-001', 'Transferencia'],
                  ['2025-03-23', 'Renta oficina marzo', 'Gasto', '-$3,200.00', 'RENT-0323', 'Cheque'],
                  ['2025-03-22', 'Proveedor materiales XYZ', 'Costo', '-$4,800.00', 'PROV-XYZ-44', 'Transferencia'],
                ].map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j}>{cell}</td>)}</tr>)}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
