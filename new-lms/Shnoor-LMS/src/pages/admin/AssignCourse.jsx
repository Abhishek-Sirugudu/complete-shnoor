import React, { useState, useEffect } from 'react';
import { FaUser, FaSearch, FaBook, FaCheckCircle, FaEnvelope } from 'react-icons/fa';
import api from '../../config/axios';
import '../../styles/Dashboard.css';

const AssignCourse = () => {
    const [students, setStudents] = useState([]);
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedStudents, setSelectedStudents] = useState([]);
    const [selectedCourses, setSelectedCourses] = useState([]);
    const [searchStudent, setSearchStudent] = useState('');
    const [isAssigning, setIsAssigning] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                // 1. Fetch Users & Courses in parallel
                const [usersRes, coursesRes] = await Promise.all([
                    api.get('/admin/users'),
                    api.get('/admin/courses')
                ]);

                // 2. Filter for Active Students only
                // Note: The backend returns 'firebase_uid' and 'full_name'
                const activeStudents = usersRes.data.filter(u => 
                    u.role === 'student' && u.account_status === 'active'
                ).map(s => ({
                    id: s.firebase_uid, // Map for UI consistency
                    name: s.full_name,
                    email: s.email
                }));

                // 3. Filter for Active/Published Courses only
                // Note: The backend returns 'course_id' and 'title'
                const activeCourses = coursesRes.data.filter(c => 
                    c.status === 'active' || c.status === 'published'
                ).map(c => ({
                    id: c.course_id,
                    title: c.title,
                    instructor: c.instructor_name
                }));

                setStudents(activeStudents);
                setCourses(activeCourses);
            } catch (error) {
                console.error("Failed to load assignment data:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    const toggleStudent = (id) => {
        setSelectedStudents(prev => prev.includes(id) ? prev.filter(sId => sId !== id) : [...prev, id]);
    };

    const toggleCourse = (id) => {
        setSelectedCourses(prev => prev.includes(id) ? prev.filter(cId => cId !== id) : [...prev, id]);
    };

    const handleAssign = async (e) => {
        e.preventDefault();
        if (selectedStudents.length === 0 || selectedCourses.length === 0) return;

        setIsAssigning(true);
        try {
            // Loop through every Student + Course combination and send a request
            const assignmentPromises = [];

            for (const studentId of selectedStudents) {
                for (const courseId of selectedCourses) {
                    assignmentPromises.push(
                        api.post('/admin/assign-course', {
                            firebase_uid: studentId,
                            courseId: courseId
                        })
                    );
                }
            }

            // Wait for all assignments to finish
            await Promise.all(assignmentPromises);

            alert(`Successfully assigned ${selectedCourses.length} courses to ${selectedStudents.length} students.`);
            
            // Reset selections
            setSelectedStudents([]);
            setSelectedCourses([]);
        } catch (error) {
            console.error("Assignment error:", error);
            alert("Some assignments failed. Check console for details.");
        } finally {
            setIsAssigning(false);
        }
    };

    // Filter students by search
    const filteredStudents = students.filter(s => 
        s.name.toLowerCase().includes(searchStudent.toLowerCase()) || 
        s.email.toLowerCase().includes(searchStudent.toLowerCase())
    );

    if (loading) return <div className="p-8">Loading assignable data...</div>;

    return (
        <div className="p-6">
            <div className="form-box full-width">
                <form onSubmit={handleAssign}>
                    <div className="selection-grid">
                        
                        {/* Student Selection Column */}
                        <div className="selection-col">
                            <h3><FaUser /> Select Students ({selectedStudents.length})</h3>
                            <div className="search-bar-styled">
                                <input 
                                    type="text" 
                                    placeholder="Search student..." 
                                    value={searchStudent} 
                                    onChange={(e) => setSearchStudent(e.target.value)} 
                                    className="search-input" 
                                />
                            </div>
                            <div className="selection-list custom-scrollbar">
                                {filteredStudents.length === 0 ? (
                                    <p className="text-gray-400 text-center p-4">No active students found.</p>
                                ) : (
                                    filteredStudents.map(s => (
                                        <div key={s.id} onClick={() => toggleStudent(s.id)} className={`selection-item ${selectedStudents.includes(s.id) ? 'selected' : ''}`}>
                                            <div className="item-info">
                                                <div className="item-name">{s.name}</div>
                                                <div className="item-sub"><FaEnvelope size={10} /> {s.email}</div>
                                            </div>
                                            <div className="check-icon"><FaCheckCircle /></div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        {/* Course Selection Column */}
                        <div className="selection-col">
                            <h3><FaBook /> Select Courses ({selectedCourses.length})</h3>
                            <div className="selection-list custom-scrollbar" style={{ marginTop: '55px' }}>
                                {courses.length === 0 ? (
                                    <p className="text-gray-400 text-center p-4">No active courses available.</p>
                                ) : (
                                    courses.map(c => (
                                        <div key={c.id} onClick={() => toggleCourse(c.id)} className={`selection-item ${selectedCourses.includes(c.id) ? 'selected' : ''}`}>
                                            <div className="item-info">
                                                <div className="item-name">{c.title}</div>
                                                <div className="item-sub">{c.instructor}</div>
                                            </div>
                                            <div className="check-icon"><FaCheckCircle /></div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="sticky-footer">
                        <button 
                            type="submit" 
                            className="btn-primary" 
                            disabled={isAssigning || selectedStudents.length === 0 || selectedCourses.length === 0}
                        >
                            {isAssigning ? 'Assigning...' : `Confirm Assignment (${selectedStudents.length * selectedCourses.length} enrollments)`}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AssignCourse;