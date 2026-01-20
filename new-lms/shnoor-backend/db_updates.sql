
-- Exams Table
CREATE TABLE IF NOT EXISTS exams (
    exam_id SERIAL PRIMARY KEY,
    course_id INTEGER REFERENCES courses(course_id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    duration INTEGER DEFAULT 60, -- in minutes
    pass_score INTEGER DEFAULT 70,
    questions JSONB, -- Stores array of questions (MCQ, Coding)
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Exam Results Table (Ensuring it exists, already partially used in Phase 2 but formalizing here)
CREATE TABLE IF NOT EXISTS exam_results (
    result_id SERIAL PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL, -- Firebase UID
    exam_id INTEGER REFERENCES exams(exam_id) ON DELETE CASCADE,
    score INTEGER NOT NULL,
    passed BOOLEAN DEFAULT FALSE,
    completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, exam_id)
);

-- Add XP column to Users if not exists
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='xp') THEN 
        ALTER TABLE users ADD COLUMN xp INTEGER DEFAULT 0; 
    END IF; 
END $$;

-- Certificates Table
CREATE TABLE IF NOT EXISTS certificates (
    certificate_id VARCHAR(50) PRIMARY KEY, -- e.g. cert_123456
    user_id VARCHAR(255) NOT NULL, -- Firebase UID
    course_name VARCHAR(255) NOT NULL,
    issue_date DATE NOT NULL,
    score INTEGER NOT NULL,
    instructor_name VARCHAR(255) DEFAULT 'Shnoor Academy',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Challenges Table (Phase 5)
CREATE TABLE IF NOT EXISTS challenges (
    challenge_id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    difficulty VARCHAR(50), -- Easy, Medium, Hard
    type VARCHAR(50), -- coding, quiz
    initial_code TEXT, -- for coding challenges
    test_cases JSONB, -- for automated marking
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User Challenge Progress (Phase 5)
CREATE TABLE IF NOT EXISTS user_challenges (
    user_id VARCHAR(255) NOT NULL,
    challenge_id INTEGER REFERENCES challenges(challenge_id),
    status VARCHAR(50), -- Solved, Attempted
    submission TEXT,
    completed_at TIMESTAMP,
    PRIMARY KEY (user_id, challenge_id)
);

-- Phase 6: Polish & Gaps
ALTER TABLE users ADD COLUMN IF NOT EXISTS streak_days INTEGER DEFAULT 0;
ALTER TABLE users ADD COLUMN IF NOT EXISTS last_active_date DATE;

ALTER TABLE messages ADD COLUMN IF NOT EXISTS attachment_url TEXT;
ALTER TABLE messages ADD COLUMN IF NOT EXISTS attachment_type VARCHAR(50); -- 'image', 'video', 'file'
