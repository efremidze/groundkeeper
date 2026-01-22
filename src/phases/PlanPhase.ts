import { Phase } from './Phase';
import { GroundkeeperContext, Plan, PlannedAction } from '../types';

// Estimated lines per newly created file (for impact assessment)
const ESTIMATED_LINES_PER_FILE = 10;

/**
 * Plan phase - Creates a plan for actions to take based on analysis
 */
export class PlanPhase extends Phase {
  name = 'plan';

  protected async run(context: GroundkeeperContext): Promise<Plan> {
    if (!context.results.analyze) {
      throw new Error('Analyze phase must be completed before plan phase');
    }

    const actions: PlannedAction[] = [];
    const findings = context.results.analyze.findings;

    // Plan actions based on findings
    for (const finding of findings) {
      const action = this.planActionForFinding(finding, context);
      if (action) {
        actions.push(action);
      }
    }

    // Estimate changes
    const changes = {
      files: this.estimateAffectedFiles(actions),
      additions: this.estimateAdditions(actions),
      deletions: this.estimateDeletions(actions),
    };

    const plan: Plan = {
      actions,
      changes,
    };

    // Store result in context
    context.results.plan = plan;

    return plan;
  }

  /**
   * Plan action for a finding
   */
  private planActionForFinding(finding: any, context: GroundkeeperContext): PlannedAction | null {
    // Only plan actions for warnings and errors
    if (finding.severity === 'info') {
      return null;
    }

    switch (finding.type) {
      case 'documentation':
        return this.planDocumentationAction(finding);
      case 'security':
        return this.planSecurityAction(finding);
      case 'github':
        return this.planGitHubAction(finding);
      default:
        return {
          type: 'report',
          description: `Report finding: ${finding.message}`,
          details: finding,
        };
    }
  }

  /**
   * Plan documentation action
   */
  private planDocumentationAction(finding: any): PlannedAction {
    if (finding.id === 'doc-001') {
      return {
        type: 'create-file',
        description: 'Create README.md file',
        target: 'README.md',
        details: {
          content: '# Project Name\n\nProject description goes here.\n',
        },
      };
    }

    if (finding.id === 'doc-002') {
      return {
        type: 'create-file',
        description: 'Create LICENSE file',
        target: 'LICENSE',
        details: {
          content: 'MIT License\n\n...\n',
        },
      };
    }

    return {
      type: 'report',
      description: finding.message,
      details: finding,
    };
  }

  /**
   * Plan security action
   */
  private planSecurityAction(finding: any): PlannedAction {
    if (finding.file) {
      return {
        type: 'update-gitignore',
        description: `Add ${finding.file} to .gitignore`,
        target: '.gitignore',
        details: {
          pattern: finding.file,
        },
      };
    }

    return {
      type: 'report',
      description: finding.message,
      details: finding,
    };
  }

  /**
   * Plan GitHub action
   */
  private planGitHubAction(finding: any): PlannedAction {
    return {
      type: 'report',
      description: finding.message,
      details: finding,
    };
  }

  /**
   * Estimate affected files
   */
  private estimateAffectedFiles(actions: PlannedAction[]): string[] {
    const files = new Set<string>();

    for (const action of actions) {
      if (action.target) {
        files.add(action.target);
      }
    }

    return Array.from(files);
  }

  /**
   * Estimate additions
   */
  private estimateAdditions(actions: PlannedAction[]): number {
    let additions = 0;

    for (const action of actions) {
      if (action.type === 'create-file') {
        additions += ESTIMATED_LINES_PER_FILE;
      } else if (action.type === 'update-gitignore') {
        additions += 1;
      }
    }

    return additions;
  }

  /**
   * Estimate deletions
   */
  private estimateDeletions(actions: PlannedAction[]): number {
    // For now, we don't estimate deletions
    return 0;
  }
}
