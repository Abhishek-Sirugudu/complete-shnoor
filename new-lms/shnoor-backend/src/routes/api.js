const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/auth');
const { verifyAdmin, verifyInstructor } = require('../middleware/roleAuth'); // Added Role Auth
const userController = require('../controllers/userController');
const chatController = require('../controllers/chatController');
// Import new controller
const courseController = require('../controllers/courseController');
const adminController = require('../controllers/adminController');

// --- User Routes ---
router.post('/sync-user', userController.syncUser);

// --- Admin Routes ---
// SECURED: Added verifyAdmin to all admin endpoints
router.get('/admin/stats', verifyToken, verifyAdmin, adminController.getDashboardStats);
router.get('/admin/users', verifyToken, verifyAdmin, adminController.getAllUsers);
router.put('/admin/users/:userId', verifyToken, verifyAdmin, adminController.updateUserStatus);
router.get('/admin/courses', verifyToken, verifyAdmin, courseController.getAllCourses);
router.put('/admin/courses/:courseId/status', verifyToken, verifyAdmin, courseController.updateCourseStatus);
router.post('/admin/assign-course', verifyToken, verifyAdmin, courseController.assignCourse);

// --- Course Routes ---
router.post('/courses', verifyToken, verifyInstructor, courseController.createCourse); // Secured with verifyInstructor
router.get('/courses/instructor', verifyToken, verifyInstructor, courseController.getInstructorCourses);
router.get('/my-courses', verifyToken, courseController.getMyCourses);
router.post('/exam-result', verifyToken, courseController.submitExam); // Updated to secure logic
router.post('/courses/:courseId/exams', verifyToken, verifyInstructor, courseController.createExam);
router.get('/courses/:courseId/exams', verifyToken, courseController.getExamsByCourse);
router.get('/exams/:examId', verifyToken, courseController.getExamForStudent); // Updated to safe logic
router.get('/student/exams', verifyToken, courseController.getStudentExams);
router.get('/student/course/:courseId', verifyToken, courseController.getCourseDetails); // New Endpoint

// --- Gamification & Certificates ---
const gamificationController = require('../controllers/gamificationController');
router.get('/gamification/leaderboard', verifyToken, gamificationController.getLeaderboard);
router.get('/gamification/stats', verifyToken, gamificationController.getUserStats);
router.post('/gamification/xp', verifyToken, gamificationController.awardXP);
router.get('/certificates', verifyToken, gamificationController.getMyCertificates);

// --- Practice Challenges ---
const challengeController = require('../controllers/challengeController');
router.get('/challenges', verifyToken, challengeController.getAllChallenges);
router.get('/challenges/:id', verifyToken, challengeController.getChallengeById);
router.post('/challenges/:id/submit', verifyToken, challengeController.submitChallenge);

// router.post('/enroll' - Deleted, use admin assign instead

// --- Chat Routes ---
router.get('/chats', verifyToken, chatController.getUserChats);
router.post('/chats', verifyToken, chatController.createChat);
router.get('/messages/:chatId', verifyToken, chatController.getMessages);
router.put('/messages/mark-read', verifyToken, chatController.markRead);

module.exports = router;