import React, { useState, useRef } from 'react'
import { analyzeInvoice, getApiKey } from '../services/claude'

const SAMPLE_INVOICES = [
  { id: 1, name: 'Factura_OmegaCorp_001.jpg', size: '1.2 MB', date: '2025-03-24', status: 'Analizado', type: 'image' },
  { id: 2, name: 'Recibo_Renta_Mar.pdf', size: '340 KB', date: '2025-03-23', status: 'Analizado', type: 'pdf' },
  { id: 3, name: 'Factura_BetaSA_032.jpg', size: '890 KB', date: '2025-03-21', status: 'Pendiente', type: 'image' },
]

function fileToBase64(file) {
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      const b64 = e.target.result.split(',')[1]
      resolve({ b64, mediaType: file.type || 'image/jpeg' })
    }
    reader.readAsDataURL(file)
  })
}

export default function Facturas({ onAddTransaction, onNavigate }) {
  const [invoices, setInvoices] = useState(SAMPLE_INVOICES)
  const [dragOver, setDragOver] = useState(false)
  const [cameraOpen, setCameraOpen] = useState(false)
  const [stream, setStream] = useState(null)
  const [captured, setCaptured] = useState(null)

  // Analysis state
  const [analyzing, setAnalyzing] = useState(false)
  const [analyzeResult, setAnalyzeResult] = useState(null)
  const [analyzeError, setAnalyzeError] = useState(null)
  const [pendingFile, setPendingFile] = useState(null)

  const videoRef = useRef()
  const canvasRef = useRef()
  const fileInputRef = useRef()

  const hasApiKey = !!getApiKey()

  // ── Camera ──
  const openCamera = async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
      setStream(s)
      setCameraOpen(true)
      setCaptured(null)
      setTimeout(() => { if (videoRef.current) videoRef.current.srcObject = s }, 100)
    } catch {
      alert('No se pudo acceder a la cámara. Verifica los permisos del navegador.')
    }
  }

  const closeCamera = () => {
    if (stream) stream.getTracks().forEach(t => t.stop())
    setStream(null)
    setCameraOpen(false)
    setCaptured(null)
  }

  const capturePhoto = () => {
    const video = videoRef.current
    const canvas = canvasRef.current
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    canvas.getContext('2d').drawImage(video, 0, 0)
    const dataUrl = canvas.toDataURL('image/jpeg')
    setCaptured(dataUrl)
  }

  const saveCameraCapture = async () => {
    const b64 = captured.split(',')[1]
    const name = `Captura_${new Date().toISOString().slice(0, 10)}.jpg`
    addInvoiceAndAnalyze(name, '~foto', 'camera', b64, 'image/jpeg', captured)
    closeCamera()
  }

  // ── File upload ──
  const handleFiles = async (files) => {
    for (const file of Array.from(files)) {
      const { b64, mediaType } = await fileToBase64(file)
      const objectUrl = URL.createObjectURL(file)
      const size = (file.size / 1024).toFixed(0) + ' KB'
      const type = file.type.includes('pdf') ? 'pdf' : 'image'
      addInvoiceAndAnalyze(file.name, size, type, b64, mediaType, objectUrl)
    }
  }

  const addInvoiceAndAnalyze = async (name, size, type, b64, mediaType, preview) => {
    const id = Date.now() + Math.random()
    const newInv = {
      id, name, size, type, preview,
      date: new Date().toISOString().slice(0, 10),
      status: 'Analizando...',
    }
    setInvoices(prev => [newInv, ...prev])

    if (!getApiKey()) {
      setInvoices(prev => prev.map(i => i.id === id ? { ...i, status: 'Sin API Key' } : i))
      return
    }

    setAnalyzing(true)
    setPendingFile({ id, name, b64, mediaType })
    try {
      const result = await analyzeInvoice(b64, mediaType)
      setAnalyzeResult({ invoiceId: id, ...result })
      setAnalyzeError(null)
      setInvoices(prev => prev.map(i => i.id === id ? { ...i, status: 'Analizado ✓' } : i))
    } catch (err) {
      setAnalyzeError(err.message === 'NO_API_KEY' ? 'Falta API Key de Claude' : err.message)
      setInvoices(prev => prev.map(i => i.id === id ? { ...i, status: 'Error' } : i))
    } finally {
      setAnalyzing(false)
    }
  }

  const confirmAnalysis = () => {
    if (!analyzeResult) return
    const { invoiceId, descripcion, fecha, monto, categoria, referencia, metodo, proveedor } = analyzeResult
    const montoFinal = categoria === 'Ingreso' ? Math.abs(monto) : -Math.abs(monto)
    onAddTransaction({ fecha, descripcion, categoria, monto: montoFinal, referencia, metodo, proveedor })
    setInvoices(prev => prev.map(i => i.id === invoiceId ? { ...i, status: 'Registrado ✅' } : i))
    setAnalyzeResult(null)
    setPendingFile(null)
    if (onNavigate) setTimeout(() => onNavigate('transacciones'), 800)
  }

  const onDrop = (e) => { e.preventDefault(); setDragOver(false); handleFiles(e.dataTransfer.files) }
  const removeInvoice = (id) => setInvoices(prev => prev.filter(i => i.id !== id))
  const ICON = (type) => type === 'pdf' ? '📑' : type === 'camera' ? '📷' : '🖼️'
  const STAT_COLOR = (s) => {
    if (s?.includes('✅') || s?.includes('Analizado')) return 'badge-green'
    if (s?.includes('Error') || s?.includes('Sin API')) return 'badge-red'
    if (s?.includes('Analizando')) return 'badge-blue'
    return 'badge-gold'
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

      {/* No API key warning */}
      {!hasApiKey && (
        <div className="card card-pad" style={{ background: 'rgba(245,197,66,0.05)', borderColor: 'rgba(245,197,66,0.3)', display: 'flex', gap: 12, alignItems: 'flex-start' }}>
          <span style={{ fontSize: 20 }}>⚠️</span>
          <div>
            <div style={{ fontWeight: 700, color: 'var(--accent-gold)', marginBottom: 4 }}>API Key de Claude no configurada</div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              Las facturas se guardarán pero no se analizarán automáticamente.&nbsp;
              <span style={{ color: 'var(--accent-blue)', cursor: 'pointer', textDecoration: 'underline' }} onClick={() => onNavigate?.('conexiones')}>
                Configura tu API Key aquí →
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Analysis Result Modal */}
      {analyzeResult && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: 500 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
              <span style={{ fontSize: 24 }}>⚡</span>
              <div>
                <div style={{ fontWeight: 700, fontSize: 16 }}>Claude analizó tu factura</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Verifica los datos extraídos antes de confirmar</div>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
              {[
                { label: 'Descripción', val: analyzeResult.descripcion },
                { label: 'Proveedor / Emisor', val: analyzeResult.proveedor },
                { label: 'Fecha', val: analyzeResult.fecha },
                { label: 'Monto', val: `$${Number(analyzeResult.monto).toLocaleString('es-MX', { minimumFractionDigits: 2 })}` },
                { label: 'Categoría', val: analyzeResult.categoria },
                { label: 'Método de pago', val: analyzeResult.metodo },
                { label: 'Referencia / Folio', val: analyzeResult.referencia || '—' },
              ].map(({ label, val }) => (
                <div key={label} style={{ background: 'rgba(255,255,255,0.03)', padding: '10px 14px', borderRadius: 8, border: '1px solid var(--border)' }}>
                  <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: 4 }}>{label}</div>
                  <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--text-primary)' }}>{val}</div>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button className="btn btn-ghost" onClick={() => { setAnalyzeResult(null); setPendingFile(null) }}>Descartar</button>
              <button className="btn btn-primary" onClick={confirmAnalysis}>✅ Registrar en Transacciones</button>
            </div>
          </div>
        </div>
      )}

      {/* Analyzing spinner */}
      {analyzing && !analyzeResult && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: 360, textAlign: 'center' }}>
            <div style={{ fontSize: 40, marginBottom: 16 }}>⚡</div>
            <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 8 }}>Analizando factura...</div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Claude está leyendo el documento y extrayendo los datos.</div>
          </div>
        </div>
      )}

      {/* Error toast */}
      {analyzeError && (
        <div className="card card-pad" style={{ background: 'rgba(231,76,60,0.08)', borderColor: 'rgba(231,76,60,0.3)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ color: 'var(--accent-red)' }}>❌ Error al analizar: {analyzeError}</span>
          <button className="btn btn-ghost btn-sm" onClick={() => setAnalyzeError(null)}>✕</button>
        </div>
      )}

      {/* Camera modal */}
      {cameraOpen && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && closeCamera()}>
          <div className="modal" style={{ maxWidth: 600 }}>
            <div className="section-header" style={{ marginBottom: 16 }}>
              <div className="section-title">📷 Capturar factura</div>
              <button className="btn btn-ghost btn-sm btn-icon" onClick={closeCamera}>✕</button>
            </div>
            {!captured ? (
              <>
                <div className="camera-view">
                  <video ref={videoRef} autoPlay playsInline muted style={{ width: '100%', maxHeight: 350, display: 'block', objectFit: 'cover' }}></video>
                </div>
                <div className="camera-controls" style={{ marginTop: 16 }}>
                  <button className="btn btn-primary" onClick={capturePhoto}>📸 Capturar</button>
                  <button className="btn btn-ghost" onClick={closeCamera}>Cancelar</button>
                </div>
              </>
            ) : (
              <>
                <img src={captured} alt="Captura" style={{ width: '100%', borderRadius: 'var(--radius-sm)', maxHeight: 350, objectFit: 'contain', background: '#000' }} />
                <div className="camera-controls" style={{ marginTop: 16 }}>
                  <button className="btn btn-primary" onClick={saveCameraCapture}>✅ Analizar y guardar</button>
                  <button className="btn btn-ghost" onClick={() => setCaptured(null)}>🔄 Volver a tomar</button>
                </div>
              </>
            )}
          </div>
          <canvas ref={canvasRef} style={{ display: 'none' }}></canvas>
        </div>
      )}

      {/* Upload Section */}
      <div className="card card-pad">
        <div className="section-header">
          <div>
            <div className="section-title">Subir Facturas</div>
            <div className="section-sub">Claude analiza automáticamente y extrae los datos</div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-ghost" onClick={openCamera}>📷 Cámara</button>
            <button className="btn btn-primary" onClick={() => fileInputRef.current?.click()}>+ Subir archivos</button>
          </div>
        </div>
        <div
          className={`drop-zone ${dragOver ? 'drag-over' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <input ref={fileInputRef} type="file" accept="image/*,.pdf" multiple style={{ display: 'none' }} onChange={(e) => handleFiles(e.target.files)} />
          <div className="drop-icon">📂</div>
          <div className="drop-title">Arrastra tus facturas aquí</div>
          <div className="drop-sub">
            {hasApiKey ? '⚡ Claude analizará automáticamente cada factura' : 'Soporta JPG, PNG, PDF · Múltiples archivos'}
          </div>
        </div>
      </div>

      {/* Invoice List */}
      <div className="card">
        <div className="card-pad" style={{ paddingBottom: 0 }}>
          <div className="section-header">
            <div>
              <div className="section-title">Documentos subidos</div>
              <div className="section-sub">{invoices.length} archivos</div>
            </div>
          </div>
        </div>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Archivo</th><th>Tamaño</th><th>Fecha</th><th>Estado</th><th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map(inv => (
                <tr key={inv.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ fontSize: 20 }}>{ICON(inv.type)}</span>
                      <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{inv.name}</span>
                    </div>
                  </td>
                  <td>{inv.size}</td>
                  <td>{inv.date}</td>
                  <td><span className={`badge ${STAT_COLOR(inv.status)}`}>{inv.status}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-ghost btn-sm" title="Ver">👁️</button>
                      <button className="btn btn-danger btn-sm" onClick={() => removeInvoice(inv.id)} title="Eliminar">🗑️</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
