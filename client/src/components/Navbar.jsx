import React from 'react';
import { useLocation } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { Sun, Moon, Bell, Search } from 'lucide-react';

const pageTitles = {
  '/dashboard': { title: 'Dashboard', subtitle: 'Overview of your study progress' },
  '/assistant': { title: 'AI Assistant', subtitle: 'Ask anything, learn everything' },
  '/planner':   { title: 'Study Planner', subtitle: 'Organize your learning schedule' },
  '/tracker':   { title: 'Habit Tracker', subtitle: 'Build consistent study habits' },
  '/location':  { title: 'Study Spots', subtitle: 'Find the perfect place to study' },
  '/settings':  { title: 'Settings', subtitle: 'Customize your experience' },
};

export default function Navbar() {
  const { isDark, toggleTheme } = useTheme();
  const { user } = useAuth();
  const location = useLocation();
  const page = pageTitles[location.pathname] || { title: 'Study AI', subtitle: '' };

  const now = new Date();
  const greeting = now.getHours() < 12 ? 'Good morning' : now.getHours() < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <header style={{
      background: 'var(--bg-secondary)',
      borderBottom: '1px solid var(--border)',
      padding: '0 24px',
      height: 64,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      backdropFilter: 'blur(12px)',
    }}>
      {/* Left: page info */}
      <div>
        <h1 style={{ fontSize: '1.15rem', fontWeight: 700, fontFamily: "'Space Grotesk', sans-serif", color: 'var(--text-primary)', margin: 0, lineHeight: 1.2 }}>
          {page.title}
        </h1>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0 }}>{page.subtitle}</p>
      </div>

      {/* Right: actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {/* Greeting */}
        <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginRight: 8, display: 'none' }}>
          {greeting}, {user?.name?.split(' ')[0]} 👋
        </span>

        {/* Theme toggle */}
        <button
          id="theme-toggle"
          onClick={toggleTheme}
          className="btn-ghost"
          style={{ padding: 8, borderRadius: 10 }}
          title="Toggle theme"
        >
          {isDark ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* Notification */}
        <button className="btn-ghost" style={{ padding: 8, borderRadius: 10, position: 'relative' }} title="Notifications">
          <Bell size={18} />
          <span style={{
            position: 'absolute', top: 6, right: 6,
            width: 7, height: 7, borderRadius: '50%',
            background: 'var(--accent-purple)',
            border: '1px solid var(--bg-secondary)',
          }} />
        </button>

        {/* Avatar */}
        <div style={{
          width: 34, height: 34, borderRadius: '50%',
          background: 'linear-gradient(135deg,#ec4899,#f59e0b)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '0.85rem', fontWeight: 700, color: 'white',
          cursor: 'pointer', marginLeft: 4,
          boxShadow: '0 2px 10px rgba(236,72,153,0.3)',
        }}>
          {user?.name?.[0]?.toUpperCase() || 'U'}
        </div>
      </div>
    </header>
  );
}
