import { useState, useEffect, useRef } from 'react'
import { startSession, endSession, updateStats } from '../api'
import { formatTime } from '../utils/burnout'
import { useToast } from '../context/ToastContext'

const MODES = {
  work: { label: 'Focus Time', color: '#6c63ff' },
  short: { label: 'Short Break', color: '#22c55e' },
  long: { label: 'Long Break', color: '#43b89c' }
}

export default function Timer() {
  const getSettings = () => JSON.parse(localStorage.getItem('spt_settings') || '{"workDuration":25,"shortBreak":5,"longBreak":15,"sessionsBeforeLong":4}')

  const [mode, setMode] = useState('work')
  const [running, setRunning] = useState(false)
  const [secs, setSecs] = useState(() => getSettings().workDuration * 60)
  const [totalSecs, setTotalSecs] = useState(() => getSettings().workDuration * 60)
  const [sessionCount, setSessionCount] = useState(0)
  const [settings, setSettings] = useState(getSettings)
  const sessionIdRef = useRef(null)
  const intervalRef = useRef(null)
  const showToast = useToast()

  const getDuration = (m, s) => {
    if (m === 'work') return s.workDuration * 60
    if (m === 'short') return s.shortBreak * 60
    return s.longBreak * 60
  }

  const switchMode = (m) => {
    clearInterval(intervalRef.current)
    setRunning(false)
    setMode(m)
    const d = getDuration(m, settings)
    setSecs(d)
    setTotalSecs(d)
  }

  const start = async () => {
    if (mode === 'work' && !sessionIdRef.current) {
      const res = await startSession()
      sessionIdRef.current = res.data._id
    }
    setRunning(true)
  }

  const pause = () => { setRunning(false); showToast('⏸ Timer paused', 'info') }

  const reset = () => {
    clearInterval(intervalRef.current)
    setRunning(false)
    const d = getDuration(mode, settings)
    setSecs(d); setTotalSecs(d)
  }

  const skip = () => { setSecs(0) }

  useEffect(() => {
    if (!running) { clearInterval(intervalRef.current); return }
    intervalRef.current = setInterval(() => setSecs(s => s > 0 ? s - 1 : 0), 1000)
    return () => clearInterval(intervalRef.current)
  }, [running])

  useEffect(() => {
    if (secs === 0 && running) {
      clearInterval(intervalRef.current)
      setRunning(false)
      onComplete()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secs])

  const onComplete = async () => {
    if (mode === 'work') {
      if (sessionIdRef.current) { await endSession(sessionIdRef.current); sessionIdRef.current = null }
      const newCount = sessionCount + 1
      setSessionCount(newCount)
      showToast('🎉 Focus session complete! Take a break.', 'success')
      const nextMode = newCount % settings.sessionsBeforeLong === 0 ? 'long' : 'short'
      switchMode(nextMode)
    } else {
      await updateStats({ breakMinutes: settings[mode === 'short' ? 'shortBreak' : 'longBreak'], breaksTaken: 1 })
      showToast('✅ Break done! Ready to focus?', 'info')
      switchMode('work')
    }
  }

  const saveSetting = (key, val) => {
    const updated = { ...settings, [key]: +val }
    setSettings(updated)
    localStorage.setItem('spt_settings', JSON.stringify(updated))
    if (!running) { const d = getDuration(mode, updated); setSecs(d); setTotalSecs(d) }
  }

  const pct = totalSecs > 0 ? ((totalSecs - secs) / totalSecs) * 100 : 0
  const dots = Array.from({ length: settings.sessionsBeforeLong })

  return (
    <div className="page">
      <div className="section-title">Pomodoro Timer</div>
      <div className="section-sub">Stay focused with timed work sessions</div>

      <div className="card" style={{ maxWidth: 580, margin: '0 auto' }}>
        <div className="timer-wrap">
          {/* Mode buttons */}
          <div style={{ display: 'flex', gap: 9, marginBottom: 18, flexWrap: 'wrap', justifyContent: 'center' }}>
            {Object.entries(MODES).map(([m, info]) => (
              <button key={m} className={`btn btn-sm ${mode === m ? 'btn-primary' : 'btn-outline'}`} onClick={() => switchMode(m)}>{info.label}</button>
            ))}
          </div>

          {/* Ring */}
          <div className="timer-ring" style={{ background: `conic-gradient(${MODES[mode].color} ${pct}%, var(--bg) ${pct}%)` }}>
            <div className="timer-display">
              <div className="timer-time">{formatTime(secs)}</div>
              <div className="timer-mode-label">{MODES[mode].label}</div>
            </div>
          </div>

          {/* Session dots */}
          <div className="session-dots">
            {dots.map((_, i) => <div key={i} className={`dot ${i < sessionCount % settings.sessionsBeforeLong ? 'done' : ''}`}></div>)}
          </div>

          {/* Controls */}
          <div className="timer-controls">
            <button className="btn btn-primary" onClick={start} disabled={running}><i className="fa-solid fa-play"></i> Start</button>
            <button className="btn btn-warning" onClick={pause} disabled={!running}><i className="fa-solid fa-pause"></i> Pause</button>
            <button className="btn btn-outline" onClick={reset}><i className="fa-solid fa-rotate-left"></i> Reset</button>
            <button className="btn btn-outline" onClick={skip}><i className="fa-solid fa-forward-step"></i> Skip</button>
          </div>

          {/* Settings */}
          <div className="pomo-settings">
            {[
              { label: 'Focus (min)', key: 'workDuration' },
              { label: 'Short Break', key: 'shortBreak' },
              { label: 'Long Break', key: 'longBreak' },
              { label: 'Sessions', key: 'sessionsBeforeLong' }
            ].map(f => (
              <div key={f.key} className="pomo-field">
                <label>{f.label}</label>
                <input type="number" className="form-control" min="1" max="90"
                  value={settings[f.key]} onChange={e => saveSetting(f.key, e.target.value)} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
