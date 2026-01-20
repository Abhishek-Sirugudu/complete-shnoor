import React, { useState, useEffect } from 'react';
import { FaUserPlus, FaBookOpen, FaUserCheck, FaChalkboardTeacher, FaChartLine, FaArrowUp, FaArrowDown, FaUsers } from 'react-icons/fa';
import api from '../../config/axios';
import '../../styles/Dashboard.css';

// ... (Keep BarChart and LineChart components exactly as they are) ...
const BarChart = ({ data, height = 200, color = "linear-gradient(180deg, #3b82f6 0%, #2563eb 100%)" }) => {
  if (!data || data.length === 0) return <div className="text-gray-400 text-sm text-center p-10">No data available</div>;
  const maxVal = Math.max(...data.map(d => parseInt(d.value))) || 10;
  return (
    <div className="analytics-chart-container" style={{ height: height }}>
      <div className="chart-bars">
        {data.map((item, idx) => (
          <div key={idx} className="chart-bar-wrapper">
            <div className="chart-bar-fill" style={{ height: `${(parseInt(item.value) / maxVal) * 100}%`, background: color }}>
              <div className="tooltip">{item.value}</div>
            </div>
            <span className="chart-label">{item.category || item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const LineChart = ({ data, height = 200, color = "#10b981" }) => {
  if (!data || data.length === 0) return <div className="text-gray-400 text-sm text-center p-10">No activity recorded yet</div>;
  const maxVal = Math.max(...data.map(d => parseInt(d.value))) || 5;
  const minVal = 0;
  const width = 500;
  const chartHeight = 100;
  const points = data.map((d, i) => {
    const x = (i / (data.length > 1 ? data.length - 1 : 1)) * width;
    const y = chartHeight - ((parseInt(d.value) - minVal) / (maxVal - minVal)) * (chartHeight * 0.8) - 10;
    return `${x},${y}`;
  }).join(' ');
  return (
    <div className="analytics-chart-container" style={{ height: height, position: 'relative', overflow: 'hidden' }}>
      <svg viewBox={`0 0 ${width} ${chartHeight}`} preserveAspectRatio="none" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
        <defs>
          <linearGradient id={`gradient-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.3" /><stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={`M0,${chartHeight} ${points} ${width},${chartHeight}`} fill={`url(#gradient-${color.replace('#', '')})`} style={{ transition: 'd 0.5s ease' }} />
        <polyline fill="none" stroke={color} strokeWidth="3" points={points} vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" className="chart-line-path" />
        {data.map((d, i) => {
           const x = (i / (data.length > 1 ? data.length - 1 : 1)) * width;
           const y = chartHeight - ((parseInt(d.value) - minVal) / (maxVal - minVal)) * (chartHeight * 0.8) - 10;
           return (<g key={i} className="chart-point-group"><circle cx={x} cy={y} r="3" fill="white" stroke={color} strokeWidth="2" className="chart-point" vectorEffect="non-scaling-stroke" /></g>);
        })}
      </svg>
      <div className="chart-labels-x" style={{ display: 'flex', justifyContent: 'space-between', padding: '0 10px' }}>
        {data.map((d, i) => <span key={i} style={{ position: 'static', transform: 'none' }}>{d.label}</span>)}
      </div>
    </div>
  );
};

const AdminDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null); // Initialize as null to handle loading state better
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get('/admin/stats');
        console.log("Admin Stats Data:", response.data); // Debugging
        setDashboardData(response.data);
      } catch (error) {
        console.error("Error fetching stats:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const getTimeAgo = (dateStr) => {
      const diff = new Date() - new Date(dateStr);
      const minutes = Math.floor(diff / 60000);
      if (minutes < 60) return `${minutes} mins ago`;
      const hours = Math.floor(minutes / 60);
      if (hours < 24) return `${hours} hours ago`;
      return `${Math.floor(hours / 24)} days ago`;
  };

  if (loading) return <div className="p-8">Loading dashboard metrics...</div>;

  // ✅ SAFEGUARD: Default values prevents crash if backend returns partial data
  const stats = dashboardData?.stats || { totalUsers: 0, pendingUsers: 0, activeInstructors: 0, totalEnrollments: 0 };
  const charts = dashboardData?.charts || { categories: [], activity: [] };
  const recentActivity = dashboardData?.recentActivity || [];

  return (
    <div className="p-6 dashboard-fade-in">
      <div className="flex-between-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Analytics Overview</h2>
          <p className="text-gray-500">Welcome back, Admin. Here's what's happening today.</p>
        </div>
        <button className="btn-primary"><FaArrowDown style={{ marginRight: '8px' }} /> Download Report</button>
      </div>

      <div className="grid-4 mb-xl">
        <div className="stat-card premium-card">
          <div className="flex-between-center mb-2">
            <span className="stat-label">Total Users</span>
            <span className="trend-badge positive"><FaArrowUp /> Live</span>
          </div>
          <div className="stat-number">{stats.totalUsers}</div>
          <div className="stat-subtext">Registered Accounts</div>
          <div className="stat-icon-overlay primary"><FaUsers /></div>
        </div>

        <div className="stat-card premium-card">
          <div className="flex-between-center mb-2">
            <span className="stat-label">Pending Users</span>
            {stats.pendingUsers > 0 && <span className="trend-badge warning"><FaArrowUp /> Action Needed</span>}
          </div>
          <div className="stat-number">{stats.pendingUsers}</div>
          <div className="stat-subtext">Awaiting Approval</div>
          <div className="stat-icon-overlay info"><FaBookOpen /></div>
        </div>

        <div className="stat-card premium-card">
          <div className="flex-between-center mb-2">
            <span className="stat-label">Total Enrollments</span>
            <span className="trend-badge neutral">+Daily</span>
          </div>
          <div className="stat-number">{stats.totalEnrollments}</div>
          <div className="stat-subtext">Course signups</div>
          <div className="stat-icon-overlay success"><FaChalkboardTeacher /></div>
        </div>

        <div className="stat-card premium-card">
          <div className="flex-between-center mb-2">
            <span className="stat-label">Active Instructors</span>
            <span className="trend-badge neutral">Stable</span>
          </div>
          <div className="stat-number">{stats.activeInstructors}</div>
          <div className="stat-subtext">Currently teaching</div>
          <div className="stat-icon-overlay secondary"><FaUserCheck /></div>
        </div>
      </div>

      <div className="grid-2 mb-xl" style={{ gridTemplateColumns: '2fr 1fr' }}>
        <div className="form-box full-width" style={{ background: 'white', borderRadius: '16px', border: '1px solid #e5e7eb' }}>
          <div className="flex-between-center mb-6">
            <h3 className="section-title mb-0">Top Categories</h3>
            <div className="time-filter"><span className="active">Enrollments</span></div>
          </div>
          <BarChart data={charts.categories} color="linear-gradient(180deg, #6366f1 0%, #4f46e5 100%)" />
        </div>

        <div className="form-box full-width" style={{ background: 'white', borderRadius: '16px', border: '1px solid #e5e7eb' }}>
          <div className="flex-between-center mb-6">
            <h3 className="section-title mb-0">Enrollment Trend</h3>
            <FaChartLine className="text-gray-400" />
          </div>
          <LineChart data={charts.activity} color="#10b981" />
          <div className="mt-4 text-center"><p className="text-sm text-gray-500">Last 7 Days Activity</p></div>
        </div>
      </div>

      <div className="form-box full-width">
        <h3 className="section-title mb-md">Recent System Activity</h3>
        <div className="activity-list">
          {recentActivity.length === 0 ? (
             <p className="text-gray-500 p-4">No recent activity.</p>
          ) : (
             recentActivity.map((item, idx) => (
                <div key={idx} className="activity-item">
                  <div className={`activity-dot ${item.type}`}></div>
                  <div className="activity-content">
                    <p className="activity-text">{item.text}</p>
                    <span className="activity-time">{getTimeAgo(item.created_at)}</span>
                  </div>
                </div>
             ))
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;