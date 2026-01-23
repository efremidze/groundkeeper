import * as fs from 'fs';
import * as path from 'path';

export type PackageManager = 'npm' | 'yarn' | 'pnpm' | 'unknown';

export type RepoFacts = {
  nodeVersion: string;
  packageManager: PackageManager;
  packageJsonPath?: string;
  packageName?: string;
  scripts?: string[];
};

const detectPackageManager = (workingDirectory: string): PackageManager => {
  const pnpmLock = path.join(workingDirectory, 'pnpm-lock.yaml');
  if (fs.existsSync(pnpmLock)) {
    return 'pnpm';
  }

  const yarnLock = path.join(workingDirectory, 'yarn.lock');
  if (fs.existsSync(yarnLock)) {
    return 'yarn';
  }

  const npmLock = path.join(workingDirectory, 'package-lock.json');
  if (fs.existsSync(npmLock)) {
    return 'npm';
  }

  return 'unknown';
};

export const collectRepoFacts = (workingDirectory: string): RepoFacts => {
  const facts: RepoFacts = {
    nodeVersion: process.version,
    packageManager: detectPackageManager(workingDirectory),
  };

  const packageJsonPath = path.join(workingDirectory, 'package.json');
  if (!fs.existsSync(packageJsonPath)) {
    return facts;
  }

  const raw = fs.readFileSync(packageJsonPath, 'utf8');
  const parsed = JSON.parse(raw) as { name?: string; scripts?: Record<string, string> };

  facts.packageJsonPath = packageJsonPath;
  facts.packageName = parsed.name;
  if (parsed.scripts) {
    facts.scripts = Object.keys(parsed.scripts).sort();
  }

  return facts;
};
