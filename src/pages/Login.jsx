import React, { useState } from 'react'

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!email || !password) return
    setLoading(true)
    setTimeout(() => {
      const initials = email.split('@')[0].slice(0, 2).toUpperCase()
      onLogin({ email, name: email.split('@')[0], initials })
    }, 1200)
  }

  const handleGoogle = () => {
    setLoading(true)
    setTimeout(() => onLogin({ email: 'usuario@gmail.com', name: 'Usuario', initials: 'US' }), 1000)
  }

  return (
    <div className="login-page">
      <div className="login-box">
        <div className="login-card">
          <div className="login-logo">
            <div className="login-logo-icon">⚡</div>
            <div className="login-logo-text">
              <span className="brand">AI Spark</span>
              <span className="product">Books</span>
            </div>
          </div>
          <h2 className="login-title">Bienvenido de vuelta</h2>
          <p className="login-sub">Ingresa a tu plataforma de contabilidad inteligente</p>

          <button className="btn-google" onClick={handleGoogle} disabled={loading}>
            <svg width="18" height="18" viewBox="0 0 18 18">
              <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.616z"/>
              <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.258c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z"/>
              <path fill="#FBBC05" d="M3.964 10.707A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.707V4.961H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.039l3.007-2.332z"/>
              <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.961L3.964 7.293C4.672 5.163 6.656 3.58 9 3.58z"/>
            </svg>
            {loading ? 'Conectando...' : 'Continuar con Google'}
          </button>

          <div className="login-divider"><span>o ingresa con tu email</span></div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Correo electrónico</label>
              <input className="input" type="email" placeholder="nombre@empresa.com" value={email} onChange={e => setEmail(e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Contraseña</label>
              <input className="input" type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} required />
            </div>
            <button className="btn btn-primary" type="submit" disabled={loading} style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}>
              {loading ? <span className="spin">⟳</span> : '→'} &nbsp;{loading ? 'Ingresando...' : 'Ingresar'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: 20, fontSize: 11, color: 'var(--text-muted)' }}>
            ¿Problemas para acceder? <span style={{ color: 'var(--accent-blue)', cursor: 'pointer' }}>Escríbenos</span>
          </p>
        </div>
        <p style={{ textAlign: 'center', marginTop: 16, fontSize: 11, color: 'var(--text-muted)' }}>
          © 2025 AI Spark · Todos los derechos reservados
        </p>
      </div>
    </div>
  )
}
