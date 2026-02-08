import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Resume, JobPosition, MockInterview } from '../types';
import {
  FileText,
  Target,
  MessageSquare,
  BarChart3,
  TrendingUp,
  Clock,
  Award,
  ArrowRight,
} from 'lucide-react';

interface DashboardProps {
  onNavigate: (page: string) => void;
}

export default function NewDashboard({ onNavigate }: DashboardProps) {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [jobs, setJobs] = useState<JobPosition[]>([]);
  const [interviews, setInterviews] = useState<MockInterview[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [resumesData, jobsData, interviewsData] = await Promise.all([
        supabase.from('user_resumes').select('*').order('created_at', { ascending: false }).limit(1),
        supabase.from('job_positions').select('*').order('created_at', { ascending: false }).limit(3),
        supabase.from('mock_interviews').select('*').order('created_at', { ascending: false }).limit(5),
      ]);

      if (resumesData.data) setResumes(resumesData.data);
      if (jobsData.data) setJobs(jobsData.data);
      if (interviewsData.data) setInterviews(interviewsData.data);
    } catch (err) {
      console.error('Error loading data:', err);
    } finally {
      setLoading(false);
    }
  };

  const completedInterviews = interviews.filter((i) => i.status === 'completed');
  const avgScore = completedInterviews.length
    ? Math.round(
        completedInterviews.reduce((sum, i) => sum + (i.overall_score || 0), 0) /
          completedInterviews.length
      )
    : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">欢迎回来!</h1>
        <p className="text-gray-600">继续你的面试准备之旅</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <FileText className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">简历</p>
              <p className="text-xl font-bold text-gray-900">{resumes.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <Target className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">目标岗位</p>
              <p className="text-xl font-bold text-gray-900">{jobs.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <MessageSquare className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">模拟面试</p>
              <p className="text-xl font-bold text-gray-900">{interviews.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-cyan-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-cyan-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">平均分数</p>
              <p className="text-xl font-bold text-gray-900">{avgScore}%</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div
          onClick={() => onNavigate('resume')}
          className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-8 text-white cursor-pointer hover:shadow-xl transition-all hover:scale-105"
        >
          <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center mb-4">
            <FileText className="w-8 h-8" />
          </div>
          <h3 className="text-2xl font-bold mb-2">简历优化</h3>
          <p className="text-blue-100 mb-4">
            上传简历，获得AI专业优化建议，提升简历质量
          </p>
          <div className="flex items-center gap-2 text-sm font-medium">
            开始优化 <ArrowRight className="w-4 h-4" />
          </div>
        </div>

        <div
          onClick={() => onNavigate('jobs')}
          className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl p-8 text-white cursor-pointer hover:shadow-xl transition-all hover:scale-105"
        >
          <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center mb-4">
            <Target className="w-8 h-8" />
          </div>
          <h3 className="text-2xl font-bold mb-2">岗位分析</h3>
          <p className="text-orange-100 mb-4">
            分析目标岗位要求，获取匹配度和准备建议
          </p>
          <div className="flex items-center gap-2 text-sm font-medium">
            分析岗位 <ArrowRight className="w-4 h-4" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div
          onClick={() => onNavigate('interview')}
          className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl p-8 text-white cursor-pointer hover:shadow-xl transition-all hover:scale-105"
        >
          <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center mb-4">
            <MessageSquare className="w-8 h-8" />
          </div>
          <h3 className="text-2xl font-bold mb-2">AI模拟面试</h3>
          <p className="text-green-100 mb-4">
            与AI面试官进行真实模拟，提升面试技巧
          </p>
          <div className="flex items-center gap-2 text-sm font-medium">
            开始面试 <ArrowRight className="w-4 h-4" />
          </div>
        </div>

        <div
          onClick={() => onNavigate('reviews')}
          className="bg-gradient-to-br from-cyan-500 to-cyan-600 rounded-2xl p-8 text-white cursor-pointer hover:shadow-xl transition-all hover:scale-105"
        >
          <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center mb-4">
            <BarChart3 className="w-8 h-8" />
          </div>
          <h3 className="text-2xl font-bold mb-2">复盘分析</h3>
          <p className="text-cyan-100 mb-4">
            查看面试表现，获取改进建议和下一轮预测
          </p>
          <div className="flex items-center gap-2 text-sm font-medium">
            查看复盘 <ArrowRight className="w-4 h-4" />
          </div>
        </div>
      </div>

      {interviews.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">最近的模拟面试</h3>
          <div className="space-y-3">
            {interviews.slice(0, 3).map((interview) => (
              <div
                key={interview.id}
                className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-gray-900">
                        第 {interview.round_number} 轮面试
                      </span>
                      <span className="text-sm text-gray-500 capitalize">
                        ({interview.interview_type})
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">
                      {new Date(interview.started_at).toLocaleDateString('zh-CN')}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    {interview.overall_score && (
                      <span className="text-lg font-bold text-blue-600">
                        {interview.overall_score}%
                      </span>
                    )}
                    <span
                      className={`text-sm font-medium px-3 py-1 rounded-full ${
                        interview.status === 'completed'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-orange-100 text-orange-800'
                      }`}
                    >
                      {interview.status === 'completed' ? '已完成' : '进行中'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
