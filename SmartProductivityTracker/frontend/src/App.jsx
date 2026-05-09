import { useState } from 'react'
import { ToastProvider } from './context/ToastContext'
import Dashboard from './pages/Dashboard'
import Tasks from './pages/Tasks'
import Timer from './pages/Timer'
import Breaks from './pages/Breaks'
import Analytics from './pages/Analytics'
import Suggestions from './pages/Suggestions'
import Settings from './pages/Settings'

const NAV = [
  { id: 'dashboard', icon: 'fa-gauge-high', label: 'Dashboard' },
  { id: 'tasks', icon: 'fa-list-check', label: 'Tasks' },
  { id: 'timer', icon: 'fa-stopwatch', label: 'Work Timer' },
  { id: 'breaks', icon: 'fa-mug-hot', label: 'Breaks' },
  { id: 'analytics', icon: 'fa-chart-line', label: 'Analytics' },
  { id: 'suggestions', icon: 'fa-lightbulb', label: 'Suggestions' },
  { id: 'settings', icon: 'fa-gear', label: 'Settings' }
]

export default function App() {
  const [page, setPage] = useState('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const navigate = (p) => { setPage(p); setSidebarOpen(false) }

  const pageProps = { navigate }

  const pages = {
    dashboard: <Dashboard {...pageProps} />,
    tasks: <Tasks {...pageProps} />,
    timer: <Timer {...pageProps} />,
    breaks: <Breaks {...pageProps} />,
    analytics: <Analytics {...pageProps} />,
    suggestions: <Suggestions {...pageProps} />,
    settings: <Settings {...pageProps} />
  }

  const date = new Date().toLocaleDateString('en', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })

  return (
    <ToastProvider>
      <div className="app">
        {/* Sidebar */}
        <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
          <div className="sidebar-logo">
            <i className="fa-solid fa-brain"></i>
            <span>FocusFlow</span>
          </div>
          <nav className="sidebar-nav">
            {NAV.map(n => (
              <button key={n.id} className={`nav-link ${page === n.id ? 'active' : ''}`} onClick={() => navigate(n.id)}>
                <i className={`fa-solid ${n.icon}`}></i>
                {n.label}
              </button>
            ))}
          </nav>
          <div className="sidebar-footer">
            <div className="burnout-meter">
              <div className="burnout-label"><i className="fa-solid fa-fire-flame-curved"></i> Burnout Risk</div>
              <div className="burnout-track"><div className="burnout-fill" id="burnoutFill" style={{ width: '0%', background: '#22c55e' }}></div></div>
              <div className="burnout-text" id="burnoutText">Tracking...</div>
            </div>
          </div>
        </aside>

        {/* Main */}
        <main className="main">
          <header className="topbar">
            <button className="notif-btn" onClick={() => setSidebarOpen(o => !o)}>
              <i className="fa-solid fa-bars"></i>
            </button>
            <div className="topbar-title">{NAV.find(n => n.id === page)?.label}</div>
            <div className="topbar-date">{date}</div>
            <button className="notif-btn" onClick={() => navigate('suggestions')} title="Smart Suggestions">
              <i className="fa-solid fa-lightbulb"></i>
            </button>
          </header>

          {pages[page]}
        </main>
      </div>
    </ToastProvider>
  )
}
