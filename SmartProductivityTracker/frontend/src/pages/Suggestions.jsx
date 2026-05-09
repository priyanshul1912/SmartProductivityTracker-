import { useState, useEffect } from 'react'
import { getTodayStats, getWeeklyStats, getTasks } from '../api'
import { computeBurnout, todayKey } from '../utils/burnout'
import { useToast } from '../context/ToastContext'

export default function Suggestions({ navigate }) {
  const [stats, setStats] = useState({ workMinutes: 0, breakMinutes: 0, breaksTaken: 0, pomodoroSessions: 0, tasksCompleted: 0 })
  const [tasks, setTasks] = useState([])
  const [weekly, setWeekly] = useState([])
  const showToast = useToast()

  const settings = JSON.parse(localStorage.getItem('spt_settings') || '{"dailyGoalHours":8}')

  useEffect(() => {
    Promise.all([getTodayStats(), getWeeklyStats(), getTasks(todayKey())])
      .then(([s, w, t]) => { setStats(s.data); setWeekly(w.data); setTasks(t.data) })
      .catch(() => showToast('Could not load data', 'error'))
  }, [])

  const burnout = computeBurnout(stats, tasks, weekly, settings)
  const workH = stats.workMinutes / 60
  const goalH = settings.dailyGoalHours || 8
  const completed = tasks.filter(t => t.completed).length
  const highPending = tasks.filter(t => !t.completed && t.priority === 'high').length
  const breakRatio = (stats.workMinutes + stats.breakMinutes) > 0
    ? stats.breakMinutes / (stats.workMinutes + stats.breakMinutes) : 0

  const suggestions = []

  if (stats.workMinutes > 60 && stats.breaksTaken === 0)
    suggestions.push({ icon: 'fa-mug-hot', color: '#22c55e', title: 'Take a Break Now', desc: `You've been working ${workH.toFixed(1)}h without a break. Even 5 minutes helps!`, priority: 'high', page: 'breaks' })

  if (burnout.score >= 75)
    suggestions.push({ icon: 'fa-fire-flame-curved', color: '#ef4444', title: 'Critical Burnout Warning', desc: 'Your burnout risk is critical. Take a long break immediately. Your health matters more than any task.', priority: 'high', page: 'breaks' })
  else if (burnout.score >= 50)
    suggestions.push({ icon: 'fa-triangle-exclamation', color: '#f59e0b', title: 'High Burnout Risk', desc: 'Signs of burnout detected. Reduce workload, take breaks, and avoid working after hours.', priority: 'high', page: null })

  if (workH > goalH)
    suggestions.push({ icon: 'fa-clock', color: '#f59e0b', title: "You're Overworking", desc: `You've worked ${workH.toFixed(1)}h, exceeding your ${goalH}h goal. Consider wrapping up for today.`, priority: 'high', page: null })

  if (stats.pomodoroSessions === 0 && stats.workMinutes > 15)
    suggestions.push({ icon: 'fa-stopwatch', color: '#6c63ff', title: 'Try Pomodoro Technique', desc: 'Work 25 min, break 5 min. This proven method improves focus and prevents fatigue.', priority: 'medium', page: 'timer' })

  if (highPending >= 3)
    suggestions.push({ icon: 'fa-list-check', color: '#6c63ff', title: 'Prioritize Your Tasks', desc: `You have ${highPending} high-priority tasks pending. Tackle the hardest task first (Eat the frog!).`, priority: 'medium', page: 'tasks' })

  if (breakRatio >= 0.15 && stats.workMinutes > 60)
    suggestions.push({ icon: 'fa-thumbs-up', color: '#22c55e', title: 'Great Work-Rest Balance!', desc: `Excellent! You're maintaining a healthy ${Math.round(breakRatio * 100)}% break ratio. Keep it up!`, priority: 'low', page: null })

  suggestions.push({ icon: 'fa-droplet', color: '#3b82f6', title: 'Stay Hydrated', desc: 'Drink a glass of water now. Dehydration reduces cognitive performance by up to 20%.', priority: 'low', page: null })

  if (completed >= 5)
    suggestions.push({ icon: 'fa-star', color: '#f59e0b', title: `${completed} Tasks Done – Great Progress!`, desc: 'Take a moment to celebrate your progress. Small wins keep motivation high!', priority: 'low', page: null })

  if (stats.workMinutes > 30)
    suggestions.push({ icon: 'fa-person', color: '#22c55e', title: 'Check Your Posture', desc: 'Sit up straight, screen at eye level, feet flat. Good posture prevents pain and fatigue.', priority: 'low', page: null })

  const pClass = { high: 'p-high', medium: 'p-medium', low: 'p-low' }

  return (
    <div className="page">
      <div className="section-title">Smart Suggestions</div>
      <div className="section-sub">Personalized recommendations based on your work patterns</div>

      <div className={`burnout-alert alert-${burnout.level}`} style={{ marginBottom: 20 }}>
        <div className="alert-icon">{burnout.level === 'low' ? '✅' : burnout.level === 'medium' ? '⚠️' : burnout.level === 'high' ? '🔥' : '🚨'}</div>
        <div>
          <div className="alert-title">Current Status: {burnout.label}</div>
          <div className="alert-msg">{burnout.message}</div>
        </div>
      </div>

      <div className="suggestion-list">
        {suggestions.map((s, i) => (
          <div key={i} className="suggestion-item">
            <div className="sug-icon" style={{ background: s.color }}>
              <i className={`fa-solid ${s.icon}`}></i>
            </div>
            <div style={{ flex: 1 }}>
              <div className="sug-title">{s.title}</div>
              <div className="sug-desc">{s.desc}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 8 }}>
                <span className={`priority-badge ${pClass[s.priority]}`}>{s.priority.charAt(0).toUpperCase() + s.priority.slice(1)} Priority</span>
                {s.page && <button className="btn btn-sm btn-outline" onClick={() => navigate(s.page)}>Take Action</button>}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
