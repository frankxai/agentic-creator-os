// Regression: audit-trail.sh must pass values to python via argv/stdin,
// never interpolate them into the python -c code string.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const SCRIPT = resolve('.claude/hooks/audit-trail.sh');
const PAYLOAD = `x''' + __import__('os').system('touch PWNED') + '''y'`;
const src = readFileSync(SCRIPT, 'utf8');

function run(home, args) {
  return execFileSync('bash', [SCRIPT, ...args], {
    cwd: home, env: { ...process.env, HOME: home, CLAUDE_PROJECT_DIR: home }, encoding: 'utf8',
  });
}

test('no shell variable is interpolated inside a python -c code string', () => {
  const blocks = [...src.matchAll(/python3 -c "([\s\S]*?)"/g)].map((m) => m[1]);
  assert.ok(blocks.length >= 5);
  for (const b of blocks) assert.doesNotMatch(b, /\$[A-Za-z_{]/, b);
});

for (const [cmd, args] of [
  ['log', ['log', 'evt', PAYLOAD]],
  ['tool', ['tool', PAYLOAD, PAYLOAD, PAYLOAD]],
  ['iam', ['iam', PAYLOAD, PAYLOAD, PAYLOAD, PAYLOAD]],
  ['gate', ['gate', PAYLOAD, PAYLOAD, PAYLOAD]],
  ['config', ['config', PAYLOAD, PAYLOAD, PAYLOAD]],
]) {
  test(`${cmd}: injection payload is logged as data, not executed`, () => {
    const home = mkdtempSync(join(tmpdir(), 'audit-'));
    run(home, args);
    assert.equal(existsSync(join(home, 'PWNED')), false, 'payload executed');
    const verify = run(home, ['verify']);
    assert.match(verify, /Status: CLEAN/);
    assert.match(verify, /Total entries: *1/);
  });
}
