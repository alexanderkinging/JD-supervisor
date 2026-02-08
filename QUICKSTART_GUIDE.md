# 🚀 JD-Supervisor 快速启动指南

## 📋 项目概览

**JD-Supervisor** 是一个基于 AI 的求职面试准备助手，帮助求职者：
- 📄 解析和优化简历
- 🎯 分析目标岗位要求
- 💡 生成针对性的优化建议
- 🎤 提供模拟面试训练

---

## ⚡ 快速启动

### 1. 启动服务器
```bash
cd /Users/alexander/Developer/AI_App/JD-supervisor
python3 run.py
```

服务器将在 `http://localhost:5001` 启动

### 2. 验证服务
```bash
curl http://localhost:5001/health
```

应该返回:
```json
{
  "status": "ok",
  "message": "JD-Supervisor API is running"
}
```

---

## 🔥 核心功能测试

### 1️⃣ 解析简历
```bash
curl -X POST http://localhost:5001/api/v1/resumes/parse \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "user-001",
    "text": "张三，5年前端开发经验，熟悉React、Vue、TypeScript..."
  }'
```

**返回**: 简历ID + AI分析结果

### 2️⃣ 创建岗位
```bash
curl -X POST http://localhost:5001/api/v1/jobs/create \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "user-001",
    "title": "高级前端工程师",
    "company": "某科技公司",
    "jd_text": "岗位职责：\n1. 负责前端架构设计\n2. 技术选型和评审\n\n任职要求：\n1. 5年以上经验\n2. 精通React/Vue"
  }'
```

**返回**: 岗位ID + AI分析结果（能力模型、面试侧重点）

### 3️⃣ 创建求职会话
```bash
curl -X POST http://localhost:5001/api/v1/sessions/create \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "user-001",
    "job_position_id": "岗位ID",
    "resume_id": "简历ID"
  }'
```

**返回**: 会话ID

### 4️⃣ 获取优化建议
```bash
curl -X POST http://localhost:5001/api/v1/optimize/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "session_id": "会话ID"
  }'
```

**返回**: 匹配度分析 + 优化建议

---

## 📁 项目结构

```
JD-supervisor/
├── app/
│   ├── models/          # 数据库模型
│   ├── routes/          # API 路由
│   ├── services/        # Claude AI 服务
│   └── utils/           # 工具函数
├── data/
│   └── database.db      # SQLite 数据库
├── docs/
│   └── API.md          # 完整 API 文档
├── run.py              # 启动脚本
├── test_api.py         # API 测试脚本
└── .env                # 配置文件
```

---

## 🔑 环境配置

### .env 文件
```bash
# Flask 配置
FLASK_ENV=development
SECRET_KEY=your-secret-key-here

# 数据库配置
DATABASE_URL=sqlite:///data/database.db

# Claude API 配置
CLAUDE_API_KEY=cr_c2311610546015460439985469536ad733e32df5bf793cb6ce876598e43fd0a5
CLAUDE_API_URL=http://175.178.49.176:3000/api/messages
CLAUDE_MODEL=claude-3-5-sonnet-20241022
```

---

## 📊 数据库表结构

| 表名 | 说明 | 主要字段 |
|-----|------|---------|
| users | 用户信息 | id, username, email |
| resumes | 简历数据 | id, user_id, parsed_content |
| job_positions | 岗位信息 | id, title, company, jd_parsed |
| job_sessions | 求职会话 | id, resume_id, job_position_id |
| resume_optimizations | 优化建议 | id, session_id, suggestions |
| interview_configs | 面试配置 | id, session_id, round_number |
| mock_interviews | 模拟面试 | id, config_id, conversation |

---

## 🛠️ 常用命令

### 查看日志
```bash
tail -f /tmp/jd-supervisor.log
```

### 重启服务
```bash
pkill -f "python3 run.py"
python3 run.py > /tmp/jd-supervisor.log 2>&1 &
```

### 初始化数据库
```bash
python3 init_db.py
```

### 运行完整测试
```bash
python3 test_api.py
```

### 测试 Claude API
```bash
python3 test_claude_api.py
```

---

## 🎯 API 端点总览

### 简历管理
- `POST /api/v1/resumes/upload` - 上传简历文件
- `POST /api/v1/resumes/parse` - 解析简历文本
- `GET /api/v1/resumes/<resume_id>` - 获取简历详情

### 岗位管理
- `POST /api/v1/jobs/create` - 创建岗位（文本）
- `POST /api/v1/jobs/ocr` - OCR识别岗位（未实现）
- `GET /api/v1/jobs/<job_id>` - 获取岗位详情
- `POST /api/v1/jobs/analyze` - 分析岗位能力模型

### 会话管理
- `POST /api/v1/sessions/create` - 创建求职会话
- `GET /api/v1/sessions/<session_id>` - 获取会话详情
- `GET /api/v1/sessions/user/<user_id>` - 获取用户所有会话

### 优化分析
- `POST /api/v1/optimize/analyze` - 分析匹配度
- `GET /api/v1/optimize/<optimization_id>` - 获取优化建议

### 面试准备
- `POST /api/v1/interview/prepare` - 生成面试准备文档
- `GET /api/v1/interview/prepare/<session_id>` - 获取准备文档

### 模拟面试
- `POST /api/v1/interview/mock/start` - 开始模拟面试
- `POST /api/v1/interview/mock/chat` - 面试对话
- `GET /api/v1/interview/mock/<interview_id>` - 获取面试记录

---

## 🐛 故障排查

### 端口被占用
```bash
# 查看占用端口的进程
lsof -i :5001

# 杀死进程
kill -9 <PID>
```

### Claude API 调用失败
1. 检查 `.env` 文件中的 API Key 和 URL
2. 测试 API 连接: `python3 test_claude_api.py`
3. 查看日志: `tail -f /tmp/jd-supervisor.log`

### 数据库错误
```bash
# 删除旧数据库
rm data/database.db

# 重新初始化
python3 init_db.py
```

---

## 📚 相关文档

- **API 完整文档**: `docs/API.md`
- **项目规划**: `PROJECT_PLAN.md`
- **测试结果**: `TESTING_RESULTS.md`
- **安装说明**: `INSTALLATION_COMPLETE.md`

---

## 💡 开发建议

### 前端对接
1. 使用 `http://localhost:5001` 作为 API Base URL
2. 所有请求使用 JSON 格式
3. 响应格式统一为:
   ```json
   {
     "success": true/false,
     "data": {...},
     "message": "...",
     "error": "..."
   }
   ```

### 性能优化
- 优化分析可能需要 60+ 秒，建议前端显示加载状态
- 考虑实现 WebSocket 实时推送分析进度
- 添加结果缓存减少重复 AI 调用

### 安全建议
- 生产环境使用 HTTPS
- 添加用户认证（JWT）
- 限制 API 调用频率
- 验证用户输入

---

## 🎉 快速体验

运行完整测试流程:
```bash
python3 test_api.py
```

这将自动测试:
1. ✅ 健康检查
2. ✅ 简历解析
3. ✅ 岗位创建
4. ✅ 会话创建
5. ⚠️ 优化分析（可能超时）

---

**祝你求职顺利！** 🚀
