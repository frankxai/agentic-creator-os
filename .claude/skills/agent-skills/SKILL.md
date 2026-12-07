---
name: agent-skills
description: Addy Osmani's agent-skills 0.6.19 - 26 production engineering skills covering spec, plan, build, verify, review, ship. Vendored locally; read the named file on demand. Use when a task needs a written spec, a task breakdown, TDD, root-cause debugging, code review before merge, API or interface design, accessibility auditing, security hardening, observability, a migration plan, or a launch checklist.
metadata:
  source: https://github.com/addyosmani/agent-skills
  version: 0.6.19
  vendored: C:\Users\frank\.claude\skills-vendor\addyosmani-agent-skills\skills
---

# Addy Osmani agent-skills

26 lifecycle skills. Bodies are **not** in the catalog - read the file for the one you need:

    C:\Users\frank\.claude\skills-vendor\addyosmani-agent-skills\skills\<name>\SKILL.md

Codex, Claude Code and Grok each have this installed as a managed plugin. This router is the
OpenCode equivalent; it exists so one harness does not carry 26 extra catalog entries.

## Skills

| Skill | What it does |
|---|---|
| `accessibility-engineering` | Audits existing interfaces for WCAG 2.2 AA conformance and remediates the violations found. Use when auditing a page or component for accessibility, running ... |
| `api-and-interface-design` | Guides stable API and interface design. Use when designing APIs, module boundaries, or any public interface. Use when creating REST or GraphQL endpoints, def... |
| `browser-testing-with-devtools` | Tests in real browsers via Chrome DevTools MCP. Use when building or debugging anything that runs in a browser. Use when you need to inspect the DOM, capture... |
| `ci-cd-and-automation` | Automates CI/CD pipeline setup. Use when setting up or modifying build and deployment pipelines. Use when you need to automate quality gates, configure test ... |
| `code-review-and-quality` | Conducts multi-axis code review. Use before merging any change. Use when reviewing code written by yourself, another agent, or a human. Use when you need to ... |
| `code-simplification` | Simplifies code for clarity. Use when refactoring code for clarity without changing behavior. Use when code works but is harder to read, maintain, or extend ... |
| `constraint-driven-development` | Establishes a project's quality bar as a written contract and stops agents quietly lowering it. Interviews the user on which dimensions matter, supplies sane... |
| `context-engineering` | Optimizes agent context setup. Use when starting a new session, when agent output quality degrades, when switching between tasks, or when you need to configu... |
| `debugging-and-error-recovery` | Guides systematic root-cause debugging. Use when tests fail, builds break, something that worked yesterday broke, behavior doesn't match expectations, or you... |
| `deprecation-and-migration` | Manages deprecation and migration. Use when removing old systems, APIs, or features. Use when migrating users from one implementation to another. Use when mi... |
| `documentation-and-adrs` | Records decisions and documentation, and detects when documentation has drifted from the code it describes. Use when you need to document an architecture dec... |
| `doubt-driven-development` | Subjects every non-trivial decision to a fresh-context adversarial review before it stands. Use when you want every assumption cross-examined before proceedi... |
| `frontend-ui-engineering` | Builds production-quality, accessible, responsive user-facing UIs. Use when building or modifying interfaces and pages, creating components, implementing lay... |
| `git-workflow-and-versioning` | Structures git workflow practices. Use when making any code change. Use when committing, branching, resolving conflicts, splitting uncommitted work in a mess... |
| `idea-refine` | Refines raw ideas into sharp, actionable concepts through structured divergent and convergent thinking. Use when an idea is still vague, when you need to str... |
| `incremental-implementation` | Delivers changes incrementally in thin, verifiable slices. Use when implementing any feature or change that touches more than one file, or when picking up th... |
| `interview-me` | Extracts what the user actually wants instead of what they think they should want. Achieves this through one-question-at-a-time interview until ~95% confiden... |
| `observability-and-instrumentation` | Instruments code so production behavior is visible and diagnosable. Use when adding logging, metrics, tracing, or alerting. Use when shipping any feature tha... |
| `performance-optimization` | Optimizes application performance across frontend, backend, queries, and databases. Use when performance requirements exist, when you suspect performance reg... |
| `planning-and-task-breakdown` | Breaks work into ordered tasks. Use when you have a spec or clear requirements and need to break work into implementable tasks. Use when a task feels too lar... |
| `security-and-hardening` | Hardens code against vulnerabilities. Use when auditing an input handler for vulnerabilities, when handling user input, authentication, data storage, or exte... |
| `shipping-and-launch` | Prepares production launches. Use when preparing to deploy to production, or when asking what needs to be in place before shipping. Use when you need a pre-l... |
| `source-driven-development` | Grounds every implementation decision in official documentation. Use when you want to verify an approach against the official docs before implementing it, or... |
| `spec-driven-development` | Creates specs before coding. Use when starting a new project, feature, or significant change and no specification exists yet. Use when drafting a PRD or requ... |
| `test-driven-development` | Drives development with tests using the red-green-refactor loop. Use when implementing any logic, fixing any bug, or changing any behavior. Use when you need... |
| `using-agent-skills` | Discovers and invokes agent skills. Use when starting a session, or when you need to decide which skill or workflow applies to the piece of work at hand. Thi... |

## How to use

Pick by phase, not by name:

- **Before code** - `spec-driven-development`, `interview-me`, `planning-and-task-breakdown`, `idea-refine`
- **While building** - `test-driven-development`, `incremental-implementation`, `source-driven-development`, `debugging-and-error-recovery`
- **Before merge** - `code-review-and-quality`, `code-simplification`, `security-and-hardening`, `constraint-driven-development`
- **Before ship** - `shipping-and-launch`, `observability-and-instrumentation`, `deprecation-and-migration`

The outside judge rule still applies: none of these count as done until something other than you
says so.
