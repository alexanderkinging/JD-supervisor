"""Claude API Service"""
import anthropic
from app.config import Config

class ClaudeService:
    """Claude API封装服务"""

    def __init__(self):
        self.client = anthropic.Anthropic(
            api_key=Config.CLAUDE_API_KEY,
            base_url=Config.CLAUDE_API_URL.replace('/messages', '')
        )
        self.model = Config.CLAUDE_MODEL

    def chat(self, messages, system_prompt=None, max_tokens=4096):
        """
        发送对话请求

        Args:
            messages: 对话历史 [{"role": "user", "content": "..."}]
            system_prompt: 系统提示词
            max_tokens: 最大token数

        Returns:
            Claude的回复内容
        """
        try:
            kwargs = {
                "model": self.model,
                "max_tokens": max_tokens,
                "messages": messages
            }

            # system参数应该是数组格式
            if system_prompt:
                kwargs["system"] = [{"type": "text", "text": system_prompt}]

            response = self.client.messages.create(**kwargs)
            return response.content[0].text
        except Exception as e:
            raise Exception(f"Claude API调用失败: {str(e)}")

    def analyze_resume(self, resume_text):
        """分析简历内容"""
        system_prompt = """你是一位专业的简历分析专家。请分析用户的简历，提取关键信息：
        1. 基本信息（姓名、联系方式、教育背景）
        2. 工作经验（公司、职位、时间、职责）
        3. 项目经验（项目名称、角色、技术栈、成果）
        4. 技能清单（技术技能、软技能）
        5. 优势与亮点

        请以JSON格式返回结构化数据。"""

        messages = [{"role": "user", "content": resume_text}]
        return self.chat(messages, system_prompt)

    def analyze_job_description(self, jd_text):
        """分析岗位描述"""
        system_prompt = """你是一位专业的岗位分析专家。请分析这个岗位描述，提取关键信息：
        1. 岗位基本信息（职位名称、公司、地点、薪资范围）
        2. 岗位职责
        3. 技能要求（必备技能、加分技能）
        4. 经验要求（工作年限、行业背景）
        5. 能力模型（技术能力、业务能力、软技能）
        6. 面试侧重点预测

        请以JSON格式返回结构化数据。"""

        messages = [{"role": "user", "content": jd_text}]
        return self.chat(messages, system_prompt)

    def generate_optimization_suggestions(self, resume_data, job_data):
        """生成简历优化建议"""
        system_prompt = """你是一位资深的职业规划顾问。基于用户的简历和目标岗位，提供针对性的简历优化建议。

        请从以下维度给出建议：
        1. 匹配度分析（当前简历与岗位的匹配程度）
        2. 需要突出的技能和经验
        3. 需要补充的内容
        4. 需要调整的表述方式
        5. 具体的修改建议（逐条列出）

        请以JSON格式返回，包含：match_score（匹配度0-100）、strengths（优势）、gaps（差距）、suggestions（建议列表）"""

        prompt = f"""
        【用户简历】
        {resume_data}

        【目标岗位】
        {job_data}

        请分析并给出优化建议。
        """

        messages = [{"role": "user", "content": prompt}]
        return self.chat(messages, system_prompt)

    def generate_interview_preparation(self, resume_data, job_data, optimization_data=None):
        """生成面试准备文档"""
        system_prompt = """你是一位专业的面试教练。基于用户的简历和目标岗位，帮助用户准备面试。

        请生成以下内容：
        1. 自我介绍模板（1-2分钟版本）
        2. 重点项目介绍（选择2-3个最相关的项目，每个项目的STAR介绍）
        3. 常见面试问题及回答思路（至少10个问题）
        4. 技术问题准备（根据岗位要求）
        5. 反问面试官的问题建议

        请以结构化的Markdown格式返回。"""

        prompt = f"""
        【用户简历】
        {resume_data}

        【目标岗位】
        {job_data}
        """

        if optimization_data:
            prompt += f"\n\n【优化建议】\n{optimization_data}"

        messages = [{"role": "user", "content": prompt}]
        return self.chat(messages, system_prompt, max_tokens=8000)

    def mock_interview_chat(self, conversation_history, interviewer_persona, round_number):
        """模拟面试对话"""
        persona_prompts = {
            "HR": "你是一位友好但专业的HR面试官，关注候选人的沟通能力、团队协作、职业规划等软技能。",
            "技术面试官": "你是一位严谨的技术面试官，关注候选人的技术深度、问题解决能力、项目经验。",
            "技术总监": "你是一位资深的技术总监，关注候选人的技术广度、架构思维、技术领导力。",
            "部门负责人": "你是部门负责人，关注候选人的业务理解、团队管理、战略思维。"
        }

        system_prompt = f"""{persona_prompts.get(interviewer_persona, persona_prompts['技术面试官'])}

        这是第{round_number}轮面试。请根据候选人的回答：
        1. 提出有针对性的追问
        2. 适当给予反馈
        3. 控制面试节奏
        4. 在合适的时候结束面试

        请保持专业、友好的态度，让候选人感受到真实的面试氛围。"""

        return self.chat(conversation_history, system_prompt)

# 全局实例
claude_service = ClaudeService()
