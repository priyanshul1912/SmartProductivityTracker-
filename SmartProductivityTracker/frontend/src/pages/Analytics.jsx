import { useState, useEffect } from 'react'
import { getTodayStats, getWeeklyStats, getTasks, getSessions } from '../api'
import { computeBurnout, computeFocusScore, todayKey } from '../utils/burnout'
import { useToast } from '../context/ToastContext'

export default function Analytics() {
  const [stats, setStats] = useState({ workMinutes: 0, breakMinutes: 0, tasksCompleted: 0, pomodoroSessions: 0, breaksTaken: 0 })
  const [weekly, setWeekly] = useState([])
  const [tasks, setTasks] = useState([])
  const [sessions, setSessions] = useState([])
  const showToast = useToast()

  const settings = JSON.parse(localStorage.getItem('spt_settings') || '{"dailyGoalHours":8}')

  useEffect(() => {
    Promise.all([getTodayStats(), getWeeklyStats(), getTasks(todayKey()), getSessions()])
      .then(([s, w, t, se]) => { setStats(s.data); setWeekly(w.data); setTasks(t.data); setSessions(se.data) })
      .catch(() => showToast('Could not load analytics', 'error'))
  }, [])

  const burnout = computeBurnout(stats, tasks, weekly, settings)
  const focusScore = computeFocusScore(stats, tasks)
  const maxWork = Math.max(...weekly.map(d => d.stats.workMinutes), 1)
  const goalH = settings.dailyGoalHours || 8
  const cats = ['work', 'personal', 'health', 'learning']
  const catColors = { work: '#6c63ff', personal: '#3b82f6', health: '#22c55e', learning: '#9333ea' }

  return (
    <div className="page">
      <div className="section-title">Analytics & Insights</div>
      <div className="section-sub">Understand your productivity patterns over time</div>

      {/* Burnout Alert */}
      <div className={`burnout-alert alert-${burnout.level}`}>
        <div className="alert-icon">{burnout.level === 'low' ? '✅' : burnout.level === 'medium' ? '⚠️' : burnout.level === 'high' ? '🔥' : '🚨'}</div>
        <div>
          <div className="alert-title">Burnout Risk: {burnout.label} ({burnout.score}%)</div>
          <div className="alert-msg">{burnout.message}</div>
        </div>
      </div>

      {/* Top stats */}
      <div className="stats-grid" style={{ marginBottom: 20 }}>
        {[
          { icon: 'fa-brain', cls: 'bg-purple', val: focusScore + '%', lbl: 'Focus Score' },
          { icon: 'fa-clock', cls: 'bg-green', val: (stats.workMinutes / 60).toFixed(1) + 'h', lbl: 'Work Time Today' },
          { icon: 'fa-mug-hot', cls: 'bg-orange', val: stats.breaksTaken, lbl: 'Breaks Taken' },
          { icon: 'fa-list-check', cls: 'bg-blue', val: stats.tasksCompleted, lbl: 'Tasks Completed' }
        ].map((s, i) => (
          <div key={i} className="stat-card">
            <div className={`stat-icon ${s.cls}`}><i className={`fa-solid ${s.icon}`}></i></div>
            <div className="stat-value">{s.val}</div>
            <div className="stat-label">{s.lbl}</div>
          </div>
        ))}
      </div>

      <div className="analytics-grid">
        {/* Weekly Work Hours */}
        <div className="card">
          <div className="card-title">Weekly Work Hours</div>
          <div className="card-subtitle">Past 7 days</div>
          <div className="chart-bars">
            {weekly.map(d => {
              const h = (d.stats.workMinutes / 60).toFixed(1)
              const pct = Math.round(d.stats.workMinutes / maxWork * 100)
              const color = d.stats.workMinutes > goalH * 60 * 1.2 ? '#ef4444' : d.stats.workMinutes > goalH * 60 * 0.8 ? '#22c55e' : '#6c63ff'
              return (
                <div key={d.date} className="bar-row">
                  <div className="bar-lbl">{d.label}</div>
                  <div className="bar-track">
                    <div className="bar-fill" style={{ width: pct + '%', background: color }}>{+h > 0 ? h + 'h' : ''}</div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Heatmap */}
        <div className="card">
          <div className="card-title">Productivity Heatmap</div>
          <div className="card-subtitle">Task completion intensity</div>
          <div className="heatmap">
            {weekly.map(d => {
              const c = d.stats.tasksCompleted
              const level = c === 0 ? 'l0' : c < 3 ? 'l1' : c < 6 ? 'l2' : 'l3'
              return <div key={d.date} className={`heat-cell ${level}`} title={`${d.label}: ${c} tasks`}>{d.label}<br />{c}</div>
            })}
          </div>
        </div>

        {/* Task Distribution */}
        <div className="card">
          <div className="card-title">Tasks by Category</div>
          <div className="card-subtitle">Today's task breakdown</div>
          <div className="chart-bars">
            {cats.map(cat => {
              const count = tasks.filter(t => t.category === cat).length
              const pct = tasks.length > 0 ? Math.round(count / tasks.length * 100) : 0
              return (
                <div key={cat} className="bar-row">
                  <div className="bar-lbl" style={{ textTransform: 'capitalize' }}>{cat}</div>
                  <div className="bar-track">
                    <div className="bar-fill" style={{ width: pct + '%', background: catColors[cat] }}>{count > 0 ? count : ''}</div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Sessions table */}
        <div className="card">
          <div className="card-title">Recent Focus Sessions</div>
          <div className="card-subtitle">Last 6 work sessions</div>
          {sessions.length === 0
            ? <div className="empty-state"><i className="fa-solid fa-clock"></i><p>No sessions yet</p></div>
            : <table className="focus-table">
              <thead><tr><th>Start</th><th>Duration</th><th>Status</th></tr></thead>
              <tbody>
                {sessions.map(s => (
                  <tr key={s._id}>
                    <td>{new Date(s.start).toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' })}</td>
                    <td>{s.durationMins || '—'} min</td>
                    <td><span className={`tag ${s.end ? 'tag-low' : 'tag-high'}`}>{s.end ? 'Done' : 'Active'}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          }
        </div>
      </div>

      {/* Burnout Factors */}
      <div className="card" style={{ marginTop: 18 }}>
        <div className="card-title">Burnout Factor Breakdown</div>
        <div className="card-subtitle">What's affecting your burnout score</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
          {[
            { icon: '⏱', label: 'Continuous Work', good: stats.breaksTaken > 0 || stats.workMinutes < 60, info: `${stats.breaksTaken} break(s) taken` },
            { icon: '⚖️', label: 'Work-Break Balance', good: stats.breakMinutes / Math.max(stats.workMinutes + stats.breakMinutes, 1) >= 0.12, info: `${Math.round(stats.breakMinutes / Math.max(stats.workMinutes + stats.breakMinutes, 1) * 100)}% break ratio (ideal: 15%)` },
            { icon: '📅', label: 'Daily Work Hours', good: stats.workMinutes <= goalH * 60, info: `${(stats.workMinutes / 60).toFixed(1)}h worked / ${goalH}h goal` },
            { icon: '📋', label: 'High-Priority Pending', good: tasks.filter(t => !t.completed && t.priority === 'high').length < 2, info: `${tasks.filter(t => !t.completed && t.priority === 'high').length} high-priority tasks pending` }
          ].map((f, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 13, padding: 12, borderRadius: 10, background: f.good ? '#f0fdf4' : '#fef2f2', border: `1px solid ${f.good ? '#86efac' : '#fca5a5'}` }}>
              <span style={{ fontSize: '1.3rem' }}>{f.icon}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: '.9rem' }}>{f.label}</div>
                <div className="text-muted">{f.info}</div>
              </div>
              <span>{f.good ? '✅' : '⚠️'}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
