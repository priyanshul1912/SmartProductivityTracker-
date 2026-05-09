import { useState, useEffect, useRef } from 'react'
import { getBreaks, logBreak } from '../api'
import { formatTime } from '../utils/burnout'
import { useToast } from '../context/ToastContext'

const BREAK_TYPES = [
  { id: 'short', name: 'Quick Break', icon: '☕', desc: 'Stand up, stretch or grab a drink', mins: 5 },
  { id: 'eye', name: 'Eye Rest', icon: '👀', desc: '20-20-20 rule: look 20 feet away for 20 sec', mins: 2 },
  { id: 'walk', name: 'Walk Break', icon: '🚶', desc: 'Take a short walk to refresh your mind', mins: 10 },
  { id: 'stretch', name: 'Stretch', icon: '🧘', desc: 'Gentle stretches to relieve tension', mins: 5 },
  { id: 'lunch', name: 'Lunch Break', icon: '🍽️', desc: 'A proper meal break away from your desk', mins: 30 },
  { id: 'mindful', name: 'Mindfulness', icon: '🧠', desc: 'A few minutes of breathing or meditation', mins: 5 }
]

export default function Breaks() {
  const [breaks, setBreaks] = useState([])
  const [active, setActive] = useState(null)
  const [secsLeft, setSecsLeft] = useState(0)
  const intervalRef = useRef(null)
  const showToast = useToast()

  useEffect(() => { getBreaks().then(r => setBreaks(r.data)) }, [])

  const startBreak = (id) => {
    if (active) endBreak()
    const bt = BREAK_TYPES.find(b => b.id === id)
    setActive(bt)
    setSecsLeft(bt.mins * 60)
    showToast(`${bt.icon} ${bt.name} started!`, 'success')
  }

  useEffect(() => {
    if (!active) return
    intervalRef.current = setInterval(() => {
      setSecsLeft(s => {
        if (s <= 1) { clearInterval(intervalRef.current); endBreak(true); return 0 }
        return s - 1
      })
    }, 1000)
    return () => clearInterval(intervalRef.current)
  }, [active])

  const endBreak = async (auto = false) => {
    if (!active) return
    clearInterval(intervalRef.current)
    await logBreak(active.name, active.mins)
    if (auto) showToast(`✅ ${active.name} complete!`, 'success')
    else showToast('Break ended.', 'info')
    setActive(null)
    setSecsLeft(0)
    getBreaks().then(r => setBreaks(r.data))
  }

  const totalMins = breaks.reduce((s, b) => s + b.durationMins, 0)

  return (
    <div className="page">
      <div className="section-title">Break Manager</div>
      <div className="section-sub">Regular breaks boost focus and prevent burnout</div>

      {/* Active break banner */}
      {active && (
        <div className="card mb-20" style={{ border: '2px solid var(--success)', background: '#f0fdf4' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
            <div style={{ fontSize: '2.2rem' }}>{active.icon}</div>
            <div style={{ flex: 1 }}>
              <div className="card-title" style={{ color: 'var(--success)' }}>Break in Progress: {active.name}</div>
              <div className="card-subtitle">{active.desc}</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--success)', fontVariantNumeric: 'tabular-nums' }}>{formatTime(secsLeft)}</div>
              <div className="text-muted">remaining</div>
            </div>
            <button className="btn btn-danger btn-sm" onClick={() => endBreak()}>End Break</button>
          </div>
        </div>
      )}

      {/* Break cards */}
      <div className="break-grid">
        {BREAK_TYPES.map(bt => (
          <div key={bt.id} className={`break-card ${active?.id === bt.id ? 'active-bc' : ''}`} onClick={() => startBreak(bt.id)}>
            <div className="break-icon">{bt.icon}</div>
            <div className="break-name">{bt.name}</div>
            <div className="break-desc">{bt.desc}</div>
            <div className="break-dur"><i className="fa-regular fa-clock"></i> {bt.mins} min</div>
          </div>
        ))}
      </div>

      {/* Summary */}
      <div className="card">
        <div className="card-title">Today's Break Summary</div>
        <div className="card-subtitle">{breaks.length} breaks · {totalMins} minutes rest</div>
        <div style={{ display: 'flex', gap: 24, marginBottom: 18, flexWrap: 'wrap' }}>
          {[
            { val: breaks.length, lbl: 'Breaks Taken', color: 'var(--secondary)' },
            { val: totalMins, lbl: 'Rest Minutes', color: 'var(--info)' }
          ].map((s, i) => (
            <div key={i} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.8rem', fontWeight: 800, color: s.color }}>{s.val}</div>
              <div className="text-muted">{s.lbl}</div>
            </div>
          ))}
        </div>
        <div className="break-hist">
          {breaks.length === 0
            ? <div className="empty-state"><i className="fa-solid fa-mug-hot"></i><p>No breaks logged yet</p></div>
            : [...breaks].reverse().map(b => (
              <div key={b._id} className="break-hist-item">
                <i className="fa-solid fa-mug-hot" style={{ color: 'var(--secondary)' }}></i>
                <span className="font-bold">{b.type}</span>
                <span className="text-muted">· {b.durationMins} min</span>
                <span className="text-muted" style={{ marginLeft: 'auto' }}>{new Date(b.createdAt).toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
            ))
          }
        </div>
      </div>
    </div>
  )
}
