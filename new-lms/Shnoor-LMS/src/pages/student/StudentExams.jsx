import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaClipboardList, FaCheckCircle, FaPlay, FaClock } from 'react-icons/fa';
import api from '../../config/axios';
import '../../styles/Dashboard.css';
import '../../styles/Student.css';

const StudentExams = () => {
    const navigate = useNavigate();
    const [exams, setExams] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchExams = async () => {
            try {
                const response = await api.get('/student/exams');
                setExams(response.data);
            } catch (error) {
                console.error("Failed to fetch exams:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchExams();
    }, []);

    if (loading) return <div className="p-8">Loading exams...</div>;

    return (
        <div>
            <div className="student-page-header">
                <div>
                    <h3>My Exams</h3>
                    <p className="text-gray-500">Take assessments to prove your skills.</p>
                </div>
            </div>

            {exams.length === 0 ? (
                <div className="empty-state-card">
                    <FaClipboardList className="empty-state-icon" />
                    <h3>No Exams Available</h3>
                    <p className="empty-state-text">You don't have any assigned exams yet.</p>
                </div>
            ) : (
                <div className="student-course-grid">
                    {exams.map((exam, index) => {
                        const passed = exam.passed; // From DB join
                        return (
                            <div key={exam.exam_id} className="student-course-card" style={{ cursor: 'default' }}>
                                <div className={`course-thumbnail course-thumbnail-gradient-${index % 4}`} style={{ height: '140px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    {passed ? (
                                        <FaCheckCircle style={{ fontSize: '4rem', color: 'rgba(255,255,255,0.9)' }} />
                                    ) : (
                                        <FaClipboardList style={{ fontSize: '3.5rem', color: 'rgba(255,255,255,0.3)' }} />
                                    )}
                                </div>

                                <div className="course-details" style={{ padding: '20px' }}>
                                    <h4 className="course-title" style={{ fontSize: '1.1rem', marginBottom: '5px' }}>{exam.title}</h4>
                                    <p className="text-sm text-gray-500 mb-2">{exam.course_name || 'General Assessment'}</p>

                                    <div className="course-meta" style={{ marginBottom: '15px' }}>
                                        <span>{exam.questions ? (Array.isArray(exam.questions) ? exam.questions.length : JSON.parse(exam.questions).length) : 0} Questions</span>
                                        <span><FaClock /> {exam.duration} mins</span>
                                    </div>

                                    {passed ? (
                                        <div style={{ marginTop: 'auto' }}>
                                            <div className="status-badge success w-100 flex-center" style={{ marginBottom: '10px', justifyContent: 'center', width: '100%', display: 'flex', gap: '5px' }}>
                                                <FaCheckCircle /> Passed ({exam.score}%)
                                            </div>
                                            <button
                                                className="btn-secondary w-100"
                                                onClick={() => navigate('/student/certificates')}
                                            >
                                                View Certificate
                                            </button>
                                        </div>
                                    ) : (
                                        <div style={{ marginTop: 'auto' }}>
                                            <div className="flex-between-center text-sm text-gray-500 mb-sm">
                                                <span>Pass Score: {exam.pass_score}%</span>
                                            </div>
                                            <button
                                                className="btn-primary w-100"
                                                onClick={() => navigate(`/student/exam/${exam.exam_id}`)}
                                            >
                                                <FaPlay size={10} style={{ marginRight: '5px' }} /> Start Exam
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default StudentExams;