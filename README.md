<h1 align="center">Agentic Creator OS</h1>

<p align="center">
  <img src="assets/readme/hero.webp" width="100%" alt="Mini Frank, two robots and a red lobster work a control panel beside a scale model of a canal house">
</p>

<div align="center">

**Skills, commands, agent profiles and safety hooks for creative work with coding agents.<br>They install on your machine as plain files you can read.**

[![Version](https://img.shields.io/badge/version-11.0.0-22d3ee?style=flat)](package.json)
[![License](https://img.shields.io/badge/license-Apache--2.0-a855f7?style=flat)](LICENSE)
[![CI](https://img.shields.io/github/actions/workflow/status/frankxai/agentic-creator-os/ci.yml?branch=main&style=flat&label=CI)](https://github.com/frankxai/agentic-creator-os/actions/workflows/ci.yml)

[Quick start](QUICKSTART.md) · [Install](#install-from-source) · [Plugin](#one-plugin-five-practices) · [Architecture](#how-the-pieces-fit) · [Contributing](CONTRIBUTING.md) · [Issues](https://github.com/frankxai/agentic-creator-os/issues)

</div>

<p align="center">
  <img src="assets/readme/claude-code.svg" height="36" alt="Claude Code">
  <img src="assets/readme/codex.svg" height="36" alt="Codex">
  <img src="assets/readme/cursor.svg" height="36" alt="Cursor">
  <img src="assets/readme/gemini-cli.svg" height="36" alt="Gemini CLI">
</p>

## Start with five Claude Code skills

The small plugin adds one command and five skills: start safely, review a diff, write in your own voice, run the project's checks, and hand off cleanly.

```bash
claude plugin marketplace add frankxai/agentic-creator-os
claude plugin install creator-os-core@frankx-creator
```

Open a new session and type `/creator-os-core:acos`. To remove it again, run `claude plugin uninstall creator-os-core@frankx-creator`.

**Do you run several coding agents on one project?** Multi-agent Ops is our paid pack for having one agent check another's work. It is still being built and is not for sale yet. [Join its waiting list](https://starlightintelligence.ai/multi-agent-ops?src=agentic-creator-os&utm_source=github&utm_medium=readme&utm_campaign=agentic-creator-os#waitlist) and say what it would be worth to you.

<!-- starter-kit:start
Empty on purpose. The free starter kit goes here once its licence is approved. Do not link it before that.
starter-kit:end -->

## Quick start

```bash
git clone https://github.com/frankxai/agentic-creator-os.git
cd agentic-creator-os
./install.sh --platform=claude
```

## Pick one install path

| Path | Choose it when |
|---|---|
| Repository installer (`./install.sh`) | You want the full system: every skill group, command, agent profile, and hook in this repository. |
| Claude plugin marketplace (`creator-os-core`) | You want a small first install: five skills and the `/acos` command. See [One plugin, five practices](#one-plugin-five-practices). |
| [claude-skills-library](https://github.com/frankxai/claude-skills-library) | You want individual skills without the rest of ACOS. Its README has the install steps. |

## Verified public surface

**Status:** Wave 0 (Experimental/Development)

The repository currently contains:

| Surface | Count | Definition |
|---|---:|---|
| Non-empty skill modules | 183 | Non-empty `.claude/skills/**/SKILL.md` files |
| Empty skill placeholders | 5 | Tracked `SKILL.md` paths with no content; not counted as modules |
| Top-level slash commands | 85 | `.claude/commands/*.md`, excluding the directory context file |
| Top-level agent profiles | 83 | `.claude/agents/*.{md,json}`, excluding the directory context file |
| Installable shell hooks | 9 | Top-level `.claude/hooks/*.sh` files copied by the Claude installer |
| Activation rules | 32 | Entries in `.claude/skill-rules.json` |

### What this is not

- This is not a managed SaaS or cloud service.
- This is not a replacement for domain expertise or human accountability.
- This is not an autonomous background worker; it requires an operator and a harness.

## Documentation

| Document | Purpose |
|---|---|
| [QUICKSTART.md](QUICKSTART.md) | Detailed installation and first-run guide |
| [CLAUDE.md](CLAUDE.md) | Project behavior, DNA, and capabilities |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Contribution guidelines and review process |

These numbers are generated from the tree. `npm run verify:public-surface` fails if the counts, version metadata, install smoke test, or public license and marketplace statements drift.

## Install from source

The verified installation path is the repository installer:

```bash
git clone https://github.com/frankxai/agentic-creator-os.git
cd agentic-creator-os
./install.sh --dry-run --platform=claude
./install.sh --platform=claude
```

`--dry-run` prints the files that would be created or replaced and writes nothing. The second command writes.

The Claude path copies the repository's skill groups, top-level commands, agent profiles, shell hooks, hook configuration, activation rules, and state metadata into `CLAUDE_HOME` (or `~/.claude` by default).

Before installing into an existing profile, inspect the script and back up your profile. The Claude installer checks every file it would copy before writing anything: a differing file or symlinked destination stops the install instead of replacing your work. An unchanged repeat install skips identical files. It still writes ACOS-owned `acos/state.json`; there is no automatic uninstall or rollback yet. `--target` controls project files for other platforms, not the Claude profile path; set `CLAUDE_HOME` to choose an isolated Claude destination.

For an isolated inspection:

```bash
export CLAUDE_HOME="$(mktemp -d)"
./install.sh --platform=claude --minimal
find "$CLAUDE_HOME" -type f | sort
```

Other platform flags generate context or harness-specific files:

```bash
./install.sh --platform=cursor
./install.sh --platform=windsurf
./install.sh --platform=gemini
./install.sh --platform=grok
./install.sh --platform=antigravity
./install.sh --platform=generic
```

Those generators are present in the tree. They should not be read as a claim that every external harness or third-party connector has been independently certified end to end.

## One plugin, five practices

The full source install above copies the whole catalog. For a first install, add this repository as a marketplace and install `creator-os-core`. It contains five skills and the `/acos` command: start safely, review a diff, write in a stated voice, run the project's checks, and hand off without secrets.

```bash
# Claude Code
claude plugin marketplace add frankxai/agentic-creator-os
claude plugin install creator-os-core@frankx-creator

# Codex
codex plugin marketplace add frankxai/agentic-creator-os
codex plugin add creator-os-core@frankx-creator

# Grok
grok plugin marketplace add frankxai/agentic-creator-os
grok plugin install creator-os-core --trust
```

Open a new session after installing. In Claude Code, type `/creator-os-core:acos`. In any of the three, you can also say what you are doing in one sentence.

You have five practices: start safely, review a diff, write in a stated voice, run the checks, and hand off clean. The first things people ask are "Review this diff", "Write the install note", and "Run the checks".

If the new session does not know the command, the marketplace was added in a different profile. Run the add command again in that profile, then install the plugin, then open another session.

The index is `.claude-plugin/marketplace.json`. Grok also reads that Claude-compatible index.

The separate [agentic-creator-skills](https://github.com/frankxai/agentic-creator-skills) repository is a companion catalog. Evaluate its installation instructions and license independently.

## Practice receipt

`tools/receipt-check/check-receipt.mjs` answers yes or no for one practice receipt. Yes means the five fields match the public rules. The checker sets `signed` to false. A yes is not a human signature and not a lab attestation.

```bash
npm run test:receipt
node tools/receipt-check/serve.mjs
```

`POST /check` takes the receipt JSON. `POST /mcp` accepts `initialize`, `tools/list`, and `tools/call` for `check_practice_receipt`. The server listens on `127.0.0.1` and `RECEIPT_PORT` (default 8787). It is a local check, not a public registry.

## How the pieces fit

<p align="center">
  <img src="docs/infographics/acos-how-it-works.svg" width="880" alt="Flow diagram: the operator uses a harness, which reaches the /acos router, then commands, skills, agent profiles, and safety hooks, ending in files the operator reviews">
</p>

```mermaid
flowchart LR
  Intent["Creator intent"] --> Instructions["Project instructions"]
  Instructions --> Skills["Skills"]
  Instructions --> Commands["Commands"]
  Instructions --> Agents["Agent profiles"]
  Skills --> Work["Work product"]
  Commands --> Work
  Agents --> Work
  Hooks["Local hook source"] --> Evidence["Local receipts and checks"]
  Work --> Evidence

  classDef intent fill:#0b1022,stroke:#22d3ee,color:#e0f2fe
  classDef layer fill:#111827,stroke:#a855f7,color:#ede9fe
  classDef out fill:#111827,stroke:#fbbf24,color:#fef3c7
  class Intent,Instructions intent
  class Skills,Commands,Agents,Hooks layer
  class Work,Evidence out
```

The files provide instructions and tooling. Whether a skill activates, a command is available, or a hook executes depends on the target harness and its local configuration.

## Start with the system

After installation, inspect these entry points:

```text
CLAUDE.md                    Project behavior and command map
AGENTS.md                    Repository-specific agent instructions
.claude/skill-rules.json     Activation rules
.claude/commands/acos.md     Main router command
.claude/skills/              Skill source
.claude/agents/              Agent profiles
.claude/hooks/               Hook source
```

Useful first prompts:

```text
Read CLAUDE.md and AGENTS.md, then show the ACOS capabilities relevant to this repository.
Plan a creator workflow using only skills that exist in .claude/skills.
Review the proposed workflow and identify every external dependency before execution.
```

## Agent OS: your own C-suite of agents

Nine Generals (CEO, CTO, CMO, CFO, COO, CPO, CAIO, CHRO, CCO), compiled from one
shared Expertise Kernel. Each keeps its own memory, delegates to skills and
worker agents, reads your identity files, and stops at your gates. Optional
Domain Queens route each brand's work to its Generals. A scanner scores every
skill, agent, and command you can load, and a daily CI check keeps the whole
setup from drifting. Dependency-free Node; no install step.

```bash
npm run agents:init <you>                            # your instance from the template
node scripts/agent-compile.mjs --instance <you>      # your Generals
npm run estate:audit -- --repos <dir> --md audit.md
```

Start with [docs/agent-os/ADOPT.md](docs/agent-os/ADOPT.md); the full design is
in [docs/agent-os/](docs/agent-os/README.md).

## Verification

```bash
npm install --no-audit --no-fund
npm run verify:public-surface
npm run lint
npm run observatory:test
npm run build:all
```

The public-surface verifier performs an isolated Claude install smoke test. The
main CI installs dependencies, verifies the public surface, builds and lints the
MCP workspaces, and runs their type checks as a blocking gate.

## Release discipline

Changes to public claims should answer four questions:

1. What source file proves the claim?
2. What check prevents it from drifting?
3. What external dependency remains unverified?
4. What named-owner decision is still required?

Large resets should be split by concern. Documentation truth, installer behavior, hook wiring, third-party code provenance, legal terms, and marketplace distribution have different review and approval requirements.

## Related public systems

- [Starlight Intelligence System](https://github.com/frankxai/Starlight-Intelligence-System) — system architecture and orchestration
- [agentic-creator-skills](https://github.com/frankxai/agentic-creator-skills) — companion skill and plugin catalog
- [Creator Intelligence System](https://github.com/frankxai/creator-intelligence-system) — creator intelligence research and implementation
- [FrankX](https://github.com/frankxai/FrankX) — public ecosystem index

## License status

Original software and technical documentation use Apache-2.0, unless a file or directory states different terms. See [LICENSE](LICENSE), [LICENSING.md](LICENSING.md), and [NOTICE](NOTICE). Historical MIT grants and third-party licenses remain in effect; the license does not grant trademark rights.

The character artwork in this README is not covered by the repository license. See the [artwork notice](assets/readme/NOTICE.md).

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) and the nearest `AGENTS.md` or `CLAUDE.md` before editing. Keep changes narrow, preserve existing safety boundaries, and attach commands or artifacts that let another reviewer reproduce the result.

---

<div align="center">
<sub>Built by <a href="https://github.com/frankxai">FrankX</a> · Systems architect × composer × builder · Help people build their own systems.</sub>
</div>
