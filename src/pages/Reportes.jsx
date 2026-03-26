import React, { useEffect, useRef } from 'react'
import { Chart, registerables } from 'chart.js'
import * as XLSX from 'xlsx'

Chart.register(...registerables)

const MONTHS = ['Oct', 'Nov', 'Dic', 'Ene', 'Feb', 'Mar']

const DATA = {
  ingresos: [42000, 55000, 61000, 48000, 70000, 83000],
  gastos:   [18000, 22000, 30000, 19000, 28000, 35000],
  costos:   [ 8000, 11000, 14000,  9000, 13000, 17000],
}

const FMT = (n) => '$' + n.toLocaleString('es-MX', { minimumFractionDigits: 2 })

export default function Reportes() {
  const barRef = useRef()
  const barChart = useRef()

  useEffect(() => {
    if (barChart.current) barChart.current.destroy()
    barChart.current = new Chart(barRef.current, {
      type: 'bar',
      data: {
        labels: MONTHS,
        datasets: [
          { label: 'Ingresos', data: DATA.ingresos, backgroundColor: 'rgba(79,142,247,0.75)', borderRadius: 6 },
          { label: 'Gastos', data: DATA.gastos, backgroundColor: 'rgba(231,76,60,0.75)', borderRadius: 6 },
          { label: 'Costos', data: DATA.costos, backgroundColor: 'rgba(245,197,66,0.75)', borderRadius: 6 },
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
    return () => barChart.current?.destroy()
  }, [])

  const exportXLSX = () => {
    const rows = MONTHS.map((m, i) => ({
      Mes: m,
      Ingresos: DATA.ingresos[i],
      Gastos: DATA.gastos[i],
      Costos: DATA.costos[i],
      Balance: DATA.ingresos[i] - DATA.gastos[i] - DATA.costos[i],
    }))
    const ws = XLSX.utils.json_to_sheet(rows)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Reporte')
    XLSX.writeFile(wb, 'AI_Spark_Reporte_2025.xlsx')
  }

  const exportCSV = () => {
    const rows = ['Mes,Ingresos,Gastos,Costos,Balance', ...MONTHS.map((m,i) =>
      `${m},${DATA.ingresos[i]},${DATA.gastos[i]},${DATA.costos[i]},${DATA.ingresos[i]-DATA.gastos[i]-DATA.costos[i]}`
    )]
    const blob = new Blob([rows.join('\n')], { type: 'text/csv' })
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob)
    a.download = 'AI_Spark_Reporte_2025.csv'; a.click()
  }

  const totals = {
    ingresos: DATA.ingresos.reduce((a,b)=>a+b,0),
    gastos: DATA.gastos.reduce((a,b)=>a+b,0),
    costos: DATA.costos.reduce((a,b)=>a+b,0),
  }
  totals.balance = totals.ingresos - totals.gastos - totals.costos

  return (
    <div style={{ display: 'flex', flexDirection:'column', gap: 24 }}>

      {/* Summary Cards */}
      <div className="grid-4">
        {[
          { label: 'Total Ingresos', val: totals.ingresos, cls: 'blue', icon: '💰' },
          { label: 'Total Gastos', val: -totals.gastos, cls: 'red', icon: '💸' },
          { label: 'Total Costos', val: -totals.costos, cls: 'gold', icon: '🏭' },
          { label: 'Balance 6 meses', val: totals.balance, cls: 'green', icon: '📈' },
        ].map(({ label, val, cls, icon }) => (
          <div key={label} className={`card kpi-card ${cls}`}>
            <span className="kpi-icon">{icon}</span>
            <div className="kpi-label">{label}</div>
            <div className={`kpi-value ${cls}`}>{FMT(Math.abs(val))}</div>
          </div>
        ))}
      </div>

      {/* Bar Chart */}
      <div className="card card-pad">
        <div className="section-header">
          <div>
            <div className="section-title">Comparativa mensual</div>
            <div className="section-sub">Octubre 2024 — Marzo 2025</div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-ghost" onClick={exportCSV}>📄 CSV</button>
            <button className="btn btn-gold" onClick={exportXLSX}>📥 Excel</button>
          </div>
        </div>
        <div style={{ height: 300 }}>
          <canvas ref={barRef}></canvas>
        </div>
      </div>

      {/* Monthly Table */}
      <div className="card">
        <div className="card-pad" style={{ paddingBottom: 0 }}>
          <div className="section-title" style={{ marginBottom: 16 }}>Detalle mensual</div>
        </div>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Mes</th>
                <th>Ingresos</th>
                <th>Gastos</th>
                <th>Costos</th>
                <th>Balance</th>
                <th>Margen</th>
              </tr>
            </thead>
            <tbody>
              {MONTHS.map((m, i) => {
                const balance = DATA.ingresos[i] - DATA.gastos[i] - DATA.costos[i]
                const margin = ((balance / DATA.ingresos[i]) * 100).toFixed(1)
                return (
                  <tr key={m}>
                    <td style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{m} 2025</td>
                    <td style={{ color: 'var(--accent-green)', fontWeight: 600 }}>{FMT(DATA.ingresos[i])}</td>
                    <td style={{ color: 'var(--accent-red)' }}>{FMT(DATA.gastos[i])}</td>
                    <td style={{ color: 'var(--accent-gold)' }}>{FMT(DATA.costos[i])}</td>
                    <td style={{ fontWeight: 700, color: balance >= 0 ? 'var(--accent-green)' : 'var(--accent-red)' }}>{FMT(balance)}</td>
                    <td><span className={`badge ${parseFloat(margin) >= 30 ? 'badge-green' : parseFloat(margin) >= 15 ? 'badge-gold' : 'badge-red'}`}>{margin}%</span></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
