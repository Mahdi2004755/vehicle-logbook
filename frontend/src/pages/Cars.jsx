import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { createCar, deleteCar, formatApiError, listCars } from '../api'

const emptyForm = {
  label: '',
  make: '',
  model: '',
  year: '',
  vinSuffix: '',
  odometerMiles: '',
}

export default function Cars() {
  const [cars, setCars] = useState([])
  const [err, setErr] = useState('')
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)

  async function refresh() {
    setErr('')
    const list = await listCars()
    setCars(list)
  }

  useEffect(() => {
    ;(async () => {
      try {
        await refresh()
      } catch (e) {
        setErr(formatApiError(e))
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  function onChange(e) {
    const { name, value } = e.target
    setForm((f) => ({ ...f, [name]: value }))
  }

  async function onSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setErr('')
    try {
      const body = {
        label: form.label.trim(),
        make: form.make.trim(),
        model: form.model.trim(),
        year: form.year ? Number(form.year) : null,
        vinSuffix: form.vinSuffix.trim() || null,
        odometerMiles: form.odometerMiles ? Number(form.odometerMiles) : null,
      }
      await createCar(body)
      setForm(emptyForm)
      setOpen(false)
      await refresh()
    } catch (ex) {
      setErr(formatApiError(ex))
    } finally {
      setSaving(false)
    }
  }

  async function onDelete(id, label) {
    if (!window.confirm(`Remove “${label}” and all related records?`)) return
    setErr('')
    try {
      await deleteCar(id)
      await refresh()
    } catch (ex) {
      setErr(formatApiError(ex))
    }
  }

  return (
    <>
      <header className="page-head">
        <div>
          <h1>Cars</h1>
          <p>Each vehicle gets its own maintenance trail, OBD log, fuel history, and reminders.</p>
        </div>
        <button type="button" className="primary" onClick={() => setOpen(true)}>
          New car
        </button>
      </header>
      {err && <div className="banner err" style={{ marginBottom: '1rem' }}>{err}</div>}
      {loading && <div className="banner">Loading…</div>}
      {!loading && cars.length === 0 && !err && (
        <div className="banner">No cars on file. Use <strong>New car</strong> to start.</div>
      )}
      <div className="grid cols-3">
        {cars.map((c) => (
          <div key={c.id} className="card">
            <h2>{c.label}</h2>
            <div className="meta">
              {c.make} {c.model}
              {c.year ? ` · ${c.year}` : ''}
            </div>
            {c.odometerMiles != null && <div style={{ marginTop: '0.45rem', fontSize: '0.86rem' }}>Odometer {c.odometerMiles.toLocaleString()} mi</div>}
            <div className="row-actions">
              <Link className="btn primary" to={`/cars/${c.id}`}>
                Open
              </Link>
              <button type="button" className="danger" onClick={() => onDelete(c.id, c.label)}>
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
            zIndex: 20,
          }}
          onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}
        >
          <div className="card" style={{ width: 'min(480px, 100%)', maxHeight: '90vh', overflow: 'auto' }} onMouseDown={(e) => e.stopPropagation()}>
            <h2 style={{ marginBottom: '0.75rem' }}>New car</h2>
            <form onSubmit={onSubmit}>
              <div className="field">
                <label htmlFor="label">What you call it</label>
                <input id="label" name="label" value={form.label} onChange={onChange} required maxLength={120} placeholder="Daily / tow rig / …" />
              </div>
              <div className="form-grid">
                <div className="field">
                  <label htmlFor="make">Make</label>
                  <input id="make" name="make" value={form.make} onChange={onChange} required />
                </div>
                <div className="field">
                  <label htmlFor="model">Model</label>
                  <input id="model" name="model" value={form.model} onChange={onChange} required />
                </div>
              </div>
              <div className="form-grid">
                <div className="field">
                  <label htmlFor="year">Year</label>
                  <input id="year" name="year" type="number" value={form.year} onChange={onChange} min="1900" max="2100" />
                </div>
                <div className="field">
                  <label htmlFor="odometerMiles">Odometer (mi)</label>
                  <input id="odometerMiles" name="odometerMiles" type="number" value={form.odometerMiles} onChange={onChange} min="0" />
                </div>
              </div>
              <div className="field">
                <label htmlFor="vinSuffix">VIN snippet (optional)</label>
                <input id="vinSuffix" name="vinSuffix" value={form.vinSuffix} onChange={onChange} maxLength={32} placeholder="Last 6–8 chars" />
              </div>
              <div className="row-actions" style={{ marginTop: '0.5rem' }}>
                <button type="submit" className="primary" disabled={saving}>
                  {saving ? 'Saving…' : 'Save'}
                </button>
                <button type="button" className="ghost" onClick={() => setOpen(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
