# API 调试指南

## 问题：创建简历失败 - Failed to fetch

### 已完成的修复

1. ✅ **增加超时时间**
   - 从默认超时改为 120 秒
   - Claude AI 分析需要 20-60 秒，现在有足够时间

2. ✅ **改进错误提示**
   - "Failed to fetch" → "无法连接到服务器，请确认后端服务是否运行"
   - "AbortError" → "请求超时，请稍后重试"
   - HTTP 错误显示状态码和详细信息

3. ✅ **重启前端服务器**
   - 确保新代码生效

### 调试步骤

#### 1. 打开浏览器开发者工具
按 `F12` 或右键 → 检查

#### 2. 查看 Console 标签页
应该看到：
```
正在调用 Claude AI 分析简历...
```

如果看到错误，记录完整的错误信息。

#### 3. 查看 Network 标签页
- 找到 `/api/v1/resumes/parse` 请求
- 查看请求状态：
  - **Pending**: 正在等待响应（正常，需要 20-60 秒）
  - **200/201**: 成功
  - **Failed**: 网络错误
  - **CORS error**: 跨域问题

#### 4. 检查请求详情
点击 `/api/v1/resumes/parse` 请求，查看：
- **Headers** → Request URL: 应该是 `http://localhost:5001/api/v1/resumes/parse`
- **Payload**: 应该包含 `user_id` 和 `text`
- **Response**: 查看返回的数据或错误信息

### 常见问题和解决方案

#### 问题 1: "无法连接到服务器"
**原因**: Flask 后端未运行或端口不对

**解决**:
```bash
# 检查后端是否运行
curl http://localhost:5001/api/v1/health

# 如果失败，重启后端
cd /Users/alexander/Developer/AI_App/JD-supervisor
python3 run.py
```

#### 问题 2: "请求超时"
**原因**: Claude AI 分析时间过长（>120秒）

**解决**:
- 减少简历内容长度
- 检查网络连接
- 检查 Claude API Key 是否有效

#### 问题 3: CORS 错误
**原因**: 跨域配置问题

**解决**:
```python
# 检查 app/app.py 中的 CORS 配置
CORS(app, resources={r"/api/*": {"origins": "*"}})
```

#### 问题 4: 环境变量未生效
**原因**: Vite 未读取 .env 文件

**解决**:
```bash
# 重启 Vite 服务器
pkill -f vite
npm run dev
```

### 手动测试 API

#### 测试健康检查
```bash
curl http://localhost:5001/api/v1/health
```

预期响应:
```json
{
  "status": "healthy",
  "message": "JD-Supervisor API is running"
}
```

#### 测试简历解析
```bash
curl -X POST http://localhost:5001/api/v1/resumes/parse \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "test-user",
    "text": "我是一名前端工程师，精通 React 和 TypeScript，有 3 年工作经验。"
  }'
```

预期响应（需要 20-60 秒）:
```json
{
  "success": true,
  "data": {
    "id": "...",
    "parsed_content": {
      "overall_score": 75,
      "strengths": [...],
      "improvements": [...],
      "keyword_suggestions": [...]
    }
  }
}
```

### 下一步

如果问题仍然存在，请提供：
1. 浏览器 Console 的完整错误信息
2. Network 标签页中请求的详细信息
3. Flask 后端日志（`/tmp/flask_server.log`）

---

**提示**: 现在已经增加了超时时间和更好的错误提示，请刷新浏览器页面（Ctrl+Shift+R 强制刷新）后重试。
