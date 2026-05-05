<div align="center">

```
 █████╗  ██████╗ ███████╗███╗   ██╗████████╗███╗   ███╗███████╗███████╗██╗  ██╗
██╔══██╗██╔════╝ ██╔════╝████╗  ██║╚══██╔══╝████╗ ████║██╔════╝██╔════╝██║  ██║
███████║██║  ███╗█████╗  ██╔██╗ ██║   ██║   ██╔████╔██║█████╗  ███████╗███████║
██╔══██║██║   ██║██╔══╝  ██║╚██╗██║   ██║   ██║╚██╔╝██║██╔══╝  ╚════██║██╔══██║
██║  ██║╚██████╔╝███████╗██║ ╚████║   ██║   ██║ ╚═╝ ██║███████╗███████║██║  ██║
╚═╝  ╚═╝ ╚═════╝ ╚══════╝╚═╝  ╚═══╝  ╚═╝   ╚═╝     ╚═╝╚══════╝╚══════╝╚═╝  ╚═╝
```

### **Multi-Agent AI Orchestration — Powered by Free-Tier Providers**

[![FastAPI](https://img.shields.io/badge/FastAPI-0.104-009688?style=flat-square&logo=fastapi)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?style=flat-square&logo=react)](https://react.dev)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-3.4-06B6D4?style=flat-square&logo=tailwindcss)](https://tailwindcss.com)
[![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=flat-square&logo=python)](https://python.org)
[![License](https://img.shields.io/badge/License-MIT-purple?style=flat-square)](LICENSE)

> A cyberpunk command center where AI agents collaborate, route, and synthesize intelligence — entirely on free-tier APIs.

</div>

---

## What Is AgentMesh?

AgentMesh decomposes complex prompts into subtasks, routes each one to the **best available free AI provider**, runs specialist agents in parallel, runs a critic review, then synthesizes a single polished response — all visualized in real time on a neon-lit agent network graph.

No single point of failure. No API bill. Just intelligence at scale.

---

## Live Architecture

```
                         YOUR PROMPT
                              │
                    ┌─────────▼─────────┐
                    │   ROUTER AGENT    │  ← classifies task type
                    │    (Gemini)       │  ← creates subtask plan
                    └─────────┬─────────┘
                              │
          ┌───────────────────┼───────────────────┐
          │                   │                   │
 ┌────────▼───────┐  ┌────────▼───────┐  ┌────────▼───────┐
 │ RESEARCH AGENT │  │  CODING AGENT  │  │ REASONING AGENT│
 │   (Gemini)     │  │ (OpenRouter)   │  │   (Gemini)     │
 └────────┬───────┘  └────────┬───────┘  └────────┬───────┘
          │                   │                   │
          └───────────────────┼───────────────────┘
                              │
                    ┌─────────▼─────────┐
                    │   WRITER AGENT    │  ← drafts the report
                    │    (Gemini)       │
                    └─────────┬─────────┘
                              │
                    ┌─────────▼─────────┐
                    │   CRITIC AGENT    │  ← quality review
                    │     (Groq)        │
                    └─────────┬─────────┘
                              │
                    ┌─────────▼─────────┐
                    │ SYNTHESIZER AGENT │  ← merges everything
                    │    (Gemini)       │
                    └─────────┬─────────┘
                              │
                        FINAL OUTPUT
```

---

## Agent Roles

| Agent | Job | Provider |
|-------|-----|----------|
| **Router** | Classify task + build subtask plan | Gemini |
| **Research** | Gather information, explain concepts | Gemini |
| **Coding** | Write and explain code | OpenRouter |
| **Reasoning** | Analysis, comparison, evaluation | Gemini |
| **Writer** | Drafts, reports, documentation | Gemini |
| **Critic** | Quality review of all outputs | Groq |
| **Synthesizer** | Merge all outputs → final answer | Gemini |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, Tailwind CSS, Framer Motion, Vite |
| **Backend** | FastAPI, SQLAlchemy, SSE streaming |
| **AI Providers** | Gemini, Groq, OpenRouter, Hugging Face, Ollama |
| **Database** | SQLite (async via aiosqlite) |
| **Animations** | Framer Motion + custom SVG pulse effects |

---

## Screenshots

> Screenshots coming soon — run the project and add them here!

| View | Description |
|------|-------------|
| `docs/screenshots/dashboard.png` | Main cyberpunk dashboard |
| `docs/screenshots/network-running.png` | Agent network animating live |
| `docs/screenshots/final-output.png` | Synthesized output view |
| `docs/screenshots/task-history.png` | Task history panel |

---

## Quick Start

### 1. Clone the repo

```bash
git clone https://github.com/TarunikkaS/agentmesh.git
cd agentmesh
```

### 2. Get your free API keys

| Provider | Get Key | Used For |
|----------|---------|---------|
| **Gemini** | [aistudio.google.com](https://aistudio.google.com/) | Router, Research, Reasoning, Writer, Synthesizer |
| **Groq** | [console.groq.com](https://console.groq.com/) | Critic Agent, fast inference |
| **OpenRouter** | [openrouter.ai](https://openrouter.ai/) | Coding Agent, fallback |
| **Hugging Face** | [huggingface.co/settings/tokens](https://huggingface.co/settings/tokens) | Open-source fallback |
| **Ollama** | [ollama.com](https://ollama.com/) | Fully local fallback (no key needed) |

> The app gracefully skips any provider whose key is missing — **at minimum, just set `GEMINI_API_KEY`**.

### 3. Set up the backend

```bash
cd backend

# Create a virtual environment
python -m venv venv
source venv/bin/activate        # macOS/Linux
# venv\Scripts\activate         # Windows

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env and add your API keys

# Start the server
uvicorn app.main:app --reload
```

Backend live at → `http://localhost:8000`  
Swagger docs → `http://localhost:8000/docs`

### 4. Set up the frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend live at → `http://localhost:5173`

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Backend status + provider availability |
| `POST` | `/api/tasks/run` | Submit a task (returns `task_id` immediately) |
| `GET` | `/api/tasks/{id}/stream` | SSE stream of real-time agent events |
| `GET` | `/api/tasks` | List all previous tasks |
| `GET` | `/api/tasks/{id}` | Full task details with agent logs |
| `GET` | `/api/providers/status` | Provider availability check |

---

## Example Prompts

```
Research multi-agent AI systems, explain the architecture, and generate a project plan.
```
```
Create a Python dashboard for sales analytics and write a short technical explanation.
```
```
Compare three approaches for building a multi-agent orchestration platform.
```
```
Debug this API design, suggest improvements, and write cleaner backend architecture.
```

---

## Local Ollama Setup (optional)

Run agents entirely offline with no API keys:

```bash
# Install Ollama
curl -fsSL https://ollama.com/install.sh | sh

# Pull a model
ollama pull llama3.2         # general purpose
ollama pull qwen2.5-coder    # coding agent

# Verify
curl http://localhost:11434/api/tags
```

Add to `backend/.env`:
```env
OLLAMA_BASE_URL=http://localhost:11434
```

---

## Environment Variables

```env
GEMINI_API_KEY=your_gemini_key_here
GROQ_API_KEY=your_groq_key_here
OPENROUTER_API_KEY=your_openrouter_key_here
HF_TOKEN=your_huggingface_token_here
OLLAMA_BASE_URL=http://localhost:11434
DATABASE_URL=sqlite:///./agentmesh.db
FRONTEND_ORIGIN=http://localhost:5173
```

---

## Adding a New Provider

1. Create `backend/app/models/providers/your_provider.py` extending `BaseProvider`
2. Implement the async `generate()` method
3. Register it in `backend/app/services/provider_router.py`
4. Add health check in `backend/app/services/provider_status.py`

The architecture is provider-agnostic — OpenAI and Claude adapters can be dropped in without changing any agent code.

---

## Roadmap

- [ ] Parallel agent execution (research + coding simultaneously)
- [ ] WebSocket support for lower-latency streaming
- [ ] User authentication + multi-tenant task isolation
- [ ] Plugin system for custom agents
- [ ] Agent memory + cross-task context retention
- [ ] Token usage analytics and cost tracking
- [ ] Claude and GPT-4 adapter plugins (paid tier)
- [ ] Exportable workflow templates
- [ ] Agent performance benchmarking

---

<img width="1294" height="834" alt="image" src="https://github.com/user-attachments/assets/59e9850d-e553-4989-bc28-cbeb7f7ff46f" />
<img width="231" height="532" alt="image" src="https://github.com/user-attachments/assets/e024675b-1263-4c77-a3a7-9e9de847ff3e" />
<img width="1398" height="763" alt="image" src="https://github.com/user-attachments/assets/ceecdcf5-c55f-4a36-b82f-81e6d84486a0" />
<img width="1192" height="483" alt="image" src="https://github.com/user-attachments/assets/56ec1c96-d75e-478a-b9ee-f1c9390e94cd" />




## Troubleshooting

**"No providers available" error**
→ Check that at least one API key is set in `backend/.env`

**Backend won't start**
→ Ensure Python 3.10+ is installed and your venv is activated

**Frontend can't connect to backend**
→ Confirm backend is running on port 8000, check `vite.config.js` proxy

**Ollama not detected**
→ Run `ollama serve` and verify with `curl http://localhost:11434/api/tags`

**Rate limit errors**
→ Most free-tier APIs have per-minute limits — wait 60s and retry, or add more provider keys

---

<div align="center">

Built with FastAPI · React · Tailwind CSS · Framer Motion · Gemini · Groq · OpenRouter

*Multi-agent AI for everyone — no budget required.*

</div>
