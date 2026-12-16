import { useLiveQuery } from 'dexie-react-hooks'
import { NavLink, Route, Routes } from 'react-router-dom'
import { db } from './db.ts'
import ProfileForm from './screens/ProfileForm.tsx'
import ConflictDetail from './screens/ConflictDetail.tsx'
import Share from './screens/Share.tsx'
import InstallBanner from './components/InstallBanner.tsx'
import { ArchiveIcon, HomeIcon, PlusIcon, SettingsIcon, StatsIcon } from './components/Icons.tsx'
import Home from './screens/Home.tsx'
import NewConflict from './screens/NewConflict.tsx'
import Archive from './screens/Archive.tsx'
import Stats from './screens/Stats.tsx'
import Settings from './screens/Settings.tsx'

const tabs = [
  { to: '/', label: 'Home', icon: <HomeIcon />, end: true },
  { to: '/archive', label: 'Archive', icon: <ArchiveIcon /> },
  { to: '/new', label: 'Record', icon: <PlusIcon />, primary: true },
  { to: '/stats', label: 'Stats', icon: <StatsIcon /> },
  { to: '/settings', label: 'Settings', icon: <SettingsIcon /> },
]

export default function App() {
  // null while loading, undefined when there is no profile yet
  const profile = useLiveQuery(() => db.profile.get('me'), [], null)

  if (profile === null) return null
  if (profile === undefined)
    return (
      <div className="app">
        <main className="screen">
          <InstallBanner />
          <ProfileForm />
        </main>
      </div>
    )

  return (
    <div className="app">
      <main className="screen">
        <InstallBanner />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/new" element={<NewConflict />} />
          <Route path="/edit/:id" element={<NewConflict />} />
          <Route path="/conflict/:id" element={<ConflictDetail />} />
          <Route path="/archive" element={<Archive />} />
          <Route path="/share" element={<Share />} />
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
