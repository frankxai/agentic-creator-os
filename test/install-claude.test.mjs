import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
    appendFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

// Runs the real installer against a throwaway profile. Colour codes are removed.
function install(home, ...args) {
    const r = spawnSync('bash', [join(ROOT, 'install.sh'), '--platform=claude', ...args], {
        cwd: ROOT,
        encoding: 'utf8',
        maxBuffer: 32 * 1024 * 1024,
        env: { ...process.env, HOME: dirname(home), CLAUDE_HOME: home },
    });
    return { status: r.status, out: (r.stdout + r.stderr).replace(/\x1b\[[0-9;]*m/g, '') };
}

function withHome(run) {
    const dir = mkdtempSync(join(tmpdir(), 'acos-install-'));
    try {
        return run(join(dir, 'claude-home'));
    } finally {
        rmSync(dir, { recursive: true, force: true });
    }
}

const filesIn = (dir) => readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile())
    .map((e) => join(e.parentPath ?? e.path, e.name))
    .sort();
const created = (out) => out.split('\n').filter((l) => l.startsWith('CREATE  ')).map((l) => l.slice(8)).sort();
const readState = (home) => JSON.parse(readFileSync(join(home, 'acos', 'state.json'), 'utf8'));

test('a clean full install matches its dry run, its printed counts, and its state file', () => withHome((home) => {
    const preview = install(home, '--dry-run');
    assert.equal(preview.status, 0);
    assert.equal(existsSync(home), false, 'a dry run writes nothing');

    const { status, out } = install(home);
    assert.equal(status, 0, out);
    assert.deepEqual(filesIn(home), created(preview.out), 'the dry run lists exactly the files the install writes');
    assert.doesNotMatch(out, /cp: warning|non-portable/);

    // Top-level skills/ is included, category folders are flattened, and
    // .claude/skills wins a shared name.
    const skill = (name) => join(home, 'skills', name, 'SKILL.md');
    for (const name of ['multimodal-studio', 'video-script', 'content-strategy', 'newsletter', 'api-design']) {
        assert.ok(existsSync(skill(name)), `${name} is installed`);
    }
    assert.equal(readFileSync(skill('ambition'), 'utf8'),
        readFileSync(join(ROOT, '.claude/skills/ambition/SKILL.md'), 'utf8'));
    assert.equal(readFileSync(skill('content-strategy'), 'utf8'),
        readFileSync(join(ROOT, 'skills/content-strategy/SKILL.md'), 'utf8'));
    for (const file of filesIn(join(home, 'skills')).filter((f) => f.endsWith('SKILL.md'))) {
        assert.ok(readFileSync(file).length > 0, `${file} is not empty`);
    }
    assert.equal(existsSync(join(home, 'skills', 'social-media-strategy')), false);

    const skills = readdirSync(join(home, 'skills')).filter((name) => existsSync(skill(name))).length;
    const rules = JSON.parse(readFileSync(join(home, 'skill-rules.json'), 'utf8')).activation_rules.length;
    const count = {
        skills,
        commands: readdirSync(join(home, 'commands')).length,
        agents: readdirSync(join(home, 'agents')).length,
        hookScripts: readdirSync(join(home, 'acos', 'hooks')).length,
        activationRules: rules,
    };
    assert.match(out, new RegExp(`Installed ${count.skills} skills`));
    assert.match(out, new RegExp(`Installed ${count.commands} slash commands`));
    assert.match(out, new RegExp(`Installed ${count.agents} agent profiles`));
    assert.match(out, new RegExp(`Copied ${count.activationRules} activation rules`));
    assert.match(out, new RegExp(`Copied ${count.hookScripts} hook scripts`));
    assert.match(out, /hooks are not running/);

    const state = readState(home);
    assert.deepEqual(state.lastInstall, { mode: 'standard', ...count });
    assert.deepEqual([...new Set(Object.values(state.features))], [false], 'no hook feature is on after a plain install');

    // Every skill and command the /acos table names is really there.
    const table = readFileSync(join(home, 'commands', 'acos.md'), 'utf8')
        .split('\n').filter((line) => line.startsWith('| ')).slice(2).map((line) => line.split('|')[2]).join('\n');
    const names = [...table.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
    assert.ok(names.length > 20);
    for (const name of names) {
        const path = name.startsWith('/') ? join(home, 'commands', `${name.slice(1)}.md`) : skill(name);
        assert.ok(existsSync(path), `/acos points to ${name}`);
    }

    // Repeat install: nothing changes, and only a registered hook counts as on.
    writeFileSync(join(home, 'settings.json'), JSON.stringify({
        hooks: { PostToolUse: [{ hooks: [{ type: 'command', command: `${home}/acos/hooks/audit-trail.sh` }] }] },
    }));
    const before = filesIn(home);
    assert.equal(install(home).status, 0);
    assert.deepEqual(filesIn(home), before);
    assert.deepEqual(readState(home).features, {
        hooks: true, autoActivation: false, circuitBreaker: false, auditTrail: true, selfModifyGate: false,
    });
}));

test('a different skill with the same name stops the install and shows in the dry run', () => withHome((home) => {
    const pdf = join(home, 'skills', 'pdf', 'SKILL.md');
    mkdirSync(dirname(pdf), { recursive: true });
    writeFileSync(pdf, 'my own pdf skill\n');
    // A clash with a skill that comes from the top-level skills/ folder follows the same rule.
    const script = join(home, 'skills', 'video-script', 'SKILL.md');
    mkdirSync(dirname(script), { recursive: true });
    writeFileSync(script, 'my own script skill\n');

    const preview = install(home, '--dry-run');
    assert.equal(preview.status, 0);
    assert.ok(preview.out.includes(`differs: ${pdf}`));
    assert.ok(preview.out.includes(`differs: ${script}`));
    assert.match(preview.out, /2 that would stop the install/);
    assert.match(preview.out, /real install stops before copying anything/);

    const { status, out } = install(home);
    assert.equal(status, 1);
    assert.match(out, /No files were copied/);
    assert.deepEqual(filesIn(home), [pdf, script].sort());
    assert.equal(readFileSync(pdf, 'utf8'), 'my own pdf skill\n');
}));

test('--minimal installs ten creator skills, three commands, and nothing else', () => withHome((home) => {
    const preview = install(home, '--dry-run', '--minimal');
    const { status, out } = install(home, '--minimal');
    assert.equal(status, 0, out);
    assert.deepEqual(filesIn(home), created(preview.out));
    assert.deepEqual(readdirSync(join(home, 'skills')).sort(), [
        'brand-voice', 'content-strategy', 'creator-productivity', 'hook', 'multimodal-studio',
        'newsletter', 'social-media', 'suno-ai-mastery', 'suno-prompt-architect', 'video-script',
    ]);
    assert.deepEqual(readdirSync(join(home, 'commands')).sort(), ['acos.md', 'generate-video.md', 'studio.md']);
    assert.deepEqual(readdirSync(home).sort(), ['acos', 'commands', 'skills']);
    assert.deepEqual(readdirSync(join(home, 'acos')), ['state.json']);

    // A full install can follow, and an edited file still stops the next one.
    assert.equal(install(home).status, 0);
    appendFileSync(join(home, 'commands', 'acos.md'), 'my note\n');
    assert.equal(install(home, '--minimal').status, 1);
}));

test('--skills-only and --hooks-only do what the help says', () => withHome((home) => {
    assert.equal(install(home, '--hooks-only').status, 0);
    assert.deepEqual(readdirSync(home), ['acos']);
    assert.equal(install(home, '--skills-only').status, 0);
    assert.deepEqual(readdirSync(home).sort(), ['acos', 'skills']);
}));

test('a file where the acos folder belongs stops every mode before anything is copied', () => withHome((home) => {
    mkdirSync(home, { recursive: true });
    writeFileSync(join(home, 'acos'), 'mine\n');
    for (const mode of ['--minimal', '--skills-only', '--hooks-only']) {
        const { status, out } = install(home, mode);
        assert.equal(status, 1, mode);
        assert.match(out, /No files were copied/);
        assert.deepEqual(filesIn(home), [join(home, 'acos')]);
        assert.match(install(home, '--dry-run', mode).out, /STOP/);
    }
}));

test('hooks count as off while disableAllHooks is on', () => withHome((home) => {
    mkdirSync(home, { recursive: true });
    const settings = (off) => writeFileSync(join(home, 'settings.json'), JSON.stringify({
        disableAllHooks: off, hooks: { PostToolUse: [{ hooks: [{ command: join(home, 'acos/hooks/audit-trail.sh') }] }] },
    }, null, 2));
    settings(true);
    assert.match(install(home, '--hooks-only').out, /hooks are not running/);
    assert.equal(readState(home).features.hooks, false);
    assert.equal(readState(home).features.auditTrail, false);
    settings(false);
    install(home, '--hooks-only');
    assert.equal(readState(home).features.auditTrail, true);
}));

test('/acos with no task asks a question and assumes no brand', () => {
    const text = readFileSync(join(ROOT, '.claude/commands/acos.md'), 'utf8');
    const noTask = text.split('## If there is no task')[1].split('## If there is a task')[0];
    assert.match(noTask, /What are you making\?/);
    assert.doesNotMatch(noTask, /frankx|arcanea/i);
    assert.doesNotMatch(text, /Learning: Active|Skills: \d|Agents: \d|trajector/i);
});
