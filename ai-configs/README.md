# AI Coding Agent Configs (Next.js App Router + Tailwind + Zustand)

Koleksi rules & custom agent untuk **Next.js (App Router), TypeScript, Tailwind CSS, dan Zustand** dengan fokus utama:
- **Reuse-First**: cek memory & source yang sudah ada sebelum membuat komponen/hook/store/util baru.
- **Clean Code**: disiplin Server vs Client Component, design tokens Tailwind, selector Zustand yang granular, dan strict TypeScript.
- **Multi-Repo Safe Memory**: `<project>` otomatis diambil dari `package.json` (`"name"`) atau nama folder root repo, sehingga aman dipakai global di semua repository tanpa memory saling bercampur.

---

## Struktur Folder

```text
ai-configs/
├── README.md
├── antigravity/
│   └── rules/
│       └── nextjs-frontend.md      # Global / per-repo rule untuk Antigravity
├── claude/
│   ├── agents/
│   │   └── nextjs-frontend.md      # Custom subagent (Option 2) untuk Claude Code
│   └── rules/
│       └── nextjs-frontend.md      # Always-on rule untuk Claude Code
└── codex/
    └── AGENTS.md                   # Global / per-repo instructions untuk OpenAI Codex
```

---

## Cara Pakai

### 1. Antigravity
- **Global (semua repo)**:
  ```bash
  mkdir -p ~/.gemini/config/rules
  cp ai-configs/antigravity/rules/nextjs-frontend.md ~/.gemini/config/rules/nextjs-frontend.md
  ```
- **Per-repo (khusus 1 project)**:
  ```bash
  mkdir -p .agents/rules
  cp ai-configs/antigravity/rules/nextjs-frontend.md .agents/rules/nextjs-frontend.md
  ```

### 2. Claude Code
- **Custom Agent — Global (semua repo)**:
  ```bash
  mkdir -p ~/.claude/agents
  cp ai-configs/claude/agents/nextjs-frontend.md ~/.claude/agents/nextjs-frontend.md
  ```
- **Always-On Rule — Global (semua repo)**:
  ```bash
  mkdir -p ~/.claude/rules
  cp ai-configs/claude/rules/nextjs-frontend.md ~/.claude/rules/nextjs-frontend.md
  ```
- **Per-repo**: ganti `~/.claude/` dengan `.claude/` di root repository.

### 3. OpenAI Codex
- **Global (semua repo)**:
  ```bash
  mkdir -p ~/.codex
  cp ai-configs/codex/AGENTS.md ~/.codex/AGENTS.md
  ```
- **Per-repo**:
  - Jika repo belum punya `AGENTS.md`, copy langsung ke root repo.
  - Jika repo Next.js 16+ sudah punya `AGENTS.md` dengan blok `<!-- BEGIN:nextjs-agent-rules -->`, **jangan timpa blok tersebut** — tambahkan isi `ai-configs/codex/AGENTS.md` di bawah `<!-- END:nextjs-agent-rules -->`.

---

## Catatan MCP Memory
- Semua konfigurasi menggunakan MCP tools: `memory_recall`, `memory_save`, dan (opsional) `self_rules_context`, `self_error_log`, `self_reflect`.
- Jika MCP server kamu belum menyediakan tools `self_*`, cukup hapus bagian **Self-Improvement** di file yang dipakai.
- Gunakan `ln -s` (symlink) sebagai pengganti `cp` jika ingin perubahan di folder `ai-configs/` otomatis tersinkron ke konfigurasi global.
