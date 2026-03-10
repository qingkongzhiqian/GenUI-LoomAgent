<div align="center">

<img src=".github/assets/logo.png" alt="LOOM Logo" width="120" />

# GenUI-LoomAgent

**AI 不仅决定说什么，还决定怎么展示。**

一个开源的 Generative UI Agent 框架 —— AI 不仅返回文本，还自主决策渲染哪些 UI 组件。

通过 YAML 配置即可接入任意 REST API 服务，无需修改后端代码。

[![AG-UI Compatible](https://img.shields.io/badge/AG--UI-Compatible-00C896?style=flat-square&logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0id2hpdGUiIGQ9Ik0xMiAyTDIgN2wxMCA1IDEwLTV6TTIgMTdsIDEwIDUgMTAtNS01LTIuNUwxMiAxN2wtNSAyLjV6Ii8+PC9zdmc+)](https://ag-ui.com)
[![License: Apache 2.0](https://img.shields.io/badge/License-Apache%202.0-blue.svg?style=flat-square)](LICENSE)
[![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=flat-square&logo=python&logoColor=white)](https://python.org)
[![Next.js](https://img.shields.io/badge/Next.js-15-000000?style=flat-square&logo=next.js)](https://nextjs.org)

[English](README.md) · **[中文](README.zh-CN.md)**

<img src=".github/assets/demo.gif" alt="GenUI-LoomAgent Demo" width="700" />

[快速开始](#-快速开始) · [架构](#-架构) · [AG-UI 协议](#-ag-ui-协议) · [添加服务](#-添加服务) · [参与贡献](CONTRIBUTING.md)

</div>

---

## LOOM 是什么？

LOOM 是一个 **Generative UI (GenUI) Agent** 框架。传统 AI 应用只返回文字，LOOM 的 AI 后端不仅生成文本回复，还**自主决定应该渲染哪些 UI 组件**来呈现信息——商品列表、对比表格、数据图表、优惠卡片等，全部由 AI 实时编排。

```
用户: "明天北京的天气怎么样？"

传统 AI  →  一段文字描述天气
LOOM AI  →  简短文字 + WeatherCard（温度/湿度/风速）+ Graph（未来 7 天趋势）

用户: "帮我查一下北京到上海的高铁"

传统 AI  →  一段文字列出车次
LOOM AI  →  文字摘要 + TripCard（车次/时间/价格）+ DataList（可选车次列表）
```

### 核心特性

| 特性 | 说明 |
|------|------|
| **GenUI 动态渲染** | AI 后端返回 `{ name, props }` 指令，前端动态渲染预置组件 |
| **声明式服务接入** | 通过 YAML 配置 REST API 服务，5 行配置接入一个新数据源 |
| **多意图并行处理** | 一句话包含多个需求时，自动拆分为子任务并行处理 |
| **情感记忆系统** | 时间感知 + 行为信号 + 用户记忆提取，AI 记住你的偏好 |
| **叙事流 (Narrative)** | 不只是"文字 + 卡片"拼接，而是有情绪和节奏的故事化信息流 |
| **流式 SSE** | 实时流式响应，支持中断和重试 |
| **AG-UI 协议** | 兼容 [AG-UI](https://ag-ui.com) 标准协议，可对接 CopilotKit 等第三方前端 |
| **移动端就绪** | Capacitor 打包 iOS，移动优先的 UI 设计 |

### 技术栈

| 层级 | 技术 |
|------|------|
| 前端 | Next.js 15 · React 19 · TypeScript · Tailwind CSS v4 |
| 后端 | Python · FastAPI · LangGraph |
| 模型网关 | [LiteLLM](https://github.com/BerriAI/litellm) —— 统一接口，支持**任意**大模型厂商 |
| 协议 | [AG-UI](https://ag-ui.com)（Agent-User Interaction Protocol） |
| 数据库 | MongoDB |
| 移动端 | Capacitor (iOS) |
| 测试 | Vitest · React Testing Library · Pytest |

### 支持的大模型

基于 [LiteLLM](https://github.com/BerriAI/litellm)，LOOM 开箱支持**任意**大模型厂商。只需在 `.env` 中设置 `LLM_MODEL` 和 `LLM_API_KEY`：

| 厂商 | `LLM_MODEL` 示例 | 备注 |
|------|-------------------|------|
| [OpenRouter](https://openrouter.ai/) | `openrouter/google/gemini-2.5-pro` | 一个 API Key 访问 200+ 模型 |
| OpenAI | `openai/gpt-4o` | |
| Anthropic | `anthropic/claude-sonnet-4-20250514` | |
| Google | `gemini/gemini-2.5-pro` | |
| 通义千问 (DashScope) | `dashscope/qwen3.5-plus` | 国内用户推荐 |
| DeepSeek | `deepseek/deepseek-chat` | |
| 任意 OpenAI 兼容接口 | 配合 `LLM_BASE_URL` 使用 | 支持任何兼容 OpenAI API 格式的服务 |

还可以单独设置 `LLM_FAST_MODEL`，用更轻量的模型处理意图识别、记忆提取等任务，降低成本。

### 搜索服务

LOOM 通过 YAML 配置接入联网搜索：

| 服务 | 推荐场景 | 环境变量 |
|------|----------|----------|
| [智谱 AI 联网搜索](https://open.bigmodel.cn/) | **中文搜索** —— 中文查询效果更好 | `ZHIPU_API_KEY` |
| [Tavily](https://tavily.com/) | **英文/国际搜索** —— 深度搜索，自动提取内容 | `TAVILY_API_KEY` |

两者可以同时启用 —— AI 会根据查询语言和上下文自动选择最合适的搜索服务。

---

## 🚀 快速开始

### 方式一：Docker（推荐）

```bash
git clone https://github.com/qingkongzhiqian/GenUI-LoomAgent.git
cd GenUI-LoomAgent

cp backend/.env.example backend/.env
# 编辑 backend/.env —— 填入你的大模型 API Key

docker compose up
```

打开 http://localhost:3000 —— 前端、后端、MongoDB 全部就绪。

### 方式二：手动启动

#### 环境要求

- Node.js 20+
- Python 3.10+
- MongoDB（本地或云服务）

#### 1. 前端

```bash
cd frontend
npm install
cp example.env.local .env.local
npm run dev
```

打开 http://localhost:3000

#### 2. 后端

```bash
cd backend
pip install -r requirements.txt
cp .env.example .env
# 编辑 .env —— 填入大模型 API Key（DashScope 或 OpenAI）

python run.py
```

后端运行在 http://localhost:8000

### 配置说明

**前端** (`frontend/.env.local`)：

| 变量 | 说明 |
|------|------|
| `BACKEND_URL` | 后端地址（SSR 代理用） |
| `NEXT_PUBLIC_BACKEND_URL` | 客户端直连地址（Capacitor 用） |

**后端** (`backend/.env`)：

| 变量 | 说明 |
|------|------|
| `LLM_MODEL` | 模型标识（如 `openrouter/google/gemini-2.5-pro`、`dashscope/qwen3.5-plus`） |
| `LLM_API_KEY` | 大模型厂商的 API Key |
| `LLM_BASE_URL` | 自定义接口地址（可选，用于 OpenAI 兼容接口） |
| `LLM_FAST_MODEL` | 轻量模型，用于快速任务（可选，默认同 `LLM_MODEL`） |
| `MONGODB_URI` | MongoDB 连接字符串 |
| `JWT_SECRET` | JWT 签名密钥 |
| `TAVILY_API_KEY` | Tavily 搜索 API Key（可选） |
| `ZHIPU_API_KEY` | 智谱 AI 搜索 API Key（可选） |

生成 JWT 密钥：`python -c "import secrets; print(secrets.token_urlsafe(32))"`

### 部署

**前端 → Vercel**（一键部署）：

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/qingkongzhiqian/GenUI-LoomAgent&env=BACKEND_URL&envDescription=Your%20backend%20API%20URL)

在 Vercel 环境变量中设置 `BACKEND_URL` 为后端公网地址，**Root Directory** 设为 `frontend`。

**后端 → 任意 Python 主机**（Railway、Render、fly.io 等）：

```bash
cd backend
pip install -r requirements.txt
python run.py
```

---


### LangGraph 节点

| 节点 | 职责 |
|------|------|
| **Initializer（初始化器）** | 并行加载聊天历史、用户记忆、环境上下文、情感上下文 |
| **Planner（规划器）** | 意图识别与任务分解 —— 将复杂请求拆分为有依赖关系的执行计划 |
| **Executor（执行器）** | 执行计划步骤 —— 无依赖步骤并行执行，有依赖步骤等待前置完成 |
| **Evaluator（评估器）** | 条件路由 —— 还有可执行步骤则回到执行器，否则进入合成器（最多 5 轮） |
| **Synthesizer（合成器）** | 生成最终文本回复 + GenUI 组件指令，发送 AG-UI 事件流 |

### 数据流

```
用户输入
  → 初始化器（加载历史、记忆、情感上下文）
  → 规划器（意图识别 + 任务分解）
  → 执行器（并行执行子任务）
    ├─ 聊天意图 → 标记完成
    └─ 服务意图 → REST API 调用
  → 评估器（检查完成度，循环或继续）
  → 合成器（提炼结果 → 生成文本 + 组件）
  → AG-UI 事件流 → 前端
    ├─ TEXT_MESSAGE_CHUNK（流式文本）
    ├─ TOOL_CALL_START / ARGS / END / RESULT（服务调用）
    ├─ CUSTOM genui:components（{ name, props }）
    ├─ CUSTOM genui:narrative（情绪、洞察、建议操作）
    └─ CUSTOM genui:sources（引用链接）
  → 组件注册表 → 动态 UI 渲染
```

### GenUI 组件

AI 可以动态渲染以下已注册组件：

| 组件 | 用途 |
|------|------|
| **DataList** | 列表、要点、资源集合 |
| **DetailPanel** | 知识卡片、实体详情 |
| **DataTable** | 对比、排名、参数表 |
| **Graph** | 柱状图 / 折线图 / 饼图 |
| **TripCard** | 行程与交通信息 |
| **WeatherCard** | 天气预报 |
| **MetricCard** | KPI 与数值指标 |
| **StepCard** | 步骤流程 |
| **QuoteCard** | 引用、定义、事实 |
| **POIList** | 地点与兴趣点 |
| **LinkPreview** | 链接预览 |
| **ClarifyCard** | 澄清问题 |

---

## 🔌 AG-UI 协议

GenUI-LoomAgent 兼容 [AG-UI（Agent-User Interaction Protocol）](https://ag-ui.com)—— 一个开源的标准化协议，定义 AI Agent 如何与前端应用实时交互。

### 为什么兼容 AG-UI？

AG-UI 与 MCP、A2A 互补，形成完整的 Agent 协议栈：

| 协议 | 作用 |
|------|------|
| **MCP** | 给 Agent 提供工具能力 |
| **A2A** | Agent 之间互相通信 |
| **AG-UI** | Agent 接入用户界面（本项目兼容） |

### 事件流

后端通过 SSE 流发送标准 AG-UI 事件：

```
RUN_STARTED → STEP_STARTED → ACTIVITY_SNAPSHOT（执行计划）
→ TOOL_CALL_START → TOOL_CALL_ARGS → TOOL_CALL_END → TOOL_CALL_RESULT
→ TEXT_MESSAGE_CHUNK → CUSTOM("genui:components")
→ CUSTOM("genui:narrative") → RUN_FINISHED
```

### GenUI 扩展事件

在 AG-UI 标准之上，本项目通过 `CUSTOM` 事件传递 GenUI 特有的能力：

| 事件名 | 用途 |
|--------|------|
| `genui:components` | AI 动态生成的 UI 组件列表（`[{ name, props }]`） |
| `genui:narrative` | 叙事流数据（情绪、洞察、建议操作） |
| `genui:clarify` | 需要用户澄清时的反问 |
| `genui:sources` | 引用链接与数据来源 |

### 第三方对接

任何兼容 AG-UI 的前端客户端（如 [CopilotKit](https://copilotkit.ai/)、`@ag-ui/client`）都可以直接对接本项目后端：

```typescript
import { HttpAgent } from "@ag-ui/client";

const agent = new HttpAgent({
  url: "http://localhost:8000/api/chat/stream",
});

const result = await agent.runAgent({
  messages: [{ id: "1", role: "user", content: "北京天气怎么样？" }],
});
```

---

## 🔧 添加服务

服务通过 `backend/services.yaml` 声明式配置，无需修改后端代码。

### REST API 示例

```yaml
services:
  - id: "my-search"
    type: "rest"
    name: "My Search API"
    description: "Search products from my backend"
    endpoint: "https://api.example.com/search"
    method: "POST"
    headers:
      Authorization: "Bearer ${MY_API_KEY}"
    parameters_schema:
      type: "object"
      properties:
        query:
          type: "string"
          description: "Search keyword"
      required: ["query"]
    ui_hint:
      component: "ProductList"
      formatter: "format_products"
```

### 配置字段

| 字段 | 说明 |
|------|------|
| `id` | 服务唯一标识 |
| `description` | AI 根据此描述决定何时调用该服务——需具体明确 |
| `parameters_schema` | JSON Schema 格式——AI 根据此定义从用户输入中提取参数 |
| `requires_env` | 可选——所列环境变量全部存在时才启用该服务 |
| `payload_defaults` | 可选——每次请求自动包含的默认字段 |
| `timeout` | 可选——请求超时（秒） |

详见 `services.example.yaml` 获取更多示例。

---

## 📁 项目结构

```
GenUI-LoomAgent/
├── frontend/                       # Next.js 前端
│   └── src/
│       ├── app/chat/               # 聊天页面
│       ├── components/
│       │   ├── custom-chat/        # 组件注册表 & 渲染器
│       │   ├── charts/             # 图表组件（Recharts）
│       │   └── primitives/         # GenUI 组件（DataList、TripCard 等）
│       ├── hooks/                  # useCustomChat 等自定义 Hook
│       ├── contexts/               # Auth、语言上下文
│       ├── i18n/                   # 国际化（中/英）
│       ├── lib/                    # API 客户端、工具函数
│       └── types/                  # 共享 TypeScript 类型
│
├── backend/                        # FastAPI + LangGraph 后端
│   └── app/
│       ├── agent/
│       │   ├── nodes/              # LangGraph 节点（initializer → planner → executor → evaluator → synthesizer）
│       │   ├── services/           # 服务注册表、REST 适配器
│       │   ├── memory/             # 用户记忆提取与存储
│       │   ├── emotional/          # 情感上下文构建
│       │   └── prompts/            # LLM 提示词模板
│       ├── auth/                   # JWT 认证
│       ├── crud/                   # MongoDB 操作
│       └── models/                 # 数据模型
│
├── .github/                        # CI/CD、Issue 模板、资源文件
├── docker-compose.yml              # 一键启动全栈
├── CONTRIBUTING.md
├── CHANGELOG.md
└── LICENSE                         # Apache 2.0
```

---

## 📜 常用命令

```bash
# 前端（在 frontend/ 目录下）
npm run dev              # 开发服务器
npm run build            # 生产构建
npm run start            # 生产服务器
npm run lint             # ESLint 检查
npm run typecheck        # TypeScript 类型检查
npm test                 # 运行测试（Vitest）
npm run analyze          # 包体积分析

# 后端（在 backend/ 目录下）
python run.py            # 启动服务器
```

---

## 🤝 参与贡献

欢迎贡献代码！详见 [CONTRIBUTING.md](CONTRIBUTING.md)：

- 添加新的 GenUI 组件
- 添加新的 REST API 服务
- 改进 Agent 工作流

---

## 📄 许可证

[Apache 2.0](LICENSE)
