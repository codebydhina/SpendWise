import { useState } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Receipt,
  Tags,
  Wallet,
  BarChart3,
  User,
  Settings,
  LogOut,
  Plus,
  Menu,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const PAGE_LABELS = {
  '/dashboard': 'Overview',
  '/expenses': 'Transactions',
  '/expenses/add': 'Add Expense',
  '/categories': 'Categories',
  '/budget': 'Budget',
  '/analytics': 'Analytics',
  '/profile': 'Profile',
  '/settings': 'Settings',
};

export default function Layout() {
  const { logout, user } = useAuth();
  const nav = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  const links = [
    ['/dashboard', 'Overview', LayoutDashboard],
    ['/expenses', 'Transactions', Receipt],
    ['/expenses/add', 'Add expense', Plus],
    ['/categories', 'Categories', Tags],
    ['/budget', 'Budget', Wallet],
    ['/analytics', 'Analytics', BarChart3],
    ['/profile', 'Profile', User],
    ['/settings', 'Settings', Settings],
  ];

  const currentTitle = PAGE_LABELS[location.pathname] || 'Workspace';

  return (
    <div className="shell">
      <div className={`scrim ${open ? 'show' : ''}`} onClick={() => setOpen(false)} />

      <aside className={open ? 'open' : ''}>
        <div className="brand">
          <span className="brandmark">◈</span>
          <span>SpendWise</span>
        </div>
        <small className="tagline">Personal finance, in focus.</small>

        <nav>
          {links.map(([to, label, Icon]) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `${isActive ? 'active' : ''} ${label === 'Add expense' ? 'nav-highlight' : ''}`.trim()
              }
            >
              <Icon size={18} />
              <span>{label}</span>
              {label === 'Add expense' && <em>+</em>}
            </NavLink>
          ))}
        </nav>

        <div className="sidefoot">
          <div className="profilechip">
            <div className="avatar">{user?.username?.[0]?.toUpperCase() || 'S'}</div>
            <div>
              <b>{user?.username || 'Guest'}</b>
              <small>Personal workspace</small>
            </div>
          </div>
          <button
            className="logout"
            onClick={() => {
              logout();
              nav('/login');
            }}
          >
            <LogOut size={17} /> Sign out
          </button>
        </div>
      </aside>

      <main>
        <header>
          <div className="header-left">
            <button className="menu" aria-label="Open menu" onClick={() => setOpen(true)}>
              <Menu size={21} />
            </button>
            <b>{currentTitle}</b>
            <span className="crumb">/ {user?.username}</span>
          </div>

          <div className="headeractions">
            <span className="sync-badge">
              <span className="statusdot" />
              <span>SQLite · API connected</span>
            </span>
            <button className="headeradd" onClick={() => nav('/expenses/add')}>
              <Plus size={16} /> Add expense
            </button>
          </div>
        </header>

        <section className="content">
          <Outlet />
        </section>
      </main>
    </div>
  );
}
