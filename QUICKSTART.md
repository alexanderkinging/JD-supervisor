# 🚀 快速启动指南

## 第一步：安装依赖

```bash
pip3 install -r requirements.txt
```

## 第二步：配置环境变量

1. 复制环境变量模板：
```bash
cp .env.example .env
```

2. 编辑 `.env` 文件，填入你的Claude API配置：
```bash
# 使用你喜欢的编辑器打开
nano .env
# 或
vim .env
# 或
code .env
```

3. 必须配置的变量：
```
CLAUDE_API_KEY=你的Claude API Key
CLAUDE_API_URL=你的Claude API URL
```

## 第三步：初始化数据库

```bash
python3 init_db.py
```

你应该看到：
```
Initializing database...
Database URL: sqlite:///data/database.db
✅ Database initialized successfully!

Created tables:
  - users
  - resumes
  - job_positions
  - job_sessions
  - resume_optimizations
  - interview_configs
  - mock_interviews
```

## 第四步：启动服务

```bash
python3 run.py
```

你应该看到：
```
🚀 Starting JD-Supervisor API Server...
📚 Initializing database...

✅ Server is ready!
📍 API running at: http://localhost:5000
🏥 Health check: http://localhost:5000/health

 Press CTRL+C to stop

 * Serving Flask app 'app.app'
 * Debug mode: on
```

## 第五步：测试API

### 方法1：浏览器测试
打开浏览器访问：
```
http://localhost:5000/health
```

应该返回：
```json
{
  "status": "ok",
  "message": "JD-Supervisor API is running"
}
```

### 方法2：命令行测试
```bash
curl http://localhost:5000/health
```

### 方法3：测试完整流程

1. 解析简历：
```bash
curl -X POST http://localhost:5000/api/v1/resumes/parse \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "test-user-001",
    "text": "张三，5年前端开发经验，熟悉React、Vue..."
  }'
```

2. 创建岗位：
```bash
curl -X POST http://localhost:5000/api/v1/jobs/create \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "test-user-001",
    "title": "高级前端工程师",
    "company": "某科技公司",
    "jd_text": "岗位职责：负责前端架构设计...\n任职要求：5年以上经验..."
  }'
```

## 常见问题

### Q1: 提示"ModuleNotFoundError"
**解决**: 确保已安装所有依赖
```bash
pip3 install -r requirements.txt
```

### Q2: 提示"Claude API调用失败"
**解决**: 检查`.env`文件中的API Key是否正确

### Q3: 数据库文件在哪里？
**答案**: `data/database.db`（SQLite文件）

### Q4: 如何重置数据库？
```bash
rm data/database.db
python3 init_db.py
```

### Q5: 如何查看日志？
Flask默认会在终端输出日志，包括：
- API请求记录
- 数据库查询（DEBUG模式）
- 错误信息

## 下一步

1. 查看完整API文档：`docs/API.md`
2. 开始前端对接
3. 测试完整业务流程

## 项目结构

```
JD-supervisor/
├── app/              # 应用代码
│   ├── models/       # 数据模型
│   ├── routes/       # API路由
│   ├── services/     # 业务逻辑
│   └── utils/        # 工具函数
├── data/             # 数据存储
│   ├── database.db   # SQLite数据库
│   └── uploads/      # 上传文件
├── docs/             # 文档
│   └── API.md        # API文档
├── run.py            # 启动脚本
└── init_db.py        # 数据库初始化
```

## 技术支持

如有问题，请查看：
- `README.md` - 项目说明
- `docs/API.md` - API文档
- `PROJECT_PLAN.md` - 项目规划
