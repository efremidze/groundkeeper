import { Phase } from './Phase';
import { GroundkeeperContext, AnalysisResult, Finding } from '../types';

/**
 * Analyze phase - Analyzes scanned data and generates findings
 */
export class AnalyzePhase extends Phase {
  name = 'analyze';

  protected async run(context: GroundkeeperContext): Promise<AnalysisResult> {
    if (!context.results.scan) {
      throw new Error('Scan phase must be completed before analyze phase');
    }

    const findings: Finding[] = [];

    // Analyze based on configured tasks
    const analyzedTypes = new Set<string>();
    if (context.config.tasks) {
      for (const task of context.config.tasks) {
        if (task.enabled === false) {
          continue;
        }

        const taskFindings = await this.analyzeTask(task, context);
        findings.push(...taskFindings);
        analyzedTypes.add(task.type);
      }
    }

    // Perform default analyses only if not already done via tasks
    if (!analyzedTypes.has('check-documentation')) {
      findings.push(...this.analyzeDocumentation(context));
    }
    if (!analyzedTypes.has('check-github-setup')) {
      findings.push(...this.analyzeGitHubSetup(context));
    }


    const result: AnalysisResult = {
      findings,
      summary: {
        total: findings.length,
        byType: this.summarizeByType(findings),
      },
    };
    // Store result in context
    context.results.analyze = result;

    return result;
  }

  /**
   * Analyze a specific task
   */
  private async analyzeTask(task: any, context: GroundkeeperContext): Promise<Finding[]> {
    const findings: Finding[] = [];

    switch (task.type) {
      case 'check-dependencies':
        findings.push(...this.analyzeDependencies(context));
        break;
      case 'check-documentation':
        findings.push(...this.analyzeDocumentation(context));
        break;
      case 'check-github-setup':
        findings.push(...this.analyzeGitHubSetup(context));
        break;
      case 'check-security':
        findings.push(...this.analyzeSecurity(context));
        break;
      default:
        console.warn(`Unknown task type: ${task.type}`);
    }

    return findings;
  }

  /**
   * Analyze documentation
   */
  private analyzeDocumentation(context: GroundkeeperContext): Finding[] {
    const findings: Finding[] = [];
    const metadata = context.results.scan?.metadata;

    if (!metadata?.hasReadme) {
      findings.push({
        id: 'doc-001',
        type: 'documentation',
        severity: 'warning',
        message: 'Repository is missing a README file',
        suggestion: 'Add a README.md file to document the project',
      });
    }

    if (!metadata?.hasLicense) {
      findings.push({
        id: 'doc-002',
        type: 'documentation',
        severity: 'warning',
        message: 'Repository is missing a LICENSE file',
        suggestion: 'Add a LICENSE file to specify the project license',
      });
    }

    return findings;
  }

  /**
   * Analyze GitHub setup
   */
  private analyzeGitHubSetup(context: GroundkeeperContext): Finding[] {
    const findings: Finding[] = [];
    const metadata = context.results.scan?.metadata;

    if (!metadata?.hasGitHubFolder) {
      findings.push({
        id: 'gh-001',
        type: 'github',
        severity: 'info',
        message: 'Repository does not have a .github directory',
        suggestion: 'Consider adding .github directory with issue templates and workflows',
      });
    }

    if (!metadata?.workflows || metadata.workflows.length === 0) {
      findings.push({
        id: 'gh-002',
        type: 'github',
        severity: 'info',
        message: 'Repository does not have any GitHub Actions workflows',
        suggestion: 'Consider adding CI/CD workflows to automate testing and deployment',
      });
    }

    return findings;
  }

  /**
   * Analyze dependencies
   */
  private analyzeDependencies(context: GroundkeeperContext): Finding[] {
    const findings: Finding[] = [];
    const metadata = context.results.scan?.metadata;

    if (metadata?.packageJson) {
      const depCount = metadata.packageJson.dependencies?.length || 0;
      const devDepCount = metadata.packageJson.devDependencies?.length || 0;

      findings.push({
        id: 'dep-001',
        type: 'dependencies',
        severity: 'info',
        message: `Found ${depCount} dependencies and ${devDepCount} devDependencies`,
      });
    }

    return findings;
  }

  /**
   * Analyze security
   */
  private analyzeSecurity(context: GroundkeeperContext): Finding[] {
    const findings: Finding[] = [];
    const files = context.results.scan?.files || [];

    // Check for common security issues
    const sensitiveFiles = ['.env', '.env.local', 'secrets.json', 'credentials.json'];
    for (const sensitiveFile of sensitiveFiles) {
      if (files.includes(sensitiveFile)) {
        findings.push({
          id: 'sec-001',
          type: 'security',
          severity: 'error',
          message: `Sensitive file found: ${sensitiveFile}`,
          file: sensitiveFile,
          suggestion: 'Add to .gitignore and remove from repository',
        });
      }
    }

    return findings;
  }

  /**
   * Summarize findings by type
   */
  private summarizeByType(findings: Finding[]): Record<string, number> {
    const summary: Record<string, number> = {};

    for (const finding of findings) {
      summary[finding.type] = (summary[finding.type] || 0) + 1;
    }

    return summary;
  }
}
