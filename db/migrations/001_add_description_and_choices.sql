-- Migration: add description to quizzes, and choices/correct_index to questions
-- Run this SQL against your Supabase/Postgres database (via psql or Supabase SQL editor)

-- add description to quizzes
ALTER TABLE IF EXISTS quizzes
  ADD COLUMN IF NOT EXISTS description text;

-- add choices jsonb and correct_index int to questions
ALTER TABLE IF EXISTS questions
  ADD COLUMN IF NOT EXISTS choices jsonb,
  ADD COLUMN IF NOT EXISTS correct_index integer;

-- create a basic index on quiz_id + position for faster reads
CREATE INDEX IF NOT EXISTS idx_questions_quiz_position ON questions(quiz_id, position);
