import { NavLink } from 'react-router'
import { S } from '../strings'
import { IconDay, IconFoods, IconReports, IconSettings } from './Icons'
import s from './TabBar.module.css'

const tabs = [
  { to: '/', label: S.nav.day, Icon: IconDay, end: true },
  { to: '/foods', label: S.nav.foods, Icon: IconFoods, end: false },
  { to: '/reports', label: S.nav.reports, Icon: IconReports, end: false },
  { to: '/settings', label: S.nav.settings, Icon: IconSettings, end: false },
]

export function TabBar() {
  return (
    <nav className={s.bar} aria-label="Main">
      {tabs.map(({ to, label, Icon, end }) => (
        <NavLink key={to} to={to} end={end} className={s.tab}>
          <Icon />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
