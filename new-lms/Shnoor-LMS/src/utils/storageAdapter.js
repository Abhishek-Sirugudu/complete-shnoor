import api from '../config/axios';

export const storageAdapter = {
  // 1. Get Enrolled Courses
  getEnrolledCourses: async () => {
    try {
      const res = await api.get('/api/my-courses');
      return res.data.map(c => c.course_id); 
    } catch (error) {
      console.error("Failed to fetch courses", error);
      return [];
    }
  },

  // 2. Enroll
  enrollCourse: async (courseId) => {
    try {
      await api.post('/api/enroll', { courseId });
      return true;
    } catch (error) {
      console.error("Enrollment failed", error);
      return false;
    }
  },

  // 3. Check enrollment (Local helper)
  isEnrolled: (courseId, enrolledList = []) => {
    return enrolledList.includes(courseId);
  },

  // 4. Record Exam Result
  passExam: async (examId, score) => {
    try {
      await api.post('/api/exam-result', { 
        examId, 
        score, 
        passed: true 
      });
      return true;
    } catch (error) {
      console.error("Exam save failed", error);
      return false;
    }
  },

  // ✅ FIX: Add this missing function
  getPassedExams: async () => {
    try {
      // We reuse the my-courses endpoint or creating a specific one is better
      // For now, let's just return an empty array or mock it until we make the API
      // Ideally: const res = await api.get('/api/my-exams');
      return []; 
    } catch (error) {
      return [];
    }
  }
};