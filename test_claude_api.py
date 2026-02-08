#!/usr/bin/env python3
"""测试Claude API直接调用"""
import anthropic

# 配置
API_KEY = "cr_c2311610546015460439985469536ad733e32df5bf793cb6ce876598e43fd0a5"
BASE_URL = "http://175.178.49.176:3000/api"
MODEL = "claude-3-5-sonnet-20241022"

# 创建客户端
client = anthropic.Anthropic(
    api_key=API_KEY,
    base_url=BASE_URL
)

# 测试简单调用
print("测试Claude API调用...")
try:
    response = client.messages.create(
        model=MODEL,
        max_tokens=1024,
        messages=[
            {"role": "user", "content": "你好，请用一句话介绍你自己。"}
        ]
    )
    print(f"\n✅ API调用成功！")
    print(f"Response: {response.content[0].text}")
except Exception as e:
    print(f"\n❌ API调用失败: {e}")
