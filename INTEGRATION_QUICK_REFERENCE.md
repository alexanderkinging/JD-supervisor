# 🚀 前后端整合快速参考

## 启动命令

### 后端（Flask）
```bash
cd /Users/alexander/Developer/AI_App/JD-supervisor
python3 run.py
```
**地址**: http://localhost:5001

### 前端（React）
```bash
cd /Users/alexander/Developer/AI_App/JD-supervisor/frontend
npm run dev
```
**地址**: http://localhost:5173

---

## API 端点速查

### 健康检查
```bash
curl http://localhost:5001/api/v1/health
```

### 简历相关
```typescript
// 解析简历
apiClient.parseResume(userId, resumeText)

// 获取简历
apiClient.getResume(resumeId)

// 获取用户所有简历
apiClient.getUserResumes(userId)
```

### 岗位相关
```typescript
// 创建岗位
apiClient.createJob(userId, title, company, jdText)

// 分析岗位
apiClient.analyzeJob(jobId)

// 获取岗位
apiClient.getJob(jobId)

// 获取用户所有岗位
apiClient.getUserJobs(userId)
```

### 会话相关
```typescript
// 创建会话
apiClient.createSession(userId, jobPositionId, resumeId)

// 获取会话
apiClient.getSession(sessionId)

// 获取用户所有会话
apiClient.getUserSessions(userId)
```

### 模拟面试
```typescript
// 开始面试
apiClient.startMockInterview(sessionId, roundNumber, interviewerPersona)

// 发送消息
apiClient.mockInterviewChat(interviewId, message)

// 结束面试
apiClient.endMockInterview(interviewId)

// 获取面试记录
apiClient.getMockInterview(interviewId)
```

---

## 使用示例

### 在组件中使用 API 客户端

```typescript
import { apiClient } from '../lib/api';
import { supabase } from '../lib/supabase';

// 1. 获取当前用户
const { data: { user } } = await supabase.auth.getUser();

// 2. 调用 API
try {
  const result = await apiClient.parseResume(user.id, resumeText);
  console.log('AI 分析结果:', result);
} catch (error) {
  console.error('API 调用失败:', error);
  alert('操作失败：' + error.message);
}
```

---

## 测试命令

### 测试 API 健康
```bash
curl http://localhost:5001/api/v1/health
```

### 测试简历解析
```bash
curl -X POST http://localhost:5001/api/v1/resumes/parse \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "test-user",
    "text": "我是一名前端工程师，精通 React 和 TypeScript..."
  }'
```

### 测试岗位创建
```bash
curl -X POST http://localhost:5001/api/v1/jobs/create \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "test-user",
    "title": "高级前端工程师",
    "company": "科技公司",
    "jd_text": "负责前端开发..."
  }'
```

---

## 常见问题

### Q: CORS 错误
**A**: 确保 Flask 后端的 CORS 配置包含前端地址：
```python
CORS(app, resources={
    r"/api/*": {
        "origins": ["http://localhost:5173"],
        "methods": ["GET", "POST", "PUT", "DELETE"],
        "allow_headers": ["Content-Type"]
    }
})
```

### Q: API 调用超时
**A**: AI 分析需要 20-60 秒，确保：
1. 显示加载状态
2. 设置合理的超时时间
3. 提供取消功能

### Q: 环境变量未生效
**A**:
1. 确保 `.env` 文件在正确位置
2. 重启 Vite 开发服务器
3. 检查变量名是否以 `VITE_` 开头

---

## 文档索引

- **INTEGRATION_PLAN.md** - 整合策略和架构
- **COMPONENT_INTEGRATION_GUIDE.md** - 组件集成详细指南
- **FRONTEND_BACKEND_INTEGRATION_SUMMARY.md** - 整合完成报告
- **API_DOCUMENTATION.md** - API 接口文档
- **QUICKSTART_GUIDE.md** - 快速开始指南

---

## 集成检查清单

- [ ] Flask 后端正常运行
- [ ] React 前端正常运行
- [ ] API 健康检查通过
- [ ] CORS 配置正确
- [ ] 环境变量已配置
- [ ] API 客户端已导入
- [ ] 组件已开始集成

---

**提示**: 建议先完成简历解析功能的集成，这是最简单的功能，可以快速验证整个流程。
