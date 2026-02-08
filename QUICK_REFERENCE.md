# 🚀 JD-Supervisor 快速参考卡

## 📍 服务信息
- **URL**: http://localhost:5001
- **状态**: 🟢 运行中
- **数据库**: SQLite (data/database.db)
- **日志**: /tmp/jd-supervisor.log

---

## ⚡ 常用命令

### 服务管理
```bash
# 启动服务
python3 run.py

# 后台运行
python3 run.py > /tmp/jd-supervisor.log 2>&1 &

# 停止服务
pkill -f "python3 run.py"

# 重启服务
pkill -f "python3 run.py" && python3 run.py &

# 查看状态
curl http://localhost:5001/health
```

### 测试
```bash
# 完整测试
python3 test_api.py

# Claude API测试
python3 test_claude_api.py

# 健康检查
curl http://localhost:5001/health
```

### 日志
```bash
# 实时查看
tail -f /tmp/jd-supervisor.log

# 查看最近50行
tail -50 /tmp/jd-supervisor.log

# 清空日志
> /tmp/jd-supervisor.log
```

---

## 🎯 核心API

### 1. 解析简历
```bash
curl -X POST http://localhost:5001/api/v1/resumes/parse \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "user-001",
    "text": "简历内容..."
  }'
```

### 2. 创建岗位
```bash
curl -X POST http://localhost:5001/api/v1/jobs/create \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "user-001",
    "title": "高级前端工程师",
    "company": "某科技公司",
    "jd_text": "岗位描述..."
  }'
```

### 3. 创建会话
```bash
curl -X POST http://localhost:5001/api/v1/sessions/create \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "user-001",
    "job_position_id": "岗位ID",
    "resume_id": "简历ID"
  }'
```

### 4. 优化分析
```bash
curl -X POST http://localhost:5001/api/v1/optimize/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "session_id": "会话ID"
  }'
```

---

## 📊 响应格式

### 成功响应
```json
{
  "success": true,
  "data": { ... },
  "message": "操作成功"
}
```

### 错误响应
```json
{
  "success": false,
  "error": "错误信息"
}
```

---

## 🔧 故障排查

### 端口被占用
```bash
# 查看占用进程
lsof -i :5001

# 杀死进程
kill -9 <PID>
```

### 数据库问题
```bash
# 重新初始化
rm data/database.db
python3 init_db.py
```

### Claude API问题
```bash
# 测试连接
python3 test_claude_api.py

# 检查配置
cat .env | grep CLAUDE
```

---

## 📚 文档索引

| 文档 | 说明 |
|-----|------|
| QUICKSTART_GUIDE.md | 快速启动指南 |
| DELIVERY_SUMMARY.md | 项目交付总结 |
| TESTING_RESULTS.md | 测试结果报告 |
| docs/API.md | 完整API文档 |
| PROJECT_PLAN.md | 项目规划 |

---

## 💡 提示

- 📄 简历解析约需 25 秒
- 🎯 岗位分析约需 25 秒
- 💼 会话创建约需 1 秒
- ⚠️ 优化分析可能超过 60 秒

---

**快速帮助**: 查看 QUICKSTART_GUIDE.md
**API文档**: 查看 docs/API.md
**问题反馈**: 查看日志 /tmp/jd-supervisor.log
