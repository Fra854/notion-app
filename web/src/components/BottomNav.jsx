import { NavLink } from 'react-router-dom';
import { HomeIcon, HabitsIcon, JournalIcon, ProjectsIcon, FinanceIcon, MoreIcon } from './icons';

const items = [
  { to: '/', label: 'Home', Icon: HomeIcon },
  { to: '/habits', label: 'Habits', Icon: HabitsIcon },
  { to: '/diario', label: 'Diario', Icon: JournalIcon },
  { to: '/progetti', label: 'Progetti', Icon: ProjectsIcon },
  { to: '/finanza', label: 'Finanza', Icon: FinanceIcon },
  { to: '/altro', label: 'Altro', Icon: MoreIcon },
];

export default function BottomNav() {
  return (
    <nav className="bottom-nav">
      {items.map(({ to, label, Icon }) => (
        <NavLink key={to} to={to} className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
          <span className="nav-icon">
            <Icon />
          </span>
          <span className="nav-label">{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
