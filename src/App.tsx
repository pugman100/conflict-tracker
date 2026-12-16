import { NavLink, Route, Routes } from 'react-router-dom'
import Home from './screens/Home.tsx'
import NewConflict from './screens/NewConflict.tsx'
import Archive from './screens/Archive.tsx'
import Stats from './screens/Stats.tsx'
import Settings from './screens/Settings.tsx'

const tabs = [
  { to: '/', label: 'Home', icon: '⌂', end: true },
  { to: '/archive', label: 'Archive', icon: '☰' },
  { to: '/new', label: 'Record', icon: '+', primary: true },
  { to: '/stats', label: 'Stats', icon: '▤' },
  { to: '/settings', label: 'Settings', icon: '⚙' },
]

export default function App() {
  return (
    <div className="app">
      <main className="screen">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/new" element={<NewConflict />} />
          <Route path="/archive" element={<Archive />} />
          <Route path="/stats" element={<Stats />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
      <nav className="tabbar" aria-label="Main">
        {tabs.map((t) => (
          <NavLink
            key={t.to}
            to={t.to}
            end={t.end}
            className={({ isActive }) =>
              ['tab', t.primary ? 'tab-primary' : '', isActive ? 'active' : ''].join(' ')
            }
          >
            <span className="tab-icon" aria-hidden="true">{t.icon}</span>
            <span className="tab-label">{t.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
