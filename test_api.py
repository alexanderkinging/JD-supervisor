#!/usr/bin/env python3
"""API功能测试脚本"""
import requests
import json
import time

BASE_URL = "http://localhost:5001/api/v1"
USER_ID = "test-user-001"

def print_section(title):
    print(f"\n{'='*60}")
    print(f"  {title}")
    print(f"{'='*60}\n")

def test_health():
    """测试健康检查"""
    print_section("1. 测试健康检查")
    response = requests.get("http://localhost:5001/health")
    print(f"Status: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2, ensure_ascii=False)}")
    return response.status_code == 200

def test_parse_resume():
    """测试简历解析"""
    print_section("2. 测试简历解析")
    data = {
        "user_id": USER_ID,
        "text": """
        张三
        联系方式：13800138000 | zhangsan@email.com

        工作经验：
        - 2019-2024：某互联网公司，高级前端工程师
          负责公司核心产品的前端架构设计和开发
          技术栈：React、TypeScript、Node.js

        项目经验：
        - 电商平台前端重构项目
          使用React+TypeScript重构整个前端系统
          性能提升50%，代码可维护性大幅提升

        技能：
        - 前端：React、Vue、TypeScript、Webpack
        - 后端：Node.js、Python
        - 其他：Git、Docker、CI/CD
        """
    }

    try:
        response = requests.post(f"{BASE_URL}/resumes/parse", json=data, timeout=30)
        print(f"Status: {response.status_code}")
        result = response.json()
        print(f"Response: {json.dumps(result, indent=2, ensure_ascii=False)}")

        if result.get('success'):
            return result['data']['id']
        return None
    except Exception as e:
        print(f"❌ Error: {e}")
        return None

def test_create_job():
    """测试创建岗位"""
    print_section("3. 测试创建岗位")
    data = {
        "user_id": USER_ID,
        "title": "高级前端工程师",
        "company": "某科技公司",
        "jd_text": """
        岗位职责：
        1. 负责公司核心产品的前端架构设计和开发
        2. 参与技术选型和技术方案评审
        3. 指导初级工程师，提升团队技术水平

        任职要求：
        1. 5年以上前端开发经验
        2. 精通React或Vue框架
        3. 熟悉TypeScript
        4. ��大型项目架构经验
        5. 良好的沟通能力和团队协作精神
        """
    }

    try:
        response = requests.post(f"{BASE_URL}/jobs/create", json=data, timeout=30)
        print(f"Status: {response.status_code}")
        result = response.json()
        print(f"Response: {json.dumps(result, indent=2, ensure_ascii=False)}")

        if result.get('success'):
            return result['data']['id']
        return None
    except Exception as e:
        print(f"❌ Error: {e}")
        return None

def test_create_session(resume_id, job_id):
    """测试创建会话"""
    print_section("4. 测试创建求职会话")
    data = {
        "user_id": USER_ID,
        "resume_id": resume_id,
        "job_position_id": job_id
    }

    try:
        response = requests.post(f"{BASE_URL}/sessions/create", json=data)
        print(f"Status: {response.status_code}")
        result = response.json()
        print(f"Response: {json.dumps(result, indent=2, ensure_ascii=False)}")

        if result.get('success'):
            return result['data']['id']
        return None
    except Exception as e:
        print(f"❌ Error: {e}")
        return None

def test_analyze_match(session_id):
    """测试匹配度分析"""
    print_section("5. 测试简历与岗位匹配度分析")
    data = {"session_id": session_id}

    try:
        response = requests.post(f"{BASE_URL}/optimize/analyze", json=data, timeout=60)
        print(f"Status: {response.status_code}")
        result = response.json()
        print(f"Response: {json.dumps(result, indent=2, ensure_ascii=False)}")
        return result.get('success', False)
    except Exception as e:
        print(f"❌ Error: {e}")
        return False

def main():
    """主测试流程"""
    print("\n" + "="*60)
    print("  JD-Supervisor API 功能测试")
    print("="*60)

    # 1. 健康检查
    if not test_health():
        print("\n❌ 健康检查失败，请确保服务器正在运行")
        return

    # 2. 解析简历
    resume_id = test_parse_resume()
    if not resume_id:
        print("\n❌ 简历解析失败")
        return
    print(f"\n✅ 简历ID: {resume_id}")

    # 3. 创建岗位
    job_id = test_create_job()
    if not job_id:
        print("\n❌ 岗位创建失败")
        return
    print(f"\n✅ 岗位ID: {job_id}")

    # 4. 创建会话
    session_id = test_create_session(resume_id, job_id)
    if not session_id:
        print("\n❌ 会话创建失败")
        return
    print(f"\n✅ 会话ID: {session_id}")

    # 5. 匹配度分析
    if test_analyze_match(session_id):
        print("\n✅ 匹配度分析成功")
    else:
        print("\n❌ 匹配度分析失败")

    print("\n" + "="*60)
    print("  测试完成！")
    print("="*60)
    print(f"\n📊 测试结果：")
    print(f"  • Resume ID: {resume_id}")
    print(f"  • Job ID: {job_id}")
    print(f"  • Session ID: {session_id}")
    print(f"\n🎯 下一步可以测试：")
    print(f"  • 面试准备文档生成")
    print(f"  • 模拟面试功能")
    print(f"  • 查看完整API文档: docs/API.md")

if __name__ == "__main__":
    main()
