import { useState, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';
import {
  MockInterview as MockInterviewType,
  InterviewMessage,
  JobPosition,
  Resume,
} from '../types';
import { MessageSquare, Send, Play, CheckCircle, ArrowLeft } from 'lucide-react';

export default function MockInterview() {
  const [interviews, setInterviews] = useState<MockInterviewType[]>([]);
  const [currentInterview, setCurrentInterview] = useState<MockInterviewType | null>(null);
  const [messages, setMessages] = useState<InterviewMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSetup, setShowSetup] = useState(false);
  const [jobs, setJobs] = useState<JobPosition[]>([]);
  const [resumes, setResumes] = useState<Resume[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [setupData, setSetupData] = useState({
    interview_type: 'technical',
    round_number: 1,
    difficulty: 'medium',
    job_id: '',
    resume_id: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadData = async () => {
    try {
      const [interviewsData, jobsData, resumesData] = await Promise.all([
        supabase
          .from('mock_interviews')
          .select('*')
          .order('created_at', { ascending: false }),
        supabase.from('job_positions').select('*').order('created_at', { ascending: false }),
        supabase.from('user_resumes').select('*').order('created_at', { ascending: false }),
      ]);

      if (interviewsData.data) setInterviews(interviewsData.data);
      if (jobsData.data) setJobs(jobsData.data);
      if (resumesData.data) setResumes(resumesData.data);
    } catch (err) {
      console.error('Error loading data:', err);
    }
  };

  const loadMessages = async (interviewId: string) => {
    try {
      const { data, error } = await supabase
        .from('interview_messages')
        .select('*')
        .eq('interview_id', interviewId)
        .order('created_at', { ascending: true });

      if (error) throw error;
      setMessages(data || []);
    } catch (err) {
      console.error('Error loading messages:', err);
    }
  };

  const generateAIResponse = (
    userMessage: string,
    interviewType: string,
    roundNumber: number
  ) => {
    const lowerMessage = userMessage.toLowerCase();

    if (
      lowerMessage.includes('你好') ||
      lowerMessage.includes('hello') ||
      messages.length === 0
    ) {
      return `你好！我是你的面试官。今天我们进行第${roundNumber}轮${
        interviewType === 'technical' ? '技术' : '行为'
      }面试。首先，请你做一个简单的自我介绍。`;
    }

    if (lowerMessage.includes('自我介绍') || lowerMessage.includes('我是') || lowerMessage.includes('叫')) {
      return '很高兴认识你！你的背景很不错。让我问你一个问题：请描述一下你在过去的项目中遇到的最大挑战，以及你是如何解决的？';
    }

    if (lowerMessage.includes('项目') || lowerMessage.includes('挑战') || lowerMessage.includes('问题')) {
      return '非常好的案例！你展示了很强的问题解决能力。接下来让我们深入一些技术细节。你能解释一下你在技术选型时的考虑因素吗？为什么选择这些技术栈？';
    }

    if (lowerMessage.includes('技术') || lowerMessage.includes('选择') || lowerMessage.includes('因为')) {
      return '你的技术思考很清晰。最后一个问题：你如何在团队中保持代码质量和最佳实践？有什么具体的方法或流程吗？';
    }

    if (lowerMessage.includes('团队') || lowerMessage.includes('协作') || lowerMessage.includes('代码')) {
      return 'excellent！你的回答展示了全面的技术能力和团队协作精神。你对这个职位还有什么问题要问我吗？';
    }

    const responses = [
      '很好的回答！请继续详细说明。',
      '有意思的观点。你能举个具体的例子吗？',
      '我理解了。那么在这个过程中，你学到了什么？',
      '不错！这展示了你的能力。你还有其他补充的吗？',
      '这个解决方案很有创意。你认为还有其他方法吗？',
    ];

    return responses[Math.floor(Math.random() * responses.length)];
  };

  const startInterview = async () => {
    if (!setupData.interview_type) {
      alert('请选择面试类型');
      return;
    }

    setLoading(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data: interviewData, error: interviewError } = await supabase
        .from('mock_interviews')
        .insert({
          user_id: user.id,
          job_id: setupData.job_id || null,
          resume_id: setupData.resume_id || null,
          interview_type: setupData.interview_type,
          round_number: setupData.round_number,
          difficulty: setupData.difficulty,
          status: 'in_progress',
        })
        .select()
        .single();

      if (interviewError) throw interviewError;

      const welcomeMessage = `你好！欢迎来到第${setupData.round_number}轮${
        setupData.interview_type === 'technical' ? '技术' : '行为'
      }面试。我是你的AI面试官。请先做一个简单的自我介绍，包括你的教育背景、工作经验和主要技能。`;

      await supabase.from('interview_messages').insert({
        interview_id: interviewData.id,
        role: 'assistant',
        content: welcomeMessage,
      });

      setCurrentInterview(interviewData);
      setMessages([
        {
          id: crypto.randomUUID(),
          interview_id: interviewData.id,
          role: 'assistant',
          content: welcomeMessage,
          created_at: new Date().toISOString(),
        },
      ]);
      setShowSetup(false);
      loadData();
    } catch (err) {
      console.error('Error starting interview:', err);
      alert('创建面试失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!inputMessage.trim() || !currentInterview) return;

    setLoading(true);
    try {
      const userMessageData = {
        interview_id: currentInterview.id,
        role: 'user' as const,
        content: inputMessage,
      };

      await supabase.from('interview_messages').insert(userMessageData);

      const newUserMessage: InterviewMessage = {
        id: crypto.randomUUID(),
        ...userMessageData,
        created_at: new Date().toISOString(),
      };

      setMessages([...messages, newUserMessage]);
      setInputMessage('');

      setTimeout(async () => {
        const aiResponse = generateAIResponse(
          inputMessage,
          currentInterview.interview_type,
          currentInterview.round_number
        );

        const aiMessageData = {
          interview_id: currentInterview.id,
          role: 'assistant' as const,
          content: aiResponse,
        };

        await supabase.from('interview_messages').insert(aiMessageData);

        const newAIMessage: InterviewMessage = {
          id: crypto.randomUUID(),
          ...aiMessageData,
          created_at: new Date().toISOString(),
        };

        setMessages((prev) => [...prev, newAIMessage]);
      }, 1000);
    } catch (err) {
      console.error('Error sending message:', err);
    } finally {
      setLoading(false);
    }
  };

  const completeInterview = async () => {
    if (!currentInterview) return;

    try {
      const score = 75 + Math.floor(Math.random() * 20);

      await supabase
        .from('mock_interviews')
        .update({
          status: 'completed',
          completed_at: new Date().toISOString(),
          overall_score: score,
        })
        .eq('id', currentInterview.id);

      await supabase.from('interview_reviews').insert({
        interview_id: currentInterview.id,
        user_id: currentInterview.user_id,
        overall_feedback: `整体表现${
          score >= 85 ? '优秀' : score >= 75 ? '良好' : '中等'
        }！你展示了扎实的专业能力和良好的沟通技巧。`,
        strengths: ['回答问题清晰有条理', '技术深度足够', '表达能力强'],
        improvements: ['可以准备更多具体案例', '注意回答的简洁性', '展示更多创新思维'],
        next_round_prediction: '如果进入下一轮，可能会更深入考察架构设计能力和团队领导力',
        next_round_tips: ['准备系统设计案例', '思考如何带领团队', '准备技术管理问题'],
      });

      alert(`面试完成！你的得分是 ${score}%`);
      setCurrentInterview(null);
      setMessages([]);
      loadData();
    } catch (err) {
      console.error('Error completing interview:', err);
    }
  };

  const selectInterview = async (interview: MockInterviewType) => {
    setCurrentInterview(interview);
    await loadMessages(interview.id);
  };

  if (showSetup) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">开始新的模拟面试</h2>
          <button
            onClick={() => setShowSetup(false)}
            className="text-gray-600 hover:text-gray-900"
          >
            取消
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-6">
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                面试类型
              </label>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { value: 'technical', label: '技术面试', icon: '💻' },
                  { value: 'behavioral', label: '行为面试', icon: '🗣️' },
                ].map((type) => (
                  <button
                    key={type.value}
                    onClick={() => setSetupData({ ...setupData, interview_type: type.value })}
                    className={`p-4 rounded-xl border-2 transition-all text-left ${
                      setupData.interview_type === type.value
                        ? 'border-blue-600 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="text-2xl mb-2">{type.icon}</div>
                    <div className="font-medium text-gray-900">{type.label}</div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                面试轮次
              </label>
              <div className="grid grid-cols-3 gap-3">
                {[1, 2, 3].map((round) => (
                  <button
                    key={round}
                    onClick={() => setSetupData({ ...setupData, round_number: round })}
                    className={`p-3 rounded-lg border-2 transition-all ${
                      setupData.round_number === round
                        ? 'border-blue-600 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="font-medium text-gray-900">第 {round} 轮</div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                难度级别
              </label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { value: 'easy', label: '简单', color: 'green' },
                  { value: 'medium', label: '中等', color: 'orange' },
                  { value: 'hard', label: '困难', color: 'red' },
                ].map((level) => (
                  <button
                    key={level.value}
                    onClick={() => setSetupData({ ...setupData, difficulty: level.value })}
                    className={`p-3 rounded-lg border-2 transition-all ${
                      setupData.difficulty === level.value
                        ? `border-${level.color}-600 bg-${level.color}-50`
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="font-medium text-gray-900">{level.label}</div>
                  </button>
                ))}
              </div>
            </div>

            {jobs.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  关联岗位（可选）
                </label>
                <select
                  value={setupData.job_id}
                  onChange={(e) => setSetupData({ ...setupData, job_id: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg"
                >
                  <option value="">不关联岗位</option>
                  {jobs.map((job) => (
                    <option key={job.id} value={job.id}>
                      {job.title} - {job.company}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <button
              onClick={startInterview}
              disabled={loading}
              className="w-full bg-blue-600 text-white py-4 px-6 rounded-xl font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-lg"
            >
              {loading ? '准备中...' : '开始面试'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (currentInterview) {
    return (
      <div className="flex flex-col h-[calc(100vh-180px)]">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => {
                setCurrentInterview(null);
                setMessages([]);
              }}
              className="text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h3 className="text-xl font-bold text-gray-900">
                第 {currentInterview.round_number} 轮面试
              </h3>
              <p className="text-sm text-gray-600 capitalize">
                {currentInterview.interview_type === 'technical' ? '技术面试' : '行为面试'}
              </p>
            </div>
          </div>
          <button
            onClick={completeInterview}
            className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-700 transition-colors"
          >
            <CheckCircle className="w-5 h-5" />
            结束面试
          </button>
        </div>

        <div className="flex-1 bg-white rounded-2xl shadow-sm flex flex-col">
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[70%] rounded-2xl px-4 py-3 ${
                    message.role === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-900'
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <div className="border-t border-gray-200 p-4">
            <div className="flex gap-2">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && !loading && sendMessage()}
                placeholder="输入你的回答..."
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <button
                onClick={sendMessage}
                disabled={!inputMessage.trim() || loading}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">AI模拟面试</h2>
          <p className="text-gray-600">与AI面试官练习，提升面试技巧</p>
        </div>
        <button
          onClick={() => setShowSetup(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors"
        >
          <Play className="w-5 h-5" />
          开始新面试
        </button>
      </div>

      {interviews.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <MessageSquare className="w-8 h-8 text-green-600" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">开始你的第一次模拟面试</h3>
          <p className="text-gray-600 mb-6">通过AI模拟面试提升你的面试技巧和自信心</p>
          <button
            onClick={() => setShowSetup(true)}
            className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            <Play className="w-5 h-5" />
            开始面试
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {interviews.map((interview) => (
            <div
              key={interview.id}
              onClick={() => interview.status === 'in_progress' && selectInterview(interview)}
              className={`bg-white rounded-xl shadow-sm p-6 ${
                interview.status === 'in_progress'
                  ? 'cursor-pointer hover:shadow-md'
                  : 'opacity-75'
              } transition-all`}
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-lg font-bold text-gray-900">
                  第 {interview.round_number} 轮
                </span>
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
              <p className="text-sm text-gray-600 mb-2 capitalize">
                {interview.interview_type === 'technical' ? '技术面试' : '行为面试'}
              </p>
              <p className="text-sm text-gray-500">
                {new Date(interview.started_at).toLocaleDateString('zh-CN')}
              </p>
              {interview.overall_score && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <span className="text-2xl font-bold text-blue-600">
                    {interview.overall_score}%
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
