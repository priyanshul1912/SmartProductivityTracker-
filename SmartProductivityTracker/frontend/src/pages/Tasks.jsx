import { useState, useEffect } from 'react'
import { getTasks, createTask, updateTask, deleteTask } from '../api'
import { todayKey } from '../utils/burnout'
import { useToast } from '../context/ToastContext'

export default function Tasks() {
  const [tasks, setTasks] = useState([])
  const [filter, setFilter] = useState('all')
  const [form, setForm] = useState({ title: '', category: 'work', priority: 'medium', estimatedMins: 30 })
  const showToast = useToast()

  const load = () => getTasks(todayKey()).then(r => setTasks(r.data))
  useEffect(() => { load() }, [])

  const submit = async (e) => {
    e.preventDefault()
    if (!form.title.trim()) return
    await createTask({ ...form, date: todayKey() })
    setForm({ title: '', category: 'work', priority: 'medium', estimatedMins: 30 })
    showToast('✅ Task added!', 'success')
    load()
  }

  const toggle = async (task) => {
    const completed = !task.completed
    await updateTask(task._id, { completed, completedAt: completed ? new Date() : null })
    showToast(completed ? '🎉 Task completed!' : 'Task unchecked', completed ? 'success' : 'info')
    load()
  }

  const remove = async (id) => {
    await deleteTask(id)
    showToast('🗑 Task deleted', 'info')
    load()
  }

  const filtered = filter === 'all' ? tasks : filter === 'active' ? tasks.filter(t => !t.completed) : tasks.filter(t => t.completed)
  const completedCount = tasks.filter(t => t.completed).length
  const pct = tasks.length > 0 ? Math.round(completedCount / tasks.length * 100) : 0

  return (
    <div className="page">
      <div className="section-title">Task Manager</div>
      <div className="section-sub">Track and manage your daily tasks</div>

      {/* Add Task */}
      <div className="card">
        <div className="card-title">Add New Task</div>
        <div className="card-subtitle">Plan your work for today</div>
        <form onSubmit={submit}>
          <div className="form-row">
            <div className="form-group" style={{ flex: 2 }}>
              <label className="form-label">Task Title *</label>
              <input className="form-control" placeholder="What do you need to do?" required
                value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select className="form-control" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                <option value="work">Work</option>
                <option value="personal">Personal</option>
                <option value="health">Health</option>
                <option value="learning">Learning</option>
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Priority</label>
              <select className="form-control" value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>
                <option value="high">🔴 High</option>
                <option value="medium">🟡 Medium</option>
                <option value="low">🟢 Low</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Estimated Time (min)</label>
              <input type="number" className="form-control" min="5" max="480"
                value={form.estimatedMins} onChange={e => setForm({ ...form, estimatedMins: +e.target.value })} />
            </div>
          </div>
          <button type="submit" className="btn btn-primary"><i className="fa-solid fa-plus"></i> Add Task</button>
        </form>
      </div>

      {/* Task List */}
      <div className="card">
        <div className="flex-between mb-16">
          <div>
            <div className="card-title">Today's Tasks</div>
            <div className="card-subtitle">{completedCount} of {tasks.length} completed</div>
          </div>
          <div style={{ display: 'flex', gap: 7 }}>
            {['all', 'active', 'done'].map(f => (
              <button key={f} className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-outline'}`} onClick={() => setFilter(f)}>
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div style={{ marginBottom: 16 }}>
          <div className="flex-between" style={{ fontSize: '.83rem', marginBottom: 5 }}>
            <span className="text-muted">Progress</span><span className="font-bold">{pct}%</span>
          </div>
          <div className="progress-wrap"><div className="progress-bar green" style={{ width: pct + '%' }}></div></div>
        </div>

        <div className="task-list">
          {filtered.length === 0
            ? <div className="empty-state"><i className="fa-solid fa-list-check"></i><p>No tasks here</p></div>
            : filtered.map(t => (
              <div key={t._id} className={`task-item ${t.completed ? 'done' : ''}`}>
                <div className={`check-box ${t.completed ? 'checked' : ''}`} onClick={() => toggle(t)}>
                  {t.completed && <i className="fa-solid fa-check"></i>}
                </div>
                <div className="task-info">
                  <div className="task-title">{t.title}</div>
                  <div className="task-meta">
                    <span className={`tag tag-${t.priority}`}>{t.priority}</span>
                    <span className={`tag tag-${t.category}`}>{t.category}</span>
                    <span className="task-dur"><i className="fa-regular fa-clock"></i> {t.estimatedMins}min</span>
                  </div>
                </div>
                <button className="btn btn-sm btn-icon btn-danger" onClick={() => remove(t._id)}>
                  <i className="fa-solid fa-trash"></i>
                </button>
              </div>
            ))
          }
        </div>
      </div>
    </div>
  )
}
