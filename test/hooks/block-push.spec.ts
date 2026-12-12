import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

const HOOK = join(__dirname, '../../.claude/hooks/block-push.js');

type Tool = 'Bash' | 'PowerShell';

interface HookDecision {
  hookSpecificOutput: {
    hookEventName: string;
    permissionDecision: string;
    permissionDecisionReason: string;
  };
}

function run(stdin: string) {
  return spawnSync(process.execPath, [HOOK], {
    input: stdin,
    encoding: 'utf8',
  });
}

function runCommand(
  command: string,
  tool: Tool = 'Bash',
  permissionMode = 'default',
) {
  return run(
    JSON.stringify({
      tool_name: tool,
      permission_mode: permissionMode,
      tool_input: { command },
    }),
  );
}

function expectAsk(command: string, tool: Tool = 'Bash') {
  const { status, stdout } = runCommand(command, tool);
  expect(status).toBe(0);
  const { hookSpecificOutput } = JSON.parse(stdout) as HookDecision;
  expect(hookSpecificOutput.hookEventName).toBe('PreToolUse');
  expect(hookSpecificOutput.permissionDecision).toBe('ask');
  expect(hookSpecificOutput.permissionDecisionReason).toMatch(/push/i);
}

function expectNoIntervention(command: string, tool: Tool = 'Bash') {
  const { status, stdout, stderr } = runCommand(command, tool);
  expect({ status, stdout, stderr }).toEqual({
    status: 0,
    stdout: '',
    stderr: '',
  });
}

describe('block-push hook', () => {
  describe('Pedir confirmación ante un git push', () => {
    it.each<[Tool, string]>([
      ['Bash', 'git push'],
      ['Bash', 'git push origin main'],
      ['Bash', 'git push --force'],
      ['PowerShell', 'git push'],
    ])('%s: %s', (tool, command) => {
      expectAsk(command, tool);
    });
  });

  describe('Bloquear en modo bypassPermissions', () => {
    it.each<Tool>(['Bash', 'PowerShell'])('%s', (tool) => {
      const { status, stdout, stderr } = runCommand(
        'git push',
        tool,
        'bypassPermissions',
      );
      expect(status).toBe(2);
      expect(stdout).toBe('');
      expect(stderr).toMatch(/no reintentes/i);
      expect(stderr).toMatch(/usuario/i);
    });
  });

  describe('Reconocer las variantes de la invocación', () => {
    it.each<[Tool, string]>([
      ['Bash', 'git -c a=b push'],
      ['Bash', 'git -C repo push'],
      ['Bash', 'git --no-pager push'],
      ['Bash', 'git --git-dir .git --work-tree . push'],
      ['Bash', 'git.exe push'],
      ['Bash', '/usr/bin/git push'],
      ['PowerShell', '& "C:\\Program Files\\Git\\bin\\git.exe" push'],
      ['Bash', 'GIT_TRACE=1 git push'],
    ])('%s: %j', (tool, command) => {
      expectAsk(command, tool);
    });
  });

  describe('Evaluar cada comando de la línea', () => {
    it.each<[Tool, string]>([
      ['Bash', 'git add . && git commit -m "x" && git push'],
      ['Bash', 'git status; git push'],
      ['Bash', 'git status || git push'],
      ['Bash', 'git log | git push'],
      ['Bash', 'git commit -m x & git push'],
      ['Bash', 'git add .\ngit push'],
      ['PowerShell', 'git add .\r\ngit push'],
      ['Bash', 'git \\\npush'],
      ['PowerShell', 'git `\r\npush'],
      ['PowerShell', 'cd C:\\repo\\\ngit push'],
      ['Bash', '(git push)'],
      ['PowerShell', '& {git push}'],
      ['Bash', "git status # don't\ngit push"],
      ['Bash', 'echo ${#args}; git push'],
      ['Bash', 'git -C ${REPO} push'],
    ])('%s: %j', (tool, command) => {
      expectAsk(command, tool);
    });
  });

  describe('Permitir lo que no es un push', () => {
    it.each([
      'git commit -m "docs: explicar git push"',
      'echo "a && git push"',
      'echo git push',
      'git status # git push',
      'git stash push',
      'git log',
      'git status 2>&1',
    ])('%j', (command) => {
      expectNoIntervention(command);
    });

    it('ignora otras tools', () => {
      const result = run(
        JSON.stringify({
          tool_name: 'Write',
          tool_input: { command: 'git push' },
        }),
      );
      expect(result.status).toBe(0);
    });

    it('ignora una entrada sin comando', () => {
      expect(run('{}').status).toBe(0);
    });
  });

  describe('Fallar cerrado ante entrada ilegible', () => {
    it.each(['', '{no es json', 'null'])('%j', (stdin) => {
      expect(run(stdin).status).toBe(2);
    });
  });
});
