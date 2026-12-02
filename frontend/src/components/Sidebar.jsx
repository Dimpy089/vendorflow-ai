import { NavLink } from 'react-router-dom';

import {
    LayoutDashboard,
    Users,
    FilePlus2,
    Bell,
    Settings,
    ShieldCheck,
    LogOut,
    ChevronDown,
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';

export default function Sidebar() {
    const { user, logout } = useAuth();

    // Sidebar Navigation Links
    const links = [
        ['Overview', '/dashboard', LayoutDashboard],
        ['Vendors', '/vendors', Users],
        ['New submission', '/vendors/new', FilePlus2],
        ['Notifications', '/notifications', Bell],
    ];

    return (
        <aside className="sidebar">

            {/* Brand Logo */}
            <div className="brand">
                <div className="brand-mark">
                    <ShieldCheck size={21} />
                </div>

                <div>
                    <b>
                        vendorflow<span>.</span>
                    </b>

                    <small>PROCUREMENT OS</small>
                </div>
            </div>

            {/* Workspace Selector */}
            <div className="workspace">
                <div className="workspace-avatar">N</div>

                <div>
                    <b>Northstar Group</b>
                    <small>Workspace · India</small>
                </div>

                <ChevronDown size={15} />
            </div>

            {/* Navigation */}
            <div className="nav-label">
                WORKSPACE
            </div>

            <nav>
                {links.map(([label, to, Icon]) => (
                    <NavLink
                        key={to}
                        to={to}
                        className={({ isActive }) =>
                            `nav-link ${isActive ? 'active' : ''}`
                        }
                    >
                        <Icon size={18} />

                        <span>{label}</span>

                        {label === 'Notifications' && (
                            <em>3</em>
                        )}
                    </NavLink>
                ))}
            </nav>

            {/* Sidebar Bottom Section */}
            <div className="sidebar-bottom">

                {/* Compliance Card */}
                <div className="compliance-card">
                    <div className="compliance-icon">
                        <ShieldCheck size={17} />
                    </div>

                    <b>Compliance center</b>

                    <p>
                        Your verification rules are active and up to date.
                    </p>

                    <span>
                        <i />
                        All systems operational
                    </span>
                </div>

                {/* Settings */}
                <button className="nav-link settings-link">
                    <Settings size={18} />
                    Settings
                </button>

                {/* User Profile */}
                <div className="profile">
                    <div className="avatar">
                        {user?.name
                            ?.split(' ')
                            .map((x) => x[0])
                            .join('')
                            .slice(0, 2) || 'AM'}
                    </div>

                    <div className="profile-text">
                        <b>{user?.name || 'Workspace admin'}</b>
                        <small>{user?.role || 'Administrator'}</small>
                    </div>

                    <button
                        title="Sign out"
                        onClick={logout}
                    >
                        <LogOut size={17} />
                    </button>
                </div>
            </div>
        </aside>
    );
}