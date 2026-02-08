export interface Resume {
  id: string;
  user_id: string;
  title: string;
  content: string;
  file_url?: string;
  file_type: string;
  score?: number;
  created_at: string;
  updated_at: string;
}

export interface ResumeOptimization {
  id: string;
  resume_id: string;
  user_id: string;
  overall_score: number;
  strengths: string[];
  improvements: string[];
  keyword_suggestions: string[];
  created_at: string;
}

export interface JobPosition {
  id: string;
  user_id: string;
  title: string;
  company: string;
  description: string;
  requirements: string;
  salary_range?: string;
  location?: string;
  image_url?: string;
  source_url?: string;
  created_at: string;
}

export interface JobAnalysis {
  id: string;
  job_id: string;
  user_id: string;
  resume_id?: string;
  match_score: number;
  key_skills: Array<{ skill: string; importance: string }>;
  skill_gap: string[];
  interview_focus: Array<{ area: string; tips: string }>;
  recommendations: string;
  created_at: string;
}

export interface InterviewerPersona {
  name: string;
  role: string;
  style: string;
  focus_areas: string[];
  difficulty_level: string;
}

export interface MockInterview {
  id: string;
  user_id: string;
  job_id?: string;
  resume_id?: string;
  interview_type: string;
  round_number: number;
  difficulty: string;
  status: string;
  overall_score?: number;
  interviewer_persona?: InterviewerPersona;
  interview_stage?: string;
  started_at: string;
  completed_at?: string;
  created_at: string;
}

export interface InterviewMessage {
  id: string;
  interview_id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  created_at: string;
}

export interface InterviewReview {
  id: string;
  interview_id: string;
  user_id: string;
  overall_feedback: string;
  strengths: string[];
  improvements: string[];
  next_round_prediction?: string;
  next_round_tips?: string[];
  created_at: string;
}

export interface RoundConfig {
  round_number: number;
  stage_name: string;
  interviewer: InterviewerPersona;
  duration_minutes?: number;
  key_topics: string[];
}

export interface InterviewProcessConfig {
  id: string;
  job_id: string;
  user_id: string;
  total_rounds: number;
  rounds_config: RoundConfig[];
  created_at: string;
  updated_at: string;
}

export interface JobProgressArchive {
  id: string;
  job_id: string;
  user_id: string;
  resume_versions: number;
  interviews_completed: number;
  average_score: number;
  highest_score: number;
  latest_round_reached: number;
  strengths_identified: string[];
  areas_to_improve: string[];
  skills_practiced: string[];
  created_at: string;
  updated_at: string;
}
