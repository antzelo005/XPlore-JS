DROP TABLE IF EXISTS question_attempt_details;
DROP TABLE IF EXISTS unit_visits;
DROP TABLE IF EXISTS quiz_attempts;
DROP TABLE IF EXISTS quiz_questions;
DROP TABLE IF EXISTS units;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  last_visit TIMESTAMP DEFAULT NOW()
);

CREATE TABLE units (
  id SERIAL PRIMARY KEY,
  sequence INT NOT NULL,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  overview TEXT NOT NULL,
  content TEXT NOT NULL,
  code_example TEXT NOT NULL,
  theory_sections JSONB NOT NULL DEFAULT '[]'::jsonb,
  extra_examples JSONB NOT NULL DEFAULT '[]'::jsonb,
  beginner_tips JSONB NOT NULL DEFAULT '[]'::jsonb,
  common_mistakes JSONB NOT NULL DEFAULT '[]'::jsonb,
  practice_prompts JSONB NOT NULL DEFAULT '[]'::jsonb,
  image_url TEXT,
  video_url TEXT,
  unlock_score INT NOT NULL DEFAULT 70,
  advanced BOOLEAN DEFAULT false
);

CREATE TABLE quiz_questions (
  id SERIAL PRIMARY KEY,
  unit_id INT REFERENCES units(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  options JSONB NOT NULL,
  correct_index INT NOT NULL,
  explanation TEXT NOT NULL,
  hint TEXT NOT NULL DEFAULT '',
  difficulty TEXT NOT NULL DEFAULT 'normal' CHECK (difficulty IN ('easy', 'normal', 'hard')),
  topic TEXT NOT NULL DEFAULT 'General',
  is_review BOOLEAN DEFAULT false,
  is_bonus BOOLEAN NOT NULL DEFAULT false
);

CREATE TABLE quiz_attempts (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id) ON DELETE CASCADE,
  unit_id INT REFERENCES units(id) ON DELETE SET NULL,
  score INT NOT NULL,
  max_score INT NOT NULL,
  passed BOOLEAN NOT NULL,
  answers JSONB NOT NULL,
  is_review BOOLEAN NOT NULL DEFAULT false,
  proficiency_band TEXT NOT NULL DEFAULT 'normal',
  recommended_path TEXT,
  duration_seconds INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE question_attempt_details (
  id SERIAL PRIMARY KEY,
  attempt_id INT NOT NULL REFERENCES quiz_attempts(id) ON DELETE CASCADE,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  unit_id INT REFERENCES units(id) ON DELETE SET NULL,
  question_id INT NOT NULL REFERENCES quiz_questions(id) ON DELETE CASCADE,
  topic TEXT NOT NULL,
  difficulty TEXT NOT NULL,
  selected_answer INT,
  correct_answer INT NOT NULL,
  is_correct BOOLEAN NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE unit_visits (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  unit_id INT NOT NULL REFERENCES units(id) ON DELETE CASCADE,
  visited_at TIMESTAMP NOT NULL DEFAULT NOW(),
  duration_seconds INT NOT NULL DEFAULT 0,
  completed BOOLEAN NOT NULL DEFAULT false
);

CREATE INDEX idx_quiz_attempts_user_unit ON quiz_attempts(user_id, unit_id, is_review);
CREATE INDEX idx_question_attempt_details_user_unit ON question_attempt_details(user_id, unit_id);
CREATE INDEX idx_question_attempt_details_question ON question_attempt_details(question_id);
CREATE INDEX idx_unit_visits_user_unit ON unit_visits(user_id, unit_id);
