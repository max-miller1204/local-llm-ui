# MindDeck Developer Guide

> **Purpose**  
> A single, up‑to‑date reference for every engineer touching the MindDeck codebase.  
> This document merges our scattered standards into one place, removes duplication, and resolves earlier contradictions.

---

## Table of Contents
1. [Product Overview](#product-overview)  
2. [Quick Start](#quick-start)  
3. [Architecture](#architecture)  
4. [Development Rules (MUST)](#development-rules-must)  
5. [Component & Hook Re‑use](#component--hook-re-use)  
6. [Extending Functionality](#extending-functionality)  
7. [Data & State Layer](#data--state-layer)  
8. [System Prompts](#system-prompts)  
9. [Settings & Environment Variables](#settings--environment-variables)  
10. [Database Schema](#database-schema)  
11. [File Structure](#file-structure)  
12. [Common Tasks How‑To](#common-tasks-how-to)  
13. [Performance Guidelines](#performance-guidelines)  
14. [Contribution Checklist](#contribution-checklist)  
15. [Anti‑Patterns to Avoid](#anti-patterns-to-avoid)  

---

## Product Overview

| Feature | Details |
|---------|---------|
| **Chat Providers** | OpenAI, Anthropic, Google Gemini |
| **Local Persistence** | Dexie.js (IndexedDB) + `localStorage` |
| **Interface** | Parallel sub‑chat windows, folder hierarchy, markdown output |
| **Backend** | **No custom API routes**. We *do* use the Next.js server runtime for build‑time tasks (env validation, static export, etc.). |

---

## Quick Start

```bash
# 1 . Install
npm install

# 2 . Run dev server
npm run dev    # localhost:3000

# 3 . Lint & type‑check
npm run lint
npm run build  # also ensures TypeScript passes
```

---

## Architecture

### High‑Level Diagram

```
┌────────────┐   React events    ┌────────────┐
│ Components │ ────────────────▶ │ Hooks      │
└────────────┘   live queries    └────────────┘
        ▲                             │
        │ CRUD ops (pure)             │
        │                             ▼
        │                        ┌────────────┐
        └─────────────────────── │ Dexie (IDB)│
                                 └────────────┘
```

| Layer | Location | Notes |
|-------|----------|-------|
| **Presentation** | `src/components`, `src/pages` | TailwindCSS, shadcn/ui |
| **State / Hooks** | `src/hooks/data` | Wraps operations with `useLiveQuery` |
| **Operations (pure)** | `src/lib/data/operations` | No React deps; all write paths |
| **Queries (read‑only)** | `src/lib/data/queries` | e.g. system‑prompt traversal |
| **Persistence** | `src/lib/db.ts` | Dexie tables |

---

## Development Rules (MUST)

1. **Run quality gates** before every commit  
   ```bash
   npm run lint && npm run build
   ```
2. **Reuse first — create only when needed**  
   - Look in `src/components/ui/`, `src/hooks/`, `src/lib/data/operations/`, `src/lib/utils.ts`.  
   - If no suitable module exists, create a new file in the correct domain folder.
3. **No direct Dexie access** in new code  
   Use exported operations & hooks.
4. **Follow existing file & naming patterns**  
   *E.g.* UI components under `components/ui/`, data ops under `operations/`, etc.
5. **Keep PRs DRY** — remove copy‑pasted logic, consolidate duplicated CSS/TS code.

---

## Component & Hook Re‑use

### Core UI Components

| Component | File | Variants / Notes |
|-----------|------|------------------|
| `Button` | `src/components/ui/button.tsx` | default, destructive, outline, secondary, ghost, link |
| `Modal` | `src/components/ui/modal.tsx` | Base for all modals |
| `Input` | `src/components/ui/input.tsx` | – |
| `Select` | `src/components/ui/select.tsx` | – |
| `Dropdown` | `src/components/ui/dropdown-menu.tsx` | – |
| Debounce | `useDebounce` (`src/hooks/use-debounce.ts`) | – |

### Hooks (Reactive Data)

- `useChats`, `useFolders`, `useMessages`, `useSystemPrompt`
- `useImageAttachments` (image uploads)

---

## Extending Functionality

| Task | Steps |
|------|-------|
| **Add AI provider** | 1) Update `src/lib/models.ts` 2) Extend handler in `src/pages/index.tsx` (≈ lines 554‑690). |
| **Add settings tab** | Extend `src/components/modals/settings/` (follow existing tab pattern). |
| **Create modal** | Import & extend base `modal.tsx`. |
| **Add data operation** | Create/extend file under `src/lib/data/operations/`. |
| **Add environment variable** | Update relevant schema in `nextjs/src/env/schema.mjs` (see §9). |

---

## Data & State Layer

1. **Pure Operations** (`operations/`)  
   - CRUD for folders, chats, messages, model parameters, etc.
2. **Queries** (`queries/`)  
   - `getEffectiveSystemPrompt`, `getFolderAncestors`, etc.
3. **React Hooks** (`hooks/data/`)  
   Wrap operations/queries with live reactivity.

---

## System Prompts

| Level | Where Set | Override Rule |
|-------|-----------|---------------|
| **Chat** | Chat settings modal | Highest priority |
| **Folder** | Folder settings modal | Overrides ancestor folders |
| **Ancestor Folders** | Any parent | Inherited recursively |
| **Default** | Hard‑coded | Used when no prompt found |

Utility: `getEffectiveSystemPrompt(chatGroupId)` returns the resolved prompt.

---

## Settings & Environment Variables

### API Keys (Client)

| Key | Storage | Purpose |
|-----|---------|---------|
| `MD_openAiKey` | `localStorage` | OpenAI |
| `MD_anthropicKey` | `localStorage` | Anthropic |
| `MD_geminiKey` | `localStorage` | Google Gemini |

### Env Var Validation (Build‑Time)

| Scope | Prefix | Define In |
|-------|--------|-----------|
| Server‑only | _(none)_ | `serverSchema` & `serverEnv` |
| Client‑exposed | `NEXT_PUBLIC_` | `clientSchema` & `clientEnv` |

Build fails if:
- A server var starts with `NEXT_PUBLIC_`.
- A client var lacks the prefix.

---

## Database Schema

| Table | Key Fields | Description |
|-------|------------|-------------|
| `folders` | `id`, `parentId`, `name`, `systemPrompt` | Nested folder tree |
| `chatGroups` | `id`, `folderId`, `title`, `systemPrompt` | Top‑level chat entities |
| `chats` | `chatGroupId`, `model`, `layout` | Sub‑chat windows |
| `messages` | `id`, `chatId`, `role`, `content`, `createdAt` | All messages |
| `imageAttachments` | `id`, `chatGroupId`, `url` | Linked images |
| `modelParameters` | `model`, `temperature`, … | Per‑model config |

---

## File Structure

```
src/
├── lib/
│   ├── data/
│   │   ├── operations/   # Pure CRUD
│   │   ├── queries/      # Read helpers
│   │   ├── db.ts         # Dexie schema
│   │   └── models.ts     # AI model list
│   ├── import/ export/   # Import/Export utilities
│   └── utils.ts
├── hooks/
│   └── data/
├── pages/
│   └── dashboard/        # chat.tsx, settings.tsx, etc.
├── components/
│   ├── ui/               # Reusable UI primitives
│   └── modals/           # Feature modals
└── contexts/             # React contexts
```

---

## Common Tasks How‑To

### Add an AI Model

1. **Model definition** – `src/lib/models.ts`  
2. **Streaming handler** – extend switch in `chat.tsx`  
3. **Model parameters UI** (optional) – `pages/dashboard/models.tsx`

### Enable Image Uploads

1. Use `useImageAttachments` hook.  
2. Data stored in `imageAttachments` Dexie table.  
3. Follow preview patterns in `ChatWindow.tsx`.

### User Notifications

**Use toast notifications from `react-hot-toast` for user feedback:**
```ts
import toast from 'react-hot-toast';

// Success messages
toast.success('Settings saved successfully');

// Error messages  
toast.error('Failed to delete. Please try again.');

// Info messages
toast('Processing your request...');
```

**Use AlertDialog for destructive confirmations:**
```tsx
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';

// For delete operations, always confirm with AlertDialog
// See ChatSidebar.tsx and ChatWindow.tsx for implementation examples
```

**DO NOT use browser `alert()` or `confirm()` - they block the UI thread**

---

## Performance Guidelines

- **`React.memo`** on heavy components.  
- **Debounce** user search/filter (`useDebounce`).  
- **Virtual scrolling** for long lists.  
- **Batch Dexie writes** when looping.  
- Avoid unnecessary re‑renders (watch dependency arrays).

---

## Contribution Checklist

- [ ] Reused existing components/hooks/operations.  
- [ ] No direct Dexie calls in new code.  
- [ ] Ran `npm run lint` (no errors).  
- [ ] Ran `npm run build` (TS passes).  
- [ ] Added unit / integration tests if needed.  
- [ ] Updated this guide if you introduced new patterns.

---

## Anti‑Patterns to Avoid

| ❌ Anti‑Pattern | ✅ Correct Approach |
|-----------------|--------------------|
| Creating `NewModal.tsx` | Extend `Modal` base component |
| Direct Dexie queries | Use operations & hooks |
| Ad‑hoc state in large comps | Centralise in context / hooks |
| Creating new AI flow file | Extend `chat.tsx` handler |
| Using `alert()` or `confirm()` | Use `toast` from react-hot-toast |
| Inline delete without confirmation | Use AlertDialog for destructive actions |

---

**Happy hacking & thank you for keeping MindDeck clean!** 🎉