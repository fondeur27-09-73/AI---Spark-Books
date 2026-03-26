import React, { useState, useRef, useEffect } from 'react'

const INITIAL_MESSAGES = [
  { role: 'ai', text: '¡Hola! Soy tu asistente contable de **AI Spark Books**. Puedo ayudarte a:\n\n• 📄 Analizar y registrar facturas\n• 📊 Consultar tu estado financiero\n• 📥 Exportar reportes a Google Sheets o Excel\n• 💡 Resolver dudas sobre tus registros\n\n¿En qué puedo ayudarte hoy?' },
]

const QUICK = [
  '¿Cuál es mi balance de marzo?',
  'Analizar factura pendiente',
  'Exportar a Google Sheets',
  'Resumen semanal',
]

const AI_RESPONSES = {
  default: 'Entendido. Estoy procesando tu solicitud y revisando los registros. Te confirmo en un momento.',
  balance: 'Tu balance de **marzo 2025** es de **$31,000.00 MXN**.\n\n• Ingresos: +$83,000.00\n• Gastos: -$35,000.00\n• Costos: -$17,000.00\n\n📈 Estás un 8% por encima del mes anterior. ¡Muy bien!',
  factura: 'He recibido la solicitud de análisis de factura. Por favor sube el archivo en la sección de **Facturas** y lo procesaré automáticamente extrayendo: proveedor, fecha, monto, concepto y número de referencia.',
  sheets: 'Para exportar a **Google Sheets** necesito que conectes tu cuenta de Google en la sección de **Conexiones**. Una vez vinculado, la exportación es automática con un click.',
  resumen: 'Aquí tu resumen de esta semana:\n\n• 5 transacciones registradas\n• $12,500 en ingresos nuevos\n• $5,700 en egresos\n• 3 facturas subidas\n• Balance semanal: +$6,800 ✅',
}

function getAIResponse(msg) {
  const lower = msg.toLowerCase()
  if (lower.includes('balance') || lower.includes('marzo')) return AI_RESPONSES.balance
  if (lower.includes('factura') || lower.includes('analiz')) return AI_RESPONSES.factura
  if (lower.includes('sheets') || lower.includes('google')) return AI_RESPONSES.sheets
  if (lower.includes('resumen') || lower.includes('semana')) return AI_RESPONSES.resumen
  return AI_RESPONSES.default
}

export default function Asistente() {
  const [messages, setMessages] = useState(INITIAL_MESSAGES)
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const bottomRef = useRef()

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, typing])

  const send = (text) => {
    const msg = text || input.trim()
    if (!msg) return
    setInput('')
    setMessages(prev => [...prev, { role: 'user', text: msg }])
    setTyping(true)
    setTimeout(() => {
      setTyping(false)
      setMessages(prev => [...prev, { role: 'ai', text: getAIResponse(msg) }])
    }, 1400)
  }

  const renderText = (text) => {
    return text.split('\n').map((line, i) => {
      const bold = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      return <div key={i} style={{ minHeight: line === '' ? 8 : undefined }} dangerouslySetInnerHTML={{ __html: bold }} />
    })
  }

  return (
    <div className="card" style={{ height: 'calc(100vh - var(--topbar-height) - 56px)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* Header */}
      <div style={{ padding: '18px 24px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'linear-gradient(135deg, #4f8ef7, #f5c542)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>⚡</div>
        <div>
          <div style={{ fontWeight: 700 }}>Asistente IA · AI Spark Books</div>
          <div style={{ fontSize: 11, color: 'var(--accent-green)', display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent-green)', display: 'inline-block' }}></span>
            En línea
          </div>
        </div>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
        {messages.map((m, i) => (
          <div key={i} className={`msg ${m.role === 'user' ? 'user' : 'ai'}`}>
            <div className={`msg-avatar ${m.role}`}>{m.role === 'ai' ? '⚡' : '👤'}</div>
            <div className="msg-bubble">{renderText(m.text)}</div>
          </div>
        ))}
        {typing && (
          <div className="msg ai">
            <div className="msg-avatar ai">⚡</div>
            <div className="msg-bubble" style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>Analizando...</div>
          </div>
        )}
        <div ref={bottomRef}></div>
      </div>

      {/* Quick replies */}
      <div style={{ padding: '8px 24px', display: 'flex', gap: 8, flexWrap: 'wrap', borderTop: '1px solid var(--border)' }}>
        {QUICK.map(q => (
          <button key={q} className="btn btn-ghost btn-sm" onClick={() => send(q)}>{q}</button>
        ))}
      </div>

      {/* Input */}
      <div style={{ padding: '12px 24px', display: 'flex', gap: 10 }}>
        <input
          className="input"
          placeholder="Escribe tu consulta contable..."
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && send()}
        />
        <button className="btn btn-primary" onClick={() => send()} style={{ flexShrink: 0 }} disabled={typing}>
          {typing ? '...' : '→'}
        </button>
      </div>
    </div>
  )
}
