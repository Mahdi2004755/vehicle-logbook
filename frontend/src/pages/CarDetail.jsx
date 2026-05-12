import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  addFuel,
  addMaintenance,
  addObd,
  addReminder,
  addRepair,
  deleteFuel,
  deleteMaintenance,
  deleteObd,
  deleteReminder,
  deleteRepair,
  formatApiError,
  getCar,
  listFuel,
  listMaintenance,
  listObd,
  listReminders,
  listRepairs,
  patchObd,
  setReminderComplete,
  updateCar,
} from '../api'

const tabs = [
  { id: 'overview', label: 'Overview' },
  { id: 'service', label: 'Service' },
  { id: 'repairs', label: 'Repairs' },
  { id: 'obd', label: 'OBD' },
  { id: 'fuel', label: 'Fuel' },
  { id: 'reminders', label: 'Reminders' },
]

function todayInput() {
  const d = new Date()
  const z = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`
}

export default function CarDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const carId = Number(id)

  const [tab, setTab] = useState('overview')
  const [err, setErr] = useState('')
  const [car, setCar] = useState(null)
  const [maintenance, setMaintenance] = useState([])
  const [repairs, setRepairs] = useState([])
  const [obd, setObd] = useState([])
  const [fuel, setFuel] = useState([])
  const [reminders, setReminders] = useState([])

  const [edit, setEdit] = useState({})

  const reload = useCallback(async () => {
    setErr('')
    const [c, m, r, o, f, rem] = await Promise.all([
      getCar(carId),
      listMaintenance(carId),
      listRepairs(carId),
      listObd(carId),
      listFuel(carId),
      listReminders(carId, false),
    ])
    setCar(c)
    setEdit({
      label: c.label,
      make: c.make,
      model: c.model,
      year: c.year ?? '',
      vinSuffix: c.vinSuffix ?? '',
      odometerMiles: c.odometerMiles ?? '',
    })
    setMaintenance(m)
    setRepairs(r)
    setObd(o)
    setFuel(f)
    setReminders(rem)
  }, [carId])

  useEffect(() => {
    if (!Number.isFinite(carId)) return
    ;(async () => {
      try {
        await reload()
      } catch (e) {
        setErr(formatApiError(e))
      }
    })()
  }, [carId, reload])

  async function saveCar(e) {
    e.preventDefault()
    setErr('')
    try {
      const body = {
        label: edit.label.trim(),
        make: edit.make.trim(),
        model: edit.model.trim(),
        year: edit.year === '' ? null : Number(edit.year),
        vinSuffix: edit.vinSuffix.trim() || null,
        odometerMiles: edit.odometerMiles === '' ? null : Number(edit.odometerMiles),
      }
      const c = await updateCar(carId, body)
      setCar(c)
    } catch (ex) {
      setErr(formatApiError(ex))
    }
  }

  const money = useMemo(
    () =>
      new Intl.NumberFormat(undefined, {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 2,
      }),
    [],
  )

  if (!Number.isFinite(carId)) {
    return <div className="banner err">Bad vehicle id.</div>
  }

  return (
    <>
      <header className="page-head">
        <div>
          <div style={{ marginBottom: '0.35rem' }}>
            <Link to="/cars" className="muted" style={{ fontSize: '0.86rem', textDecoration: 'none' }}>
              ← Cars
            </Link>
          </div>
          <h1>{car ? car.label : '…'}</h1>
          <p className="meta">
            {car && (
              <>
                {car.make} {car.model}
                {car.year ? ` · ${car.year}` : ''}
              </>
            )}
          </p>
        </div>
        <button type="button" className="ghost" onClick={() => navigate('/cars')}>
          Close
        </button>
      </header>

      {err && <div className="banner err" style={{ marginBottom: '1rem' }}>{err}</div>}

      <div className="tabs">
        {tabs.map((t) => (
          <button key={t.id} type="button" className={'tab' + (tab === t.id ? ' active' : '')} onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && car && (
        <div className="card">
          <h2>Vehicle record</h2>
          <p className="meta" style={{ marginBottom: '0.85rem' }}>
            Rough fields only—this is a workshop log, not a title office.
          </p>
          <form onSubmit={saveCar}>
            <div className="field">
              <label htmlFor="e-label">Label</label>
              <input id="e-label" value={edit.label} onChange={(e) => setEdit({ ...edit, label: e.target.value })} required maxLength={120} />
            </div>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="e-make">Make</label>
                <input id="e-make" value={edit.make} onChange={(e) => setEdit({ ...edit, make: e.target.value })} required />
              </div>
              <div className="field">
                <label htmlFor="e-model">Model</label>
                <input id="e-model" value={edit.model} onChange={(e) => setEdit({ ...edit, model: e.target.value })} required />
              </div>
            </div>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="e-year">Year</label>
                <input id="e-year" type="number" value={edit.year} onChange={(e) => setEdit({ ...edit, year: e.target.value })} min="1900" max="2100" />
              </div>
              <div className="field">
                <label htmlFor="e-odo">Odometer (mi)</label>
                <input id="e-odo" type="number" value={edit.odometerMiles} onChange={(e) => setEdit({ ...edit, odometerMiles: e.target.value })} min="0" />
              </div>
            </div>
            <div className="field">
              <label htmlFor="e-vin">VIN snippet</label>
              <input id="e-vin" value={edit.vinSuffix} onChange={(e) => setEdit({ ...edit, vinSuffix: e.target.value })} maxLength={32} />
            </div>
            <button type="submit" className="primary">
              Save changes
            </button>
          </form>
        </div>
      )}

      {tab === 'service' && (
        <ServiceTab carId={carId} rows={maintenance} money={money} onReload={reload} onError={setErr} />
      )}
      {tab === 'repairs' && <RepairsTab carId={carId} rows={repairs} money={money} onReload={reload} onError={setErr} />}
      {tab === 'obd' && <ObdTab carId={carId} rows={obd} onReload={reload} onError={setErr} />}
      {tab === 'fuel' && <FuelTab carId={carId} rows={fuel} money={money} onReload={reload} onError={setErr} />}
      {tab === 'reminders' && <RemindersTab carId={carId} rows={reminders} onReload={reload} onError={setErr} />}
    </>
  )
}

function ServiceTab({ carId, rows, money, onReload, onError }) {
  const [performedOn, setPerformedOn] = useState(todayInput)
  const [summary, setSummary] = useState('')
  const [notes, setNotes] = useState('')
  const [mileage, setMileage] = useState('')
  const [cost, setCost] = useState('')

  async function submit(e) {
    e.preventDefault()
    onError('')
    try {
      await addMaintenance(carId, {
        performedOn,
        summary,
        notes: notes || null,
        mileage: mileage ? Number(mileage) : null,
        costUsd: cost ? Number(cost) : null,
      })
      setSummary('')
      setNotes('')
      setMileage('')
      setCost('')
      await onReload()
    } catch (ex) {
      onError(formatApiError(ex))
    }
  }

  return (
    <div className="stack">
      <div className="card">
        <h2>Log service</h2>
        <form onSubmit={submit}>
          <div className="form-grid">
            <div className="field">
              <label>Date</label>
              <input type="date" value={performedOn} onChange={(e) => setPerformedOn(e.target.value)} required />
            </div>
            <div className="field">
              <label>Mileage</label>
              <input type="number" value={mileage} onChange={(e) => setMileage(e.target.value)} min="0" />
            </div>
          </div>
          <div className="field">
            <label>Summary</label>
            <input value={summary} onChange={(e) => setSummary(e.target.value)} required maxLength={160} placeholder="Oil & filter, rotate, …" />
          </div>
          <div className="field">
            <label>Notes</label>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={2000} />
          </div>
          <div className="field" style={{ maxWidth: '160px' }}>
            <label>Cost (USD)</label>
            <input type="number" step="0.01" value={cost} onChange={(e) => setCost(e.target.value)} min="0" />
          </div>
          <button type="submit" className="primary">
            Add entry
          </button>
        </form>
      </div>
      <div className="card">
        <h2>History</h2>
        {rows.length === 0 && <p className="meta">Nothing logged yet.</p>}
        <div className="stack">
          {rows.map((r) => (
            <div key={r.id} className="list-row">
              <div>
                <div style={{ fontWeight: 600 }}>{r.summary}</div>
                <div className="meta">
                  {r.performedOn}
                  {r.mileage != null ? ` · ${r.mileage.toLocaleString()} mi` : ''}
                  {r.costUsd != null ? ` · ${money.format(Number(r.costUsd))}` : ''}
                </div>
                {r.notes && <div style={{ marginTop: '0.25rem', fontSize: '0.82rem' }}>{r.notes}</div>}
              </div>
              <button type="button" className="danger" onClick={() => removeMaint(carId, r.id, onReload, onError)}>
                Remove
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

async function removeMaint(carId, id, onReload, onError) {
  if (!window.confirm('Delete this maintenance row?')) return
  onError('')
  try {
    await deleteMaintenance(carId, id)
    await onReload()
  } catch (ex) {
    onError(formatApiError(ex))
  }
}

function RepairsTab({ carId, rows, money, onReload, onError }) {
  const [repairedOn, setRepairedOn] = useState(todayInput)
  const [title, setTitle] = useState('')
  const [details, setDetails] = useState('')
  const [shop, setShop] = useState('')
  const [mileage, setMileage] = useState('')
  const [cost, setCost] = useState('')

  async function submit(e) {
    e.preventDefault()
    onError('')
    try {
      await addRepair(carId, {
        repairedOn,
        title,
        details: details || null,
        shop: shop || null,
        mileage: mileage ? Number(mileage) : null,
        costUsd: cost ? Number(cost) : null,
      })
      setTitle('')
      setDetails('')
      setShop('')
      setMileage('')
      setCost('')
      await onReload()
    } catch (ex) {
      onError(formatApiError(ex))
    }
  }

  return (
    <div className="stack">
      <div className="card">
        <h2>Log repair</h2>
        <form onSubmit={submit}>
          <div className="form-grid">
            <div className="field">
              <label>Date</label>
              <input type="date" value={repairedOn} onChange={(e) => setRepairedOn(e.target.value)} required />
            </div>
            <div className="field">
              <label>Mileage</label>
              <input type="number" value={mileage} onChange={(e) => setMileage(e.target.value)} min="0" />
            </div>
          </div>
          <div className="field">
            <label>Title</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={200} />
          </div>
          <div className="field">
            <label>Shop</label>
            <input value={shop} onChange={(e) => setShop(e.target.value)} maxLength={160} />
          </div>
          <div className="field">
            <label>Details</label>
            <textarea value={details} onChange={(e) => setDetails(e.target.value)} maxLength={4000} />
          </div>
          <div className="field" style={{ maxWidth: '160px' }}>
            <label>Cost (USD)</label>
            <input type="number" step="0.01" value={cost} onChange={(e) => setCost(e.target.value)} min="0" />
          </div>
          <button type="submit" className="primary">
            Add repair
          </button>
        </form>
      </div>
      <div className="card">
        <h2>Repair history</h2>
        {rows.length === 0 && <p className="meta">No repairs filed.</p>}
        <div className="stack">
          {rows.map((r) => (
            <div key={r.id} className="list-row">
              <div>
                <div style={{ fontWeight: 600 }}>{r.title}</div>
                <div className="meta">
                  {r.repairedOn}
                  {r.shop ? ` · ${r.shop}` : ''}
                  {r.mileage != null ? ` · ${r.mileage.toLocaleString()} mi` : ''}
                  {r.costUsd != null ? ` · ${money.format(Number(r.costUsd))}` : ''}
                </div>
                {r.details && <div style={{ marginTop: '0.25rem', fontSize: '0.82rem' }}>{r.details}</div>}
              </div>
              <button
                type="button"
                className="danger"
                onClick={async () => {
                  if (!window.confirm('Delete this repair entry?')) return
                  onError('')
                  try {
                    await deleteRepair(carId, r.id)
                    await onReload()
                  } catch (ex) {
                    onError(formatApiError(ex))
                  }
                }}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function ObdTab({ carId, rows, onReload, onError }) {
  const [code, setCode] = useState('')
  const [description, setDescription] = useState('')

  async function submit(e) {
    e.preventDefault()
    onError('')
    try {
      await addObd(carId, { code, description: description || null, cleared: false })
      setCode('')
      setDescription('')
      await onReload()
    } catch (ex) {
      onError(formatApiError(ex))
    }
  }

  return (
    <div className="stack">
      <div className="card">
        <h2>Store a code</h2>
        <p className="meta" style={{ marginTop: 0 }}>
          Paste what the scanner said. Mark cleared when it stops coming back after a fix.
        </p>
        <form onSubmit={submit}>
          <div className="form-grid">
            <div className="field">
              <label>Code</label>
              <input value={code} onChange={(e) => setCode(e.target.value)} required maxLength={16} placeholder="P0420" />
            </div>
          </div>
          <div className="field">
            <label>Description / notes</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} maxLength={2000} />
          </div>
          <button type="submit" className="primary">
            Save code
          </button>
        </form>
      </div>
      <div className="card">
        <h2>Codes on file</h2>
        {rows.length === 0 && <p className="meta">No codes logged.</p>}
        <div className="stack">
          {rows.map((r) => (
            <div key={r.id} className="list-row">
              <div>
                <div style={{ fontWeight: 650, fontFamily: 'ui-monospace, monospace' }}>{r.code}</div>
                <div className="meta">{r.loggedAt}</div>
                {r.description && <div style={{ marginTop: '0.25rem', fontSize: '0.86rem' }}>{r.description}</div>}
                <div style={{ marginTop: '0.35rem' }}>
                  {r.cleared ? <span className="pill ok">cleared</span> : <span className="pill warn">active</span>}
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', alignItems: 'flex-end' }}>
                <button
                  type="button"
                  className="ghost"
                  onClick={async () => {
                    onError('')
                    try {
                      await patchObd(carId, r.id, { cleared: !r.cleared })
                      await onReload()
                    } catch (ex) {
                      onError(formatApiError(ex))
                    }
                  }}
                >
                  {r.cleared ? 'Mark active' : 'Mark cleared'}
                </button>
                <button
                  type="button"
                  className="danger"
                  onClick={async () => {
                    if (!window.confirm('Delete this OBD row?')) return
                    onError('')
                    try {
                      await deleteObd(carId, r.id)
                      await onReload()
                    } catch (ex) {
                      onError(formatApiError(ex))
                    }
                  }}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function FuelTab({ carId, rows, money, onReload, onError }) {
  const [filledOn, setFilledOn] = useState(todayInput)
  const [gallons, setGallons] = useState('')
  const [ppg, setPpg] = useState('')
  const [odometerMiles, setOdometerMiles] = useState('')
  const [station, setStation] = useState('')

  async function submit(e) {
    e.preventDefault()
    onError('')
    try {
      await addFuel(carId, {
        filledOn,
        gallons: Number(gallons),
        pricePerGallonUsd: Number(ppg),
        odometerMiles: Number(odometerMiles),
        station: station.trim() || null,
      })
      setGallons('')
      setPpg('')
      setOdometerMiles('')
      setStation('')
      await onReload()
    } catch (ex) {
      onError(formatApiError(ex))
    }
  }

  return (
    <div className="stack">
      <div className="card">
        <h2>Fuel fill</h2>
        <p className="meta" style={{ marginTop: 0 }}>
          Odometer should be the reading at this fill. MPG on the dashboard uses the last two fills.
        </p>
        <form onSubmit={submit}>
          <div className="form-grid">
            <div className="field">
              <label>Date</label>
              <input type="date" value={filledOn} onChange={(e) => setFilledOn(e.target.value)} required />
            </div>
            <div className="field">
              <label>Odometer</label>
              <input type="number" value={odometerMiles} onChange={(e) => setOdometerMiles(e.target.value)} required min="1" />
            </div>
          </div>
          <div className="form-grid">
            <div className="field">
              <label>Gallons</label>
              <input type="number" step="0.001" value={gallons} onChange={(e) => setGallons(e.target.value)} required min="0" />
            </div>
            <div className="field">
              <label>Price / gal</label>
              <input type="number" step="0.001" value={ppg} onChange={(e) => setPpg(e.target.value)} required min="0" />
            </div>
          </div>
          <div className="field">
            <label>Station (optional)</label>
            <input value={station} onChange={(e) => setStation(e.target.value)} maxLength={120} />
          </div>
          <button type="submit" className="primary">
            Log fill
          </button>
        </form>
      </div>
      <div className="card">
        <h2>Recent fills</h2>
        {rows.length === 0 && <p className="meta">No fuel data.</p>}
        <div className="stack">
          {rows.map((r) => (
            <div key={r.id} className="list-row">
              <div>
                <div style={{ fontWeight: 600 }}>
                  {r.filledOn} · {r.odometerMiles.toLocaleString()} mi
                </div>
                <div className="meta">
                  {r.gallons} gal @ {money.format(Number(r.pricePerGallonUsd))}/gal
                  {r.totalUsd != null ? ` · ${money.format(Number(r.totalUsd))} total` : ''}
                </div>
                {r.station && <div style={{ marginTop: '0.2rem', fontSize: '0.82rem' }}>{r.station}</div>}
              </div>
              <button
                type="button"
                className="danger"
                onClick={async () => {
                  if (!window.confirm('Delete this fill?')) return
                  onError('')
                  try {
                    await deleteFuel(carId, r.id)
                    await onReload()
                  } catch (ex) {
                    onError(formatApiError(ex))
                  }
                }}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function RemindersTab({ carId, rows, onReload, onError }) {
  const [task, setTask] = useState('')
  const [dueOn, setDueOn] = useState('')
  const [dueAtMiles, setDueAtMiles] = useState('')
  const [notes, setNotes] = useState('')

  async function submit(e) {
    e.preventDefault()
    onError('')
    try {
      await addReminder(carId, {
        task,
        dueOn: dueOn || null,
        dueAtMiles: dueAtMiles ? Number(dueAtMiles) : null,
        notes: notes || null,
      })
      setTask('')
      setDueOn('')
      setDueAtMiles('')
      setNotes('')
      await onReload()
    } catch (ex) {
      onError(formatApiError(ex))
    }
  }

  return (
    <div className="stack">
      <div className="card">
        <h2>New reminder</h2>
        <p className="meta" style={{ marginTop: 0 }}>
          Set a calendar date, an odometer target, or both.
        </p>
        <form onSubmit={submit}>
          <div className="field">
            <label>Task</label>
            <input value={task} onChange={(e) => setTask(e.target.value)} required maxLength={160} placeholder="Brake fluid, timing belt, …" />
          </div>
          <div className="form-grid">
            <div className="field">
              <label>Due on (date)</label>
              <input type="date" value={dueOn} onChange={(e) => setDueOn(e.target.value)} />
            </div>
            <div className="field">
              <label>Due at (miles)</label>
              <input type="number" value={dueAtMiles} onChange={(e) => setDueAtMiles(e.target.value)} min="0" />
            </div>
          </div>
          <div className="field">
            <label>Notes</label>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={1000} />
          </div>
          <button type="submit" className="primary">
            Add reminder
          </button>
        </form>
      </div>
      <div className="card">
        <h2>List</h2>
        {rows.length === 0 && <p className="meta">No reminders.</p>}
        <div className="stack">
          {rows.map((r) => (
            <div key={r.id} className="list-row">
              <div>
                <div style={{ fontWeight: 600 }}>{r.task}</div>
                <div className="meta">
                  {r.dueOn && <span>{r.dueOn}</span>}
                  {r.dueOn && r.dueAtMiles != null && ' · '}
                  {r.dueAtMiles != null && <span>{r.dueAtMiles.toLocaleString()} mi</span>}
                </div>
                {r.notes && <div style={{ marginTop: '0.25rem', fontSize: '0.82rem' }}>{r.notes}</div>}
                <div style={{ marginTop: '0.35rem' }}>{r.completed ? <span className="pill ok">done</span> : <span className="pill warn">open</span>}</div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', alignItems: 'flex-end' }}>
                <button
                  type="button"
                  className="ghost"
                  onClick={async () => {
                    onError('')
                    try {
                      await setReminderComplete(carId, r.id, !r.completed)
                      await onReload()
                    } catch (ex) {
                      onError(formatApiError(ex))
                    }
                  }}
                >
                  {r.completed ? 'Reopen' : 'Complete'}
                </button>
                <button
                  type="button"
                  className="danger"
                  onClick={async () => {
                    if (!window.confirm('Delete reminder?')) return
                    onError('')
                    try {
                      await deleteReminder(carId, r.id)
                      await onReload()
                    } catch (ex) {
                      onError(formatApiError(ex))
                    }
                  }}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
