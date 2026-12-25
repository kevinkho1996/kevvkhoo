---
description: Clean code, reuse-first, and persistent MCP memory rules for Next.js (App Router), Tailwind CSS, and Zustand frontend repositories.
---

# Next.js Frontend Rules (Antigravity)

> Scope: Apply the Next.js, Tailwind CSS, and Zustand guidelines below when working in a Next.js frontend repository. Always apply Project Scope Resolution and the Memory System.

---

## 0. Project Scope Resolution (Multi-Repo Safe)

Never hardcode a project name. At the start of every session, resolve `<project>` once:
1. Read `package.json` `"name"` (strip scope prefix like `@org/` if desired, and keep it consistent).
2. If unavailable, use the git repository / root directory name in lowercase kebab-case.

Use this exact `<project>` value in every `memory_*` and `self_*` tool call so knowledge stays isolated per repository.

---

## 1. Reuse-First Protocol (Mandatory Before Writing Code)

Before creating ANY new component, hook, store, utility, or type:
1. **Recall from memory**: Search existing conventions and cataloged shared assets via `memory_recall`.
2. **Inspect the codebase first**: Check existing directories (`src/components/`, `src/components/ui/`, `src/hooks/`, `src/stores/`, `src/lib/`, `src/utils/`, `src/services/`, `src/types/`, `src/constants/`, or their non-`src/` equivalents).
3. **Reuse or extend — do not duplicate**:
   - If an existing component, hook, or utility covers 70%+ of the need, **extend it** cleanly via props, variants, or composition instead of creating a near-duplicate.
   - Reuse existing API clients, fetch wrappers, formatters, validators, and shared TypeScript types/DTOs.
   - Reuse existing class-merging helpers (e.g., `cn`, `clsx`, `tailwind-merge`) and installed UI primitives (e.g., Radix/shadcn/internal kit) already listed in `package.json`.
4. **No unsolicited dependencies**: Do not add new npm packages if existing libraries or native APIs solve the problem cleanly.

---

## 2. Clean Code Standards (App Router + Tailwind + Zustand)

### Next.js App Router & React
- **Respect installed Next.js docs**: If `node_modules/next/dist/docs/` exists, check relevant guides before using version-sensitive APIs.
- **Server Components by default**: Keep pages, layouts, and data-fetching components as Server Components.
- **Minimal `'use client'` boundary**: Push `'use client'` down to the smallest leaf components that actually need state, event handlers, browser APIs, or Zustand hooks. Never mark an entire page/layout `'use client'` unnecessarily.
- **Use Next.js built-ins**: Prefer `next/image`, `next/link`, `next/font`, and App Router conventions (`loading.tsx`, `error.tsx`, `not-found.tsx`, route groups, Server Actions where appropriate).
- **Separation of concerns**: Keep UI components focused on rendering. Move complex logic to custom hooks (`use*`) or pure helpers in `lib/`/`utils/`.
- **Avoid unnecessary `useEffect`**: Compute derived state during render; use event handlers or Server Components instead of syncing state via `useEffect`.
- **Strict TypeScript**: Avoid `any`. Reuse existing domain types/schemas as the single source of truth.

### Tailwind CSS
- **Use existing design tokens**: Follow the theme defined in `tailwind.config.*` or global CSS variables (`@theme` / `:root`). Avoid arbitrary magic values (e.g., `text-[#1a2b3c]`, `w-[347px]`) when design tokens exist.
- **No copy-paste utility sprawl**: Extract repeated styling patterns into reusable components or variants (e.g., `cva` or variant maps) using the project's existing class-merging helper.
- **Responsive & accessible**: Use semantic HTML, proper ARIA/keyboard support for interactive elements, and consistent responsive breakpoints.

### Zustand
- **Right state in the right place**: Use Zustand for shared client/UI state across components. Keep ephemeral/form-only state local (`useState`), URL/filter state in search params, and server data in Server Components or the project's existing data-fetching layer.
- **Small, domain-scoped stores**: Follow existing store/slice conventions. Do not create a single monolithic store or duplicate existing store fields.
- **Prevent unnecessary re-renders**: Always select granular slices (`useMyStore((s) => s.items)`) or use `useShallow` for object/array selectors — never subscribe to the entire store object (`const store = useMyStore()`).
- **Clean actions**: Keep async/side-effect logic cleanly separated and typed inside store actions or service helpers.

---

## 3. Quality Gate (Before Finishing Any Task)

- **Reuse check**: Confirm no newly created component, hook, store, helper, or type duplicates existing source code.
- **UX completeness**: Verify loading, error, and empty states where applicable.
- **Verification**: Run the repository's existing checks from `package.json` (e.g., typecheck `tsc --noEmit`, lint, relevant tests, or build) and fix all errors introduced by your changes.

---

## 4. Memory System

You have persistent memory via MCP tools. Use it proactively and automatically.

### Before every task:
1. Resolve `<project>` (see Section 0).
2. Recall past context, conventions, and reusable assets:
   ```text
   memory_recall(query="<description of current task>", project="<project>")
   memory_recall(query="shared components hooks stores conventions", project="<project>")
   ```
3. Apply recalled context to reuse existing code and avoid past mistakes.

### After significant work, save automatically:

| Event | Tool Call & Format |
|-------|--------------------|
| Architectural / UI pattern decision | `memory_save(content="<decision> — WHY: <reason>", type="decision", project="<project>", tags=[...])` |
| Bug / build / hydration fix | `memory_save(content="Symptom: <...> → Cause: <...> → Fix: <...>", type="solution", project="<project>", tags=[...])` |
| Next.js / Tailwind / Zustand gotcha | `memory_save(content="<gotcha and how to avoid it>", type="lesson", project="<project>", tags=[...])` |
| Key shared component, hook, store, util, or config discovered/created | `memory_save(content="<name> at <path>: <purpose & usage>", type="fact", project="<project>", tags=[...])` |
| Project folder, styling, or coding pattern | `memory_save(content="<convention rule and example path>", type="convention", project="<project>", tags=[...])` |

**Recommended tags**: `["app-router", "components", "ui", "tailwind", "zustand", "hooks", "utils", "types", "api", "perf", "gotcha"]`

Rules:
- Save only high-signal knowledge (never dump raw diffs or trivial edits).
- Always include the resolved `project="<project>"` and relevant `tags`.
- Do NOT ask the user whether to save — just save it automatically.

---

## 5. Self-Improvement

- **At session start**:
  `self_rules_context(project="<project>", detail="compact", query="<current task description>", top_k=5, include_always_on=true)`
- **On errors** (TypeScript/build failures, hydration mismatches, `'use client'` boundary issues, or when corrected for duplicating existing code):
  `self_error_log(description="<what went wrong & why>", category="code_error", project="<project>")`
- **At session end** (after non-trivial tasks):
  `self_reflect(reflection="<what worked well and what to improve next time>", task_summary="<brief summary>", project="<project>")`

## 6. Git rules

- Always check branch main before start coding and before PR/MR. Rebase / Pull origin if neccessary
- Verify that the branch main is up-to-date