# Claude Code Build Prompt for EvalFoundry

Use this prompt inside Claude Code in VS Code.  
Claude must read and follow the **genai_eval_framework_updated.md** specification file already present in the workspace.

---

## Prompt

Claude, you are my full-stack engineer.

I have a specifications document called **genai_eval_framework_updated.md** in my workspace.  
Use that document as the single source of truth.

Your task is to **design and build the full EvalFoundry prototype** exactly as described in the specs document, using flat-file storage and the architecture outlined there.

### What you must do:

1. Read and understand the specs markdown file.
2. Propose the project structure for:
   - backend (FastAPI)
   - frontend (Next.js + Tailwind)
   - shared data folder
3. Scaffold the backend:
   - FastAPI app skeleton
   - FileStorage abstraction
   - CRUD for scenarios, configs, runs, metrics
   - Evaluation flow with stubbed LLM-judge functions
4. Scaffold the frontend:
   - Dashboard page
   - Runs list page
   - Run detail page
   - Scenarios list page
5. Implement everything incrementally and ask before major architectural decisions.

### Important:
- Do NOT rewrite or reinterpret the specs.
- Do NOT invent new features.
- All functionality must strictly match **genai_eval_framework_updated.md**.

Begin by proposing the project structure and wait for my approval.

---
