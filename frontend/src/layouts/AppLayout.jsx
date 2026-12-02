import { Outlet, useLocation } from 'react-router-dom';

import {
  Search,
  Bell,
  ChevronRight,
} from 'lucide-react';

import Sidebar from '../components/Sidebar';

const names = {
  '/dashboard': 'Overview',
  '/vendors': 'Vendor directory',
  '/vendors/new': 'New vendor submission',
  '/notifications': 'Notifications',
};

export default function AppLayout() {
  const loc = useLocation();

  const title =
    loc.pathname.startsWith('/vendors/') &&
    loc.pathname !== '/vendors/new'
      ? 'Vendor details'
      : names[loc.pathname] || 'Workspace';

  return (
    <div className="app-shell">

      {/* Sidebar */}
      <Sidebar />

      <main className="main-area">

        {/* Top Navigation Bar */}
        <header className="topbar">
          <div className="crumb">
            <span>Workspace</span>
            <ChevronRight size={14} />
            <b>{title}</b>
          </div>

          <div className="top-actions">

            {/* Global Search */}
            <div className="global-search">
              <Search size={16} />
              <span>Search anything...</span>
              <kbd>⌘ K</kbd>
            </div>

            {/* Notifications */}
            <button className="icon-button">
              <Bell size={18} />
              <i />
            </button>

            {/* User Avatar */}
            <div className="top-avatar">
              AM
            </div>
          </div>
        </header>

        {/* Main Page Content */}
        <div className="page-wrap">
          <Outlet />
        </div>

        {/* Footer */}
        <footer className="footer">
          <span>
            © 2026 VendorFlow Technologies
          </span>

          <span>
            <i />
            All systems operational
            <b>·</b>
            v1.0.0
          </span>
        </footer>

      </main>
    </div>
  );
}