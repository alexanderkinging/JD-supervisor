/*
  # Complete Interview Companion Schema

  ## Overview
  Comprehensive database schema for AI-powered interview preparation platform

  ## New Tables
  
  ### `user_resumes`
  Stores user resume information
  - `id` (uuid, primary key) - Unique resume identifier
  - `user_id` (uuid, foreign key) - References auth.users
  - `title` (text) - Resume title
  - `content` (text) - Resume content/text
  - `file_url` (text, nullable) - URL to uploaded file
  - `file_type` (text) - Type of file (pdf, docx, etc.)
  - `score` (integer, nullable) - AI-generated resume score
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp
  
  ### `resume_optimizations`
  AI-generated resume optimization suggestions
  - `id` (uuid, primary key) - Unique optimization identifier
  - `resume_id` (uuid, foreign key) - References user_resumes
  - `user_id` (uuid, foreign key) - References auth.users
  - `overall_score` (integer) - Overall resume score (0-100)
  - `strengths` (jsonb) - Array of strength points
  - `improvements` (jsonb) - Array of improvement suggestions
  - `keyword_suggestions` (jsonb) - Suggested keywords to add
  - `created_at` (timestamptz) - Record creation timestamp
  
  ### `job_positions`
  Target job positions for analysis
  - `id` (uuid, primary key) - Unique position identifier
  - `user_id` (uuid, foreign key) - References auth.users
  - `title` (text) - Job title
  - `company` (text) - Company name
  - `description` (text) - Job description
  - `requirements` (text) - Job requirements
  - `salary_range` (text, nullable) - Salary information
  - `location` (text, nullable) - Job location
  - `created_at` (timestamptz) - Record creation timestamp
  
  ### `job_analysis`
  AI analysis of job positions
  - `id` (uuid, primary key) - Unique analysis identifier
  - `job_id` (uuid, foreign key) - References job_positions
  - `user_id` (uuid, foreign key) - References auth.users
  - `resume_id` (uuid, foreign key, nullable) - References user_resumes
  - `match_score` (integer) - Job-resume match score (0-100)
  - `key_skills` (jsonb) - Required skills analysis
  - `skill_gap` (jsonb) - Missing skills
  - `interview_focus` (jsonb) - What to prepare for
  - `recommendations` (text) - Overall recommendations
  - `created_at` (timestamptz) - Record creation timestamp
  
  ### `mock_interviews`
  Mock interview sessions
  - `id` (uuid, primary key) - Unique interview identifier
  - `user_id` (uuid, foreign key) - References auth.users
  - `job_id` (uuid, foreign key, nullable) - References job_positions
  - `resume_id` (uuid, foreign key, nullable) - References user_resumes
  - `interview_type` (text) - Type (technical, behavioral, hr, etc.)
  - `round_number` (integer) - Interview round (1, 2, 3)
  - `difficulty` (text) - Difficulty level
  - `status` (text) - Status (in_progress, completed, paused)
  - `overall_score` (integer, nullable) - Final score
  - `started_at` (timestamptz) - Start time
  - `completed_at` (timestamptz, nullable) - Completion time
  - `created_at` (timestamptz) - Record creation timestamp
  
  ### `interview_messages`
  Chat messages in mock interviews
  - `id` (uuid, primary key) - Unique message identifier
  - `interview_id` (uuid, foreign key) - References mock_interviews
  - `role` (text) - Message role (user, assistant, system)
  - `content` (text) - Message content
  - `created_at` (timestamptz) - Message timestamp
  
  ### `interview_reviews`
  Post-interview analysis and reviews
  - `id` (uuid, primary key) - Unique review identifier
  - `interview_id` (uuid, foreign key) - References mock_interviews
  - `user_id` (uuid, foreign key) - References auth.users
  - `overall_feedback` (text) - Overall performance feedback
  - `strengths` (jsonb) - What went well
  - `improvements` (jsonb) - Areas to improve
  - `next_round_prediction` (text, nullable) - Predictions for next round
  - `next_round_tips` (jsonb, nullable) - Tips for next round
  - `created_at` (timestamptz) - Record creation timestamp

  ## Security
  - Enable RLS on all tables
  - Users can only access their own data
  - Proper foreign key constraints

  ## Indexes
  - Indexes on user_id for all tables
  - Indexes on foreign keys for performance
*/

-- Create user_resumes table
CREATE TABLE IF NOT EXISTS user_resumes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL DEFAULT 'My Resume',
  content text NOT NULL,
  file_url text,
  file_type text DEFAULT 'text',
  score integer,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create resume_optimizations table
CREATE TABLE IF NOT EXISTS resume_optimizations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  resume_id uuid REFERENCES user_resumes(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  overall_score integer NOT NULL DEFAULT 0,
  strengths jsonb DEFAULT '[]'::jsonb,
  improvements jsonb DEFAULT '[]'::jsonb,
  keyword_suggestions jsonb DEFAULT '[]'::jsonb,
  created_at timestamptz DEFAULT now()
);

-- Create job_positions table
CREATE TABLE IF NOT EXISTS job_positions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  company text NOT NULL,
  description text NOT NULL,
  requirements text NOT NULL DEFAULT '',
  salary_range text,
  location text,
  created_at timestamptz DEFAULT now()
);

-- Create job_analysis table
CREATE TABLE IF NOT EXISTS job_analysis (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id uuid REFERENCES job_positions(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  resume_id uuid REFERENCES user_resumes(id) ON DELETE SET NULL,
  match_score integer NOT NULL DEFAULT 0,
  key_skills jsonb DEFAULT '[]'::jsonb,
  skill_gap jsonb DEFAULT '[]'::jsonb,
  interview_focus jsonb DEFAULT '[]'::jsonb,
  recommendations text,
  created_at timestamptz DEFAULT now()
);

-- Create mock_interviews table
CREATE TABLE IF NOT EXISTS mock_interviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  job_id uuid REFERENCES job_positions(id) ON DELETE SET NULL,
  resume_id uuid REFERENCES user_resumes(id) ON DELETE SET NULL,
  interview_type text NOT NULL DEFAULT 'general',
  round_number integer NOT NULL DEFAULT 1,
  difficulty text NOT NULL DEFAULT 'medium',
  status text NOT NULL DEFAULT 'in_progress',
  overall_score integer,
  started_at timestamptz DEFAULT now(),
  completed_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Create interview_messages table
CREATE TABLE IF NOT EXISTS interview_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  interview_id uuid REFERENCES mock_interviews(id) ON DELETE CASCADE NOT NULL,
  role text NOT NULL,
  content text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create interview_reviews table
CREATE TABLE IF NOT EXISTS interview_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  interview_id uuid REFERENCES mock_interviews(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  overall_feedback text NOT NULL,
  strengths jsonb DEFAULT '[]'::jsonb,
  improvements jsonb DEFAULT '[]'::jsonb,
  next_round_prediction text,
  next_round_tips jsonb DEFAULT '[]'::jsonb,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE user_resumes ENABLE ROW LEVEL SECURITY;
ALTER TABLE resume_optimizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_positions ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_analysis ENABLE ROW LEVEL SECURITY;
ALTER TABLE mock_interviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE interview_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE interview_reviews ENABLE ROW LEVEL SECURITY;

-- RLS Policies for user_resumes
CREATE POLICY "Users can view own resumes"
  ON user_resumes FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own resumes"
  ON user_resumes FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own resumes"
  ON user_resumes FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own resumes"
  ON user_resumes FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for resume_optimizations
CREATE POLICY "Users can view own optimizations"
  ON resume_optimizations FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own optimizations"
  ON resume_optimizations FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for job_positions
CREATE POLICY "Users can view own job positions"
  ON job_positions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own job positions"
  ON job_positions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own job positions"
  ON job_positions FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own job positions"
  ON job_positions FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for job_analysis
CREATE POLICY "Users can view own job analysis"
  ON job_analysis FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own job analysis"
  ON job_analysis FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for mock_interviews
CREATE POLICY "Users can view own interviews"
  ON mock_interviews FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own interviews"
  ON mock_interviews FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own interviews"
  ON mock_interviews FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for interview_messages
CREATE POLICY "Users can view messages from own interviews"
  ON interview_messages FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM mock_interviews
      WHERE mock_interviews.id = interview_messages.interview_id
      AND mock_interviews.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create messages in own interviews"
  ON interview_messages FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM mock_interviews
      WHERE mock_interviews.id = interview_messages.interview_id
      AND mock_interviews.user_id = auth.uid()
    )
  );

-- RLS Policies for interview_reviews
CREATE POLICY "Users can view own reviews"
  ON interview_reviews FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own reviews"
  ON interview_reviews FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_user_resumes_user_id ON user_resumes(user_id);
CREATE INDEX IF NOT EXISTS idx_resume_optimizations_user_id ON resume_optimizations(user_id);
CREATE INDEX IF NOT EXISTS idx_resume_optimizations_resume_id ON resume_optimizations(resume_id);
CREATE INDEX IF NOT EXISTS idx_job_positions_user_id ON job_positions(user_id);
CREATE INDEX IF NOT EXISTS idx_job_analysis_user_id ON job_analysis(user_id);
CREATE INDEX IF NOT EXISTS idx_job_analysis_job_id ON job_analysis(job_id);
CREATE INDEX IF NOT EXISTS idx_mock_interviews_user_id ON mock_interviews(user_id);
CREATE INDEX IF NOT EXISTS idx_interview_messages_interview_id ON interview_messages(interview_id);
CREATE INDEX IF NOT EXISTS idx_interview_reviews_user_id ON interview_reviews(user_id);
CREATE INDEX IF NOT EXISTS idx_interview_reviews_interview_id ON interview_reviews(interview_id);