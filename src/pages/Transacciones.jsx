import React, { useState } from 'react'
import * as XLSX from 'xlsx'

const FMT = (n) => (n >= 0 ? '+' : '') + '$' + Math.abs(n).toLocaleString('es-MX', { minimumFractionDigits: 2 })

export default function Transacciones({ transactions = [], onAddTransaction }) {
  const [filter, setFilter] = useState('Todos')
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({
    fecha: new Date().toISOString().slice(0, 10),
    descripcion: '', categoria: 'Ingreso', monto: '', referencia: '', metodo: 'Transferencia'
  })

  const filtered = transactions.filter(r => {
    const matchCat = filter === 'Todos' || r.categoria === filter
    const matchSearch = r.descripcion?.toLowerCase().includes(search.toLowerCase()) ||
                        r.referencia?.toLowerCase().includes(search.toLowerCase())
    return matchCat && matchSearch
  })

  const addTransaction = () => {
    if (!form.descripcion || !form.monto) return
    const monto = parseFloat(form.monto) * (form.categoria !== 'Ingreso' ? -1 : 1)
    onAddTransaction?.({ ...form, monto })
    setShowModal(false)
    setForm({ fecha: new Date().toISOString().slice(0, 10), descripcion: '', categoria: 'Ingreso', monto: '', referencia: '', metodo: 'Transferencia' })
  }

  const exportXLSX = () => {
    const rows = transactions.map(r => ({
      Fecha: r.fecha, Descripción: r.descripcion, Categoría: r.categoria,
      Monto: r.monto, Referencia: r.referencia, Método: r.metodo,
    }))
    const ws = XLSX.utils.json_to_sheet(rows)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Transacciones')
    XLSX.writeFile(wb, `AI_Spark_Books_${new Date().toISOString().slice(0, 10)}.xlsx`)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {showModal && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <div className="section-header">
              <div className="section-title">Nueva transacción</div>
              <button className="btn btn-ghost btn-sm btn-icon" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <div className="grid-2" style={{ gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Fecha</label>
                <input className="input" type="date" value={form.fecha} onChange={e => setForm(p => ({ ...p, fecha: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Categoría</label>
                <select className="input" value={form.categoria} onChange={e => setForm(p => ({ ...p, categoria: e.target.value }))}>
                  <option>Ingreso</option><option>Gasto</option><option>Costo</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Descripción</label>
              <input className="input" placeholder="Ej. Factura cliente ABC" value={form.descripcion} onChange={e => setForm(p => ({ ...p, descripcion: e.target.value }))} />
            </div>
            <div className="grid-2" style={{ gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Monto</label>
                <input className="input" type="number" placeholder="0.00" value={form.monto} onChange={e => setForm(p => ({ ...p, monto: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Método de pago</label>
                <select className="input" value={form.metodo} onChange={e => setForm(p => ({ ...p, metodo: e.target.value }))}>
                  <option>Transferencia</option><option>Cheque</option><option>Efectivo</option>
                  <option>Depósito</option><option>Tarjeta</option><option>Débito auto</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Referencia</label>
              <input className="input" placeholder="Número de factura / referencia" value={form.referencia} onChange={e => setForm(p => ({ ...p, referencia: e.target.value }))} />
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
              <button className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancelar</button>
              <button className="btn btn-primary" onClick={addTransaction}>Guardar transacción</button>
            </div>
          </div>
        </div>
      )}

      <div className="card card-pad">
        <div className="section-header">
          <div>
            <div className="section-title">Transacciones</div>
            <div className="section-sub">{filtered.length} registros</div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-ghost" onClick={exportXLSX}>📥 Exportar Excel</button>
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Nueva</button>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
          <input className="input" placeholder="🔍  Buscar..." style={{ maxWidth: 260 }} value={search} onChange={e => setSearch(e.target.value)} />
          {['Todos', 'Ingreso', 'Gasto', 'Costo'].map(cat => (
            <button key={cat} className={`btn ${filter === cat ? 'btn-primary' : 'btn-ghost'} btn-sm`} onClick={() => setFilter(cat)}>{cat}</button>
          ))}
        </div>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr><th>Fecha</th><th>Descripción</th><th>Categoría</th><th>Monto</th><th>Referencia</th><th>Método</th></tr>
            </thead>
            <tbody>
              {filtered.map(t => (
                <tr key={t.id}>
                  <td>{t.fecha}</td>
                  <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{t.descripcion}</td>
                  <td>
                    <span className={`badge ${t.categoria === 'Ingreso' ? 'badge-green' : t.categoria === 'Gasto' ? 'badge-red' : 'badge-gold'}`}>
                      {t.categoria}
                    </span>
                  </td>
                  <td style={{ fontWeight: 700, color: t.monto >= 0 ? 'var(--accent-green)' : 'var(--accent-red)' }}>
                    {FMT(t.monto)}
                  </td>
                  <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{t.referencia || '—'}</td>
                  <td>{t.metodo}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
