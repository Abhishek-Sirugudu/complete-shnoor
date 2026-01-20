import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaPlay, FaCheckCircle, FaUserTie, FaClock, FaCalendarAlt, FaStar, FaGlobe, FaCertificate, FaArrowLeft, FaCheck } from 'react-icons/fa';
import api from '../../config/axios';
import '../../styles/Dashboard.css';
import '../../styles/Student.css';

const CourseDetail = () => {
    const { courseId } = useParams();
    const navigate = useNavigate();
    const [course, setCourse] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCourse = async () => {
            try {
                const response = await api.get(`/student/course/${courseId}`);

                // Map DB snake_case fields to UI camelCase/structure
                const data = response.data;
                const mappedCourse = {
                    id: data.course_id,
                    title: data.title,
                    description: data.description,
                    category: data.category,
                    level: 'All Levels', // Default as DB doesn't have level yet
                    rating: 4.8, // Mock/Default rating
                    updatedAt: data.created_at,
                    thumbnail: data.thumbnail_url,
                    progress: data.progress || 0, // Fetched from enrollments
                    examId: data.exam_id, // Fetched from exams subquery
                    instructor: {
                        name: data.instructor_name || 'Instructor',
                        bio: 'Senior Instructor', // Default placeholder
                        avatar: null
                    },
                    modules: data.modules.map(m => ({
                        id: m.module_id,
                        title: m.title,
                        duration: m.duration + 'm', // Appending 'm' for display if stored as integer
                        type: m.type,
                        url: m.content_url
                    }))
                };

                setCourse(mappedCourse);
            } catch (error) {
                console.error("Error loading course:", error);

                if (error.response && error.response.status === 403) {
                    alert("Access Denied: You are not enrolled in this course.");
                    navigate('/student/courses');
                } else {
                    // Handle other errors (404, 500)
                    // navigate('/student/courses'); // Optional: redirect on error
                }
            } finally {
                setLoading(false);
            }
        };

        fetchCourse();
    }, [courseId, navigate]);

    const handleContinue = () => {
        // Navigate to learning view (CoursePlayer)
        navigate(`/student/course/${courseId}/learn`);
    };

    if (loading) return <div className="p-8">Loading course details...</div>;
    if (!course) return <div className="p-8">Course not found.</div>;

    return (
        <div className="course-detail-page">
            <button onClick={() => navigate('/student/courses')} className="btn-text" style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FaArrowLeft /> Back to My Learning
            </button>

            <div className="course-hero">
                <div className="course-hero-content">
                    <span className="badge badge-primary">{course.category || 'General'}</span>
                    <h1 className="course-hero-title">{course.title}</h1>
                    <p className="course-hero-desc">{course.description || 'No description available.'}</p>

                    <div className="course-meta-row">
                        <div className="meta-item">
                            <FaGlobe /> {course.level}
                        </div>
                        <div className="meta-item">
                            <FaStar className="text-yellow-400" /> {course.rating} (120 reviews)
                        </div>
                        <div className="meta-item">
                            <FaCalendarAlt /> Last updated {course.updatedAt ? new Date(course.updatedAt).toLocaleDateString() : 'Recently'}
                        </div>
                    </div>

                    <div className="course-instructor-preview">
                        <div className="instructor-avatar-placeholder">
                            <FaUserTie />
                        </div>
                        <div>
                            <div className="text-sm text-gray-500">Created by</div>
                            <div className="font-semibold">{course.instructor?.name}</div>
                        </div>
                    </div>
                </div>

                <div className="course-action-card">
                    <div className="course-thumbnail-gradient-0" style={{
                        height: '180px',
                        width: '100%',
                        borderRadius: '12px 12px 0 0',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}>
                        {course.thumbnail ? (
                            <img src={course.thumbnail} alt={course.title} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '12px 12px 0 0' }} />
                        ) : (
                            <FaPlay className="play-icon" style={{ color: 'white', fontSize: '3rem' }} />
                        )}
                    </div>
                    <div className="card-body">
                        {/* Only "Continue Learning" because if we are here, we are enrolled */}
                        <button className="btn-primary w-100" onClick={handleContinue}>
                            Continue Learning
                        </button>

                        <div style={{ marginTop: '10px', textAlign: 'center', fontSize: '0.9rem', color: '#6b7280' }}>
                            Progress: {course.progress || 0}%
                        </div>

                        <p className="guarantee-text">Full Lifetime Access</p>

                        <div className="course-features-list">
                            <div className="feature-item"><FaClock /> {course.modules?.length * 15 || 60} mins content</div>
                            <div className="feature-item"><FaCheckCircle /> Access on mobile and TV</div>
                            <div className="feature-item"><FaCertificate /> Certificate of completion</div>
                        </div>
                    </div>
                </div>

                {/* --- FINAL EXAM LOCK CARD --- */}
                {course.examId && (
                    <div className="course-action-card" style={{ marginTop: '20px' }}>
                        <div className="card-body">
                            <h3 style={{ fontSize: '1.1rem', marginBottom: '10px' }}>Final Exam</h3>
                            {course.progress >= 100 ? (
                                <button
                                    className="btn-primary w-100"
                                    onClick={() => navigate(`/student/exam/${course.examId}`)}
                                >
                                    Take Final Exam
                                </button>
                            ) : (
                                <div>
                                    <button className="btn-primary w-100" disabled style={{ opacity: 0.6, cursor: 'not-allowed', background: '#9ca3af', border: 'none' }}>
                                        Final Exam Locked
                                    </button>
                                    <p style={{ fontSize: '0.8rem', color: '#6b7280', marginTop: '5px', textAlign: 'center' }}>
                                        Complete 100% of modules to unlock.
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            <div className="course-content-container">
                <div className="content-section">
                    <h3 className="section-title">What you'll learn</h3>
                    <div className="learning-outcomes">
                        <div className="outcome-item"><FaCheck /> Master the core concepts of {course.title}</div>
                        <div className="outcome-item"><FaCheck /> Build real-world projects</div>
                        <div className="outcome-item"><FaCheck /> Understand industry best practices</div>
                        <div className="outcome-item"><FaCheck /> Become job-ready</div>
                    </div>
                </div>

                <div className="content-section">
                    <h3 className="section-title">Course Content</h3>
                    <div className="modules-list-static">
                        {course.modules?.length > 0 ? (
                            course.modules.map((module, idx) => (
                                <div key={idx} className="static-module-item">
                                    <div className="static-module-icon">
                                        {module.type === 'video' ? <FaPlay size={12} /> : <FaCheckCircle size={12} />}
                                    </div>
                                    <div className="static-module-info">
                                        <div className="module-name">{module.title}</div>
                                        <div className="module-meta">{module.type} • {module.duration}</div>
                                    </div>
                                    {/* Visual indicators */}
                                    {idx === 0 && <span className="badge badge-success">Next Up</span>}
                                </div>
                            ))
                        ) : (
                            <p className="text-gray-500">No content uploaded yet.</p>
                        )}
                    </div>
                </div>

                <div className="content-section">
                    <h3 className="section-title">Instructor</h3>
                    <div className="instructor-full-card">
                        <div className="instructor-header">
                            <div className="instructor-avatar-large">
                                <FaUserTie size={30} />
                            </div>
                            <div>
                                <h4 className="instructor-name">{course.instructor?.name}</h4>
                                <p className="instructor-title">Senior Instructor</p>
                            </div>
                        </div>
                        <p className="instructor-bio">
                            {course.instructor?.bio}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CourseDetail;