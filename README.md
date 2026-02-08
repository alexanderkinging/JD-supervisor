# 🎯 JD-Supervisor 后端服务

> AI驱动的求职面试全流程辅导平台 - 后端API服务

[![Status](https://img.shields.io/badge/status-active-success.svg)]()
[![Python](https://img.shields.io/badge/python-3.11+-blue.svg)]()
[![Flask](https://img.shields.io/badge/flask-3.0-green.svg)]()
[![License](https://img.shields.io/badge/license-MIT-blue.svg)]()

---

## ✨ 功能特性

- 📄 **智能简历解析** - AI分析简历，提取关键信息
- 🎯 **岗位能力分析** - 深度解析JD，构建能力模型
- 💡 **个性化优化** - 针对性的简历优化建议
- 🎤 **模拟面试** - 多轮次AI面试官模拟
- 📊 **数据管理** - 完整的求职会话跟踪

---

## 🚀 快速开始

### 前置要求
- Python 3.11+
- pip 包管理器
- Claude API 访问权限

### 1️⃣ 安装依赖
```bash
pip3 install -r requirements.txt
```

### 2️⃣ 配置环境
```bash
# .env 文件已配置，包含：
# - CLAUDE_API_KEY
# - CLAUDE_API_URL
# - DATABASE_URL
```

### 3️⃣ 初始化数据库
```bash
python3 init_db.py
```

### 4️⃣ 启动服务
```bash
python3 run.py
```

服务将在 `http://localhost:5001` 启动 ✅

### 5️⃣ 验证服务
```bash
curl http://localhost:5001/health
```

---

## 📖 文档导航

| 文档 | 说明 | 推荐度 |
|-----|------|--------|
| [QUICKSTART_GUIDE.md](QUICKSTART_GUIDE.md) | 快速启动指南 | ⭐⭐⭐⭐⭐ |
| [docs/API.md](docs/API.md) | 完整API文档 | ⭐⭐⭐⭐⭐ |
| [TESTING_RESULTS.md](TESTING_RESULTS.md) | 测试结果报告 | ⭐⭐⭐⭐ |
| [DELIVERY_SUMMARY.md](DELIVERY_SUMMARY.md) | 项目交付总结 | ⭐⭐⭐⭐ |
| [QUICK_REFERENCE.md](QUICK_REFERENCE.md) | 快速参考卡 | ⭐⭐⭐ |

---

## 🎯 核心API

### 简历解析
```bash
POST /api/v1/resumes/parse
```

### 岗位创建
```bash
POST /api/v1/jobs/create
```

### 会话管理
```bash
POST /api/v1/sessions/create
```

### 优化分析
```bash
POST /api/v1/optimize/analyze
```

完整API文档: [docs/API.md](docs/API.md)

---

## 📁 项目结构

```
JD-supervisor/
├── app/                      # 应用主目录
│   ├── models/              # 数据库模型 (7个表)
│   ├── routes/              # API路由 (25个端点)
│   ├── services/            # Claude AI服务
│   └── utils/               # 工具函数
├── data/
│   └── database.db          # SQLite数据库
├── docs/
│   └── API.md              # API文档
├── tests/
│   ├── test_api.py         # API测试
│   └── test_claude_api.py  # Claude测试
├── .env                     # 环境配置
├── requirements.txt         # Python依赖
├── run.py                   # 启动脚本
└── init_db.py              # 数据库初始化
```

---

## 🛠️ 技术栈

| 技术 | 版本 | 说明 |
|-----|------|------|
| Python | 3.11+ | 编程语言 |
| Flask | 3.0.0 | Web框架 |
| SQLAlchemy | 2.0.23 | ORM |
| SQLite | 3.43+ | 数据库 |
| Claude API | 0.79.0 | AI引擎 |
| Pydantic | 2.5.0 | 数据验证 |

---

## 📊 测试状态

| 功能模块 | 状态 | 说明 |
|---------|------|------|
| 健康检查 | ✅ | 正常 |
| 简历解析 | ✅ | 正常 (~25秒) |
| 岗位分析 | ✅ | 正常 (~25秒) |
| 会话管理 | ✅ | 正常 (<1秒) |
| 优化分析 | ⚠️ | 需优化 (>60秒) |

详细测试报告: [TESTING_RESULTS.md](TESTING_RESULTS.md)

---

## 🔧 常用命令

```bash
# 启动服务
python3 run.py

# 运行测试
python3 test_api.py

# 查看日志
tail -f /tmp/jd-supervisor.log

# 健康检查
curl http://localhost:5001/health
```

更多命令: [QUICK_REFERENCE.md](QUICK_REFERENCE.md)

---

## 🎨 前端对接

### API Base URL
```
http://localhost:5001/api/v1
```

### 响应格式
```json
{
  "success": true,
  "data": { ... },
  "message": "操作成功"
}
```

### CORS
已启用，支持跨域请求

完整对接指南: [docs/API.md](docs/API.md)

---

## 🐛 故障排查

### 端口被占用
```bash
lsof -i :5001
kill -9 <PID>
```

### 数据库问题
```bash
rm data/database.db
python3 init_db.py
```

### Claude API问题
```bash
python3 test_claude_api.py
```

---

## 📈 性能指标

- 服务器启动: ~2秒
- 健康检查: <100ms
- 简历解析: ~25秒
- 岗位分析: ~25秒
- 会话创建: <1秒

---

## 🎉 项目状态

- ✅ MVP开发完成
- ✅ 核心功能测试通过
- ✅ 文档完善
- ✅ 可投入使用
- 🚀 前端可开始对接

---

## 📝 更新日志

### v1.0.0 (2026-02-08)
- ✅ 完成MVP开发
- ✅ 集成Claude AI
- ✅ 实现核心功能
- ✅ 完善文档

---

## 📞 支持

- 📖 查看文档: [QUICKSTART_GUIDE.md](QUICKSTART_GUIDE.md)
- 🐛 问题反馈: 查看日志 `/tmp/jd-supervisor.log`
- 📧 技术支持: 查看 [DELIVERY_SUMMARY.md](DELIVERY_SUMMARY.md)

---

## 📄 许可证

MIT License

---

**项目状态**: ✅ **可投入使用**
**服务器**: 🟢 **运行中**
**下一步**: 🎨 **开始前端开发**
