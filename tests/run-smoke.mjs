import { spawn } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dest = path.join(tmpdir(), 'portfolio-playwright-smoke');
const port = 4174;
const playwrightCli = path.join(repoRoot, 'node_modules', '@playwright', 'test', 'cli.js');

const allowedEnv = [
  'PATH',
  'PATHEXT',
  'SYSTEMROOT',
  'WINDIR',
  'COMSPEC',
  'TEMP',
  'TMP',
  'USERPROFILE',
  'APPDATA',
  'LOCALAPPDATA',
  'HOMEDRIVE',
  'HOMEPATH',
  'HOME',
  'PROGRAMFILES',
  'SYSTEMDRIVE',
  'PROCESSOR_ARCHITECTURE',
  'HTTP_PROXY',
  'HTTPS_PROXY',
  'NO_PROXY',
];

const cleanEnv = () => {
  const env = {
    NEXT_TELEMETRY_DISABLED: '1',
    npm_config_userconfig: path.join(dest, 'empty-user-npmrc'),
    npm_config_globalconfig: path.join(dest, 'empty-global-npmrc'),
  };

  for (const name of allowedEnv) {
    const value = process.env[name] ?? process.env[name.toLowerCase()];

    if (typeof value === 'string' && value) {
      env[name] = value;
    }
  }

  return env;
};

const assertNoSecrets = (root) => {
  const leaks = [];
  const visit = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === 'node_modules' || entry.name === '.next') {
        continue;
      }

      const fullPath = path.join(dir, entry.name);

      if (entry.isDirectory()) {
        visit(fullPath);
        continue;
      }

      if (
        entry.name.startsWith('.env') ||
        entry.name === '.npmrc' ||
        entry.name === '.netrc' ||
        entry.name.endsWith('.pem')
      ) {
        leaks.push(entry.name);
      }
    }
  };

  visit(root);

  if (leaks.length > 0) {
    throw new Error(`Refusing to start the smoke server: ${leaks.length} secret files in the copy`);
  }
};

const run = (command, args, cwd, extraEnv = {}) =>
  new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd,
      env: { ...cleanEnv(), ...extraEnv },
      stdio: 'inherit',
    });

    child.on('error', reject);
    child.on('exit', (code) => {
      if (code === 0) {
        resolve();
        return;
      }

      reject(new Error(`${args.join(' ')} exited ${code ?? 'null'}`));
    });
  });

const waitForServer = async (url) => {
  const deadline = Date.now() + 60_000;

  while (Date.now() < deadline) {
    try {
      const response = await fetch(url);

      if (response.ok) {
        return;
      }
    } catch {
      // The server is still booting.
    }

    await new Promise((resolve) => setTimeout(resolve, 300));
  }

  throw new Error(`Timed out waiting for ${url}`);
};

const prepareCopy = () => {
  rmSync(dest, { recursive: true, force: true });
  mkdirSync(dest, { recursive: true });

  for (const name of ['package.json', 'package-lock.json', 'next.config.ts', 'tsconfig.json']) {
    cpSync(path.join(repoRoot, name), path.join(dest, name));
  }

  const nextEnv = path.join(repoRoot, 'next-env.d.ts');
  if (existsSync(nextEnv)) {
    cpSync(nextEnv, path.join(dest, 'next-env.d.ts'));
  } else {
    writeFileSync(
      path.join(dest, 'next-env.d.ts'),
      '/// <reference types="next" />\n/// <reference types="next/image-types/global" />\n',
    );
  }

  cpSync(path.join(repoRoot, 'middleware.ts'), path.join(dest, 'middleware.ts'));
  cpSync(path.join(repoRoot, 'src'), path.join(dest, 'src'), { recursive: true });
  cpSync(path.join(repoRoot, 'public'), path.join(dest, 'public'), { recursive: true });
  writeFileSync(path.join(dest, 'empty-user-npmrc'), '');
  writeFileSync(path.join(dest, 'empty-global-npmrc'), '');
  assertNoSecrets(dest);
};

const main = async () => {
  if (!existsSync(playwrightCli)) {
    throw new Error('@playwright/test is not installed');
  }

  prepareCopy();

  if (process.platform === 'win32') {
    const comspec = process.env.ComSpec || 'cmd.exe';

    await run(comspec, ['/d', '/s', '/c', 'npm ci'], dest);
  } else {
    await run('npm', ['ci'], dest);
  }

  const nextBin = path.join(dest, 'node_modules', 'next', 'dist', 'bin', 'next');

  await run(process.execPath, [nextBin, 'build'], dest);
  await run(process.execPath, [playwrightCli, 'install', 'chromium'], repoRoot);

  const server = spawn(
    process.execPath,
    [nextBin, 'start', '-H', '127.0.0.1', '-p', String(port)],
    {
      cwd: dest,
      env: cleanEnv(),
      stdio: 'inherit',
    },
  );
  const url = `http://127.0.0.1:${port}`;

  try {
    await waitForServer(url);
    await run(process.execPath, [playwrightCli, 'test'], repoRoot, {
      PORTFOLIO_SMOKE_URL: url,
    });
  } finally {
    server.kill();
  }
};

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
