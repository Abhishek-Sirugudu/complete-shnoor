import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaFolder, FaPlus, FaTrash, FaEdit, FaBookOpen } from 'react-icons/fa';
import api from '../../config/axios';
import '../../styles/Dashboard.css';

const CourseList = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await api.get('/courses/instructor');
        // Map snake_case to camelCase if necessary, or use as is if component adapts.
        // The API returns rows directly from Postgres.
        // DB columns: course_id, title, category, status, created_at
        // Component expects: id, title, category, status, createdAt

        const mappedCourses = response.data.map(c => ({
          id: c.course_id,
          title: c.title,
          category: c.category,
          status: c.status,
          createdAt: c.created_at,
          // Modules count isn't in the basic query usually unless joined.
          // But let's check what the API returns. 
          // The getInstructorCourses controller currently does: "SELECT * FROM courses WHERE instructor_id = $1"
          // It does NOT count modules. So modules length will be undefined.
          // We can default it to 0 or leave it invisible.
          modules: []
        }));

        setCourses(mappedCourses);
      } catch (error) {
        console.error("Failed to fetch courses:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  const handleDelete = async (e, courseId, status) => {
    e.stopPropagation();
    alert("Course deletion is disabled in this version for data safety.");
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'published': return '#10b981';
      case 'pending': return '#f59e0b';
      case 'rejected': return '#ef4444';
      default: return '#6b7280'; // draft
    }
  };

  if (loading) return <div className="p-8">Loading your library...</div>;

  return (
    <div className="p-6">
      <div className="table-header">
        <h3>My Courses</h3>
        <button className="btn-primary" onClick={() => navigate('/instructor/add-course')}>
          <FaPlus /> Create New Course
        </button>
      </div>

      <div className="folder-grid">
        {courses.length === 0 ? (
          <div className="empty-state-card">
            <FaBookOpen size={48} className="text-gray-400 mb-md" />
            <h3>No courses yet.</h3>
            <button className="btn-primary" onClick={() => navigate('/instructor/add-course')}>Create Course</button>
          </div>
        ) : (
          courses.map(course => (
            <div key={course.id} className="folder-card" style={{ borderTop: `4px solid ${getStatusColor(course.status)}` }} onClick={() => navigate(`/instructor/add-course?edit=${course.id}`, { state: { courseData: course } })}>
              <div className="card-actions">
                <button onClick={(e) => { e.stopPropagation(); navigate(`/instructor/add-course?edit=${course.id}`, { state: { courseData: course } }) }} className="btn-icon"><FaEdit size={14} className="text-primary" /></button>
                <button onClick={(e) => handleDelete(e, course.id, course.status)} className="btn-icon delete"><FaTrash size={14} className="text-danger" /></button>
              </div>
              <div className="folder-icon-wrapper"><FaFolder size={40} className="text-accent" style={{ opacity: 0.5 }} /></div>
              <div className="folder-content">
                <div className="folder-header-row">
                  <span className="category-badge">{course.category}</span>
                  <span className={`status-badge ${course.status}`}>{course.status}</span>
                </div>
                <h4 className="folder-name">{course.title}</h4>
                <div className="folder-footer-row">
                  {/* Module count is not currently available in the simple list API, showing Modules label only if needed or removing */}
                  <span>Course ID: {course.id}</span>
                  <span>{course.createdAt ? new Date(course.createdAt).toLocaleDateString() : 'N/A'}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default CourseList;