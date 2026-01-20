import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaBookReader, FaBolt, FaFire, FaTrophy, FaPlayCircle, FaExclamationCircle } from 'react-icons/fa';
import { auth } from '../../auth/firebase';
import api from '../../config/axios';
import { getNextLevelProgress } from '../../utils/gamification';
import '../../styles/Dashboard.css';
import '../../styles/Student.css';

const StudentDashboard = () => {
  const navigate = useNavigate();
  const [enrolledCount, setEnrolledCount] = useState(0);
  const [lastCourse, setLastCourse] = useState(null);
  const [gamification, setGamification] = useState({
    xp: 0, rank: 'Novice', streak: 0, progress: 0, nextLevelXP: 100
  });

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // 1. Fetch Enrolled Courses Count
        const coursesRes = await api.get('/my-courses');
        const courses = coursesRes.data || [];
        setEnrolledCount(courses.length);

        if (courses.length > 0) {
          const latest = courses[0];
          setLastCourse({
            id: latest.course_id,
            title: 'Resume Learning'
          });
        }

        // 2. Fetch Gamification Stats (From Postgres)
        const statsRes = await api.get('/gamification/stats');
        const { xp, rank, streak } = statsRes.data;

        const levelProgress = getNextLevelProgress(xp);

        setGamification({
          xp,
          rank,
          streak,
          progress: levelProgress.progress,
          nextLevelXP: levelProgress.nextLevelXP
        });

      } catch (err) {
        console.error("Dashboard data fetch error:", err);
      }
    };

    if (auth.currentUser) {
      fetchDashboardData();
    }
  }, []);

  const studentName = auth.currentUser?.displayName || 'Student';

  return (
    <div className="dashboard-fade-in">
      <div className="student-welcome flex justify-between items-start">
        <div>
          <h2>Welcome back, {studentName}! 👋</h2>
          <p className="text-gray-500">You have {enrolledCount} active courses. Keep the streak alive!</p>
        </div>

        <div className="hidden md:flex items-center gap-4 bg-white p-3 rounded-xl border border-indigo-50 shadow-sm cursor-pointer" onClick={() => navigate('/student/leaderboard')}>
          <div className="text-right">
            <div className="text-xs text-gray-400 font-bold uppercase">Current Rank</div>
            <div className="text-indigo-600 font-bold">{gamification.rank}</div>
          </div>
          <div className="bg-indigo-100 p-2 rounded-full text-indigo-600">
            <FaTrophy />
          </div>
        </div>
      </div>

      <div className="grid-3 mb-xl">
        <div className="stat-card" style={{ borderLeft: '4px solid #8b5cf6' }}>
          <div className="flex-between-center mb-2">
            <span className="stat-label flex items-center gap-2"><FaBolt className="text-yellow-500" /> XP Earned</span>
            <span className="text-gray-400 text-sm">{gamification.xp} / {gamification.nextLevelXP}</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-2 mb-4">
            <div className="bg-purple-500 h-2 rounded-full transition-all duration-1000" style={{ width: `${gamification.progress}%` }}></div>
          </div>
          <div className="text-xs text-gray-500">You are {100 - gamification.progress}% away from the next rank!</div>
        </div>

        <div className="stat-card" style={{ borderLeft: '4px solid #ef4444' }}>
          <div className="flex-between-center">
            <div>
              <span className="stat-label">Daily Streak</span>
              <div className="stat-number flex items-baseline gap-2">
                {gamification.streak} <span className="text-sm font-normal text-gray-400">days</span>
              </div>
            </div>
            <div className="bg-red-50 p-3 rounded-full text-red-500">
              <FaFire size={20} />
            </div>
          </div>
        </div>

        <div className="stat-card" style={{ borderLeft: '4px solid #3b82f6' }}>
          <div className="flex-between-center">
            <div>
              <span className="stat-label">Enrolled Courses</span>
              <div className="stat-number">{enrolledCount}</div>
            </div>
            <div className="bg-blue-50 p-3 rounded-full text-blue-600">
              <FaBookReader size={20} />
            </div>
          </div>
        </div>
      </div>

      {lastCourse && (
        // FIXED: Changed bg-linear-to-r (invalid) to bg-gradient-to-r (valid)
        <div className="bg-gradient-to-r from-blue-900 to-blue-700 rounded-xl p-6 text-white flex justify-between items-center shadow-lg mb-8">
          <div>
            <h3 className="text-xl font-bold mb-2">Ready to continue?</h3>
            <p className="opacity-90 mb-4">Pick up where you left off in your last session.</p>
            <button
              className="bg-white text-blue-900 px-4 py-2 rounded-lg font-bold flex items-center gap-2 hover:bg-gray-100 transition-colors"
              onClick={() => navigate(`/student/course/${lastCourse.id}/learn`)}
            >
              <FaPlayCircle /> Resume Learning
            </button>
          </div>
          <FaPlayCircle className="text-white opacity-10 text-9xl hidden sm:block" />
        </div>
      )}

      <h3 className="section-title mb-4">Upcoming Deadlines</h3>
      <div className="grid-3">
        <div className="deadline-card" onClick={() => navigate('/student/courses')}>
          <div className="deadline-icon urgent"><FaExclamationCircle /></div>
          <div className="deadline-info">
            <h4>React Final Project</h4>
            <span className="deadline-date urgent-text">Due: Tomorrow</span>
          </div>
        </div>
      </div>

    </div>
  );
};

export default StudentDashboard;