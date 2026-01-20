import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaSearch, FaBookOpen, FaClock, FaStar, FaPlayCircle } from 'react-icons/fa';
import api from '../../config/axios';

const StudentCourses = () => {
    const navigate = useNavigate();
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        const fetchCourses = async () => {
            try {
                const response = await api.get('/my-courses');
                setCourses(response.data);
            } catch (error) {
                console.error("Error loading courses:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchCourses();
    }, []);

    const filteredCourses = courses.filter(c => 
        c.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (loading) return <div className="p-8 text-center">Loading your library...</div>;

    return (
        <div className="content-area">
            <div className="student-page-header">
                <div>
                    <h2 className="text-2xl font-bold mb-2">My Learning</h2>
                    <p className="text-gray-500">Continue where you left off.</p>
                </div>
            </div>

            {/* Search Bar */}
            <div className="courses-filter-bar mb-6">
                <div className="filter-search-container">
                    <FaSearch className="filter-search-icon" />
                    <input 
                        type="text" 
                        className="filter-search-input"
                        placeholder="Search my courses..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
            </div>

            {/* Course Grid */}
            <div className="student-course-grid">
                {filteredCourses.length > 0 ? (
                    filteredCourses.map((course, index) => (
                        <div key={course.course_id} className="student-course-card" onClick={() => navigate(`/student/course/${course.course_id}`)}>
                            <div className={`course-thumbnail course-thumbnail-gradient-${index % 4}`}>
                                {course.thumbnail_url && !course.thumbnail_url.includes('placehold') ? (
                                    <img src={course.thumbnail_url} alt={course.title} />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-white font-bold text-xl">
                                        {course.title.substring(0, 2).toUpperCase()}
                                    </div>
                                )}
                            </div>

                            <div className="course-details">
                                <h3 className="course-title">{course.title}</h3>
                                
                                {/* Progress Bar */}
                                <div className="mt-auto pt-4">
                                    <div className="flex justify-between text-xs mb-1">
                                        <span>Progress</span>
                                        <span>{course.progress || 0}%</span>
                                    </div>
                                    <div className="w-full bg-gray-200 rounded-full h-1.5">
                                        <div className="bg-blue-600 h-1.5 rounded-full" style={{ width: `${course.progress || 0}%` }}></div>
                                    </div>
                                    
                                    <button className="btn-primary w-100 mt-4 flex items-center justify-center gap-2">
                                        <FaPlayCircle /> Continue
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="empty-state-card w-full col-span-full">
                        <FaBookOpen className="text-4xl text-gray-300 mb-4" />
                        <h3>No active enrollments</h3>
                        <p className="text-gray-500">You haven't been assigned any courses yet.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default StudentCourses;