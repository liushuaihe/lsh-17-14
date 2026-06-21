import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom'
import CultivationPanel from '@/pages/CultivationPanel'
import History from '@/pages/History'
import Settings from '@/pages/Settings'
import { Swords, Scroll, Settings as SettingsIcon } from 'lucide-react'

function Nav() {
  const links = [
    { to: '/', icon: Swords, label: '修炼' },
    { to: '/history', icon: Scroll, label: '履历' },
    { to: '/settings', icon: SettingsIcon, label: '设置' },
  ]

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-zinc-800/80 bg-zinc-950/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-lg items-center justify-around py-2">
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 px-4 py-1 transition-colors ${
                isActive ? 'text-amber-400' : 'text-zinc-500 hover:text-zinc-300'
              }`
            }
          >
            <Icon size={20} />
            <span className="text-[10px]">{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  )
}

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-[#0a0a0f] text-zinc-100">
        <main className="pb-20">
          <Routes>
            <Route path="/" element={<CultivationPanel />} />
            <Route path="/history" element={<History />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </main>
        <Nav />
      </div>
    </Router>
  )
}
