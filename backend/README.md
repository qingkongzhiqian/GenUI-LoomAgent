# GenUI-LoomAgent Python 后端

## 快速开始

```bash
# 1. 创建虚拟环境
python -m venv venv
source venv/bin/activate   # macOS/Linux
# venv\Scripts\activate   # Windows

# 2. 安装依赖
pip install -r requirements.txt

# 3. 配置环境变量
cp .env.example .env
# 编辑 .env，填入 DASHSCOPE_API_KEY（阿里千问）或 OPENAI_API_KEY

# 4. 启动服务
python run.py
```

## 模型配置

### 阿里千问（推荐）
在 `.env` 中配置：
```
DASHSCOPE_API_KEY=sk-xxxxxxxx
DASHSCOPE_MODEL=qwen-plus
```
可选模型：`qwen-turbo`、`qwen-plus`、`qwen-max`、`qwen-long`  
获取 Key：https://dashscope.console.aliyun.com/

### OpenAI
```
OPENAI_API_KEY=sk-xxxxxxxx
OPENAI_MODEL=gpt-4o-mini
```

服务地址: http://localhost:8000  
API 文档: http://localhost:8000/docs

### API 端点

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /health | 健康检查 |
| POST | /api/chat | 普通聊天 |
| POST | /api/chat/stream | 流式聊天 |
| GET | /api/threads | 获取线程列表 |
| POST | /api/threads | 创建线程 |
| GET | /api/threads/{id} | 获取线程 |
| DELETE | /api/threads/{id} | 删除线程 |
