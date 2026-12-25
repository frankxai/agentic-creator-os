<div align="center">

<img src="docs/brand/acos-hero.svg" alt="Agentic Creator OS — build your own creative system" width="100%">

<br>

[![Version](https://img.shields.io/badge/version-15.0.0-22d3ee?style=for-the-badge&labelColor=0b1022)](package.json)
[![License](https://img.shields.io/badge/license-Apache--2.0-a855f7?style=for-the-badge&labelColor=0b1022)](LICENSE)
[![CI](https://img.shields.io/github/actions/workflow/status/frankxai/agentic-creator-os/ci.yml?branch=main&style=for-the-badge&labelColor=0b1022&label=CI)](https://github.com/frankxai/agentic-creator-os/actions/workflows/ci.yml)
[![Harnesses](https://img.shields.io/badge/Claude%20·%20Codex%20·%20Grok%20·%20Cursor%20·%20Gemini-0b1022?style=for-the-badge&labelColor=0b1022&color=1f2937)](#install-from-source)

**[Quick start](QUICKSTART.md)** · **[Install](#install-from-source)** · **[Plugin](#one-plugin-five-practices)** · **[Architecture](#how-the-pieces-fit)** · **[Gallery](#visual-gallery)** · **[Contributing](CONTRIBUTING.md)** · **[Issues](https://github.com/frankxai/agentic-creator-os/issues)**

<img src="docs/brand/acos-surface.svg" alt="Verified surface: 182 skill modules, 85 slash commands, 83 agent profiles, 9 shell hooks, 32 activation rules, 7 install targets" width="100%">

<sub>The skill, command, agent, hook, and rule numbers are counted from the tree. <code>npm run verify:public-surface</code> fails if they drift.</sub>

</div>

---

ACOS is a public source repository of AI workflows that you can install locally.

## Quick start

```bash
git clone https://github.com/frankxai/agentic-creator-os.git
cd agentic-creator-os
./install.sh --platform=claude
```

Then open Claude Code in any folder and type `/acos`. It asks what you are making.

That installs everything. For a small creator set, add `--minimal`: ten skills (voice and memory, hooks, video scripts, image and video, music, content strategy, social posts, newsletter) and three commands, with no agent profiles.

## Pick one install path

| Path | Choose it when |
|---|---|
| Repository installer, small set (`./install.sh --platform=claude --minimal`) | You make videos, music, posts, or newsletters and want only the skills for that. |
| Repository installer, everything (`./install.sh --platform=claude`) | You want every non-empty skill, top-level command, and top-level agent profile in this repository. |
| Claude plugin marketplace (`creator-os-core`) | You work in code repositories and want five working practices and a different, shorter `/acos` command. See [One plugin, five practices](#one-plugin-five-practices). |
| [claude-skills-library](https://github.com/frankxai/claude-skills-library) | You want individual skills without the rest of ACOS. Its README has the install steps. |

## Verified public surface

**Status:** Wave 0 (Experimental/Development)

The repository currently contains:

| Surface | Count | Definition |
|---|---:|---|
| Non-empty skill modules | 182 | Non-empty `.claude/skills/**/SKILL.md` files |
| Empty skill placeholders | 5 | Tracked `SKILL.md` paths with no content; not counted as modules |
| Top-level slash commands | 85 | `.claude/commands/*.md`, excluding the directory context file |
| Top-level agent profiles | 83 | `.claude/agents/*.{md,json}`, excluding the directory context file |
| Installable shell hooks | 9 | Top-level `.claude/hooks/*.sh` files copied by the Claude installer. Copied, not turned on |
| Activation rules | 32 | Entries in `.claude/skill-rules.json` |

The skill count includes skills nested inside other folders. It does not include the top-level `skills/` folder, which the installer also copies. The installer prints how many skills it wrote.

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

`--dry-run` lists every file that would be created, marks each clash with `STOP`, and writes nothing. The second command writes.

The Claude path copies skills from `.claude/skills` and `skills/`, top-level commands, agent profiles, hook scripts, and activation rules into `CLAUDE_HOME` (or `~/.claude` by default). If both skill folders have the same name, `.claude/skills` wins. Skills that are still empty files are left out.

The installer does not turn hooks on. The scripts sit in `acos/hooks` until you register them in the profile's `settings.json`. Until then nothing is logged, blocked, or learned in the background, and the activation rules do nothing. Claude Code still picks skills by their descriptions.

Before installing into an existing profile, inspect the script and back up your profile. The Claude installer checks every file it would copy before writing anything: a differing file or symlinked destination stops the install instead of replacing your work. An unchanged repeat install skips identical files. It still writes ACOS-owned `acos/state.json`; there is no automatic uninstall or rollback yet. `--target` controls project files for other platforms, not the Claude profile path; set `CLAUDE_HOME` to choose an isolated Claude destination.

For an isolated inspection:

```bash
export CLAUDE_HOME="$(mktemp -d)"
./install.sh --platform=claude --minimal
find "$CLAUDE_HOME" -type f | sort
```

`CLAUDE_HOME` is read by this installer, not by Claude Code. To open Claude Code with that profile, run `CLAUDE_CONFIG_DIR="$CLAUDE_HOME" claude`.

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

The full source install above copies the whole catalog. To work through the plugin system instead, add this repository as a marketplace and install `creator-os-core`. It contains five skills and the `/acos` command: start safely, review a diff, write in a stated voice, run the project's checks, and hand off without secrets.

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

Open a new session after installing. Type `/acos`, or say what you are doing in one sentence.

You have five practices: start safely, review a diff, write in a stated voice, run the checks, and hand off clean. The first things people ask are "Review this diff", "Write the install note", and "Run the checks".

If the new session does not know `/acos`, the marketplace was added in a different profile. Run the add command again in that profile, then install the plugin, then open another session.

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

## Visual gallery

<div align="center">

<img src="docs/infographics/acos-hero-omega.png" alt="Agentic Creator OS — FRANK-Ω command center concept art" width="88%">

<img src="docs/infographics/acos-hero.png" alt="Isometric illustration of a central orchestration hub connected by glowing paths to surrounding modules" width="88%">

<table>
  <tr>
    <td width="50%"><img src="docs/infographics/acos-smart-router.png" alt="Smart router concept art"><br><sub><b>Smart router</b> — one entry point, intent-based routing</sub></td>
    <td width="50%"><img src="docs/infographics/acos-self-learning.png" alt="Self-learning cycle concept art"><br><sub><b>Learning loop</b> — work, receipts, refinement</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/infographics/acos-architecture.png" alt="Layered architecture concept art"><br><sub><b>Layers</b> — skills, commands, agents, safety hooks</sub></td>
    <td width="50%"><img src="docs/infographics/v7-09-architecture-premium.png" alt="Full system architecture concept art"><br><sub><b>System map</b> — MCP, templates, orchestration</sub></td>
  </tr>
</table>

</div>

<sub>Concept art generated for earlier releases with <code>/infogenius</code>. Counts drawn inside these images are historical; the verified surface above is authoritative. The full archive lives in <a href="docs/infographics/README.md"><code>docs/infographics/</code></a>.</sub>

## Start with the system

After installation, inspect these entry points:

```text
CLAUDE.md                    Project behavior and command map
AGENTS.md                    Repository-specific agent instructions
.claude/skill-rules.json     Activation rules
.claude/commands/acos.md     Main router command
.claude/skills/              Skill source
skills/                      More skill source, also installed
.claude/agents/              Agent profiles
.claude/hooks/               Hook source
```

Useful first prompts:

```text
Read CLAUDE.md and AGENTS.md, then show the ACOS capabilities relevant to this repository.
Plan a creator workflow using only skills that exist in .claude/skills and skills.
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

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) and the nearest `AGENTS.md` or `CLAUDE.md` before editing. Keep changes narrow, preserve existing safety boundaries, and attach commands or artifacts that let another reviewer reproduce the result.

---

<div align="center">
<sub>Built by <a href="https://github.com/frankxai">FrankX</a> · Systems architect × composer × builder · Help people build their own systems.</sub>
</div>
