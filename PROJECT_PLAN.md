# JD-Supervisor 后端项目规划文档

## 📋 项目概述

**项目名称**：JD-Supervisor（求职面试督导系统）
**项目定位**：AI驱动的求职面试全流程辅导平台 - 后端服务
**技术架构**：前后端分离 Web App（本项目为后端部分）
**开发策略**：MVP优先，迭代开发

---

## 🎯 核心业务流程

### 用户使用路径
```
用户进入
  ↓
[路径A] 有明确目标岗位 → 上传岗位信息（截图/文本/搜索）
  ↓
[路径B] 无明确目标岗位 → 上传简历 → 生成岗位适配建议
  ↓
上传/完善个人简历
  ↓
系统分析：岗位能力模型 + 简历匹配度
  ↓
生成简历优化建议
  ↓
生成面试准备文档（自我介绍、项目介绍、能力展示）
  ↓
配置面试轮次（用户输入或系统推荐）
  ↓
AI模拟面试（多轮次，自动适配面试官人格）
  ↓
面试复盘与成长档案
```

---

## 🏗️ 技术栈选型

### 后端框架
- **Web框架**：FastAPI（高性能、异步、自动API文档）
- **数据库**：PostgreSQL（关系型数据）+ Redis（缓存/会话）
- **ORM**：SQLAlchemy 2.0
- **AI集成**：
  - Claude API（核心对话引擎）
  - OpenAI API（备选）
  - LangChain（Agent编排）
- **OCR服务**：
  - Tesseract（开源方案）
  - 或 云服务API（阿里云/腾讯云OCR）
- **文档生成**：python-docx / ReportLab
- **任务队列**：Celery + Redis（异步任务处理）

### 开发工具
- **依赖管理**：Poetry 或 pip + requirements.txt
- **代码规范**：Black + Flake8 + isort
- **测试框架**：Pytest
- **API文档**：FastAPI自动生成 + 手动维护的API.md

---

## 📊 数据库设计（初步）

### 核心表结构

#### 1. users（用户表）
```sql
- id: UUID (主键)
- username: VARCHAR(50)
- email: VARCHAR(100)
- created_at: TIMESTAMP
- updated_at: TIMESTAMP
```

#### 2. resumes（简历表）
```sql
- id: UUID (主键)
- user_id: UUID (外键)
- file_url: TEXT (简历文件存储路径)
- parsed_content: JSONB (解析后的结构化数据)
- version: INT (版本号，支持多版本简历)
- created_at: TIMESTAMP
- updated_at: TIMESTAMP
```

#### 3. job_positions（目标岗位表）
```sql
- id: UUID (主键)
- user_id: UUID (外键)
- title: VARCHAR(200) (岗位名称)
- company: VARCHAR(200) (公司名称)
- jd_raw_text: TEXT (原始JD文本)
- jd_parsed: JSONB (解析后的结构化数据：技能要求、经验要求等)
- source_type: ENUM('screenshot', 'text', 'search') (来源类型)
- created_at: TIMESTAMP
```

#### 4. job_sessions（求职会话表）
```sql
- id: UUID (主键)
- user_id: UUID (外键)
- job_position_id: UUID (外键)
- resume_id: UUID (外键)
- status: ENUM('active', 'archived') (会话状态)
- created_at: TIMESTAMP
- updated_at: TIMESTAMP
```

#### 5. resume_optimizations（简历优化建议表）
```sql
- id: UUID (主键)
- session_id: UUID (外键)
- optimization_content: JSONB (优化建议内容)
- applied: BOOLEAN (用户是否采纳)
- created_at: TIMESTAMP
```

#### 6. interview_configs（面试配置表）
```sql
- id: UUID (主键)
- session_id: UUID (外键)
- total_rounds: INT (总轮次)
- rounds_config: JSONB (每轮配置：面试官类型、侧重点等)
- created_at: TIMESTAMP
```

#### 7. mock_interviews（模拟面试记录表）
```sql
- id: UUID (主键)
- session_id: UUID (外键)
- round_number: INT (第几轮)
- interviewer_persona: VARCHAR(50) (面试官人格：HR/技术/总监等)
- conversation_history: JSONB (对话历史)
- evaluation: JSONB (面试评价)
- passed: BOOLEAN (是否通过)
- created_at: TIMESTAMP
- completed_at: TIMESTAMP
```

#### 8. growth_records（成长档案表）
```sql
- id: UUID (主键)
- session_id: UUID (外键)
- record_type: ENUM('resume_update', 'interview_practice', 'skill_improvement')
- content: JSONB (记录内容)
- created_at: TIMESTAMP
```

---

## 🔌 API接口设计（MVP版本）

### 1. 用户管理模块
```
POST   /api/v1/users/register          # 用户注册
POST   /api/v1/users/login             # 用户登录
GET    /api/v1/users/profile           # 获取用户信息
```

### 2. 简历管理模块
```
POST   /api/v1/resumes/upload          # 上传简历
GET    /api/v1/resumes/{resume_id}     # 获取简历详情
PUT    /api/v1/resumes/{resume_id}     # 更新简历
DELETE /api/v1/resumes/{resume_id}     # 删除简历
POST   /api/v1/resumes/parse           # 解析简历内容
```

### 3. 岗位管理模块
```
POST   /api/v1/jobs/create             # 创建目标岗位
POST   /api/v1/jobs/ocr                # OCR识别岗位截图
POST   /api/v1/jobs/search             # 搜索招聘网站岗位
GET    /api/v1/jobs/{job_id}           # 获取岗位详情
POST   /api/v1/jobs/analyze            # 分析岗位能力模型
```

### 4. 求职会话模块
```
POST   /api/v1/sessions/create         # 创建求职会话（关联岗位+简历）
GET    /api/v1/sessions/{session_id}   # 获取会话详情
GET    /api/v1/sessions/list           # 获取用户所有会话
PUT    /api/v1/sessions/{session_id}/archive  # 归档会话
```

### 5. 简历优化模块
```
POST   /api/v1/optimize/analyze        # 分析简历与岗位匹配度
POST   /api/v1/optimize/suggestions    # 生成优化建议
POST   /api/v1/optimize/apply          # 应用优化建议
```

### 6. 面试准备模块
```
POST   /api/v1/interview/prepare       # 生成面试准备文档
GET    /api/v1/interview/document/{session_id}  # 获取面试文档
```

### 7. 模拟面试模块
```
POST   /api/v1/mock/config             # 配置面试轮次
POST   /api/v1/mock/start              # 开始模拟面试
POST   /api/v1/mock/chat               # 面试对话（流式返回）
POST   /api/v1/mock/evaluate           # 面试评价
GET    /api/v1/mock/history/{session_id}  # 获取面试历史
```

### 8. 成长档案模块
```
GET    /api/v1/growth/{session_id}     # 获取成长档案
POST   /api/v1/growth/export           # 导出成长报告
```

---

## 📁 项目目录结构

```
JD-supervisor/
│
├── app/                          # 应用主目录
│   ├── __init__.py
│   ├── main.py                   # FastAPI应用入口
│   ├── config.py                 # 配置文件
│   │
│   ├── api/                      # API路由层
│   │   ├── __init__.py
│   │   ├── v1/
│   │   │   ├── __init__.py
│   │   │   ├── users.py
│   │   │   ├── resumes.py
│   │   │   ├── jobs.py
│   │   │   ├── sessions.py
│   │   │   ├── optimize.py
│   │   │   ├── interview.py
│   │   │   ├── mock.py
│   │   │   └── growth.py
│   │
│   ├── models/                   # 数据库模型
│   │   ├── __init__.py
│   │   ├── user.py
│   │   ├── resume.py
│   │   ├── job.py
│   │   ├── session.py
│   │   ├── interview.py
│   │   └── growth.py
│   │
│   ├── schemas/                  # Pydantic数据验证模型
│   │   ├── __init__.py
│   │   ├── user.py
│   │   ├── resume.py
│   │   ├── job.py
│   │   └── ...
│   │
│   ├── services/                 # 业务逻辑层
│   │   ├── __init__.py
│   │   ├── resume_service.py
│   │   ├── job_service.py
│   │   ├── ocr_service.py
│   │   ├── optimization_service.py
│   │   └── interview_service.py
│   │
│   ├── agents/                   # AI Agent层
│   │   ├── __init__.py
│   │   ├── base_agent.py
│   │   ├── resume_optimizer.py   # 简历优化Agent
│   │   ├── jd_analyst.py         # 岗位分析Agent
│   │   ├── interview_coach.py    # 面试教练Agent
│   │   └── mock_interviewer.py   # 模拟面试官Agent
│   │
│   ├── core/                     # 核心功能模块
│   │   ├── __init__.py
│   │   ├── security.py           # 认证授权
│   │   ├── database.py           # 数据库连接
│   │   ├── cache.py              # Redis缓存
│   │   └── llm_client.py         # LLM客户端封装
│   │
│   ├── utils/                    # 工具函数
│   │   ├── __init__.py
│   │   ├── file_handler.py
│   │   ├── text_parser.py
│   │   └── document_generator.py
│   │
│   └── tasks/                    # 异步任务
│       ├── __init__.py
│       ├── ocr_tasks.py
│       └── analysis_tasks.py
│
├── tests/                        # 测试目录
│   ├── __init__.py
│   ├── test_api/
│   ├── test_services/
│   └── test_agents/
│
├── alembic/                      # 数据库迁移
│   ├── versions/
│   └── env.py
│
├── docs/                         # 文档目录
│   ├── API.md                    # API接口文档（前端对接）
│   ├── DATABASE.md               # 数据库设计文档
│   └── DEPLOYMENT.md             # 部署文档
│
├── scripts/                      # 脚本目录
│   ├── init_db.py                # 初始化数据库
│   └── seed_data.py              # 测试数据
│
├── .env.example                  # 环境变量示例
├── .gitignore
├── requirements.txt              # 依赖列表
├── pyproject.toml                # Poetry配置（可选）
├── README.md                     # 项目说明
└── 想法.md                       # 原始需求文档
```

---

## 🚀 MVP开发路线图

### Phase 1: 基础架构搭建（Week 1）
- [ ] 初始化项目结构
- [ ] 配置FastAPI + PostgreSQL + Redis
- [ ] 实现用户认证系统（JWT）
- [ ] 搭建数据库模型（SQLAlchemy）
- [ ] 配置Alembic数据库迁移
- [ ] 编写基础工具函数

### Phase 2: 核心功能开发（Week 2-3）
- [ ] **简历管理**：上传、解析、存储
- [ ] **岗位管理**：文本输入、OCR识别
- [ ] **会话管理**：创建、查询、归档
- [ ] **岗位分析Agent**：解析JD、提取能力模型
- [ ] **简历优化Agent**：匹配度分析、生成优化建议

### Phase 3: 面试功能开发（Week 4）
- [ ] **面试准备文档生成**：自我介绍、项目介绍模板
- [ ] **面试配置**：轮次设置、面试官人格配置
- [ ] **模拟面试Agent**：多轮对话、流式返回
- [ ] **面试评价**：自动评分、反馈生成

### Phase 4: 数据与优化（Week 5）
- [ ] **成长档案**：历史记录、数据可视化
- [ ] **API文档完善**：编写API.md供前端对接
- [ ] **性能优化**：缓存策略、异步任务
- [ ] **单元测试**：核心功能测试覆盖

### Phase 5: 前后端联调（Week 6）
- [ ] 提供API文档给前端团队
- [ ] 根据前端需求调整接口
- [ ] 联调测试
- [ ] Bug修复与迭代

---

## 🔑 关键技术决策

### 1. AI Agent设计模式
采用**LangChain + Claude API**的组合：
- 使用LangChain的Agent框架进行任务编排
- Claude作为核心推理引擎
- 每个Agent有明确的System Prompt和工具集

### 2. OCR方案选择
**MVP阶段**：使用Tesseract（开源免费）
**生产阶段**：考虑云服务API（准确率更高）

### 3. 文件存储方案
**MVP阶段**：本地文件系统
**生产阶段**：对象存储（OSS/S3）

### 4. 面试对话流式返回
使用FastAPI的`StreamingResponse`实现SSE（Server-Sent Events）

### 5. 数据安全
- 用户简历数据加密存储
- API接口JWT认证
- 敏感信息脱敏处理

---

## 📝 下一步行动

### 立即开始的任务
1. **确认技术栈**：你是否同意上述技术选型？有需要调整的吗？
2. **环境准备**：你本地是否已安装Python 3.10+、PostgreSQL、Redis？
3. **项目初始化**：是否现在开始创建项目结构？

### 需要你决策的问题
1. **依赖管理**：使用Poetry还是传统的requirements.txt？
2. **AI模型**：是否已有Claude API Key？是否需要支持多模型切换？
3. **OCR服务**：优先使用开源Tesseract还是云服务API？
4. **部署环境**：最终部署在哪里（云服务器/Docker/Serverless）？

---

## 📚 参考资源

- [FastAPI官方文档](https://fastapi.tiangolo.com/)
- [SQLAlchemy 2.0文档](https://docs.sqlalchemy.org/)
- [LangChain文档](https://python.langchain.com/)
- [Claude API文档](https://docs.anthropic.com/)

---

**文档版本**：v1.0
**最后更新**：2026-02-08
**维护者**：Alexander
