import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './auth/AuthContext';
import ProtectedRoute from './auth/ProtectedRoute';
import { SocketProvider } from './context/SocketContext';

// --- LAZY LOAD COMPONENTS ---
const Login = lazy(() => import('./pages/auth/Login'));
const Register = lazy(() => import('./pages/auth/Register'));
const ForgotPassword = lazy(() => import('./pages/auth/ForgotPassword'));

// Admin
const AdminLayout = lazy(() => import('./components/layout/AdminLayout'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const AddInstructor = lazy(() => import('./pages/admin/AddInstructor'));
const ApproveUsers = lazy(() => import('./pages/admin/ApproveUsers'));
const ApproveCourses = lazy(() => import('./pages/admin/ApproveCourses'));
const AssignCourse = lazy(() => import('./pages/admin/AssignCourse'));
const CertificateConfig = lazy(() => import('./pages/admin/CertificateConfig'));
const ManageUsers = lazy(() => import('./pages/admin/ManageUsers'));
const ProfileManagement = lazy(() => import('./pages/admin/ProfileManagement'));

// Instructor
const InstructorLayout = lazy(() => import('./components/layout/InstructorLayout'));
const InstructorDashboard = lazy(() => import('./pages/instructor/InstructorDashboard'));
const AddCourse = lazy(() => import('./pages/instructor/AddCourse'));
const CourseList = lazy(() => import('./pages/instructor/CourseList'));
const ExamBuilder = lazy(() => import('./pages/instructor/ExamBuilder'));
const InstructorSettings = lazy(() => import('./pages/instructor/InstructorSettings'));
const StudentPerformance = lazy(() => import('./pages/instructor/StudentPerformance'));
const InstructorChat = lazy(() => import('./pages/instructor/InstructorChat'));

// Student
const StudentLayout = lazy(() => import('./components/layout/StudentLayout'));
const StudentDashboard = lazy(() => import('./pages/student/StudentDashboard'));
const StudentCourses = lazy(() => import('./pages/student/StudentCourses'));
const CourseDetail = lazy(() => import('./pages/student/CourseDetail'));
const CoursePlayer = lazy(() => import('./pages/student/CoursePlayer'));
const StudentExams = lazy(() => import('./pages/student/StudentExams'));
const ExamRunner = lazy(() => import('./pages/student/ExamRunner'));
const MyCertificates = lazy(() => import('./pages/student/MyCertificates'));
const StudentChat = lazy(() => import('./pages/student/StudentChat'));
const PracticeArea = lazy(() => import('./pages/student/PracticeArea'));
const PracticeSession = lazy(() => import('./pages/student/PracticeSession'));
const Leaderboard = lazy(() => import('./pages/student/Leaderboard'));

// Shared
const ProfileSettings = lazy(() => import('./pages/shared/ProfileSettings'));

// Loading Spinner
const FullPageLoader = () => (
  <div style={{ height: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900"></div>
  </div>
);

function App() {
  return (
    <Router>
      <AuthProvider>
        <SocketProvider>
          <Suspense fallback={<FullPageLoader />}>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Login />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />

              {/* Admin Routes */}
              <Route path="/admin" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminLayout />
                </ProtectedRoute>
              }>
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="add-instructor" element={<AddInstructor />} />
                <Route path="approve-users" element={<ApproveUsers />} />
                <Route path="approve-courses" element={<ApproveCourses />} />
                <Route path="assign-course" element={<AssignCourse />} />
                <Route path="certificates" element={<CertificateConfig />} />
                <Route path="manage-users" element={<ManageUsers />} />
                <Route path="profile-management" element={<ProfileManagement />} />
                <Route path="settings" element={<ProfileSettings />} />
              </Route>

              {/* Instructor Routes */}
              <Route path="/instructor" element={
                <ProtectedRoute allowedRoles={['instructor', 'company']}>
                  <InstructorLayout />
                </ProtectedRoute>
              }>
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<InstructorDashboard />} />
                <Route path="add-course" element={<AddCourse />} />
                <Route path="courses" element={<CourseList />} />
                <Route path="add-exam/:courseId" element={<ExamBuilder />} />
                <Route path="exams" element={<ExamBuilder />} />
                <Route path="settings" element={<InstructorSettings />} />
                <Route path="profile-settings" element={<ProfileSettings />} />
                <Route path="performance" element={<StudentPerformance />} />
                <Route path="chat" element={<InstructorChat />} />
              </Route>

              {/* Student Routes */}
              <Route path="/student" element={
                <ProtectedRoute allowedRoles={['student', 'learner']}>
                  <StudentLayout />
                </ProtectedRoute>
              }>
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<StudentDashboard />} />
                <Route path="courses" element={<StudentCourses />} />
                <Route path="course/:courseId" element={<CourseDetail />} />
                <Route path="course/:courseId/learn" element={<CoursePlayer />} />
                <Route path="exams" element={<StudentExams />} />
                <Route path="practice" element={<PracticeArea />} />
                <Route path="practice/session/:challengeId" element={<PracticeSession />} />
                <Route path="exam/:examId" element={<ExamRunner />} />
                <Route path="certificates" element={<MyCertificates />} />
                <Route path="chat" element={<StudentChat />} />
                <Route path="settings" element={<ProfileSettings />} />
                <Route path="leaderboard" element={<Leaderboard />} />
              </Route>

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </SocketProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;