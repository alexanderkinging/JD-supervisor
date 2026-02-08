import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { InterviewProcessConfig as ProcessConfig, RoundConfig, JobPosition } from '../types';
import { Settings, Plus, Trash2, Save } from 'lucide-react';

interface Props {
  jobId: string;
  onClose: () => void;
  onSave: () => void;
}

const defaultPersonas = {
  hr: {
    name: 'HR面试官',
    role: '人力资源',
    style: '友好、关注软技能和文化匹配',
    focus_areas: ['自我介绍', '职业规划', '团队协作', '公司文化匹配'],
    difficulty_level: 'easy',
  },
  technical_basic: {
    name: '技术面试官（初级）',
    role: '技术主管',
    style: '专业、关注基础知识和实践经验',
    focus_areas: ['基础技术知识', '项目经验', '问题解决能力', '代码质量'],
    difficulty_level: 'medium',
  },
  technical_senior: {
    name: '技术面试官（高级）',
    role: '技术专家/架构师',
    style: '深入、关注技术深度和系统设计',
    focus_areas: ['架构设计', '技术选型', '性能优化', '团队技术领导力'],
    difficulty_level: 'hard',
  },
  manager: {
    name: '部门经理',
    role: '部门负责人',
    style: '全面、关注综合能力和潜力',
    focus_areas: ['业务理解', '项目管理', '跨部门协作', '领导潜力'],
    difficulty_level: 'medium',
  },
};

export default function InterviewProcessConfig({ jobId, onClose, onSave }: Props) {
  const [config, setConfig] = useState<ProcessConfig | null>(null);
  const [rounds, setRounds] = useState<RoundConfig[]>([
    {
      round_number: 1,
      stage_name: 'HR面',
      interviewer: defaultPersonas.hr,
      duration_minutes: 30,
      key_topics: ['自我介绍', '工作经历', '职业规划'],
    },
  ]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadConfig();
  }, [jobId]);

  const loadConfig = async () => {
    try {
      const { data, error } = await supabase
        .from('interview_process_config')
        .select('*')
        .eq('job_id', jobId)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setConfig(data);
        setRounds(data.rounds_config);
      }
    } catch (err) {
      console.error('Error loading config:', err);
    }
  };

  const addRound = () => {
    const nextRound = rounds.length + 1;
    let persona = defaultPersonas.technical_basic;
    let stageName = '技术一面';

    if (nextRound === 2) {
      persona = defaultPersonas.technical_basic;
      stageName = '技术一面';
    } else if (nextRound === 3) {
      persona = defaultPersonas.technical_senior;
      stageName = '技术二面';
    } else if (nextRound === 4) {
      persona = defaultPersonas.manager;
      stageName = '终面';
    }

    setRounds([
      ...rounds,
      {
        round_number: nextRound,
        stage_name: stageName,
        interviewer: persona,
        duration_minutes: 45,
        key_topics: ['技术能力', '项目经验'],
      },
    ]);
  };

  const removeRound = (index: number) => {
    if (rounds.length <= 1) {
      alert('至少保留一轮面试');
      return;
    }
    const newRounds = rounds.filter((_, i) => i !== index);
    newRounds.forEach((round, idx) => {
      round.round_number = idx + 1;
    });
    setRounds(newRounds);
  };

  const updateRound = (index: number, field: keyof RoundConfig, value: any) => {
    const newRounds = [...rounds];
    newRounds[index] = { ...newRounds[index], [field]: value };
    setRounds(newRounds);
  };

  const updateInterviewer = (index: number, field: keyof typeof defaultPersonas.hr, value: any) => {
    const newRounds = [...rounds];
    newRounds[index] = {
      ...newRounds[index],
      interviewer: { ...newRounds[index].interviewer, [field]: value },
    };
    setRounds(newRounds);
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const configData = {
        job_id: jobId,
        user_id: user.id,
        total_rounds: rounds.length,
        rounds_config: rounds,
      };

      if (config) {
        const { error } = await supabase
          .from('interview_process_config')
          .update(configData)
          .eq('id', config.id);

        if (error) throw error;
      } else {
        const { error } = await supabase.from('interview_process_config').insert(configData);

        if (error) throw error;
      }

      onSave();
      onClose();
    } catch (err) {
      console.error('Error saving config:', err);
      alert('保存失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Settings className="w-6 h-6 text-blue-600" />
            <h2 className="text-xl font-bold text-gray-900">配置面试流程</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl leading-none"
          >
            ×
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-800">
              <strong>提示：</strong>
              配置面试流程后，AI面试官将根据您设置的轮次和人格特点进行模拟面试。您可以为每一轮设置不同的面试官角色、风格和考察重点。
            </p>
          </div>

          <div className="space-y-4">
            {rounds.map((round, index) => (
              <div key={index} className="border border-gray-200 rounded-xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">
                    第 {round.round_number} 轮
                  </h3>
                  <button
                    onClick={() => removeRound(index)}
                    className="text-red-600 hover:text-red-700 p-2"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      阶段名称
                    </label>
                    <input
                      type="text"
                      value={round.stage_name}
                      onChange={(e) => updateRound(index, 'stage_name', e.target.value)}
                      placeholder="如：HR面、技术一面"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      时长（分钟）
                    </label>
                    <input
                      type="number"
                      value={round.duration_minutes}
                      onChange={(e) =>
                        updateRound(index, 'duration_minutes', parseInt(e.target.value))
                      }
                      placeholder="30"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <div className="border-t border-gray-200 pt-4">
                  <h4 className="font-medium text-gray-900 mb-3">面试官设置</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        面试官姓名
                      </label>
                      <input
                        type="text"
                        value={round.interviewer.name}
                        onChange={(e) => updateInterviewer(index, 'name', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        面试官角色
                      </label>
                      <input
                        type="text"
                        value={round.interviewer.role}
                        onChange={(e) => updateInterviewer(index, 'role', e.target.value)}
                        placeholder="如：技术主管、HR"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>

                  <div className="mt-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      面试风格
                    </label>
                    <input
                      type="text"
                      value={round.interviewer.style}
                      onChange={(e) => updateInterviewer(index, 'style', e.target.value)}
                      placeholder="如：友好、专业、严谨"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div className="mt-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      难度级别
                    </label>
                    <select
                      value={round.interviewer.difficulty_level}
                      onChange={(e) => updateInterviewer(index, 'difficulty_level', e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="easy">简单</option>
                      <option value="medium">中等</option>
                      <option value="hard">困难</option>
                    </select>
                  </div>

                  <div className="mt-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      考察重点（每行一个）
                    </label>
                    <textarea
                      value={round.interviewer.focus_areas.join('\n')}
                      onChange={(e) =>
                        updateInterviewer(
                          index,
                          'focus_areas',
                          e.target.value.split('\n').filter((s) => s.trim())
                        )
                      }
                      placeholder="技术能力&#10;项目经验&#10;问题解决能力"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                      rows={4}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    面试话题（每行一个）
                  </label>
                  <textarea
                    value={round.key_topics.join('\n')}
                    onChange={(e) =>
                      updateRound(
                        index,
                        'key_topics',
                        e.target.value.split('\n').filter((s) => s.trim())
                      )
                    }
                    placeholder="自我介绍&#10;项目经历&#10;技术难点"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                    rows={3}
                  />
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={addRound}
            className="w-full flex items-center justify-center gap-2 py-3 border-2 border-dashed border-gray-300 rounded-xl text-gray-600 hover:border-blue-400 hover:text-blue-600 transition-colors"
          >
            <Plus className="w-5 h-5" />
            添加面试轮次
          </button>

          <div className="flex gap-3 pt-4">
            <button
              onClick={onClose}
              className="flex-1 px-6 py-3 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              取消
            </button>
            <button
              onClick={handleSave}
              disabled={loading}
              className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save className="w-5 h-5" />
              {loading ? '保存中...' : '保存配置'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
