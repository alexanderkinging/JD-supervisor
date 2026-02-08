import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { InterviewReview as ReviewType, MockInterview } from '../types';
import { BarChart3, TrendingUp, CheckCircle, AlertCircle, Lightbulb, Target } from 'lucide-react';

export default function InterviewReview() {
  const [reviews, setReviews] = useState<
    Array<ReviewType & { interview: MockInterview }>
  >([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadReviews();
  }, []);

  const loadReviews = async () => {
    try {
      const { data: interviewsData, error: interviewsError } = await supabase
        .from('mock_interviews')
        .select('*')
        .eq('status', 'completed')
        .order('completed_at', { ascending: false });

      if (interviewsError) throw interviewsError;

      if (!interviewsData || interviewsData.length === 0) {
        setLoading(false);
        return;
      }

      const { data: reviewsData, error: reviewsError } = await supabase
        .from('interview_reviews')
        .select('*')
        .in(
          'interview_id',
          interviewsData.map((i) => i.id)
        )
        .order('created_at', { ascending: false });

      if (reviewsError) throw reviewsError;

      const combinedData = (reviewsData || []).map((review) => ({
        ...review,
        interview: interviewsData.find((i) => i.id === review.interview_id)!,
      }));

      setReviews(combinedData);
    } catch (err) {
      console.error('Error loading reviews:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-600">加载中...</div>
      </div>
    );
  }

  if (reviews.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">复盘分析</h2>
          <p className="text-gray-600">查看面试表现和改进建议</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
          <div className="w-16 h-16 bg-cyan-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <BarChart3 className="w-8 h-8 text-cyan-600" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">还没有面试记录</h3>
          <p className="text-gray-600">完成模拟面试后，这里会显示详细的复盘分析</p>
        </div>
      </div>
    );
  }

  const allScores = reviews
    .map((r) => r.interview.overall_score)
    .filter((s): s is number => s !== null && s !== undefined);
  const avgScore = allScores.length
    ? Math.round(allScores.reduce((sum, s) => sum + s, 0) / allScores.length)
    : 0;
  const latestScore = allScores[0] || 0;
  const trend = allScores.length >= 2 ? latestScore - allScores[1] : 0;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">复盘分析</h2>
        <p className="text-gray-600">查看你的面试表现和进步轨迹</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <span className="text-blue-100">平均分数</span>
            <BarChart3 className="w-6 h-6 text-blue-200" />
          </div>
          <div className="text-4xl font-bold mb-2">{avgScore}%</div>
          <p className="text-blue-100 text-sm">基于 {reviews.length} 次面试</p>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <span className="text-green-100">最近表现</span>
            <Target className="w-6 h-6 text-green-200" />
          </div>
          <div className="text-4xl font-bold mb-2">{latestScore}%</div>
          <p className="text-green-100 text-sm">
            {trend > 0 ? `↑ 提升 ${trend}%` : trend < 0 ? `↓ 下降 ${Math.abs(trend)}%` : '持平'}
          </p>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <span className="text-orange-100">完成面试</span>
            <CheckCircle className="w-6 h-6 text-orange-200" />
          </div>
          <div className="text-4xl font-bold mb-2">{reviews.length}</div>
          <p className="text-orange-100 text-sm">持续进步中</p>
        </div>
      </div>

      <div className="space-y-6">
        {reviews.map((review) => (
          <div key={review.id} className="bg-white rounded-2xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-xl font-bold text-gray-900">
                  第 {review.interview.round_number} 轮面试
                  {review.interview.interview_type === 'technical' ? ' - 技术面试' : ' - 行为面试'}
                </h3>
                <p className="text-sm text-gray-600">
                  {new Date(review.created_at).toLocaleDateString('zh-CN', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-blue-600 mb-1">
                  {review.interview.overall_score}%
                </div>
                <span
                  className={`text-sm font-medium px-3 py-1 rounded-full ${
                    (review.interview.overall_score || 0) >= 85
                      ? 'bg-green-100 text-green-800'
                      : (review.interview.overall_score || 0) >= 70
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-orange-100 text-orange-800'
                  }`}
                >
                  {(review.interview.overall_score || 0) >= 85
                    ? '优秀'
                    : (review.interview.overall_score || 0) >= 70
                    ? '良好'
                    : '中等'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="bg-green-50 rounded-xl p-4">
                <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  优势亮点
                </h4>
                <ul className="space-y-2">
                  {review.strengths.map((strength, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-gray-700">
                      <span className="text-green-600 mt-1">✓</span>
                      <span className="text-sm">{strength}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-orange-50 rounded-xl p-4">
                <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-orange-600" />
                  改进建议
                </h4>
                <ul className="space-y-2">
                  {review.improvements.map((improvement, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-gray-700">
                      <span className="text-orange-600 mt-1">!</span>
                      <span className="text-sm">{improvement}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="bg-blue-50 rounded-xl p-4 mb-4">
              <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-blue-600" />
                整体反馈
              </h4>
              <p className="text-gray-700">{review.overall_feedback}</p>
            </div>

            {review.next_round_prediction && (
              <div className="bg-cyan-50 rounded-xl p-4">
                <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <Lightbulb className="w-5 h-5 text-cyan-600" />
                  下一轮预测与准备建议
                </h4>
                <p className="text-gray-700 mb-3">{review.next_round_prediction}</p>
                {review.next_round_tips && review.next_round_tips.length > 0 && (
                  <ul className="space-y-2">
                    {review.next_round_tips.map((tip, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-gray-700">
                        <span className="text-cyan-600 mt-1">→</span>
                        <span className="text-sm">{tip}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
