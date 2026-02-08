# JD-Supervisor API 文档

**版本**: v0.1.0
**基础URL**: `http://localhost:5000/api/v1`

---

## 📋 目录

1. [通用说明](#通用说明)
2. [简历管理](#简历管理)
3. [岗位管理](#岗位管理)
4. [会话管理](#会话管理)
5. [简历优化](#简历优化)
6. [面试准备](#面试准备)
7. [错误码](#错误码)

---

## 通用说明

### 响应格式

所有API响应统一格式：

```json
{
  "success": true,
  "data": {},
  "message": "操作成功",
  "error": null
}
```

### 状态码

- `200` - 成功
- `201` - 创建成功
- `400` - 请求参数错误
- `404` - 资源不存在
- `500` - 服务器错误
- `501` - 功能未实现

---

## 简历管理

### 1. 上传简历文件

**接口**: `POST /resumes/upload`

**请求类型**: `multipart/form-data`

**参数**:
- `file` (file, required) - 简历文件（支持pdf, doc, docx, txt）
- `user_id` (string, required) - 用户ID

**响应示例**:
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "user_id": "user-123",
    "file_url": "uploads/xxx.pdf",
    "parsed_content": {
      "基本信息": {...},
      "工作经验": [...],
      "项目经验": [...],
      "技能清单": [...]
    },
    "version": 1,
    "created_at": "2026-02-08T10:00:00"
  },
  "message": "Resume uploaded successfully"
}
```

---

### 2. 解析简历文本

**接口**: `POST /resumes/parse`

**请求类型**: `application/json`

**参数**:
```json
{
  "user_id": "user-123",
  "text": "简历文本内容..."
}
```

**响应**: 同上传简历

---

### 3. 获取简历详情

**接口**: `GET /resumes/{resume_id}`

**响应**: 返回简历完整信息

---

## 岗位管理

### 1. 创建目标岗位

**接口**: `POST /jobs/create`

**请求类型**: `application/json`

**参数**:
```json
{
  "user_id": "user-123",
  "title": "高级前端工程师",
  "company": "某科技公司",
  "jd_text": "岗位职责：\n1. ...\n任职要求：\n1. ..."
}
```

**响应示例**:
```json
{
  "success": true,
  "data": {
    "id": "job-uuid",
    "user_id": "user-123",
    "title": "高级前端工程师",
    "company": "某科技��司",
    "jd_raw_text": "原始JD文本",
    "jd_parsed": {
      "岗位基本信息": {...},
      "岗位职责": [...],
      "技能要求": {...},
      "能力模型": {...}
    },
    "source_type": "text",
    "created_at": "2026-02-08T10:00:00"
  },
  "message": "Job position created successfully"
}
```

---

### 2. 获取岗位详情

**接口**: `GET /jobs/{job_id}`

---

### 3. 分析岗位能力模型

**接口**: `POST /jobs/analyze`

**参数**:
```json
{
  "job_id": "job-uuid"
}
```

**响应**: 返回岗位分析结果

---

### 4. OCR识别岗位截图

**接口**: `POST /jobs/ocr`

**状态**: 🚧 MVP阶段暂未实现（返回501）

---

## 会话管理

### 1. 创建求职会话

**接口**: `POST /sessions/create`

**说明**: 关联岗位和简历，开始求职准备流程

**参数**:
```json
{
  "user_id": "user-123",
  "job_position_id": "job-uuid",
  "resume_id": "resume-uuid"
}
```

**响应示例**:
```json
{
  "success": true,
  "data": {
    "id": "session-uuid",
    "user_id": "user-123",
    "job_position_id": "job-uuid",
    "resume_id": "resume-uuid",
    "status": "active",
    "created_at": "2026-02-08T10:00:00"
  },
  "message": "Session created successfully"
}
```

---

### 2. 获取会话详情

**接口**: `GET /sessions/{session_id}`

**响应**: 包含岗位和简历的完整信息

---

### 3. 获取用户所有会话

**接口**: `GET /sessions/list?user_id={user_id}`

---

### 4. 归档会话

**接口**: `PUT /sessions/{session_id}/archive`

**说明**: 将会话状态改为archived

---

## 简历优化

### 1. 分析匹配度并生成优化建议

**接口**: `POST /optimize/analyze`

**参数**:
```json
{
  "session_id": "session-uuid"
}
```

**响应示例**:
```json
{
  "success": true,
  "data": {
    "id": "optimization-uuid",
    "session_id": "session-uuid",
    "optimization_content": {
      "match_score": 75,
      "strengths": ["技术栈匹配", "项目经验丰富"],
      "gaps": ["缺少某某技能"],
      "suggestions": [
        {
          "type": "技能补充",
          "content": "建议突出XXX技能",
          "priority": "high"
        }
      ]
    },
    "applied": false,
    "created_at": "2026-02-08T10:00:00"
  },
  "message": "Analysis completed successfully"
}
```

---

### 2. 获取优化建议

**接口**: `GET /optimize/suggestions?session_id={session_id}`

---

### 3. 标记建议为已采纳

**接口**: `POST /optimize/apply`

**参数**:
```json
{
  "optimization_id": "optimization-uuid"
}
```

---

## 面试准备

### 1. 生成面试准备文档

**接口**: `POST /interview/prepare`

**参数**:
```json
{
  "session_id": "session-uuid"
}
```

**响应示例**:
```json
{
  "success": true,
  "data": {
    "session_id": "session-uuid",
    "preparation_document": "# 面试准备文档\n\n## 自我介绍\n...\n\n## 项目介绍\n..."
  },
  "message": "Interview preparation document generated"
}
```

---

### 2. 配置面试轮次

**接口**: `POST /interview/config`

**参数**:
```json
{
  "session_id": "session-uuid",
  "total_rounds": 3,
  "rounds_config": [
    {
      "round": 1,
      "persona": "HR",
      "focus": "基本情况、沟通能力"
    },
    {
      "round": 2,
      "persona": "技术面试官",
      "focus": "技术能力、项目经验"
    },
    {
      "round": 3,
      "persona": "技术总监",
      "focus": "技术深度、架构思维"
    }
  ]
}
```

**说明**: 如果不提供`rounds_config`，系统会使用默认配置

---

### 3. 开始模拟面试

**接口**: `POST /interview/mock/start`

**参数**:
```json
{
  "session_id": "session-uuid",
  "round_number": 1
}
```

**响应示例**:
```json
{
  "success": true,
  "data": {
    "interview_id": "interview-uuid",
    "round_number": 1,
    "interviewer_persona": "HR",
    "opening_message": "你好，我是HR，今天由我来面试你。请先做一个简单的自我介绍吧。"
  },
  "message": "Mock interview started"
}
```

---

### 4. 面试对话

**接口**: `POST /interview/mock/chat`

**参数**:
```json
{
  "interview_id": "interview-uuid",
  "message": "您好，我叫张三，毕业于..."
}
```

**响应示例**:
```json
{
  "success": true,
  "data": {
    "interview_id": "interview-uuid",
    "ai_response": "很好，请详细介绍一下你最近的项目经验..."
  }
}
```

---

### 5. 结束模拟面试

**接口**: `POST /interview/mock/end`

**参数**:
```json
{
  "interview_id": "interview-uuid",
  "passed": true
}
```

**响应**: 返回面试评价

---

### 6. 获取面试历史

**接口**: `GET /interview/history/{session_id}`

**响应**: 返回该会话下所有面试记录

---

## 错误码

| 错误码 | 说明 |
|--------|------|
| 400 | 请求参数错误 |
| 404 | 资源不存在 |
| 500 | 服务器内部错误 |
| 501 | 功能未实现 |

---

## 使用流程示例

### 完整流程

```
1. 用户上传简历
   POST /resumes/parse

2. 用户创建目标岗位
   POST /jobs/create

3. 创建求职会话
   POST /sessions/create

4. 分析匹配度
   POST /optimize/analyze

5. 生成面试准备文档
   POST /interview/prepare

6. 配置面试轮次
   POST /interview/config

7. 开始模拟面试
   POST /interview/mock/start

8. 进行面试对话（多轮）
   POST /interview/mock/chat

9. 结束面试
   POST /interview/mock/end
```

---

## 注意事项

1. **MVP阶段简化**：
   - 暂无用户认证系统，直接传`user_id`
   - OCR功能未实现，使用文本粘贴替代
   - 文件上传仅支持基本格式

2. **数据持久化**：
   - 同一岗位下的所有数据会保存为成长档案
   - 不同岗位的会话独立存储

3. **AI调用**：
   - 所有AI分析功能依赖Claude API
   - 需要在`.env`中配置`CLAUDE_API_KEY`

---

**文档版本**: v0.1.0
**最后更新**: 2026-02-08
