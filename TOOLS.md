# SDD Tooling Landscape — Early 2026

Spec-Driven Development has produced a small but maturing ecosystem of tools. This page covers the three most widely used options as of early 2026, along with a comparison table to help you choose.

---

## GitHub Spec Kit

**Type:** Open-source CLI
**Workflow:** Four phases — specify → plan → tasks → implement

Spec Kit is the closest thing to a reference implementation of the SDD methodology. It was developed by GitHub and follows the four-phase workflow described in this repository. The CLI scaffolds the `.specify/` folder structure, provides commands to move a feature through each phase, and is designed to be agent-agnostic — the same spec artifacts can be consumed by Claude Code, GitHub Copilot, Gemini CLI, Cursor, or any other AI coding assistant that can read files.

The central concept in Spec Kit is the **constitution**: a project-level principles file that is included in every AI session to ensure consistency across phases and features. When you run `spec-kit implement`, it combines the constitution, the spec, the plan, and the tasks into a structured prompt that the AI uses as its grounding context.

**Key differentiator:** Agent-agnostic design. You are not locked into a specific AI provider or editor. The artifacts are plain Markdown files that live in your repository alongside your code.

**Best fit for:** Teams that use multiple AI tools, or that want the spec artifacts to be version-controlled and visible in pull requests. Also a strong choice for teams that want to enforce a consistent spec process across contributors.

---

## AWS Kiro

**Type:** VS Code extension
**Workflow:** Three phases — specify → plan → execute

Kiro is Amazon's entry into the SDD space, shipped as a VS Code extension. Its workflow simplifies the four-phase model into three phases by merging the tasks breakdown into the execute phase — Kiro generates granular tasks internally as part of execution rather than producing a separate `tasks.md` artifact.

Kiro has deeper integration with the AWS ecosystem than other tools: it understands AWS service naming conventions, can pull context from your CloudFormation or CDK stacks, and produces plans that reference AWS-specific patterns (Lambda, DynamoDB, API Gateway, etc.) when those services are in scope.

**Key differentiator:** Tighter VS Code integration and first-class AWS awareness. If your project is AWS-native, Kiro reduces the overhead of specifying infrastructure constraints explicitly — it infers them from your existing stack configuration.

**Best fit for:** AWS-native projects, teams already committed to VS Code, and developers who prefer a more guided in-editor experience over a CLI workflow.

---

## Tessl Framework

**Type:** Spec-first development framework
**Workflow:** Living-spec approach — the spec stays synchronized with code during and after implementation

Tessl takes a different architectural stance from Spec Kit and Kiro. Rather than treating the spec as a document that informs implementation and is then set aside, Tessl maintains a **living spec**: a structured representation of your application's intended behavior that is continuously synchronized with the actual code. When you change an implementation detail, Tessl can detect **spec drift** — a divergence between what the spec says and what the code does — and surface it during review.

(*Spec drift* is the gradual erosion of the spec's accuracy over time as implementation evolves without corresponding spec updates. It is a common failure mode in long-lived projects.)

Tessl's spec format is more structured than plain Markdown — it uses a schema-aware format that enables automated consistency checking. This makes it more powerful but also more opinionated: you adopt Tessl's format, not your own.

**Key differentiator:** Living spec and drift detection. For teams that want the spec to remain authoritative throughout the product's lifecycle — not just at the moment of initial implementation — Tessl provides tooling that other approaches do not.

**Best fit for:** Products with long maintenance windows, teams with high developer turnover (where spec accuracy has onboarding value), and organizations that want to enforce spec-code consistency as part of their CI pipeline.

---

## Comparison

| Tool | Approach | Spec format | Agent / Editor | Best for |
|---|---|---|---|---|
| GitHub Spec Kit | Four-phase CLI (specify → plan → tasks → implement) | Plain Markdown in `.specify/` | Agent-agnostic (Claude Code, Copilot, Gemini, Cursor, etc.) | Teams using multiple AI tools; spec-as-code in version control |
| AWS Kiro | Three-phase VS Code extension (specify → plan → execute) | Structured Markdown in VS Code sidebar | VS Code + AWS | AWS-native projects; in-editor guided experience |
| Tessl Framework | Living spec (continuously synchronized) | Schema-aware structured format | Framework-specific | Long-lived products; drift detection; spec accuracy over time |

---

All three tools share the same underlying insight: unstructured one-shot prompting does not scale. Where they differ is in how much they ask you to commit to their specific workflow and format. Spec Kit minimizes lock-in by keeping everything in plain Markdown. Kiro minimizes friction for VS Code + AWS users. Tessl maximizes long-term spec fidelity at the cost of adopting a more opinionated format.

The scenarios in this repository follow the Spec Kit model — four phases, plain Markdown, no lock-in — because it is the most general-purpose approach and the easiest to understand without installing anything.
