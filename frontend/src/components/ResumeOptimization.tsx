import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { apiClient } from '../lib/api';
import { Resume, ResumeOptimization as ResumeOpt } from '../types';
import {
  Upload,
  FileText,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  Lightbulb,
  Plus,
} from 'lucide-react';

export default function ResumeOptimization() {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [selectedResume, setSelectedResume] = useState<Resume | null>(null);
  const [optimization, setOptimization] = useState<ResumeOpt | null>(null);
  const [resumeText, setResumeText] = useState('');
  const [loading, setLoading] = useState(false);
  const [showNewResume, setShowNewResume] = useState(false);

  useEffect(() => {
    loadResumes();
  }, []);

  const loadResumes = async () => {
    try {
      const { data, error } = await supabase
        .from('user_resumes')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setResumes(data || []);

      if (data && data.length > 0 && !selectedResume) {
        setSelectedResume(data[0]);
        loadOptimization(data[0].id);
      }
    } catch (err) {
      console.error('Error loading resumes:', err);
    }
  };

  const loadOptimization = async (resumeId: string) => {
    try {
      const { data, error } = await supabase
        .from('resume_optimizations')
        .select('*')
        .eq('resume_id', resumeId)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) throw error;
      setOptimization(data);
    } catch (err) {
      console.error('Error loading optimization:', err);
    }
  };


  const handleCreateResume = async () => {
    if (!resumeText.trim()) return;

    setLoading(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      // 调用 Flask API 解析简历（使用 Claude AI）
      console.log('正在调用 Claude AI 分析简历...');
      const parseResult = await apiClient.parseResume(user.id, resumeText) as any;
      console.log('AI 分析完成:', parseResult);

      // 提取分析结果
      const parsedContent = parseResult.data?.parsed_content || {};
      const overallScore = parsedContent.overall_score || 70;

      // 保存简历到 Supabase
      const { data: resumeData, error: resumeError } = await supabase
        .from('user_resumes')
        .insert({
          user_id: user.id,
          title: parsedContent.title || '我的简历',
          content: resumeText,
          file_type: 'text',
          score: overallScore,
        })
        .select()
        .single();

      if (resumeError) throw resumeError;

      // 保存优化建议到 Supabase
      const { data: optData, error: optError } = await supabase
        .from('resume_optimizations')
        .insert({
          resume_id: resumeData.id,
          user_id: user.id,
          overall_score: overallScore,
          strengths: parsedContent.strengths || [],
          improvements: parsedContent.improvements || [],
          keyword_suggestions: parsedContent.keyword_suggestions || [],
        })
        .select()
        .single();

      if (optError) throw optError;

      setOptimization(optData);
      setSelectedResume(resumeData);
      setShowNewResume(false);
      setResumeText('');
      loadResumes();
    } catch (err) {
      console.error('Error creating resume:', err);
      alert('创建简历失败：' + (err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  if (showNewResume) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">创建简历</h2>
          <button
            onClick={() => setShowNewResume(false)}
            className="text-gray-600 hover:text-gray-900"
          >
            取消
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-6">
          <label className="block text-sm font-medium text-gray-700 mb-3">
            粘贴你的简历内容
          </label>
          <textarea
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            placeholder="将简历内容粘贴到这里...&#10;&#10;包括：个人信息、工作经验、教育背景、项目经验、技能等"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            rows={16}
          />
          <div className="flex justify-between items-center mt-4">
            <p className="text-sm text-gray-500">
              {resumeText.trim().split(/\s+/).filter(Boolean).length} 字
            </p>
            <button
              onClick={handleCreateResume}
              disabled={!resumeText.trim() || loading}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'AI 正在分析中，预计需要 30 秒...' : '生成优化建议'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">简历优化</h2>
          <p className="text-gray-600">AI智能分析，提升简历竞争力</p>
        </div>
        <button
          onClick={() => setShowNewResume(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          新建简历
        </button>
      </div>

      {resumes.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <FileText className="w-8 h-8 text-blue-600" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">还没有简历</h3>
          <p className="text-gray-600 mb-6">上传或创建你的第一份简历，获取AI优化建议</p>
          <button
            onClick={() => setShowNewResume(true)}
            className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-5 h-5" />
            创建简历
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900">简历内容</h3>
                {selectedResume && (
                  <select
                    value={selectedResume.id}
                    onChange={(e) => {
                      const resume = resumes.find((r) => r.id === e.target.value);
                      if (resume) {
                        setSelectedResume(resume);
                        loadOptimization(resume.id);
                      }
                    }}
                    className="px-4 py-2 border border-gray-300 rounded-lg"
                  >
                    {resumes.map((resume) => (
                      <option key={resume.id} value={resume.id}>
                        {resume.title}
                      </option>
                    ))}
                  </select>
                )}
              </div>
              {selectedResume && (
                <div className="prose max-w-none">
                  <div className="bg-gray-50 rounded-lg p-6 text-sm text-gray-700 whitespace-pre-wrap">
                    {selectedResume.content}
                  </div>
                </div>
              )}
            </div>

            {optimization && (
              <div className="bg-white rounded-2xl shadow-sm p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">优化建议</h3>

                {optimization.improvements.length > 0 && (
                  <div className="mb-6">
                    <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                      <AlertCircle className="w-5 h-5 text-orange-600" />
                      需要改进
                    </h4>
                    <ul className="space-y-2">
                      {optimization.improvements.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-gray-700">
                          <span className="text-orange-600 mt-1">•</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {optimization.keyword_suggestions.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                      <Lightbulb className="w-5 h-5 text-yellow-600" />
                      关键词建议
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {optimization.keyword_suggestions.map((keyword, idx) => (
                        <span
                          key={idx}
                          className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium"
                        >
                          {keyword}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="space-y-6">
            {optimization && (
              <>
                <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 text-white">
                  <div className="text-center mb-4">
                    <div className="text-5xl font-bold mb-2">
                      {optimization.overall_score}%
                    </div>
                    <p className="text-blue-100">简历评分</p>
                  </div>
                  <div className="bg-white/20 rounded-lg p-4">
                    <div className="flex items-center justify-between text-sm mb-2">
                      <span>整体质量</span>
                      <span className="font-medium">{optimization.overall_score}%</span>
                    </div>
                    <div className="w-full bg-white/30 rounded-full h-2">
                      <div
                        className="bg-white rounded-full h-2 transition-all"
                        style={{ width: `${optimization.overall_score}%` }}
                      />
                    </div>
                  </div>
                </div>

                {optimization.strengths.length > 0 && (
                  <div className="bg-white rounded-2xl shadow-sm p-6">
                    <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      优势亮点
                    </h4>
                    <ul className="space-y-2">
                      {optimization.strengths.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-gray-700">
                          <CheckCircle className="w-4 h-4 text-green-600 mt-1 flex-shrink-0" />
                          <span className="text-sm">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
