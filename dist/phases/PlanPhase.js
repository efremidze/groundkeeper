"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PlanPhase = void 0;
const Phase_1 = require("./Phase");
// Estimated lines per newly created file (for impact assessment)
const ESTIMATED_LINES_PER_FILE = 10;
/**
 * Plan phase - Creates a plan for actions to take based on analysis
 */
class PlanPhase extends Phase_1.Phase {
    constructor() {
        super(...arguments);
        this.name = 'plan';
    }
    async run(context) {
        if (!context.results.analyze) {
            throw new Error('Analyze phase must be completed before plan phase');
        }
        const actions = [];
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
        const plan = {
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
    planActionForFinding(finding, context) {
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
    planDocumentationAction(finding) {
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
    planSecurityAction(finding) {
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
    planGitHubAction(finding) {
        return {
            type: 'report',
            description: finding.message,
            details: finding,
        };
    }
    /**
     * Estimate affected files
     */
    estimateAffectedFiles(actions) {
        const files = new Set();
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
    estimateAdditions(actions) {
        let additions = 0;
        for (const action of actions) {
            if (action.type === 'create-file') {
                additions += ESTIMATED_LINES_PER_FILE;
            }
            else if (action.type === 'update-gitignore') {
                additions += 1;
            }
        }
        return additions;
    }
    /**
     * Estimate deletions
     */
    estimateDeletions(actions) {
        // For now, we don't estimate deletions
        return 0;
    }
}
exports.PlanPhase = PlanPhase;
//# sourceMappingURL=PlanPhase.js.map