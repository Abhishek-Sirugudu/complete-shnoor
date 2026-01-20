const pool = require('../config/db');

// --- 1. CREATE or UPDATE Course (Instructor) ---
exports.createCourse = async (req, res) => {
  const instructorId = req.user.uid;
  const { title, description, category, thumbnail_url, modules, status, courseId } = req.body;
  const courseStatus = status || 'draft';

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    let newCourseId = courseId;

    if (courseId) {
      // -- UPDATE EXISTING COURSE --
      const checkOwner = await client.query(
        "SELECT * FROM courses WHERE course_id = $1 AND instructor_id = $2",
        [courseId, instructorId]
      );

      if (checkOwner.rows.length === 0) {
        throw new Error("Unauthorized: You do not own this course");
      }

      await client.query(
        `UPDATE courses 
         SET title = $1, description = $2, category = $3, thumbnail_url = $4, status = $5
         WHERE course_id = $6`,
        [title, description, category, thumbnail_url, courseStatus, courseId]
      );

      // Delete old modules to replace them
      await client.query("DELETE FROM modules WHERE course_id = $1", [courseId]);

    } else {
      // -- INSERT NEW COURSE --
      const courseRes = await client.query(
        `INSERT INTO courses (title, description, category, thumbnail_url, instructor_id, status)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING course_id`,
        [title, description, category, thumbnail_url, instructorId, courseStatus]
      );
      newCourseId = courseRes.rows[0].course_id;
    }

    // -- INSERT MODULES (SECURE LOOP) --
    if (modules && modules.length > 0) {
      for (let i = 0; i < modules.length; i++) {
        const m = modules[i];
        const moduleUrl = m.url || m.content_url || '';
        const moduleDuration = m.duration || 0;

        await client.query(
          `INSERT INTO modules (course_id, title, type, content_url, duration, order_index)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [newCourseId, m.title, m.type, moduleUrl, moduleDuration, i]
        );
      }
    }

    await client.query('COMMIT');
    res.json({ success: true, courseId: newCourseId, message: "Course saved successfully" });

  } catch (err) {
    await client.query('ROLLBACK');
    console.error("Create Course Error:", err.message);
    res.status(500).json({ error: err.message || "Server error" });
  } finally {
    client.release();
  }
};

// --- 2. GET INSTRUCTOR COURSES ---
exports.getInstructorCourses = async (req, res) => {
  const instructorId = req.user.uid; 

  try {
    const query = `
      SELECT c.*, COUNT(m.module_id) as module_count
      FROM courses c
      LEFT JOIN modules m ON c.course_id = m.course_id
      WHERE c.instructor_id = $1
      GROUP BY c.course_id
      ORDER BY c.created_at DESC
    `;
    const result = await pool.query(query, [instructorId]);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

// --- 3. GET ALL COURSES (For Admin) ---
exports.getAllCourses = async (req, res) => {
  if (req.dbUser.role !== 'admin') {
    return res.status(403).json({ error: "Admin access required" });
  }

  try {
    // ✅ FIX: Join using 'u.firebase_uid' (String) to match 'c.instructor_id' (String)
    const query = `
      SELECT c.*, u.full_name as instructor_name, COUNT(e.enrollment_id) as student_count
      FROM courses c
      JOIN users u ON c.instructor_id = u.firebase_uid
      LEFT JOIN enrollments e ON c.course_id = e.course_id
      GROUP BY c.course_id, u.full_name
      ORDER BY c.created_at DESC
    `;
    const result = await pool.query(query);
    res.json(result.rows);
  } catch (err) {
    console.error("Get All Courses Error:", err.message); // Improved logging
    res.status(500).json({ error: "Server error" });
  }
};

// --- 4. UPDATE COURSE STATUS (Admin Approve/Reject) ---
exports.updateCourseStatus = async (req, res) => {
  if (req.dbUser.role !== 'admin') return res.status(403).json({ error: "Admin access required" });

  const { courseId } = req.params;
  const { status } = req.body; 

  try {
    const result = await pool.query(
      "UPDATE courses SET status = $1 WHERE course_id = $2 RETURNING *",
      [status, courseId]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

// --- 5. ASSIGN COURSE (Admin Only) ---
exports.assignCourse = async (req, res) => {
  if (req.dbUser.role !== 'admin') return res.status(403).json({ error: "Admin access required" });

  const { firebase_uid, courseId } = req.body;

  try {
    // Upsert enrollment
    await pool.query(
      `INSERT INTO enrollments (user_id, course_id, progress)
       VALUES ($1, $2, 0)
       ON CONFLICT (user_id, course_id) DO NOTHING`,
      [firebase_uid, courseId]
    );
    res.json({ success: true, message: "Course assigned successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

// --- 6. GET STUDENT COURSES (My Courses) ---
exports.getMyCourses = async (req, res) => {
  const { uid } = req.user;

  try {
    const result = await pool.query(
      `SELECT e.course_id, e.progress, e.enrolled_at, c.title, c.thumbnail_url, c.description 
       FROM enrollments e
       JOIN courses c ON e.course_id = c.course_id
       WHERE e.user_id = $1`,
      [uid]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

// --- 7. SUBMIT EXAM ---
exports.submitExam = async (req, res) => {
  const { uid } = req.user;
  const { examId, user_answers, score: frontendScore, passed: frontendPassed, courseName } = req.body; 

  // NOTE: In production, you would re-calculate score here. 
  // For MVP, we accept the calculated score from frontend or simple logic.
  
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    
    // Save Result
    const insertQuery = `
      INSERT INTO exam_results (user_id, exam_id, score, passed)
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (user_id, exam_id) 
      DO UPDATE SET score = EXCLUDED.score, passed = EXCLUDED.passed, completed_at = CURRENT_TIMESTAMP
    `;
    await client.query(insertQuery, [uid, examId, frontendScore, frontendPassed]);

    // Certificate Generation
    let certificateId = null;
    if (frontendPassed) {
        // ... (Existing cert logic)
        certificateId = `cert_${Date.now()}`;
        const issueDate = new Date().toISOString().split('T')[0];
        
        // Ensure courseName is provided or fetched
        const finalCourseName = courseName || "Course Completion";

        // Check duplicates logic if needed, or allow overwrite
        await client.query(
          `INSERT INTO certificates (certificate_id, user_id, course_name, issue_date, score)
           VALUES ($1, $2, $3, $4, $5)
           ON CONFLICT (certificate_id) DO NOTHING`, // Prevent duplicate ID crash
          [certificateId, uid, finalCourseName, issueDate, frontendScore]
        );
        
        // Award XP
        await client.query("UPDATE users SET xp = xp + 50 WHERE firebase_uid = $1", [uid]);
    }

    await client.query('COMMIT');
    res.json({ success: true, certificateId });

  } catch (err) {
    await client.query('ROLLBACK');
    console.error("Submit Exam Error:", err.message);
    res.status(500).json({ error: err.message || "Server error" });
  } finally {
    client.release();
  }
};

// --- 8. CREATE/UPDATE EXAM ---
exports.createExam = async (req, res) => {
  const { courseId } = req.params;
  const { title, description, duration, passScore, questions, examId } = req.body;

  try {
    let result;
    if (examId) {
      result = await pool.query(
        `UPDATE exams SET title=$1, description=$2, duration=$3, pass_score=$4, questions=$5 
          WHERE exam_id=$6 RETURNING exam_id`,
        [title, description, duration, passScore, JSON.stringify(questions), examId]
      );
    } else {
      result = await pool.query(
        `INSERT INTO exams (course_id, title, description, duration, pass_score, questions)
          VALUES ($1, $2, $3, $4, $5, $6) RETURNING exam_id`,
        [courseId, title, description, duration, passScore, JSON.stringify(questions)]
      );
    }
    res.json({ success: true, examId: result.rows[0].exam_id });
  } catch (err) {
    console.error("Create Exam Error:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// --- 9. GET EXAMS BY COURSE ---
exports.getExamsByCourse = async (req, res) => {
  const { courseId } = req.params;
  try {
    const result = await pool.query("SELECT * FROM exams WHERE course_id = $1 ORDER BY created_at DESC", [courseId]);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

// --- 10. GET EXAM FOR STUDENT ---
exports.getExamForStudent = async (req, res) => {
  const { examId } = req.params;
  const { uid } = req.user;

  try {
    const query = `
      SELECT e.* FROM exams e 
      JOIN courses c ON e.course_id = c.course_id
      JOIN enrollments en ON c.course_id = en.course_id
      WHERE e.exam_id = $1 AND en.user_id = $2
    `;

    const result = await pool.query(query, [examId, uid]);

    if (result.rows.length === 0) {
      return res.status(403).json({ error: "Exam not found or you are not enrolled." });
    }

    const exam = result.rows[0];
    
    // Hide answers from student response
    if (exam.questions && Array.isArray(exam.questions)) {
      exam.questions = exam.questions.map(q => {
        const { correctAnswer, ...safeQuestion } = q;
        return safeQuestion;
      });
    }

    res.json(exam);
  } catch (err) {
    console.error("Get Exam Error:", err.message);
    res.status(500).json({ error: "Server error" });
  }
};

// --- 11. GET STUDENT EXAMS ---
exports.getStudentExams = async (req, res) => {
  const { uid } = req.user;
  try {
    const query = `
      SELECT e.*, c.title as course_name, er.score, er.passed
      FROM exams e
      JOIN courses c ON e.course_id = c.course_id
      JOIN enrollments en ON c.course_id = en.course_id
      LEFT JOIN exam_results er ON e.exam_id = er.exam_id AND er.user_id = $1
      WHERE en.user_id = $1
    `;
    const result = await pool.query(query, [uid]);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

// --- 12. GET COURSE DETAILS ---
exports.getCourseDetails = async (req, res) => {
  const { courseId } = req.params;
  const { uid } = req.user;

  try {
    // ✅ FIX: Join using 'u.firebase_uid' instead of 'u.user_id'
    const courseQuery = `
      SELECT c.*, u.full_name as instructor_name, e.progress,
      (SELECT exam_id FROM exams WHERE course_id = c.course_id LIMIT 1) as exam_id
      FROM courses c
      JOIN users u ON c.instructor_id = u.firebase_uid
      JOIN enrollments e ON c.course_id = e.course_id
      WHERE c.course_id = $1 AND e.user_id = $2
    `;
    const courseRes = await pool.query(courseQuery, [courseId, uid]);

    if (courseRes.rows.length === 0) {
      return res.status(403).json({ error: "Access denied: You are not enrolled in this course." });
    }

    const course = courseRes.rows[0];

    const modulesQuery = `
      SELECT * FROM modules 
      WHERE course_id = $1 
      ORDER BY order_index ASC
    `;
    const modulesRes = await pool.query(modulesQuery, [courseId]);

    res.json({
      ...course,
      modules: modulesRes.rows
    });

  } catch (err) {
    console.error("Get Course Details Error:", err.message);
    res.status(500).json({ error: "Server error" });
  }
};