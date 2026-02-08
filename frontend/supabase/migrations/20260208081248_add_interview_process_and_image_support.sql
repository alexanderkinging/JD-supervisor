/*
  # Add Interview Process Configuration and Image Support

  ## Updates to Existing Tables

  ### `job_positions`
  - Add `image_url` (text, nullable) - Screenshot of job posting
  - Add `source_url` (text, nullable) - URL to original job posting
  
  ### `mock_interviews`
  - Add `interviewer_persona` (jsonb) - AI interviewer personality configuration
  - Add `interview_stage` (text) - Stage description (e.g., "HR面", "技术一面", "技术二面")

  ## New Tables
  
  ### `interview_process_config`
  Configuration for interview process flow
  - `id` (uuid, primary key) - Unique configuration identifier
  - `job_id` (uuid, foreign key) - References job_positions
  - `user_id` (uuid, foreign key) - References auth.users
  - `total_rounds` (integer) - Total number of interview rounds
  - `rounds_config` (jsonb) - Configuration for each round
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### `job_progress_archive`
  Growth archive tracking progress per job position
  - `id` (uuid, primary key) - Unique archive identifier
  - `job_id` (uuid, foreign key) - References job_positions
  - `user_id` (uuid, foreign key) - References auth.users
  - `resume_versions` (integer) - Number of resume optimizations
  - `interviews_completed` (integer) - Number of mock interviews completed
  - `average_score` (integer) - Average interview score
  - `highest_score` (integer) - Best interview performance
  - `latest_round_reached` (integer) - Highest round reached
  - `strengths_identified` (jsonb) - Accumulated strengths
  - `areas_to_improve` (jsonb) - Accumulated improvement areas
  - `skills_practiced` (jsonb) - Skills practiced during interviews
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ## Security
  - Enable RLS on new tables
  - Users can only access their own data

  ## Indexes
  - Indexes on foreign keys for performance
*/

-- Add columns to job_positions
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'job_positions' AND column_name = 'image_url'
  ) THEN
    ALTER TABLE job_positions ADD COLUMN image_url text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'job_positions' AND column_name = 'source_url'
  ) THEN
    ALTER TABLE job_positions ADD COLUMN source_url text;
  END IF;
END $$;

-- Add columns to mock_interviews
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'mock_interviews' AND column_name = 'interviewer_persona'
  ) THEN
    ALTER TABLE mock_interviews ADD COLUMN interviewer_persona jsonb DEFAULT '{}'::jsonb;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'mock_interviews' AND column_name = 'interview_stage'
  ) THEN
    ALTER TABLE mock_interviews ADD COLUMN interview_stage text DEFAULT '';
  END IF;
END $$;

-- Create interview_process_config table
CREATE TABLE IF NOT EXISTS interview_process_config (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id uuid REFERENCES job_positions(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  total_rounds integer NOT NULL DEFAULT 3,
  rounds_config jsonb DEFAULT '[]'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(job_id)
);

-- Create job_progress_archive table
CREATE TABLE IF NOT EXISTS job_progress_archive (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id uuid REFERENCES job_positions(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  resume_versions integer DEFAULT 0,
  interviews_completed integer DEFAULT 0,
  average_score integer DEFAULT 0,
  highest_score integer DEFAULT 0,
  latest_round_reached integer DEFAULT 0,
  strengths_identified jsonb DEFAULT '[]'::jsonb,
  areas_to_improve jsonb DEFAULT '[]'::jsonb,
  skills_practiced jsonb DEFAULT '[]'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(job_id, user_id)
);

-- Enable RLS
ALTER TABLE interview_process_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_progress_archive ENABLE ROW LEVEL SECURITY;

-- RLS Policies for interview_process_config
CREATE POLICY "Users can view own interview process config"
  ON interview_process_config FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own interview process config"
  ON interview_process_config FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own interview process config"
  ON interview_process_config FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own interview process config"
  ON interview_process_config FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for job_progress_archive
CREATE POLICY "Users can view own job progress archive"
  ON job_progress_archive FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own job progress archive"
  ON job_progress_archive FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own job progress archive"
  ON job_progress_archive FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_interview_process_config_job_id ON interview_process_config(job_id);
CREATE INDEX IF NOT EXISTS idx_interview_process_config_user_id ON interview_process_config(user_id);
CREATE INDEX IF NOT EXISTS idx_job_progress_archive_job_id ON job_progress_archive(job_id);
CREATE INDEX IF NOT EXISTS idx_job_progress_archive_user_id ON job_progress_archive(user_id);

-- Create function to update job_progress_archive
CREATE OR REPLACE FUNCTION update_job_progress_archive()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO job_progress_archive (job_id, user_id)
  VALUES (NEW.job_id, NEW.user_id)
  ON CONFLICT (job_id, user_id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to auto-create archive when interview is created
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'trigger_update_job_progress_archive'
  ) THEN
    CREATE TRIGGER trigger_update_job_progress_archive
      AFTER INSERT ON mock_interviews
      FOR EACH ROW
      WHEN (NEW.job_id IS NOT NULL)
      EXECUTE FUNCTION update_job_progress_archive();
  END IF;
END $$;