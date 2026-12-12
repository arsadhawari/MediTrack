import React, { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Activity,
  Bell,
  Clock,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Pill,
  UserCheck,
  Users,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';
import ReminderToast from './ReminderToast';

export default function Layout() {
  const { user, logout, activeReminder, setActiveReminder, triggerReminderAlert } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [lowStockCount, setLowStockCount] = useState(0);
  const [nowClock, setNowClock] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  );

  // Live clock + periodic reminder checker every 30s
  useEffect(() => {
    const checkCountsAndDue = async () => {
      try {
        const dash = await api.getDashboard();
        setLowStockCount(dash.summary.lowStockCount || 0);

        const now = new Date();
        const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        const due = dash.todaySchedule.find(
          (item) =>
            item.reminderEnabled &&
            item.status === 'pending' &&
            item.scheduledTime === hhmm
        );
        if (due && (!activeReminder || activeReminder.id !== due.id)) {
          triggerReminderAlert(due);
        }
      } catch {
        // Ignore transient background errors
      }
    };

    checkCountsAndDue();
    const timer = setInterval(() => {
      setNowClock(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      checkCountsAndDue();
    }, 30000);

    return () => clearInterval(timer);
  }, [activeReminder, triggerReminderAlert]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initials = (user?.name || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const navItems = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/medicines', label: 'Medicines', icon: Pill },
    { to: '/patients', label: 'Patients', icon: Users },
    { to: '/reminders', label: 'Reminders', icon: Bell },
    { to: '/stock', label: 'Stock Tracker', icon: Package, badge: lowStockCount },
    { to: '/history', label: 'Medication History', icon: History },
    { to: '/profile', label: 'Health Profile', icon: UserCheck }
  ];

  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="brand">
          <div className="brand-icon">
            <Activity size={22} />
          </div>
          <div>
            <span className="brand-title">MediTrack</span>
            <span className="brand-sub">Personal Health Reminder</span>
          </div>
          <button
            className="mobile-menu-btn"
            style={{ marginLeft: 'auto' }}
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="nav-links">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon size={18} />
                <span>{item.label}</span>
                {item.badge > 0 && <span className="nav-badge">{item.badge}</span>}
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="user-pill">
            <div className="user-avatar">{initials}</div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 600, fontSize: '0.86rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user?.name}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user?.email}
              </div>
            </div>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={handleLogout}>
            <LogOut size={15} />
            Sign Out
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={20} />
            </button>
            <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)', fontWeight: 500 }}>
              {new Date().toLocaleDateString(undefined, {
                weekday: 'long',
                year: 'numeric',
                month: 'short',
                day: 'numeric'
              })}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="badge badge-teal">
              <Clock size={13} />
              {nowClock}
            </span>
            {user?.bloodGroup && (
              <span className="badge badge-slate">Blood: {user.bloodGroup}</span>
            )}
          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>
      </div>

      {activeReminder && (
        <ReminderToast
          reminder={activeReminder}
          onClose={() => setActiveReminder(null)}
        />
      )}
    </div>
  );
}
