# ACOS quick start

## 1. Inspect before installing

Clone the repository and read the installer:

```bash
git clone https://github.com/frankxai/agentic-creator-os.git
cd agentic-creator-os
sed -n '1,220p' install.sh
```

The installer writes into your Claude profile. It never replaces a file of yours. If a file with the same name has different content, it stops before copying anything. To see every file and every clash first, add `--dry-run`.

## 2. Run an isolated Claude install

Use a temporary `CLAUDE_HOME` to see exactly what the installer copies:

```bash
export CLAUDE_HOME="$(mktemp -d)"
./install.sh --platform=claude --minimal
find "$CLAUDE_HOME" -type f | sort
```

`--minimal` installs ten creator skills and three commands (`/acos`, `/studio`, `/generate-video`). It installs no agent profiles and no hook scripts.

`CLAUDE_HOME` is read by this installer, not by Claude Code. To try the isolated profile, run:

```bash
CLAUDE_CONFIG_DIR="$CLAUDE_HOME" claude
```

## 3. Install into your Claude profile

When the isolated result matches your expectations:

```bash
unset CLAUDE_HOME
./install.sh --platform=claude --minimal   # the small creator set
./install.sh --platform=claude             # or everything
```

Open Claude Code in any folder and type `/acos`. It asks what you are making. You can also give it the task directly:

```text
/acos a 45 second video about why I stopped using a content calendar
```

Images, clips, and songs need an account with an outside tool. Without one you get the prompts, not the media.

Hook scripts are part of the full install, but they do not run until you register them in the profile's `settings.json`.

Useful source entry points:

```text
.claude/commands/acos.md
.claude/skill-rules.json
.claude/skills/
skills/
.claude/agents/
.claude/hooks/
```

## Other platform generators

```bash
./install.sh --platform=cursor
./install.sh --platform=windsurf
./install.sh --platform=gemini
./install.sh --platform=grok
./install.sh --platform=antigravity
./install.sh --platform=generic
```

These flags generate files for the selected target. Verify the generated output in a temporary project before adding it to an existing configuration.

## Plugin installation

The full catalog installs with `./install.sh --platform=claude`. The small marketplace plugin is `creator-os-core`, listed in `.claude-plugin/marketplace.json`.

The separate [agentic-creator-skills](https://github.com/frankxai/agentic-creator-skills) repository is the companion plugin catalog.

## Current measured surface

`npm run verify:public-surface` currently measures:

- 182 non-empty skill modules;
- 5 empty skill placeholders;
- 85 top-level slash-command definitions;
- 83 top-level agent profiles;
- 9 installable shell hooks;
- 32 activation rules.

The skill count covers `.claude/skills`. The installer also copies the top-level `skills/` folder and prints how many skills it wrote.

The definitions for each count are documented in [README.md](README.md).

## License status

Original software and technical documentation use Apache-2.0 unless different terms are stated locally. See [LICENSE](LICENSE), [LICENSING.md](LICENSING.md), and [NOTICE](NOTICE). Historical MIT grants and third-party licenses remain in effect.
