"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.ActPhase = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const Phase_1 = require("./Phase");
/**
 * Act phase - Executes approved actions (only if allowed)
 */
class ActPhase extends Phase_1.Phase {
    constructor() {
        super(...arguments);
        this.name = 'act';
    }
    async run(context) {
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
    isActingAllowed(context) {
        // Check if any action types are enabled
        const actions = context.config.actions;
        return !!(actions?.createPullRequests ||
            actions?.createIssues ||
            actions?.generateReports);
    }
    /**
     * Generate output reports
     */
    async generateOutputs(context) {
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
    generateReport(context, format) {
        if (format === 'json') {
            return this.generateJsonReport(context);
        }
        else {
            return this.generateMarkdownReport(context);
        }
    }
    /**
     * Generate JSON report
     */
    generateJsonReport(context) {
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
    generateMarkdownReport(context) {
        const lines = [];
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
        lines.push('*Generated by Caretaker*');
        return lines.join('\n');
    }
}
exports.ActPhase = ActPhase;
//# sourceMappingURL=ActPhase.js.map