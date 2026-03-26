import React, { useState } from 'react'
import Sidebar from './components/Sidebar'
import Topbar from './components/Topbar'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Facturas from './pages/Facturas'
import Transacciones from './pages/Transacciones'
import Reportes from './pages/Reportes'
import Asistente from './pages/Asistente'
import Conexiones from './pages/Conexiones'
import './index.css'

const PAGES = {
  dashboard: { label: 'Dashboard', component: Dashboard },
  facturas: { label: 'Facturas', component: Facturas },
  transacciones: { label: 'Transacciones', component: Transacciones },
  reportes: { label: 'Reportes', component: Reportes },
  asistente: { label: 'Asistente IA', component: Asistente },
  conexiones: { label: 'Conexiones', component: Conexiones },
}

const INITIAL_TRANSACTIONS = [
  { id: 1, fecha: '2025-03-24', descripcion: 'Factura cliente Omega Corp', categoria: 'Ingreso', monto: 12500, referencia: 'OC-2025-001', metodo: 'Transferencia', proveedor: 'Omega Corp' },
  { id: 2, fecha: '2025-03-23', descripcion: 'Renta oficina marzo', categoria: 'Gasto', monto: -3200, referencia: 'RENT-0323', metodo: 'Cheque', proveedor: 'Arrendadora XYZ' },
  { id: 3, fecha: '2025-03-22', descripcion: 'Proveedor materiales XYZ', categoria: 'Costo', monto: -4800, referencia: 'PROV-XYZ-44', metodo: 'Transferencia', proveedor: 'Materiales XYZ' },
  { id: 4, fecha: '2025-03-21', descripcion: 'Factura cliente Beta SA', categoria: 'Ingreso', monto: 8750, referencia: 'BSA-2025-107', metodo: 'Depósito', proveedor: 'Beta SA' },
  { id: 5, fecha: '2025-03-20', descripcion: 'Servicios contables', categoria: 'Gasto', monto: -1500, referencia: 'SRVC-0320', metodo: 'Efectivo', proveedor: 'Contadores & Asociados' },
]

export default function App() {
  const [loggedIn, setLoggedIn] = useState(false)
  const [user, setUser] = useState(null)
  const [activePage, setActivePage] = useState('dashboard')
  const [transactions, setTransactions] = useState(INITIAL_TRANSACTIONS)

  const addTransaction = (t) => {
    setTransactions(prev => [{ id: Date.now(), ...t }, ...prev])
  }

  const handleLogin = (userData) => {
    setUser(userData)
    setLoggedIn(true)
  }

  if (!loggedIn) return <Login onLogin={handleLogin} />

  const PageComponent = PAGES[activePage]?.component || Dashboard

  return (
    <div className="app-shell">
      <Sidebar activePage={activePage} onNavigate={setActivePage} user={user} onLogout={() => setLoggedIn(false)} />
      <div className="main-content">
        <Topbar pageLabel={PAGES[activePage]?.label} user={user} />
        <div className="page-body">
          <PageComponent
            user={user}
            onNavigate={setActivePage}
            transactions={transactions}
            onAddTransaction={addTransaction}
          />
        </div>
      </div>
    </div>
  )
}
