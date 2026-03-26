import React, { useEffect, useRef } from 'react'
import { Chart, registerables } from 'chart.js'

Chart.register(...registerables)

const FMT = (n) => '$' + n.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

const MONTHLY = {
  labels: ['Oct', 'Nov', 'Dic', 'Ene', 'Feb', 'Mar'],
  ingresos: [42000, 55000, 61000, 48000, 70000, 83000],
  gastos:   [18000, 22000, 30000, 19000, 28000, 35000],
  costos:   [ 8000, 11000, 14000,  9000, 13000, 17000],
}

const RECENT = [
  { fecha: '2025-03-24', descripcion: 'Factura cliente Omega Corp', categoria: 'Ingreso', monto: 12500, estado: 'Procesado' },
  { fecha: '2025-03-23', descripcion: 'Renta de oficina', categoria: 'Gasto', monto: -3200, estado: 'Procesado' },
  { fecha: '2025-03-22', descripcion: 'Proveedor materiales XYZ', categoria: 'Costo', monto: -4800, estado: 'Procesado' },
  { fecha: '2025-03-21', descripcion: 'Factura cliente Beta SA', categoria: 'Ingreso', monto: 8750, estado: 'Procesado' },
  { fecha: '2025-03-20', descripcion: 'Servicios contables', categoria: 'Gasto', monto: -1500, estado: 'Pendiente' },
]

export default function Dashboard({ onNavigate }) {
  const lineRef = useRef()
  const doughnutRef = useRef()
  const lineChart = useRef()
  const doughnutChart = useRef()

  useEffect(() => {
    if (lineChart.current) lineChart.current.destroy()
    lineChart.current = new Chart(lineRef.current, {
      type: 'line',
      data: {
        labels: MONTHLY.labels,
        datasets: [
          { label: 'Ingresos', data: MONTHLY.ingresos, borderColor: '#4f8ef7', backgroundColor: 'rgba(79,142,247,0.08)', tension: 0.4, fill: true, pointRadius: 4, pointHoverRadius: 7 },
          { label: 'Gastos', data: MONTHLY.gastos, borderColor: '#e74c3c', backgroundColor: 'rgba(231,76,60,0.05)', tension: 0.4, fill: true, pointRadius: 4, pointHoverRadius: 7 },
          { label: 'Costos', data: MONTHLY.costos, borderColor: '#f5c542', backgroundColor: 'rgba(245,197,66,0.05)', tension: 0.4, fill: true, pointRadius: 4, pointHoverRadius: 7 },
        ],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { labels: { color: '#8896b3', boxWidth: 12, font: { size: 12 } } } },
        scales: {
          x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#8896b3' } },
          y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#8896b3', callback: v => '$' + (v/1000).toFixed(0) + 'k' } },
        },
      },
    })

    if (doughnutChart.current) doughnutChart.current.destroy()
    doughnutChart.current = new Chart(doughnutRef.current, {
      type: 'doughnut',
      data: {
        labels: ['Ingresos', 'Gastos', 'Costos'],
        datasets: [{ data: [83000, 35000, 17000], backgroundColor: ['#4f8ef7','#e74c3c','#f5c542'], borderWidth: 0, hoverOffset: 6 }],
      },
      options: {
        responsive: true, maintainAspectRatio: false, cutout: '72%',
        plugins: { legend: { position: 'bottom', labels: { color: '#8896b3', padding: 14, boxWidth: 10, font: { size: 12 } } } },
      },
    })

    return () => { lineChart.current?.destroy(); doughnutChart.current?.destroy() }
  }, [])

  return (
    <div>
      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="card kpi-card blue">
          <span className="kpi-icon">💰</span>
          <div className="kpi-label">Ingresos (Mar)</div>
          <div className="kpi-value blue">{FMT(83000)}</div>
          <div className="kpi-trend"><span className="up">↑ 18%</span> vs mes anterior</div>
        </div>
        <div className="card kpi-card red">
          <span className="kpi-icon">💸</span>
          <div className="kpi-label">Gastos (Mar)</div>
          <div className="kpi-value red">{FMT(35000)}</div>
          <div className="kpi-trend"><span className="down">↑ 25%</span> vs mes anterior</div>
        </div>
        <div className="card kpi-card gold">
          <span className="kpi-icon">🏭</span>
          <div className="kpi-label">Costos (Mar)</div>
          <div className="kpi-value gold">{FMT(17000)}</div>
          <div className="kpi-trend"><span className="up">↑ 31%</span> vs mes anterior</div>
        </div>
        <div className="card kpi-card green">
          <span className="kpi-icon">📈</span>
          <div className="kpi-label">Balance Neto</div>
          <div className="kpi-value green">{FMT(31000)}</div>
          <div className="kpi-trend"><span className="up">↑ 8%</span> vs mes anterior</div>
        </div>
      </div>

      {/* Charts */}
      <div className="chart-grid">
        <div className="card card-pad">
          <div className="chart-title">Movimientos del período</div>
          <div className="chart-sub">Últimos 6 meses · Ingresos, Gastos y Costos</div>
          <div className="chart-container" style={{ height: 220 }}>
            <canvas ref={lineRef}></canvas>
          </div>
        </div>
        <div className="card card-pad">
          <div className="chart-title">Distribución</div>
          <div className="chart-sub">Marzo 2025</div>
          <div className="chart-container" style={{ height: 220 }}>
            <canvas ref={doughnutRef}></canvas>
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="card">
        <div className="card-pad" style={{ paddingBottom: 0 }}>
          <div className="section-header">
            <div>
              <div className="section-title">Transacciones recientes</div>
              <div className="section-sub">Últimos movimientos registrados</div>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={() => onNavigate('transacciones')}>Ver todas →</button>
          </div>
        </div>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Descripción</th>
                <th>Categoría</th>
                <th>Monto</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {RECENT.map((t, i) => (
                <tr key={i}>
                  <td>{t.fecha}</td>
                  <td style={{ color: 'var(--text-primary)' }}>{t.descripcion}</td>
                  <td>
                    <span className={`badge ${t.categoria === 'Ingreso' ? 'badge-green' : t.categoria === 'Gasto' ? 'badge-red' : 'badge-gold'}`}>
                      {t.categoria}
                    </span>
                  </td>
                  <td style={{ fontWeight: 600, color: t.monto > 0 ? 'var(--accent-green)' : 'var(--accent-red)' }}>
                    {t.monto > 0 ? '+' : ''}{FMT(t.monto)}
                  </td>
                  <td>
                    <span className={`badge ${t.estado === 'Procesado' ? 'badge-blue' : 'badge-gold'}`}>{t.estado}</span>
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
