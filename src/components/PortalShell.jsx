'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { GraduationCap, LogOut, Menu, X } from 'lucide-react';
import { ROLE_LABELS } from '@/lib/roles';

export default function PortalShell({
  user,
  navItems,
  activeTab,
  onTabChange,
  title,
  subtitle,
  children
}) {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const initials = (user?.name || 'U')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } finally {
      router.push('/');
      router.refresh();
    }
  }

  return (
    <div className="portal-shell">
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div>
          <div className="sidebar-brand">
            <div className="brand-mark" style={{ width: 38, height: 38 }}>
              <GraduationCap size={20} />
            </div>
            <div>
              <div className="sidebar-brand-title">Faculté Horizon</div>
              <div className="sidebar-brand-sub">Portail Académique</div>
            </div>
          </div>

          <nav className="sidebar-nav" aria-label="Navigation principale">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`nav-item ${isActive ? 'active' : ''}`}
                  onClick={() => {
                    onTabChange(item.id);
                    setSidebarOpen(false);
                  }}
                >
                  <span className="nav-item-left">
                    <Icon size={18} />
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span className="nav-badge">{item.badge}</span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="sidebar-user">
          <div className="user-row">
            <div
              className="avatar-circle"
              style={{ backgroundColor: user.avatarColor || '#2563eb' }}
            >
              {initials}
            </div>
            <div style={{ minWidth: 0 }}>
              <div className="sidebar-user-name">{user.name}</div>
              <div className="sidebar-user-meta">
                {user.matricule}
                {user.filiere ? ` · ${user.filiere}` : ''}
              </div>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-secondary btn-sm btn-full"
            onClick={handleLogout}
            disabled={loggingOut}
            style={{
              background: 'rgba(255,255,255,0.06)',
              borderColor: 'rgba(148,163,184,0.25)',
              color: '#f8fafc'
            }}
          >
            <LogOut size={15} />
            {loggingOut ? 'Déconnexion…' : 'Se déconnecter'}
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm mobile-menu-btn"
              onClick={() => setSidebarOpen((v) => !v)}
              aria-label="Menu"
            >
              {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
            <div className="topbar-title">
              <h1>{title}</h1>
              <p>{subtitle}</p>
            </div>
          </div>

          <span className={`role-pill ${user.role}`}>
            {ROLE_LABELS[user.role] || user.role}
          </span>
        </header>

        <main className="content-body">{children}</main>
      </div>
    </div>
  );
}
