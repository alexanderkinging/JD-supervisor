import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { JobProgressArchive, MockInterview, JobPosition } from '../types';
import { TrendingUp, Award, Target, CheckCircle, AlertCircle } from 'lucide-react';

interface Props {
  jobId: string;
  jobTitle: string;
}

export default function JobGrowthArchive({ jobId, jobTitle }: Props) {
  const [archive, setArchive] = useState<JobProgressArchive | null>(null);
  const [interviews, setInterviews] = useState<MockInterview[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadArchive();
  }, [jobId]);

  const loadArchive = async () => {
    try {
      const [archiveData, interviewsData] = await Promise.all([
        supabase
          .from('job_progress_archive')
          .select('*')
          .eq('job_id', jobId)
          .maybeSingle(),
        supabase
          .from('mock_interviews')
          .select('*')
          .eq('job_id', jobId)
          .eq('status', 'completed')
          .order('completed_at', { ascending: true }),
      ]);

      if (archiveData.data) {
        setArchive(archiveData.data);
      }

      if (interviewsData.data) {
        setInterviews(interviewsData.data);
      }
    } catch (err) {
      console.error('Error loading archive:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-gray-600">加载中...</div>
      </div>
    );
  }

  if (!archive) {
    return (
      <div className="bg-white rounded-2xl shadow-sm p-8 text-center">
        <Target className="w-12 h-12 text-gray-400 mx-auto mb-3" />
        <p className="text-gray-600">暂无成长数据</p>
        <p className="text-sm text-gray-500 mt-2">完成面试后会自动记录您的进步轨迹</p>
      </div>
    );
  }

  const scores = interviews.map((i) => i.overall_score || 0);
  const progressData = scores.length > 1 ? scores[scores.length - 1] - scores[0] : 0;

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-bold text-gray-900 mb-1">成长档案</h3>
        <p className="text-gray-600">{jobTitle}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white">
          <TrendingUp className="w-8 h-8 mb-3 opacity-80" />
          <div className="text-3xl font-bold mb-1">{archive.interviews_completed}</div>
          <div className="text-blue-100 text-sm">完成面试</div>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-6 text-white">
          <Award className="w-8 h-8 mb-3 opacity-80" />
          <div className="text-3xl font-bold mb-1">{archive.average_score}%</div>
          <div className="text-green-100 text-sm">平均分数</div>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl p-6 text-white">
          <Target className="w-8 h-8 mb-3 opacity-80" />
          <div className="text-3xl font-bold mb-1">{archive.highest_score}%</div>
          <div className="text-orange-100 text-sm">最高分数</div>
        </div>

        <div className="bg-gradient-to-br from-cyan-500 to-cyan-600 rounded-xl p-6 text-white">
          <CheckCircle className="w-8 h-8 mb-3 opacity-80" />
          <div className="text-3xl font-bold mb-1">第{archive.latest_round_reached}轮</div>
          <div className="text-cyan-100 text-sm">最高进度</div>
        </div>
      </div>

      {interviews.length > 1 && (
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h4 className="font-semibold text-gray-900 mb-4">进步曲线</h4>
          <div className="relative h-48">
            <div className="absolute inset-0 flex items-end justify-between gap-2">
              {scores.map((score, idx) => {
                const height = `${score}%`;
                return (
                  <div key={idx} className="flex-1 flex flex-col items-center">
                    <div className="text-xs text-gray-600 mb-1">{score}%</div>
                    <div
                      className="w-full bg-blue-500 rounded-t transition-all hover:bg-blue-600"
                      style={{ height }}
                    />
                    <div className="text-xs text-gray-500 mt-2">第{idx + 1}次</div>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-gray-200 flex items-center justify-between">
            <span className="text-gray-600">总体进步</span>
            <span
              className={`text-lg font-bold ${
                progressData > 0 ? 'text-green-600' : progressData < 0 ? 'text-red-600' : 'text-gray-600'
              }`}
            >
              {progressData > 0 ? '+' : ''}
              {progressData}%
            </span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {archive.strengths_identified.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              已识别的优势
            </h4>
            <ul className="space-y-2">
              {archive.strengths_identified.map((strength, idx) => (
                <li key={idx} className="flex items-start gap-2 text-gray-700">
                  <span className="text-green-600 mt-1">✓</span>
                  <span className="text-sm">{strength}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {archive.areas_to_improve.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-orange-600" />
              待提升领域
            </h4>
            <ul className="space-y-2">
              {archive.areas_to_improve.map((area, idx) => (
                <li key={idx} className="flex items-start gap-2 text-gray-700">
                  <span className="text-orange-600 mt-1">!</span>
                  <span className="text-sm">{area}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {archive.skills_practiced.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h4 className="font-semibold text-gray-900 mb-3">练习过的技能</h4>
          <div className="flex flex-wrap gap-2">
            {archive.skills_practiced.map((skill, idx) => (
              <span
                key={idx}
                className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      {interviews.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h4 className="font-semibold text-gray-900 mb-4">面试历史</h4>
          <div className="space-y-3">
            {interviews.map((interview, idx) => (
              <div key={interview.id} className="flex items-center justify-between border-b border-gray-200 pb-3 last:border-0">
                <div>
                  <span className="font-medium text-gray-900">第 {idx + 1} 次面试</span>
                  <span className="text-sm text-gray-600 ml-3">
                    {interview.interview_stage || `第${interview.round_number}轮`}
                  </span>
                  <div className="text-xs text-gray-500 mt-1">
                    {new Date(interview.completed_at || interview.started_at).toLocaleDateString('zh-CN')}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-blue-600">{interview.overall_score}%</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
