#!/usr/bin/env node

const { spawn } = require('child_process');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const children = [];
let shuttingDown = false;

const processes = [
  {
    name: 'backend',
    command: 'npm run dev:backend',
    cwd: rootDir,
  },
  {
    name: 'frontend',
    command: 'npm run dev:frontend',
    cwd: rootDir,
  },
];

function pipeWithPrefix(stream, name, writer) {
  let buffered = '';

  stream.on('data', (chunk) => {
    buffered += chunk.toString();
    const lines = buffered.split(/\r?\n/);
    buffered = lines.pop() || '';

    lines.forEach((line) => {
      if (line) {
        writer(`[${name}] ${line}`);
      }
    });
  });

  stream.on('end', () => {
    if (buffered) {
      writer(`[${name}] ${buffered}`);
    }
  });
}

function stopAll(exitCode) {
  if (shuttingDown) {
    return;
  }

  shuttingDown = true;
  children.forEach((child) => {
    if (!child.killed) {
      child.kill();
    }
  });

  process.exit(exitCode);
}

processes.forEach((item) => {
  const child = spawn(item.command, {
    cwd: item.cwd,
    env: Object.assign({}, process.env, { FORCE_COLOR: '1' }),
    shell: true,
    stdio: ['inherit', 'pipe', 'pipe'],
  });

  children.push(child);
  pipeWithPrefix(child.stdout, item.name, console.log);
  pipeWithPrefix(child.stderr, item.name, console.error);

  child.on('exit', (code, signal) => {
    if (shuttingDown) {
      return;
    }

    if (code !== 0) {
      console.error(`[${item.name}] exited with ${signal || code}`);
      stopAll(code || 1);
    }
  });
});

process.on('SIGINT', () => stopAll(0));
process.on('SIGTERM', () => stopAll(0));
