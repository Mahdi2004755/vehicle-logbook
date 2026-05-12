import { NavLink, Route, Routes, Navigate } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import Cars from './pages/Cars'
import CarDetail from './pages/CarDetail'

export default function App() {
  return (
    <div className="shell">
      <aside className="rail">
        <div className="brand">
          <span className="brand-mark" />
          <div>
            <div className="brand-title">Garage</div>
            <div className="brand-sub">logbook</div>
          </div>
        </div>
        <nav className="nav">
          <NavLink to="/" end className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>
            Dashboard
          </NavLink>
          <NavLink to="/cars" className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>
            Cars
          </NavLink>
        </nav>
        <p className="rail-foot">Private workshop log.</p>
      </aside>
      <main className="main">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/cars" element={<Cars />} />
          <Route path="/cars/:id" element={<CarDetail />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  )
}
