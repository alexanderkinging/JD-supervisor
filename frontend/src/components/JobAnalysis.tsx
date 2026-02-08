import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { JobPosition, JobAnalysis as JobAnalysisType, Resume } from '../types';
import { Plus, Target, TrendingUp, AlertTriangle, Lightbulb, CheckCircle, Image, FileText, Edit3, ExternalLink, Loader2 } from 'lucide-react';
import { createWorker } from 'tesseract.js';

type InputMethod = 'screenshot' | 'text' | 'manual';

export default function JobAnalysis() {
  const [jobs, setJobs] = useState<JobPosition[]>([]);
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [selectedJob, setSelectedJob] = useState<JobPosition | null>(null);
  const [analysis, setAnalysis] = useState<JobAnalysisType | null>(null);
  const [showNewJob, setShowNewJob] = useState(false);
  const [loading, setLoading] = useState(false);
  const [recognizing, setRecognizing] = useState(false);
  const [recognitionProgress, setRecognitionProgress] = useState(0);
  const [inputMethod, setInputMethod] = useState<InputMethod>('screenshot');
  const [imagePreview, setImagePreview] = useState<string>('');
  const [pastedText, setPastedText] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    company: '',
    description: '',
    requirements: '',
    location: '',
    salary_range: '',
    source_url: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [jobsData, resumesData] = await Promise.all([
        supabase.from('job_positions').select('*').order('created_at', { ascending: false }),
        supabase.from('user_resumes').select('*').order('created_at', { ascending: false }),
      ]);

      if (jobsData.data) {
        setJobs(jobsData.data);
        if (jobsData.data.length > 0 && !selectedJob) {
          setSelectedJob(jobsData.data[0]);
          loadAnalysis(jobsData.data[0].id);
        }
      }
      if (resumesData.data) setResumes(resumesData.data);
    } catch (err) {
      console.error('Error loading data:', err);
    }
  };

  const loadAnalysis = async (jobId: string) => {
    try {
      const { data, error } = await supabase
        .from('job_analysis')
        .select('*')
        .eq('job_id', jobId)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) throw error;
      setAnalysis(data);
    } catch (err) {
      console.error('Error loading analysis:', err);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const imageData = reader.result as string;
        setImagePreview(imageData);

        setRecognizing(true);
        setRecognitionProgress(0);

        try {
          const worker = await createWorker('chi_sim+eng', 1, {
            logger: (m) => {
              if (m.status === 'recognizing text') {
                setRecognitionProgress(Math.round(m.progress * 100));
              }
            },
          });

          const { data: { text } } = await worker.recognize(imageData);
          await worker.terminate();

          const parsed = parseJobFromText(text);
          setFormData({
            title: parsed.title,
            company: parsed.company,
            description: parsed.description,
            requirements: parsed.requirements,
            location: parsed.location,
            salary_range: parsed.salary,
            source_url: '',
          });

          setRecognizing(false);
          setInputMethod('manual');
        } catch (err) {
          console.error('OCR Error:', err);
          setRecognizing(false);
          alert('图片识别失败，请尝试手动输入或粘贴文本');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const parseJobFromText = (text: string) => {
    const lines = text.split('\n').filter(line => line.trim());

    let title = '';
    let company = '';
    let description = '';
    let requirements = '';
    let location = '';
    let salary = '';

    const cleanedText = text.replace(/\s+/g, ' ').trim();

    const titlePatterns = [
      /(?:职位|岗位|招聘)[:：]?\s*([^\n,，]+)/i,
      /^([^\n]{2,30}(?:工程师|经理|专员|主管|总监|开发|设计师|运营|产品|技术|架构师))/i,
    ];
    for (const pattern of titlePatterns) {
      const match = text.match(pattern);
      if (match && match[1]) {
        title = match[1].trim();
        break;
      }
    }
    if (!title && lines.length > 0) {
      title = lines[0].trim().substring(0, 50);
    }

    const companyPatterns = [
      /(?:公司|企业)[:：]?\s*([^\n,，]{2,40}(?:公司|企业|集团|科技|有限)?)/i,
      /([^\n]{2,40}(?:公司|企业|集团|科技|有限))/i,
    ];
    for (const pattern of companyPatterns) {
      const match = text.match(pattern);
      if (match && match[1] && match[1] !== title) {
        company = match[1].trim();
        break;
      }
    }
    if (!company && lines.length > 1) {
      company = lines[1].trim().substring(0, 50);
    }

    const descKeywords = ['职位描述', '岗位描述', '工作内容', '职责描述', '工作职责'];
    const reqKeywords = ['任职要求', '岗位要求', '职位要求', '要求', '资格要求'];

    let descIndex = -1;
    let reqIndex = -1;

    for (const keyword of descKeywords) {
      const idx = text.indexOf(keyword);
      if (idx !== -1) {
        descIndex = idx;
        break;
      }
    }

    for (const keyword of reqKeywords) {
      const idx = text.indexOf(keyword);
      if (idx !== -1) {
        reqIndex = idx;
        break;
      }
    }

    if (descIndex !== -1 && reqIndex !== -1 && descIndex < reqIndex) {
      description = text.substring(descIndex, reqIndex).trim();
      requirements = text.substring(reqIndex).trim();
    } else if (descIndex !== -1) {
      description = text.substring(descIndex).trim();
    } else if (reqIndex !== -1) {
      requirements = text.substring(reqIndex).trim();
    } else {
      const midPoint = Math.floor(text.length / 2);
      description = text.substring(0, midPoint).trim();
      requirements = text.substring(midPoint).trim();
    }

    const locationPatterns = [
      /(?:工作)?地点[:：]\s*([^\n]{2,20})/i,
      /(?:城市|地区)[:：]\s*([^\n]{2,20})/i,
      /(北京|上海|广州|深圳|杭州|成都|武汉|西安|南京|苏州|重庆|天津|青岛|大连|厦门|长沙|郑州|济南|哈尔滨|沈阳|福州|石家庄|合肥|南昌|昆明|贵阳|兰州|太原|银川|西宁|拉萨|乌鲁木齐|呼和浩特|南宁|海口|三亚)[市区]?/,
    ];
    for (const pattern of locationPatterns) {
      const match = text.match(pattern);
      if (match && match[1]) {
        location = match[1].trim();
        break;
      }
    }

    const salaryPatterns = [
      /(?:薪资|薪酬|月薪|年薪)[:：]?\s*([\d]+-?[\d]*K?|面议)/i,
      /([\d]{1,3})-?([\d]{1,3})K/i,
      /([\d]{1,3})k-?([\d]{1,3})k/i,
    ];
    for (const pattern of salaryPatterns) {
      const match = text.match(pattern);
      if (match) {
        salary = match[0].trim();
        break;
      }
    }

    return { title, company, description, requirements, location, salary };
  };

  const handlePasteAnalysis = () => {
    if (!pastedText.trim()) {
      alert('请先粘贴岗位信息');
      return;
    }

    const parsed = parseJobFromText(pastedText);
    setFormData({
      title: parsed.title,
      company: parsed.company,
      description: parsed.description,
      requirements: parsed.requirements,
      location: parsed.location,
      salary_range: parsed.salary,
      source_url: '',
    });
    setInputMethod('manual');
  };

  const generateAnalysis = (job: JobPosition, resume: Resume | null) => {
    const jobText = `${job.title} ${job.description} ${job.requirements}`.toLowerCase();
    const resumeText = resume ? resume.content.toLowerCase() : '';

    const commonSkills = [
      { skill: 'JavaScript', importance: 'high' },
      { skill: 'React', importance: 'high' },
      { skill: 'TypeScript', importance: 'medium' },
      { skill: 'Node.js', importance: 'medium' },
      { skill: '团队协作', importance: 'high' },
    ];

    const skillGap: string[] = [];
    let matchScore = 70;

    if (resume) {
      commonSkills.forEach((skillObj) => {
        if (
          jobText.includes(skillObj.skill.toLowerCase()) &&
          !resumeText.includes(skillObj.skill.toLowerCase())
        ) {
          skillGap.push(skillObj.skill);
          matchScore -= 5;
        }
      });
    } else {
      matchScore = 0;
      skillGap.push('请先创建简历以获得匹配分析');
    }

    const interviewFocus = [
      {
        area: '技术能力',
        tips: '准备讲解你最擅长的技术栈，包括实际项目经验和解决的技术难题',
      },
      {
        area: '项目经验',
        tips: '使用STAR法则描述重点项目：情境、任务、行动、结果',
      },
      {
        area: '团队协作',
        tips: '准备团队合作案例，强调沟通能力和问题解决能力',
      },
    ];

    return {
      match_score: Math.max(0, Math.min(100, matchScore)),
      key_skills: commonSkills,
      skill_gap: skillGap,
      interview_focus: interviewFocus,
      recommendations: resume
        ? matchScore >= 80
          ? '你的背景与该岗位高度匹配！建议重点准备技术深度问题，展示你的项目成果和技术洞察力。'
          : matchScore >= 60
          ? '你的背景基本符合要求，但还有提升空间。建议补充相关技能，准备更多实战案例。'
          : '建议先提升相关技能，补充项目经验，或考虑更匹配的岗位。'
        : '请先上传简历以获得详细的匹配分析和建议。',
    };
  };

  const handleCreateJob = async () => {
    if (!formData.title.trim() || !formData.company.trim() || !formData.description.trim()) {
      alert('请填写必填项');
      return;
    }

    setLoading(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data: jobData, error: jobError } = await supabase
        .from('job_positions')
        .insert({
          user_id: user.id,
          ...formData,
          image_url: imagePreview || null,
        })
        .select()
        .single();

      if (jobError) throw jobError;

      const latestResume = resumes.length > 0 ? resumes[0] : null;
      const analysisData = generateAnalysis(jobData, latestResume);

      const { data: analysisResult, error: analysisError } = await supabase
        .from('job_analysis')
        .insert({
          job_id: jobData.id,
          user_id: user.id,
          resume_id: latestResume?.id || null,
          ...analysisData,
        })
        .select()
        .single();

      if (analysisError) throw analysisError;

      setAnalysis(analysisResult);
      setSelectedJob(jobData);
      setShowNewJob(false);
      setImagePreview('');
      setPastedText('');
      setFormData({
        title: '',
        company: '',
        description: '',
        requirements: '',
        location: '',
        salary_range: '',
        source_url: '',
      });
      loadData();
    } catch (err) {
      console.error('Error creating job:', err);
      alert('创建岗位失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  if (showNewJob) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">添加目标岗位</h2>
          <button onClick={() => setShowNewJob(false)} className="text-gray-600 hover:text-gray-900">
            取消
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-6">
          <div className="flex gap-2 mb-6 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setInputMethod('screenshot')}
              className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-md font-medium transition-colors ${
                inputMethod === 'screenshot'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Image className="w-5 h-5" />
              截图上传
            </button>
            <button
              onClick={() => setInputMethod('text')}
              className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-md font-medium transition-colors ${
                inputMethod === 'text'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <FileText className="w-5 h-5" />
              粘贴文本
            </button>
            <button
              onClick={() => setInputMethod('manual')}
              className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-md font-medium transition-colors ${
                inputMethod === 'manual'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Edit3 className="w-5 h-5" />
              手动输入
            </button>
          </div>

          {inputMethod === 'screenshot' && (
            <div className="space-y-4">
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-blue-400 transition-colors">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  id="image-upload"
                  disabled={recognizing}
                />
                <label htmlFor="image-upload" className={recognizing ? 'cursor-not-allowed' : 'cursor-pointer'}>
                  {imagePreview ? (
                    <div>
                      <img src={imagePreview} alt="Preview" className="max-h-64 mx-auto rounded-lg mb-4" />
                      <p className="text-sm text-gray-600">点击更换图片</p>
                    </div>
                  ) : (
                    <div>
                      <Image className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600 mb-2">点击上传岗位截图</p>
                      <p className="text-sm text-gray-500">支持 PNG、JPG 格式，自动识别岗位信息</p>
                    </div>
                  )}
                </label>
              </div>

              {recognizing && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
                    <span className="text-blue-800 font-medium">正在识别图片内容...</span>
                  </div>
                  <div className="w-full bg-blue-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${recognitionProgress}%` }}
                    />
                  </div>
                  <p className="text-sm text-blue-600 mt-2 text-center">{recognitionProgress}%</p>
                </div>
              )}

              {imagePreview && !recognizing && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <p className="text-sm text-green-800 mb-2">
                    <strong>识别完成！</strong>已自动提取岗位信息，请检查并补充
                  </p>
                  <button
                    onClick={() => setInputMethod('manual')}
                    className="text-sm text-green-600 hover:text-green-700 font-medium"
                  >
                    前往查看并编辑信息 →
                  </button>
                </div>
              )}

              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-2 flex items-center gap-2">
                  <ExternalLink className="w-4 h-4" />
                  没有截图？试试从这些网站搜索岗位
                </h4>
                <div className="space-y-2 text-sm">
                  <a href="https://www.zhipin.com" target="_blank" rel="noopener noreferrer" className="block text-blue-600 hover:text-blue-700">
                    • BOSS直聘 - 适合互联网岗位
                  </a>
                  <a href="https://www.lagou.com" target="_blank" rel="noopener noreferrer" className="block text-blue-600 hover:text-blue-700">
                    • 拉勾网 - 专注互联网行业
                  </a>
                  <a href="https://www.51job.com" target="_blank" rel="noopener noreferrer" className="block text-blue-600 hover:text-blue-700">
                    • 前程无忧 - 综合类招聘
                  </a>
                  <a href="https://www.zhaopin.com" target="_blank" rel="noopener noreferrer" className="block text-blue-600 hover:text-blue-700">
                    • 智联招聘 - 综合类招聘
                  </a>
                </div>
              </div>
            </div>
          )}

          {inputMethod === 'text' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  粘贴岗位信息
                </label>
                <textarea
                  value={pastedText}
                  onChange={(e) => setPastedText(e.target.value)}
                  placeholder="从招聘网站复制岗位信息并粘贴到这里...&#10;&#10;包括：职位名称、公司名称、职位描述、任职要求等"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  rows={12}
                />
              </div>
              <div className="flex justify-between items-center">
                <p className="text-sm text-gray-500">
                  {pastedText.trim().length} 字
                </p>
                <button
                  onClick={handlePasteAnalysis}
                  disabled={!pastedText.trim()}
                  className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  智能解析
                </button>
              </div>
            </div>
          )}

          {inputMethod === 'manual' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    职位名称 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="如：高级产品经理"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    公司名称 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    placeholder="如：科技先驱公司"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">工作地点</label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="如：北京"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">薪资范围</label>
                  <input
                    type="text"
                    value={formData.salary_range}
                    onChange={(e) => setFormData({ ...formData, salary_range: e.target.value })}
                    placeholder="如：20-35K"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">来源链接</label>
                  <input
                    type="url"
                    value={formData.source_url}
                    onChange={(e) => setFormData({ ...formData, source_url: e.target.value })}
                    placeholder="岗位链接"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  职位描述 <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="粘贴或输入职位描述..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  rows={6}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">任职要求</label>
                <textarea
                  value={formData.requirements}
                  onChange={(e) => setFormData({ ...formData, requirements: e.target.value })}
                  placeholder="粘贴或输入任职要求..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  rows={6}
                />
              </div>

              <div className="flex justify-end">
                <button
                  onClick={handleCreateJob}
                  disabled={loading}
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? '分析中...' : '生成岗位分析'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">岗位分析</h2>
          <p className="text-gray-600">AI分析岗位要求，评估匹配度</p>
        </div>
        <button
          onClick={() => setShowNewJob(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          添加岗位
        </button>
      </div>

      {jobs.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
          <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Target className="w-8 h-8 text-orange-600" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">还没有目标岗位</h3>
          <p className="text-gray-600 mb-6">添加你感兴趣的岗位，获取AI智能分析</p>
          <button
            onClick={() => setShowNewJob(true)}
            className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-5 h-5" />
            添加岗位
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900">岗位信息</h3>
                {selectedJob && (
                  <select
                    value={selectedJob.id}
                    onChange={(e) => {
                      const job = jobs.find((j) => j.id === e.target.value);
                      if (job) {
                        setSelectedJob(job);
                        loadAnalysis(job.id);
                      }
                    }}
                    className="px-4 py-2 border border-gray-300 rounded-lg"
                  >
                    {jobs.map((job) => (
                      <option key={job.id} value={job.id}>
                        {job.title} - {job.company}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {selectedJob && (
                <div className="space-y-4">
                  {selectedJob.image_url && (
                    <div className="mb-4">
                      <img
                        src={selectedJob.image_url}
                        alt="Job screenshot"
                        className="w-full rounded-lg border border-gray-200"
                      />
                    </div>
                  )}

                  <div>
                    <h4 className="text-2xl font-bold text-gray-900">{selectedJob.title}</h4>
                    <p className="text-lg text-gray-600">{selectedJob.company}</p>
                    {(selectedJob.location || selectedJob.salary_range || selectedJob.source_url) && (
                      <div className="flex flex-wrap gap-3 mt-2 text-sm text-gray-600">
                        {selectedJob.location && <span>📍 {selectedJob.location}</span>}
                        {selectedJob.salary_range && <span>💰 {selectedJob.salary_range}</span>}
                        {selectedJob.source_url && (
                          <a
                            href={selectedJob.source_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-700 flex items-center gap-1"
                          >
                            <ExternalLink className="w-3 h-3" />
                            查看原始岗位
                          </a>
                        )}
                      </div>
                    )}
                  </div>

                  <div>
                    <h5 className="font-semibold text-gray-900 mb-2">职位描述</h5>
                    <p className="text-gray-700 whitespace-pre-wrap">{selectedJob.description}</p>
                  </div>

                  {selectedJob.requirements && (
                    <div>
                      <h5 className="font-semibold text-gray-900 mb-2">任职要求</h5>
                      <p className="text-gray-700 whitespace-pre-wrap">
                        {selectedJob.requirements}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {analysis && (
              <div className="bg-white rounded-2xl shadow-sm p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">面试准备建议</h3>

                <div className="space-y-4">
                  {analysis.interview_focus.map((focus, idx) => (
                    <div key={idx} className="border-l-4 border-blue-500 pl-4">
                      <h4 className="font-semibold text-gray-900 mb-1">{focus.area}</h4>
                      <p className="text-gray-700 text-sm">{focus.tips}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                  <p className="text-gray-800">{analysis.recommendations}</p>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-6">
            {analysis && (
              <>
                <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl p-6 text-white">
                  <div className="text-center mb-4">
                    <div className="text-5xl font-bold mb-2">{analysis.match_score}%</div>
                    <p className="text-orange-100">匹配度</p>
                  </div>
                  <div className="bg-white/20 rounded-lg p-4">
                    <div className="flex items-center justify-between text-sm mb-2">
                      <span>整体匹配</span>
                      <span className="font-medium">{analysis.match_score}%</span>
                    </div>
                    <div className="w-full bg-white/30 rounded-full h-2">
                      <div
                        className="bg-white rounded-full h-2 transition-all"
                        style={{ width: `${analysis.match_score}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm p-6">
                  <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    关键技能
                  </h4>
                  <div className="space-y-2">
                    {analysis.key_skills.map((skill, idx) => (
                      <div key={idx} className="flex items-center justify-between">
                        <span className="text-gray-700">{skill.skill}</span>
                        <span
                          className={`text-xs px-2 py-1 rounded-full ${
                            skill.importance === 'high'
                              ? 'bg-red-100 text-red-800'
                              : skill.importance === 'medium'
                              ? 'bg-orange-100 text-orange-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {skill.importance === 'high'
                            ? '高优先级'
                            : skill.importance === 'medium'
                            ? '中优先级'
                            : '低优先级'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {analysis.skill_gap.length > 0 && (
                  <div className="bg-white rounded-2xl shadow-sm p-6">
                    <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5 text-orange-600" />
                      技能差距
                    </h4>
                    <ul className="space-y-2">
                      {analysis.skill_gap.map((skill, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-gray-700">
                          <span className="text-orange-600 mt-1">•</span>
                          <span className="text-sm">{skill}</span>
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
