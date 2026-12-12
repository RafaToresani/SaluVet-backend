const fs = require('node:fs');

const SHELL_ESCAPES = { Bash: '\\', PowerShell: '`' };
const SEPARATORS = new Set(['\n', ';', '&', '|', '(', ')', '{', '}']);
const COMMENT_BOUNDARY = /[\s;&|()]/;
const OPTIONS_WITH_VALUE = new Set([
  '-C',
  '-c',
  '--git-dir',
  '--work-tree',
  '--namespace',
]);
const ENV_ASSIGNMENT = /^[A-Za-z_]\w*=/;
const GIT_EXECUTABLES = new Set(['git', 'git.exe']);

const ASK_REASON = 'El comando hace un git push. Aprobalo solo si lo pediste.';
const BLOCK_MESSAGE =
  'Bloqueado: git push no está permitido en modo bypassPermissions. ' +
  'No reintentes ni busques otra forma de pushear. ' +
  'Avisale al usuario que los cambios están listos para subir y que haga el push él mismo.';
const UNREADABLE_MESSAGE =
  'Bloqueado: el hook de git push no pudo evaluar el comando. ' +
  'No reintentes. Avisale al usuario.';

function joinContinuedLines(command, escape) {
  return command.replaceAll(`${escape}\r\n`, '').replaceAll(`${escape}\n`, '');
}

function splitSegments(command) {
  const segments = [];
  let tokens = [];
  let current = '';
  let quote = null;
  let started = false;
  const endToken = () => {
    if (started || current) tokens.push(current);
    current = '';
    started = false;
  };
  const endSegment = () => {
    endToken();
    if (tokens.length) segments.push(tokens);
    tokens = [];
  };
  for (let i = 0; i < command.length; i++) {
    const ch = command[i];
    if (quote) {
      if (ch === quote) quote = null;
      else current += ch;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      started = true;
    } else if (ch === '#' && COMMENT_BOUNDARY.test(command[i - 1] ?? ' ')) {
      const lineEnd = command.indexOf('\n', i);
      i = (lineEnd === -1 ? command.length : lineEnd) - 1;
    } else if (ch === '$' && command[i + 1] === '{') {
      const close = command.indexOf('}', i);
      const end = close === -1 ? command.length - 1 : close;
      current += command.slice(i, end + 1);
      i = end;
    } else if (SEPARATORS.has(ch)) {
      endSegment();
    } else if (/\s/.test(ch)) {
      endToken();
    } else {
      current += ch;
    }
  }
  endSegment();
  return segments;
}

function isPushSegment(tokens) {
  let i = 0;
  while (ENV_ASSIGNMENT.test(tokens[i] ?? '')) i += 1;
  const executable = (tokens[i] ?? '').split(/[\\/]/).pop().toLowerCase();
  if (!GIT_EXECUTABLES.has(executable)) return false;
  i += 1;
  while (tokens[i]?.startsWith('-')) {
    i += OPTIONS_WITH_VALUE.has(tokens[i]) ? 2 : 1;
  }
  return tokens[i] === 'push';
}

function isGitPush(command, escape) {
  return splitSegments(joinContinuedLines(command, escape)).some(isPushSegment);
}

function main() {
  const input = JSON.parse(fs.readFileSync(0, 'utf8'));
  const escape = SHELL_ESCAPES[input.tool_name];
  const command = input.tool_input?.command;
  if (!escape || typeof command !== 'string') return;
  if (!isGitPush(command, escape)) return;

  if (input.permission_mode === 'bypassPermissions') {
    process.stderr.write(BLOCK_MESSAGE);
    process.exitCode = 2;
    return;
  }

  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision: 'ask',
        permissionDecisionReason: ASK_REASON,
      },
    }),
  );
}

try {
  main();
} catch {
  process.stderr.write(UNREADABLE_MESSAGE);
  process.exitCode = 2;
}
