import * as fs from 'fs';
import * as path from 'path';
import { Phase } from './Phase';
import { GroundkeeperContext } from '../types';

/**
 * Act phase - Executes approved actions (only if allowed)
 */
export class ActPhase extends Phase {
  name = 'act';

  protected async run(context: GroundkeeperContext): Promise<any> {
    if (!context.results.propose) {
      throw new Error('Propose phase must be completed before act phase');
    }

    const proposal = context.results.propose;

    // Check if we're allowed to act
    if (!this.isActingAllowed(context)) {
      console.log('[act] Acting is not allowed - read-only mode');
      return {
        acted: false,
        reason: 'Read-only mode - no changes made',
      };
    }

    // Check if proposal requires approval
    if (proposal.requiresApproval) {
      console.log('[act] Proposal requires approval - generating outputs only');
      await this.generateOutputs(context);
      return {
        acted: false,
        reason: 'Proposal requires approval',
        outputGenerated: true,
      };
    }

    // Execute changes (in a future version with explicit permission)
    // For now, we only generate reports
    await this.generateOutputs(context);

    return {
      acted: false,
      reason: 'Only generating reports - direct actions not implemented',
      outputGenerated: true,
    };
  }

  /**
   * Check if acting is allowed based on configuration
   */
  private isActingAllowed(context: GroundkeeperContext): boolean {
    // Check if any action types are enabled
    const actions = context.config.actions;
    
    return !!(
      actions?.createPullRequests ||
      actions?.createIssues ||
      actions?.generateReports
    );
  }

  /**
   * Generate output reports
   */
  private async generateOutputs(context: GroundkeeperContext): Promise<void> {
    if (!context.config.actions?.generateReports) {
      return;
    }

    const outputDir = context.config.output?.directory || '.groundkeeper';
    const outputFormat = context.config.output?.format || 'markdown';
    const outputPath = path.join(context.workingDirectory, outputDir);

    // Create output directory
    if (!fs.existsSync(outputPath)) {
      fs.mkdirSync(outputPath, { recursive: true });
    }

    // Generate report
    const report = this.generateReport(context, outputFormat);
    
    // Write report
    const filename = outputFormat === 'json' ? 'report.json' : 'report.md';
    const reportPath = path.join(outputPath, filename);
    fs.writeFileSync(reportPath, report, 'utf8');

    console.log(`[act] Report generated: ${reportPath}`);
  }

  /**
   * Generate report in specified format
   */
  private generateReport(context: GroundkeeperContext, format: string): string {
    if (format === 'json') {
      return this.generateJsonReport(context);
    } else {
      return this.generateMarkdownReport(context);
    }
  }

  /**
   * Generate JSON report
   */
  private generateJsonReport(context: GroundkeeperContext): string {
    const report = {
      timestamp: new Date().toISOString(),
      repository: context.results.scan?.repository,
      summary: context.results.analyze?.summary,
      findings: context.results.analyze?.findings,
      plan: context.results.plan,
      proposal: context.results.propose,
    };

    return JSON.stringify(report, null, 2);
  }

  /**
   * Generate Markdown report
   */
  private generateMarkdownReport(context: GroundkeeperContext): string {
    const lines: string[] = [];

    lines.push('# Groundkeeper Report');
    lines.push('');
    lines.push(`Generated: ${new Date().toISOString()}`);
    lines.push('');

    // Repository info
    if (context.results.scan) {
      const repo = context.results.scan.repository;
      lines.push('## Repository');
      lines.push('');
      lines.push(`- **Owner:** ${repo.owner}`);
      lines.push(`- **Name:** ${repo.name}`);
      lines.push(`- **Default Branch:** ${repo.defaultBranch}`);
      lines.push('');
    }

    // Analysis summary
    if (context.results.analyze) {
      const summary = context.results.analyze.summary;
      lines.push('## Analysis Summary');
      lines.push('');
      lines.push(`- **Total Findings:** ${summary.total}`);
      lines.push('');

      if (Object.keys(summary.byType).length > 0) {
        lines.push('### Findings by Type');
        lines.push('');
        for (const [type, count] of Object.entries(summary.byType)) {
          lines.push(`- **${type}:** ${count}`);
        }
        lines.push('');
      }

      // Findings details
      if (context.results.analyze.findings.length > 0) {
        lines.push('## Findings');
        lines.push('');

        for (const finding of context.results.analyze.findings) {
          lines.push(`### ${finding.id}: ${finding.message}`);
          lines.push('');
          lines.push(`- **Type:** ${finding.type}`);
          lines.push(`- **Severity:** ${finding.severity}`);
          if (finding.file) {
            lines.push(`- **File:** ${finding.file}`);
          }
          if (finding.suggestion) {
            lines.push(`- **Suggestion:** ${finding.suggestion}`);
          }
          lines.push('');
        }
      }
    }

    // Proposal
    if (context.results.propose) {
      const proposal = context.results.propose;
      lines.push('## Proposal');
      lines.push('');
      lines.push(proposal.description);
    }

    lines.push('');
    lines.push('---');
    lines.push('*Generated by Groundkeeper*');

    return lines.join('\n');
  }
}
