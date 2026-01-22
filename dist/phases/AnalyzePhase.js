"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnalyzePhase = void 0;
const Phase_1 = require("./Phase");
/**
 * Analyze phase - Analyzes scanned data and generates findings
 */
class AnalyzePhase extends Phase_1.Phase {
    constructor() {
        super(...arguments);
        this.name = 'analyze';
    }
    async run(context) {
        if (!context.results.scan) {
            throw new Error('Scan phase must be completed before analyze phase');
        }
        const findings = [];
        // Analyze based on configured tasks
        const analyzedTypes = new Set();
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
        const result = {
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
    async analyzeTask(task, context) {
        const findings = [];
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
    analyzeDocumentation(context) {
        const findings = [];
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
    analyzeGitHubSetup(context) {
        const findings = [];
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
    analyzeDependencies(context) {
        const findings = [];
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
    analyzeSecurity(context) {
        const findings = [];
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
    summarizeByType(findings) {
        const summary = {};
        for (const finding of findings) {
            summary[finding.type] = (summary[finding.type] || 0) + 1;
        }
        return summary;
    }
}
exports.AnalyzePhase = AnalyzePhase;
//# sourceMappingURL=AnalyzePhase.js.map