import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { formatApiError, getDashboard } from '../api'

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [err, setErr] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const d = await getDashboard()
        if (!cancelled) setData(d)
      } catch (e) {
        if (!cancelled) setErr(formatApiError(e))
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <>
      <header className="page-head">
        <div>
          <h1>Dashboard</h1>
          <p>Quick read on what needs attention across the fleet you track here.</p>
        </div>
        <Link className="btn primary" to="/cars">
          Manage cars
        </Link>
      </header>
      {loading && <div className="banner">Loading…</div>}
      {err && <div className="banner err">{err}</div>}
      {!loading && !err && data && (
        <div className="grid cols-3">
          <div className="card">
            <h2>Vehicles</h2>
            <div className="meta">Registered in this database</div>
            <div style={{ marginTop: '0.75rem', fontSize: '2rem', fontWeight: 650 }}>{data.carCount}</div>
          </div>
          {data.cars.length === 0 && (
            <div className="card" style={{ gridColumn: 'span 2' }}>
              <h3>No cars yet</h3>
              <p className="meta">Add one from the Cars page. Confirm the API and database are running if this stays empty.</p>
              <div className="row-actions">
                <Link className="btn primary" to="/cars">
                  Add a car
                </Link>
              </div>
            </div>
          )}
          {data.cars.map((c) => (
            <Link key={c.id} to={`/cars/${c.id}`} className="card interactive" style={{ textDecoration: 'none', color: 'inherit' }}>
              <h2>{c.label}</h2>
              <div className="meta">
                {c.make} {c.model}
              </div>
              <div style={{ marginTop: '0.75rem', display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                {c.openReminders > 0 && <span className="pill warn">{c.openReminders} open reminder{c.openReminders !== 1 ? 's' : ''}</span>}
                {c.activeObdCodes > 0 && <span className="pill bad">{c.activeObdCodes} OBD</span>}
                {c.openReminders === 0 && c.activeObdCodes === 0 && <span className="pill ok">nothing flagged</span>}
              </div>
              {c.estMpgLastFill != null && (
                <div style={{ marginTop: '0.55rem', fontSize: '0.82rem', color: 'var(--muted)' }}>
                  Last fill MPG ≈ <strong style={{ color: 'var(--text)' }}>{c.estMpgLastFill}</strong>
                </div>
              )}
            </Link>
          ))}
        </div>
      )}
    </>
  )
}
