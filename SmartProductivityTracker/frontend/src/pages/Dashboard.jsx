import { useState, useEffect } from 'react'
import { getTodayStats, getWeeklyStats, getTasks } from '../api'
import { computeBurnout, computeFocusScore, todayKey } from '../utils/burnout'
import { useToast } from '../context/ToastContext'

export default function Dashboard({ navigate }) {
  const [stats, setStats] = useState({ workMinutes: 0, breakMinutes: 0, tasksCompleted: 0, pomodoroSessions: 0, breaksTaken: 0, totalTasks: 0 })
  const [tasks, setTasks] = useState([])
  const [weekly, setWeekly] = useState([])
  const [loading, setLoading] = useState(true)
  const showToast = useToast()

  const settings = JSON.parse(localStorage.getItem('spt_settings') || '{"dailyGoalHours":8,"dailyTaskGoal":10}')

  useEffect(() => {
    Promise.all([getTodayStats(), getWeeklyStats(), getTasks(todayKey())])
      .then(([s, w, t]) => {
        setStats(s.data)
        setWeekly(w.data)
        setTasks(t.data)
      })
      .catch(() => showToast('Could not load data. Is the server running?', 'error'))
      .finally(() => setLoading(false))
  }, [])

  const burnout = computeBurnout(stats, tasks, weekly, settings)
  const focusScore = computeFocusScore(stats, tasks)
  const workH = (stats.workMinutes / 60).toFixed(1)
  const goalH = settings.dailyGoalHours
  const goalPct = Math.min(100, Math.round(stats.workMinutes / (goalH * 60) * 100))
  const taskGoalPct = Math.min(100, Math.round(stats.tasksCompleted / settings.dailyTaskGoal * 100))
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening'

  if (loading) return <div className="page text-center" style={{ paddingTop: 60 }}><i className="fa-solid fa-spinner fa-spin" style={{ fontSize: '2rem', color: 'var(--primary)' }}></i></div>

  return (
    <div className="page">
      <div className="section-title">{greeting}! 👋</div>
      <div className="section-sub">Here's your productivity overview for today</div>

      {/* Stat Cards */}
      <div className="stats-grid">
        {[
          { icon: 'fa-clock', color: 'bg-purple', value: workH + 'h', label: 'Work Time', sub: workH >= goalH ? '✅ Goal reached!' : `${(goalH - workH).toFixed(1)}h to goal` },
          { icon: 'fa-list-check', color: 'bg-green', value: stats.tasksCompleted, label: 'Tasks Done', sub: `${(stats.totalTasks || 0) - stats.tasksCompleted} remaining` },
          { icon: 'fa-mug-hot', color: 'bg-orange', value: stats.breaksTaken, label: 'Breaks Taken', sub: `${stats.breakMinutes} min rest` },
          { icon: 'fa-stopwatch', color: 'bg-blue', value: stats.pomodoroSessions, label: 'Pomodoro Sessions', sub: 'Today' },
          { icon: 'fa-fire-flame-curved', color: burnout.level === 'low' ? 'bg-green' : burnout.level === 'medium' ? 'bg-orange' : 'bg-red', value: burnout.score + '%', label: 'Burnout Risk', sub: burnout.label }
        ].map((s, i) => (
          <div key={i} className="stat-card">
            <div className={`stat-icon ${s.color}`}><i className={`fa-solid ${s.icon}`}></i></div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
            <div className="text-muted" style={{ fontSize: '.78rem', marginTop: 4 }}>{s.sub}</div>
          </div>
        ))}
      </div>

      <div className="dash-grid">
        {/* Left */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Goals */}
          <div className="card">
            <div className="card-title">Daily Goals</div>
            <div className="card-subtitle">Track your progress</div>
            {[
              { label: 'Work Hours', val: `${workH} / ${goalH}h`, pct: goalPct, cls: goalPct >= 100 ? 'green' : '' },
              { label: 'Tasks', val: `${stats.tasksCompleted} / ${settings.dailyTaskGoal}`, pct: taskGoalPct, cls: taskGoalPct >= 100 ? 'green' : 'orange' },
              { label: 'Focus Score', val: `${focusScore}%`, pct: focusScore, cls: focusScore >= 70 ? 'green' : focusScore >= 40 ? '' : 'red' }
            ].map((g, i) => (
              <div key={i} style={{ marginBottom: 14 }}>
                <div className="flex-between" style={{ fontSize: '.85rem', marginBottom: 5 }}>
                  <span className="font-bold">{g.label}</span><span className="text-muted">{g.val}</span>
                </div>
                <div className="progress-wrap"><div className={`progress-bar ${g.cls}`} style={{ width: g.pct + '%' }}></div></div>
              </div>
            ))}
          </div>

          {/* Recent Tasks */}
          <div className="card">
            <div className="flex-between mb-16">
              <div>
                <div className="card-title">Recent Tasks</div>
                <div className="card-subtitle">{stats.tasksCompleted} of {stats.totalTasks || tasks.length} completed</div>
              </div>
              <button className="btn btn-sm btn-outline" onClick={() => navigate('tasks')}>View All</button>
            </div>
            <div className="task-list">
              {tasks.length === 0
                ? <div className="empty-state"><i className="fa-solid fa-list-check"></i><p>No tasks yet</p></div>
                : tasks.slice(0, 5).map(t => (
                  <div key={t._id} className={`task-item ${t.completed ? 'done' : ''}`}>
                    <div className={`check-box ${t.completed ? 'checked' : ''}`}>{t.completed && <i className="fa-solid fa-check"></i>}</div>
                    <div className="task-info">
                      <div className="task-title">{t.title}</div>
                      <div className="task-meta">
                        <span className={`tag tag-${t.priority}`}>{t.priority}</span>
                        <span className="task-dur"><i className="fa-regular fa-clock"></i> {t.estimatedMins}min</span>
                      </div>
                    </div>
                  </div>
                ))
              }
            </div>
          </div>
        </div>

        {/* Right */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Wellbeing */}
          <div className="card text-center">
            <div className="card-title">Wellbeing Score</div>
            <div className="card-subtitle">Overall health index</div>
            <div className="wb-ring" style={{ background: `conic-gradient(${burnout.color} ${100 - burnout.score}%, var(--bg) ${100 - burnout.score}%)` }}>
              <div className="wb-score"><div className="wb-num">{100 - burnout.score}</div><div className="wb-label">/ 100</div></div>
            </div>
            <div style={{ fontWeight: 700, color: burnout.color, marginBottom: 8 }}>{burnout.label}</div>
            <div className="text-muted" style={{ fontSize: '.81rem' }}>{burnout.message}</div>
            <button className="btn btn-outline btn-sm" style={{ marginTop: 14 }} onClick={() => navigate('suggestions')}>
              <i className="fa-solid fa-lightbulb"></i> Get Suggestions
            </button>
          </div>

          {/* Quick Actions */}
          <div className="card">
            <div className="card-title">Quick Actions</div>
            <div className="card-subtitle">Start instantly</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              <button className="btn btn-primary w-full" onClick={() => navigate('timer')}><i className="fa-solid fa-play"></i> Start Focus Session</button>
              <button className="btn btn-success w-full" onClick={() => navigate('breaks')}><i className="fa-solid fa-mug-hot"></i> Take a Break</button>
              <button className="btn btn-outline w-full" onClick={() => navigate('tasks')}><i className="fa-solid fa-plus"></i> Add Task</button>
              <button className="btn btn-outline w-full" onClick={() => navigate('analytics')}><i className="fa-solid fa-chart-line"></i> View Analytics</button>
            </div>
          </div>

          {/* Weekly mini-chart */}
          <div className="card">
            <div className="card-title">This Week</div>
            <div className="card-subtitle">Daily work summary</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
              {weekly.map(d => {
                const h = (d.stats.workMinutes / 60).toFixed(1)
                const pct = Math.min(100, Math.round(d.stats.workMinutes / (goalH * 60) * 100))
                const isToday = d.date === todayKey()
                return (
                  <div key={d.date} style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                    <span style={{ width: 32, fontSize: '.78rem', fontWeight: isToday ? 700 : 400, color: isToday ? 'var(--primary)' : 'var(--muted)', textAlign: 'right' }}>{d.label}</span>
                    <div className="progress-wrap" style={{ flex: 1, margin: 0 }}>
                      <div className="progress-bar" style={{ width: pct + '%', background: isToday ? 'var(--primary)' : pct >= 100 ? 'var(--success)' : '#94a3b8' }}></div>
                    </div>
                    <span style={{ fontSize: '.78rem', color: 'var(--muted)', width: 28, textAlign: 'right' }}>{h}h</span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
