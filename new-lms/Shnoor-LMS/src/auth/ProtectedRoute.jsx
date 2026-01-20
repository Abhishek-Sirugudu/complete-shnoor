import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext';

const ProtectedRoute = ({ allowedRoles, children }) => {
    const { currentUser, userRole, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return <div className="p-8 text-center">Loading access permissions...</div>;
    }

    // 1. Check if user is logged in
    if (!currentUser) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    // 2. Check if user has the correct role (if roles are defined)
    if (allowedRoles && !allowedRoles.includes(userRole)) {
        // Redirect to their appropriate dashboard based on their actual role
        if (userRole === 'admin') return <Navigate to="/admin/dashboard" replace />;
        if (userRole === 'instructor') return <Navigate to="/instructor/dashboard" replace />;
        return <Navigate to="/student/dashboard" replace />;
    }

    return children ? children : <Outlet />;
};

export default ProtectedRoute;