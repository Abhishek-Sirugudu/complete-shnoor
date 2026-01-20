import React, { useState, useEffect } from 'react';
import api from '../../config/axios';
import { FaSearch, FaCheck, FaTimes, FaBook, FaUser, FaClipboardList } from 'react-icons/fa';
import '../../styles/Dashboard.css';

const ManageCourses = () => {
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [assignModalOpen, setAssignModalOpen] = useState(false);
    const [selectedCourseId, setSelectedCourseId] = useState(null);
    const [selectedStudentId, setSelectedStudentId] = useState('');
    const [users, setUsers] = useState([]); // For assignment dropdown

    useEffect(() => {
        fetchCourses();
        fetchUsers();
    }, []);

    const fetchCourses = async () => {
        try {
            const response = await api.get('/admin/courses');
            setCourses(response.data);
        } catch (error) {
            console.error("Error fetching courses:", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchUsers = async () => {
        try {
            const response = await api.get('/admin/users');
            // Filter for active students only
            setUsers(response.data.filter(u => u.role === 'student' && u.account_status === 'active'));
        } catch (error) {
            console.error("Error fetching users:", error);
        }
    };

    const handleStatusChange = async (courseId, newStatus) => {
        if (!window.confirm(`Are you sure you want to ${newStatus} this course?`)) return;

        try {
            await api.put(`/admin/courses/${courseId}/status`, { status: newStatus });
            setCourses(courses.map(c =>
                c.course_id === courseId ? { ...c, status: newStatus } : c
            ));
            alert(`Course ${newStatus} successfully.`);
        } catch (error) {
            alert("Failed to update status.");
        }
    };

    const handleAssign = async () => {
        if (!selectedStudentId || !selectedCourseId) return;

        try {
            await api.post('/admin/assign-course', {
                firebase_uid: selectedStudentId, // Using firebase_uid as that's what enrollment logic uses
                courseId: selectedCourseId
            });
            alert("Course assigned successfully!");
            setAssignModalOpen(false);
        } catch (error) {
            alert("Failed to assign course: " + (error.response?.data?.message || error.message));
        }
    };

    const openAssignModal = (courseId) => {
        setSelectedCourseId(courseId);
        setAssignModalOpen(true);
    };

    if (loading) return <div className="p-8">Loading courses...</div>;

    return (
        <div className="p-6">
            <div className="flex-between-center mb-md">
                <h2 className="text-2xl font-bold text-gray-800">Course Management</h2>
            </div>

            <div className="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Course</th>
                            <th>Instructor</th>
                            <th>Status</th>
                            <th>Students</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {courses.map(course => (
                            <tr key={course.course_id}>
                                <td>
                                    <div className="flex-center-gap">
                                        <div style={{ width: 40, height: 40, background: '#eee', borderRadius: 4, overflow: 'hidden' }}>
                                            <img src={course.thumbnail_url} alt="thm" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        </div>
                                        <div>
                                            <div className="font-bold">{course.title}</div>
                                            <div className="text-xs text-gray-500">{course.category}</div>
                                        </div>
                                    </div>
                                </td>
                                <td>{course.instructor_name}</td>
                                <td>
                                    <span className={`status-badge ${course.status === 'active' ? 'success' :
                                            course.status === 'pending' ? 'warning' : 'secondary'
                                        }`}>
                                        {course.status}
                                    </span>
                                </td>
                                <td>{course.student_count}</td>
                                <td>
                                    <div className="flex-center-gap">
                                        {course.status === 'pending' && (
                                            <>
                                                <button className="btn-icon" onClick={() => handleStatusChange(course.course_id, 'active')} title="Approve" style={{ color: 'green' }}>
                                                    <FaCheck />
                                                </button>
                                                <button className="btn-icon" onClick={() => handleStatusChange(course.course_id, 'rejected')} title="Reject" style={{ color: 'red' }}>
                                                    <FaTimes />
                                                </button>
                                            </>
                                        )}
                                        {course.status === 'active' && (
                                            <button className="btn-secondary btn-sm" onClick={() => openAssignModal(course.course_id)}>
                                                Assign
                                            </button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Assignment Modal */}
            {assignModalOpen && (
                <div className="modal-overlay">
                    <div className="form-box" style={{ maxWidth: '500px', margin: '10% auto', background: 'white', padding: '2rem' }}>
                        <h3 className="section-title">Assign Course</h3>
                        <p className="mb-md">Select a student to assign to this course.</p>

                        <div className="form-group">
                            <label>Select Student</label>
                            <select
                                style={{ width: '100%', padding: '10px' }}
                                value={selectedStudentId}
                                onChange={(e) => setSelectedStudentId(e.target.value)}
                            >
                                <option value="">-- Select Student --</option>
                                {users.map(u => (
                                    <option key={u.firebase_uid} value={u.firebase_uid}>
                                        {u.full_name} ({u.email})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="flex-center-gap mt-md" style={{ justifyContent: 'flex-end' }}>
                            <button className="btn-secondary" onClick={() => setAssignModalOpen(false)}>Cancel</button>
                            <button className="btn-primary" onClick={handleAssign} disabled={!selectedStudentId}>Assign</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ManageCourses;
