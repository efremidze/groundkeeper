import * as fs from 'fs';
import * as path from 'path';
import { Phase } from './Phase';
import { GroundkeeperContext, ScanResult } from '../types';

// Regex to extract repository owner and name from git remote URL
// Matches patterns like: git@github.com:owner/repo.git or https://github.com/owner/repo
const GIT_REMOTE_URL_PATTERN = /url = .*[:\/]([^\/]+)\/([^\/\n]+?)(?:\.git)?$/m;

/**
 * Scan phase - Scans the repository to collect information
 */
export class ScanPhase extends Phase {
  name = 'scan';

  protected async run(context: GroundkeeperContext): Promise<ScanResult> {
    const workingDir = context.workingDirectory;

    // Get repository information
    const repoInfo = await this.getRepositoryInfo(workingDir, context);

    // Scan files
    const files = await this.scanFiles(workingDir);

    // Collect metadata
    const metadata = await this.collectMetadata(workingDir);

    const result: ScanResult = {
      repository: repoInfo,
      files,
      metadata,
    };

    // Store result in context
    context.results.scan = result;

    return result;
  }

  /**
   * Get repository information
   */
  private async getRepositoryInfo(workingDir: string, context: GroundkeeperContext): Promise<ScanResult['repository']> {
    // Try to get info from git
    let owner = 'unknown';
    let name = 'unknown';
    let defaultBranch = 'main';

    try {
      // Read from .git/config if available
      const gitConfigPath = path.join(workingDir, '.git', 'config');
      if (fs.existsSync(gitConfigPath)) {
        const gitConfig = fs.readFileSync(gitConfigPath, 'utf8');
        const remoteMatch = gitConfig.match(GIT_REMOTE_URL_PATTERN);
        if (remoteMatch) {
          owner = remoteMatch[1];
          name = remoteMatch[2];
        }
      }

      // Try to get default branch from HEAD
      const gitHeadPath = path.join(workingDir, '.git', 'HEAD');
      if (fs.existsSync(gitHeadPath)) {
        const headContent = fs.readFileSync(gitHeadPath, 'utf8').trim();
        const branchMatch = headContent.match(/ref: refs\/heads\/(.+)/);
        if (branchMatch) {
          defaultBranch = branchMatch[1];
        }
      }
    } catch (error) {
      console.warn('Could not read git information:', error);
    }

    // Use config override if available
    if (context.config.repository?.defaultBranch) {
      defaultBranch = context.config.repository.defaultBranch;
    }

    return { owner, name, defaultBranch };
  }

  /**
   * Scan files in the repository
   */
  private async scanFiles(workingDir: string): Promise<string[]> {
    const files: string[] = [];
    const ignoreDirs = new Set(['.git', 'node_modules', 'dist', '.groundkeeper']);

    const scanDirectory = (dir: string) => {
      const entries = fs.readdirSync(dir, { withFileTypes: true });

      for (const entry of entries) {
        if (ignoreDirs.has(entry.name)) {
          continue;
        }

        const fullPath = path.join(dir, entry.name);
        const relativePath = path.relative(workingDir, fullPath);

        if (entry.isDirectory()) {
          scanDirectory(fullPath);
        } else if (entry.isFile()) {
          files.push(relativePath);
        }
      }
    };

    scanDirectory(workingDir);
    return files;
  }

  /**
   * Collect repository metadata
   */
  private async collectMetadata(workingDir: string): Promise<Record<string, any>> {
    const metadata: Record<string, any> = {};

    // Check for package.json
    const packageJsonPath = path.join(workingDir, 'package.json');
    if (fs.existsSync(packageJsonPath)) {
      try {
        const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
        metadata.packageJson = {
          name: packageJson.name,
          version: packageJson.version,
          dependencies: Object.keys(packageJson.dependencies || {}),
          devDependencies: Object.keys(packageJson.devDependencies || {}),
        };
      } catch (error) {
        console.warn('Could not parse package.json:', error);
      }
    }

    // Check for README
    const readmeFiles = ['README.md', 'README.txt', 'README'];
    for (const readme of readmeFiles) {
      const readmePath = path.join(workingDir, readme);
      if (fs.existsSync(readmePath)) {
        metadata.hasReadme = true;
        break;
      }
    }

    // Check for LICENSE
    const licenseFiles = ['LICENSE', 'LICENSE.md', 'LICENSE.txt'];
    for (const license of licenseFiles) {
      const licensePath = path.join(workingDir, license);
      if (fs.existsSync(licensePath)) {
        metadata.hasLicense = true;
        break;
      }
    }

    // Check for .github directory
    const githubDir = path.join(workingDir, '.github');
    if (fs.existsSync(githubDir)) {
      metadata.hasGitHubFolder = true;

      // Check for workflows
      const workflowsDir = path.join(githubDir, 'workflows');
      if (fs.existsSync(workflowsDir)) {
        const workflows = fs.readdirSync(workflowsDir).filter(f => f.endsWith('.yml') || f.endsWith('.yaml'));
        metadata.workflows = workflows;
      }
    }

    return metadata;
  }
}
