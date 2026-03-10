# Contributing to GenUI-LoomAgent

Thanks for your interest in LOOM! Whether it's fixing a bug, adding a new UI component, or improving docs — all contributions are welcome.

## Getting Started

### 1. Fork & Clone

```bash
git clone https://github.com/<your-username>/GenUI-LoomAgent.git
cd GenUI-LoomAgent
```

### 2. Development Setup

**Frontend**

```bash
cd frontend
npm install
cp example.env.local .env.local
npm run dev          # http://localhost:3000
```

**Backend**

```bash
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# Edit .env — fill in your LLM API key
python run.py        # http://localhost:8000
```

### 3. Verify Your Setup

```bash
# Frontend
cd frontend
npm run lint         # ESLint
npm run typecheck    # TypeScript type check
npm test             # Vitest

# Backend
cd backend
pytest
```

---

## Common Contributions

### Adding a New GenUI Component

GenUI components are UI cards that the AI can dynamically render (e.g. weather cards, data lists, trip cards).

**Step ① Create the component** — `frontend/src/components/primitives/my-card.tsx`

```tsx
export interface MyCardProps {
  title: string;
  items: { id: string; label: string }[];
}

export function MyCard({ title, items }: MyCardProps) {
  return (
    <div className="rounded-[20px] border border-gray-100 p-5">
      <h3 className="text-sm font-medium text-neutral-800">{title}</h3>
      {/* Your component content */}
    </div>
  );
}
```

**Step ② Export types** — `frontend/src/components/primitives/index.ts`

```ts
export { MyCard, type MyCardProps } from "./my-card";
```

**Step ③ Register in the renderer** — `frontend/src/components/custom-chat/component-renderer.tsx`

Three changes needed:

```tsx
// 1) Add dynamic import
const MyCard = dynamic(() => import("@/components/primitives/my-card").then(m => m.MyCard));

// 2) Add props validation rules
const REQUIRED_PROPS: Record<string, FieldCheck[]> = {
  // ...existing components
  MyCard: [{ key: "title", type: "string" }, { key: "items", type: "array" }],
};

// 3) Add to REGISTRY
const REGISTRY: Record<string, ComponentRegistration> = {
  // ...existing components
  MyCard: reg(MyCard),
};
```

**Design guidelines:**
- Border radius: `rounded-[20px]`
- Border: `border border-gray-100`
- Typography: title `text-sm font-medium text-neutral-800`, body `text-[13px] text-neutral-600`
- Use `useT()` hook for i18n support
- No external UI libraries — Tailwind CSS only

---

### Adding a New REST API Service

External APIs are configured via YAML — no backend code changes needed.

**Add an entry to `backend/services.yaml`:**

```yaml
services:
  - id: "my-service"
    type: "rest"
    name: "Service Name"
    description: "One-line description of what this API does — the AI uses this to decide when to call it"
    endpoint: "https://api.example.com/v1/query"
    method: "POST"
    headers:
      Authorization: "Bearer ${MY_API_KEY}"
      Content-Type: "application/json"
    parameters_schema:
      type: "object"
      properties:
        query:
          type: "string"
          description: "Search keyword"
      required: ["query"]
```

Key fields:

| Field | Purpose |
|-------|---------|
| `description` | The AI reads this to decide whether to invoke the service. Be specific about use cases. |
| `parameters_schema` | JSON Schema format. The AI extracts parameters from user input based on this. |
| `requires_env` | Optional. Service is only enabled when all listed env vars exist. |
| `payload_defaults` | Optional. Default fields automatically included in every request. |

See `services.example.yaml` for complete examples.

---

### Improving the Agent Workflow

The backend Agent is built on LangGraph. Core nodes live in `backend/app/agent/nodes/`:

| Node | File | Responsibility |
|------|------|----------------|
| Initializer | `initializer.py` | Initialize state, load context |
| Planner | `planner.py` | Intent recognition, task decomposition |
| Executor | `executor.py` | Call external services |
| Synthesizer | `synthesizer.py` | Generate final response + GenUI components |
| Evaluator | `evaluator.py` | Quality evaluation |

Prompt templates are in `backend/app/agent/prompts/` — modifying AI behavior usually starts there.

---

## Submitting a PR

### Branch Naming

```
feat/add-stock-card
fix/chat-scroll-issue
docs/update-readme
refactor/simplify-registry
```

### Commit Messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add StockCard component
fix: fix chat page scroll position on mobile
docs: add service configuration examples
refactor: simplify component registry logic
```

### PR Checklist

Before submitting, make sure:

- [ ] `npm run lint` passes
- [ ] `npm run typecheck` passes
- [ ] `npm test` passes
- [ ] New features include tests
- [ ] Documentation updated if needed

---

## Reporting Bugs

Use the [Bug Report](https://github.com/qingkongzhiqian/GenUI-LoomAgent/issues/new?template=bug_report.yml) template. Include:

- Bug description
- Steps to reproduce
- Expected behavior
- Environment info (browser, OS, Node/Python version)

## Feature Requests

Use the [Feature Request](https://github.com/qingkongzhiqian/GenUI-LoomAgent/issues/new?template=feature_request.yml) template.

---

## Project Structure Quick Reference

```
frontend/src/
├── components/
│   ├── primitives/          ← GenUI components live here
│   ├── custom-chat/         ← Component registry & renderer
│   └── charts/              ← Chart components
├── hooks/                   ← Custom hooks
├── lib/                     ← Utilities, API client
├── i18n/                    ← Internationalization (zh/en)
└── types/                   ← Shared TypeScript types

backend/app/
├── agent/
│   ├── nodes/               ← LangGraph nodes
│   ├── prompts/             ← Prompt templates
│   ├── services/            ← Service registry & execution
│   ├── memory/              ← Memory system
│   └── emotional/           ← Emotional context
├── crud/                    ← Database operations
└── models/                  ← Data models
```

---

Thanks for contributing!
