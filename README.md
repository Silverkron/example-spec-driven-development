# Spec-Driven Development — A Practical Guide

This repository teaches **Spec-Driven Development (SDD)** through three connected examples, all built around a fictional task management platform called **Taskly**. Each example is a self-contained scenario that shows how SDD works at a different stage of a product's life.

---

## What is Spec-Driven Development?

SDD is a structured approach to building software with AI coding assistants. Instead of giving an AI a one-line prompt and hoping for the best, you invest a small amount of time upfront to produce a set of specification artifacts — and then use those artifacts to guide the AI through the implementation.

The core idea is simple: **the spec is the source of truth**. Before a single line of code is written, you have a clear, written record of what is being built, why, and how. The AI implements against that record — not against a vague memory of what you said in the chat window.

This matters because AI coding assistants are powerful but directionless without structure. A well-written spec turns an AI from a code autocomplete into a reliable implementation partner.

---

## SDD vs. Vibe Coding

You may have seen the term **vibe coding** — the practice of describing what you want in a chat window, accepting whatever the AI generates, and iterating ad hoc from there. Vibe coding works for throwaway scripts and rapid experiments. It breaks down quickly for anything you intend to maintain, extend, or hand off to another developer.

| | Vibe Coding | Spec-Driven Development |
|---|---|---|
| Starting point | A rough idea in a chat window | A written spec artifact |
| Tech decisions | Made implicitly by the AI | Made explicitly in the plan phase |
| Scope control | Drift is common | Scope is bounded by the spec |
| Onboarding a new dev | "Ask the AI what it did" | Read the `.specify/` folder |
| Handling brownfield | Fragile — AI guesses at context | Explicit integration section in spec |

SDD does not eliminate AI from the picture — it structures how you use it.

---

## The Four SDD Phases

Every scenario in this repository follows the same four phases:

### 1. Specify
Write a `spec.md` that captures **what** is being built and **why**. This is a requirements document, not a technical design. It describes user stories, functional requirements, and acceptance criteria. Notably absent: which framework to use, how to structure the code, what the data model looks like. Those decisions belong in the next phase.

### 2. Plan
Write a `plan.md` that translates the spec into **technical decisions**. This is where the stack, architecture, data model, and API contracts are defined. The plan answers the question: *given these requirements, how exactly will we build this?*

### 3. Tasks
Write a `tasks.md` that breaks the plan into **granular, implementation-ready tasks**. Each task maps to roughly one file or one function. Tasks are checkboxes — they give the AI (and you) a clear picture of what has been done and what remains.

### 4. Implement
Use the spec, plan, and tasks together as the prompt context for an AI coding assistant. The AI implements each task against the contracts defined in the plan and the requirements defined in the spec. You review and check off tasks as they complete.

---

## The `.specify/` Folder Structure

Each scenario has a `.specify/` folder that holds all SDD artifacts:

```
.specify/
├── memory/
│   └── constitution.md     ← project-level principles and conventions
└── specs/
    └── NNN-feature-name/
        ├── spec.md         ← what is being built and why
        ├── plan.md         ← how it will be built
        └── tasks.md        ← granular implementation checklist
```

### `constitution.md`
The **constitution** (a term used in SDD tooling) defines the non-negotiable principles for the project: coding standards, testing approach, architectural constraints, naming conventions. It is written once per project and included in every subsequent AI session so the AI always operates within the project's established norms. Think of it as a persistent system prompt scoped to this codebase.

### `spec.md`
The spec captures requirements in human terms. It is intentionally technology-agnostic. A good spec can be handed to any developer — or any AI — and they will understand what needs to be built without needing to ask clarifying questions.

### `plan.md`
The plan is the technical translation of the spec. It names the framework, defines the data model with TypeScript interfaces, lists the API endpoints, and describes the implementation approach in phases. The plan also includes a **constitution check** — an explicit confirmation that the plan conforms to every principle defined in the constitution.

### `tasks.md`
Tasks are the final step before implementation. Each task is specific enough that a developer (or AI) can complete it without ambiguity. Tasks reference file paths, so the AI knows exactly where to write code.

---

## The Taskly Universe

All three scenarios take place in the same fictional product: **Taskly**, a task management platform for small teams. The shared domain gives continuity across the examples and lets you see how SDD evolves with a codebase over time.

- **[Scenario 1 — Task API Server](./01-task-api-server/README.md):** The Taskly backend doesn't exist yet. A developer receives the requirement to build the REST API from scratch. This scenario shows SDD applied to greenfield development.

- **[Scenario 2 — Notification Service](./02-notification-service/README.md):** The team decides to extract notifications into a separate microservice. This scenario shows how SDD applies to distributed systems — a new service gets its own constitution, spec, and plan.

- **[Scenario 3 — Task Assignment Feature](./03-add-assignment-feature/README.md):** A new feature is requested: tasks should be assignable to a team member. This scenario shows how SDD handles **brownfield development** — adding a new feature to an existing codebase without breaking existing behavior. (*Brownfield* refers to any development that happens against a codebase that already exists and is in production.)

---

## How to Read This Repository

For each scenario, follow this order:

1. **Read the scenario `README.md`** — it provides the narrative context and guides you through each artifact.
2. **Read `constitution.md`** — understand the principles that govern the project.
3. **Read `spec.md`** — understand what is being built and why, in non-technical terms.
4. **Read `plan.md`** — see how those requirements translate into technical decisions.
5. **Read `tasks.md`** — see how the plan is broken into implementation steps.
6. **Read the `src/` code** — the TypeScript files are the implementation output. Notice how the code directly reflects the contracts defined in the plan, and how comments reference specific requirements from the spec.

The `.specify/` artifacts are the primary learning material. The `src/` code is illustrative — it shows what the output of an SDD-guided implementation looks like, but the code itself is not the lesson.

---

## A Note on Tooling

A CLI tool called **spec-kit** (by GitHub) exists to scaffold the `.specify/` structure automatically. It supports the full four-phase workflow and is designed to be agent-agnostic — it works with Claude Code, GitHub Copilot, Gemini CLI, Cursor, and others. A Node.js port called **spec-kit-nodejs** is also available.

This repository was built **by hand**, without the CLI, for educational clarity. When you understand what each artifact contains and why, using a tool to scaffold them becomes straightforward. The goal here is to show the reasoning behind the structure, not just the structure itself.

For a broader overview of SDD tools available in 2026, see [TOOLS.md](./TOOLS.md).
