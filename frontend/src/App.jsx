import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

import AppLayout from './layouts/AppLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Vendors from './pages/Vendors';
import NewVendor from './pages/NewVendor';
import VendorDetail from './pages/VendorDetail';
import Notifications from './pages/Notifications';

function Guard({ children }) {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="boot-screen">
                <div className="boot-mark">V</div>
                <span>Preparing your workspace...</span>
            </div>
        );
    }

    return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
    return (
        <Routes>
            {/* Public Route */}
            <Route path="/login" element={<Login />} />

            {/* Protected Routes */}
            <Route
                element={
                    <Guard>
                        <AppLayout />
                    </Guard>
                }
            >
                <Route path="/" element={<Navigate to="/dashboard" replace />} />

                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/vendors" element={<Vendors />} />
                <Route path="/vendors/new" element={<NewVendor />} />
                <Route path="/vendors/:id" element={<VendorDetail />} />
                <Route path="/notifications" element={<Notifications />} />
            </Route>

            {/* Fallback Route */}
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}