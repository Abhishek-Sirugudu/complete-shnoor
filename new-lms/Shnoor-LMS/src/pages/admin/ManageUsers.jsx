import React, { useState, useEffect } from 'react';
import api from '../../config/axios'; // ✅ Use secure API instance
import { FaSearch, FaBan, FaCheckCircle, FaUserShield, FaUserGraduate, FaChalkboardTeacher, FaBuilding } from 'react-icons/fa';
import '../../styles/Dashboard.css';

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('all');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      // ✅ Call Backend API instead of Firestore
      const response = await api.get('/admin/users');
      setUsers(response.data);
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (userId, newStatus) => {
    if (!window.confirm(`Are you sure you want to ${newStatus === 'suspended' ? 'suspend' : 'activate'} this user?`)) return;

    try {
      // ✅ Call Backend API
      // Note: we use userId (which maps to firebase_uid in our controller logic)
      await api.put(`/admin/users/${userId}`, {
        account_status: newStatus
      });

      // Update local state to reflect change
      setUsers(users.map(user =>
        user.firebase_uid === userId ? { ...user, account_status: newStatus } : user
      ));
      alert(`User ${newStatus === 'suspended' ? 'suspended' : 'activated'} successfully.`);
    } catch (error) {
      console.error("Error updating user status:", error);
      alert("Failed to update status.");
    }
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case 'admin': return <FaUserShield className="text-primary" />;
      case 'instructor': return <FaChalkboardTeacher className="text-info" />;
      case 'company': return <FaBuilding className="text-warning" />;
      default: return <FaUserGraduate className="text-success" />;
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'active': return <span className="status-badge success">Active</span>;
      case 'suspended': return <span className="status-badge danger">Suspended</span>;
      case 'pending': return <span className="status-badge warning">Pending</span>;
      default: return <span className="status-badge secondary">{status || 'Unknown'}</span>;
    }
  };

  const filteredUsers = users.filter(user => {
    // Note: Backend returns `full_name` and `account_status` (snake_case from PG)
    const matchesSearch = (user.full_name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
      (user.email?.toLowerCase() || '').includes(searchTerm.toLowerCase());
    const matchesRole = filterRole === 'all' || user.role === filterRole;
    return matchesSearch && matchesRole;
  });

  if (loading) return <div className="p-8">Loading users...</div>;

  return (
    <div className="p-6">
      <div className="flex-between-center mb-md">
        <h2 className="text-2xl font-bold text-gray-800">User Management</h2>
        <div className="flex-center-gap">
          <div className="search-bar-styled mb-0">
            <div className="input-icon-wrapper"><FaSearch /></div>
            <input
              className="search-input"
              type="text"
              placeholder="Search users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select
            className="select-sm"
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
            style={{ padding: '10px', height: '42px' }}
          >
            <option value="all">All Roles</option>
            <option value="student">Students</option>
            <option value="instructor">Instructors</option>
            <option value="company">Companies</option>
            <option value="admin">Admins</option>
          </select>
        </div>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>User</th>
              <th>Role</th>
              <th>Status</th>
              <th>Join Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.length > 0 ? filteredUsers.map(user => (
              <tr key={user.firebase_uid}>
                <td>
                  <div className="flex-center-gap">
                    <div className="avatar-circle sm" style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#e0e7ff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: '#3730a3' }}>
                      {user.full_name?.charAt(0) || user.email?.charAt(0)}
                    </div>
                    <div>
                      <div className="font-bold text-gray-800">{user.full_name || 'No Name'}</div>
                      <div className="text-sm text-gray-500">{user.email}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <div className="flex-center-gap">
                    {getRoleIcon(user.role)}
                    <span className="capitalize">{user.role}</span>
                  </div>
                </td>
                <td>{getStatusBadge(user.account_status)}</td>
                <td>{user.created_at ? new Date(user.created_at).toLocaleDateString() : '-'}</td>
                <td>
                  {user.account_status === 'suspended' ? (
                    <button
                      className="btn-icon"
                      onClick={() => handleStatusChange(user.firebase_uid, 'active')}
                      title="Activate User"
                      style={{ color: '#166534' }}
                    >
                      <FaCheckCircle />
                    </button>
                  ) : (
                    <button
                      className="btn-icon delete"
                      onClick={() => handleStatusChange(user.firebase_uid, 'suspended')}
                      title="Suspend User"
                      disabled={user.role === 'admin'}
                      style={{ color: user.role === 'admin' ? '#ccc' : '#ef4444' }}
                    >
                      <FaBan />
                    </button>
                  )}
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan="5" className="text-center p-8 text-gray-500">
                  No users found matching your search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ManageUsers;