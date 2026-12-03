import { Camera, House, User } from 'lucide-react'
import { NavLink } from 'react-router-dom'

const TABS = [
  { to: '/inicio', label: 'Início', Icon: House },
  { to: '/identificar', label: 'Identificar', Icon: Camera },
  { to: '/perfil', label: 'Perfil', Icon: User },
]

export function TabBar() {
  return (
    <nav className="tab-bar" aria-label="Principal">
      {TABS.map(({ to, label, Icon }) => (
        <NavLink key={to} to={to}>
          <Icon size={24} aria-hidden="true" />
          {label}
        </NavLink>
      ))}
    </nav>
  )
}
