import { useState } from 'react'
import { useToast } from '../context/ToastContext'

const DEFAULT = {
  workDuration: 25, shortBreak: 5, longBreak: 15, sessionsBeforeLong: 4,
  dailyGoalHours: 8, dailyTaskGoal: 10, notifications: true,
  workStartTime: '09:00', workEndTime: '18:00'
}

const workFields = [
  { label: 'Daily Work Goal (hours)', key: 'dailyGoalHours', min: 1, max: 16 },
  { label: 'Daily Task Goal', key: 'dailyTaskGoal', min: 1, max: 50 }
]

const pomoFields = [
  { label: 'Focus (min)', key: 'workDuration', min: 5, max: 90 },
  { label: 'Short Break (min)', key: 'shortBreak', min: 1, max: 30 },
  { label: 'Long Break (min)', key: 'longBreak', min: 5, max: 60 },
  { label: 'Sessions before Long Break', key: 'sessionsBeforeLong', min: 1, max: 8 }
]

export default function Settings() {
  const showToast = useToast()
  const [settings, setSettings] = useState(
    () => JSON.parse(localStorage.getItem('spt_settings') || JSON.stringify(DEFAULT))
  )

  const save = (key, val) => {
    const updated = { ...settings, [key]: val }
    setSettings(updated)
    localStorage.setItem('spt_settings', JSON.stringify(updated))
    showToast('Saved', 'success')
  }

  const reset = () => {
    localStorage.removeItem('spt_settings')
    setSettings(DEFAULT)
    showToast('Settings reset to defaults', 'info')
  }

  const NumField = ({ f }) => (
    <div className="form-group">
      <label className="form-label">{f.label}</label>
      <input
        type="number"
        className="form-control"
        min={f.min}
        max={f.max}
        value={settings[f.key]}
        onChange={e => save(f.key, +e.target.value)}
      />
    </div>
  )

  return (
    <div className="page">
      <div className="section-title">Settings</div>
      <div className="section-sub">Customize your productivity tracker</div>
      <div className="settings-grid">

        <div className="card">
          <div className="card-title">Work Schedule</div>
          <div className="card-subtitle">Set your working hours and goals</div>
          {workFields.map(f => <NumField key={f.key} f={f} />)}
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Start Time</label>
              <input type="time" className="form-control" value={settings.workStartTime}
                onChange={e => save('workStartTime', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">End Time</label>
              <input type="time" className="form-control" value={settings.workEndTime}
                onChange={e => save('workEndTime', e.target.value)} />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-title">Pomodoro Settings</div>
          <div className="card-subtitle">Customize focus session durations</div>
          {pomoFields.map(f => <NumField key={f.key} f={f} />)}
        </div>

        <div className="card">
          <div className="card-title">Notifications</div>
          <div className="card-subtitle">Manage alerts and reminders</div>
          <div className="toggle-row">
            <div>
              <div style={{ fontWeight: 600, fontSize: '.9rem' }}>Break Reminders</div>
              <div className="text-muted">Show break prompts during work</div>
            </div>
            <label className="toggle">
              <input type="checkbox" checked={settings.notifications}
                onChange={e => save('notifications', e.target.checked)} />
              <span className="toggle-slider"></span>
            </label>
          </div>
        </div>

        <div className="card">
          <div className="card-title">Reset</div>
          <div className="card-subtitle">Restore all default settings</div>
          <button className="btn btn-danger w-full" onClick={reset}>
            <i className="fa-solid fa-rotate-left"></i> Reset to Defaults
          </button>
        </div>

      </div>
    </div>
  )
}
