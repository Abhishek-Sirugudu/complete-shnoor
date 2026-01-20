import React, { useState, useEffect } from 'react';
import api from '../../config/axios';
import { FaCheckCircle, FaTimesCircle, FaUserClock } from 'react-icons/fa';
import '../../styles/Dashboard.css';

const ApproveUsers = () => {
    const [pendingUsers, setPendingUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPendingUsers = async () => {
            try {
                setLoading(true);
                const response = await api.get('/admin/users');
                // Backend returns all users. We filter for 'pending' client-side or assume backend might filter if params supported.
                // Current backend /admin/users returns all. 
                // Database field is 'account_status', component uses 'account_status'.
                const allUsers = response.data;
                const pending = allUsers.filter(u => u.account_status === 'pending');

                // Sort by createdAt desc if available
                pending.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

                setPendingUsers(pending);
            } catch (error) {
                console.error("Error fetching pending users:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchPendingUsers();
    }, []);

    const handleAction = async (userId, action, userName) => {
        const confirmMessage = action === 'active'
            ? `Approve access for ${userName}?`
            : `Reject access for ${userName}?`;

        if (!window.confirm(confirmMessage)) return;

        try {
            await api.put(`/admin/users/${userId}`, {
                account_status: action === 'active' ? 'active' : 'rejected'
            });

            // Optimistic update
            setPendingUsers(prev => prev.filter(user => user.user_id !== userId && user.firebase_uid !== userId));
            // Note: The ID returned by backend is `user_id` (int) or `firebase_uid`. 
            // The list we fetched has Postgres rows, so IDs are `user_id`.
            // But let's be safe and check which ID we are passing.
            // If the user object from the list has `user_id`, we pass that.

            alert(`User ${action === 'active' ? 'Approved' : 'Rejected'} successfully.`);
        } catch (error) {
            console.error(`Error ${action} user:`, error);
            alert("Failed to update user status.");
        }
    };

    if (loading) return <div className="p-8">Loading pending requests...</div>;

    return (
        <div className="p-6">
            <div className="approval-header">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <FaUserClock /> User Approval Queue
                    </h2>
                    <p style={{ color: '#6b7280', margin: '5px 0 0 0' }}>Review and manage new account requests.</p>
                </div>
                {pendingUsers.length > 0 && (
                    <div className="pending-badge">
                        {pendingUsers.length} Pending
                    </div>
                )}
            </div>

            <div className="table-container table-scroll-container">
                <table style={{ width: '100%' }}>
                    <thead className="sticky-thead">
                        <tr>
                            <th>Applicant</th>
                            <th>Role Requested</th>
                            <th>Date Registered</th>
                            <th style={{ textAlign: 'center' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {pendingUsers.length === 0 ? (
                            <tr>
                                <td colSpan="4" style={{ textAlign: 'center', padding: '50px', color: '#9ca3af' }}>
                                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
                                        <FaCheckCircle size={40} style={{ opacity: 0.2 }} />
                                        <span>No pending user requests.</span>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            pendingUsers.map(user => (
                                <tr key={user.user_id} className="hover:bg-gray-50 transition-colors">
                                    <td>
                                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                                            <span style={{ fontWeight: 600, color: '#1f2937' }}>{user.full_name || 'Unknown Name'}</span>
                                            <span style={{ fontSize: '0.85rem', color: '#6b7280' }}>{user.email}</span>
                                        </div>
                                    </td>
                                    <td>
                                        <span className={`role-badge ${user.role}`}>
                                            {user.role}
                                        </span>
                                    </td>
                                    <td style={{ fontSize: '0.9rem' }}>
                                        {user.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
                                    </td>
                                    <td style={{ textAlign: 'center' }}>
                                        <div style={{ display: 'flex', justifyContent: 'center', gap: '10px' }}>
                                            <button
                                                onClick={() => handleAction(user.firebase_uid || user.user_id, 'rejected', user.full_name)}
                                                className="btn-icon delete"
                                                title="Reject"
                                                style={{ color: '#ef4444', backgroundColor: '#fee2e2', padding: '8px', borderRadius: '50%', width: '35px', height: '35px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                            >
                                                <FaTimesCircle size={16} />
                                            </button>
                                            <button
                                                onClick={() => handleAction(user.firebase_uid || user.user_id, 'active', user.full_name)}
                                                className="btn-icon"
                                                title="Approve"
                                                style={{ color: '#166534', backgroundColor: '#dcfce7', padding: '8px', borderRadius: '50%', width: '35px', height: '35px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                            >
                                                <FaCheckCircle size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ApproveUsers;