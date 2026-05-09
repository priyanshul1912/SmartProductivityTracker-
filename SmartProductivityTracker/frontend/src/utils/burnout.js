// Burnout detection algorithm (mirrors backend logic)
export function computeBurnout({ workMinutes = 0, breakMinutes = 0, breaksTaken = 0, pomodoroSessions = 0 }, tasks = [], weeklyData = [], settings = {}) {
  const { dailyGoalHours = 8 } = settings
  const workH = workMinutes / 60

  // Factor 1: Continuous work (30%)
  let f1 = 0
  if (workH > 1 && breaksTaken === 0) f1 = 80
  else if (workH > 2 && breaksTaken < 1) f1 = 60
  else if (workH > 4 && breaksTaken < 2) f1 = 50
  else f1 = Math.max(0, 20 - breaksTaken * 5)

  // Factor 2: Break ratio (25%)
  const total = workMinutes + breakMinutes
  const ratio = total > 0 ? breakMinutes / total : 0
  let f2 = 0
  if (total > 60) {
    if (ratio < 0.05) f2 = 90
    else if (ratio < 0.10) f2 = 60
    else if (ratio < 0.15) f2 = 30
    else f2 = 0
  }

  // Factor 3: Overwork (20%)
  const overwork = workMinutes - dailyGoalHours * 60
  let f3 = overwork > 120 ? 90 : overwork > 60 ? 60 : overwork > 0 ? 30 : 0

  // Factor 4: High-priority pending tasks (15%)
  const highPending = tasks.filter(t => !t.completed && t.priority === 'high').length
  let f4 = highPending >= 5 ? 90 : highPending >= 3 ? 60 : highPending >= 1 ? 30 : 0

  // Factor 5: Weekly pattern (10%)
  const avgWork = weeklyData.length > 0
    ? weeklyData.reduce((s, d) => s + (d.stats?.workMinutes || 0), 0) / weeklyData.length : 0
  const avgH = avgWork / 60
  let f5 = avgH > dailyGoalHours + 2 ? 80 : avgH > dailyGoalHours + 1 ? 50 : avgH > dailyGoalHours ? 20 : 0

  const score = Math.round(Math.min(100, Math.max(0,
    f1 * 0.30 + f2 * 0.25 + f3 * 0.20 + f4 * 0.15 + f5 * 0.10
  )))

  const level = score < 25 ? 'low' : score < 50 ? 'medium' : score < 75 ? 'high' : 'critical'
  const labels = { low: 'Low Risk', medium: 'Moderate', high: 'High Risk', critical: 'Critical!' }
  const colors = { low: '#22c55e', medium: '#f59e0b', high: '#ef4444', critical: '#dc2626' }
  const msgs = {
    low: 'Great job! Your work-rest balance is healthy.',
    medium: 'Moderate burnout risk. Consider taking more short breaks.',
    high: "High burnout risk! Take a proper break and reduce your task load.",
    critical: 'Critical burnout! Stop working immediately and take a long break.'
  }

  return { score, level, label: labels[level], color: colors[level], message: msgs[level] }
}

export function computeFocusScore(stats, tasks) {
  const completed = tasks.filter(t => t.completed).length
  const ratio = tasks.length > 0 ? completed / tasks.length : 0
  const pomoBonus = Math.min((stats.pomodoroSessions || 0) * 5, 30)
  const breakBonus = Math.min((stats.breaksTaken || 0) * 3, 15)
  return Math.round(Math.min(100, ratio * 55 + pomoBonus + breakBonus))
}

export function todayKey() {
  return new Date().toISOString().slice(0, 10)
}

export function formatTime(secs) {
  const m = String(Math.floor(secs / 60)).padStart(2, '0')
  const s = String(secs % 60).padStart(2, '0')
  return `${m}:${s}`
}
