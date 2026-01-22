/**
 * Groundkeeper configuration schema
 */
export interface GroundkeeperConfig {
    /**
     * Version of the configuration schema
     */
    version: string;
    /**
     * Repository settings
     */
    repository?: {
        /**
         * Default branch name
         */
        defaultBranch?: string;
    };
    /**
     * Maintenance tasks to perform
     */
    tasks?: Task[];
    /**
     * Actions to perform based on analysis
     */
    actions?: {
        /**
         * Whether to create pull requests
         */
        createPullRequests?: boolean;
        /**
         * Whether to create issues for findings
         */
        createIssues?: boolean;
        /**
         * Whether to generate reports
         */
        generateReports?: boolean;
    };
    /**
     * Output settings
     */
    output?: {
        /**
         * Output directory for reports
         */
        directory?: string;
        /**
         * Output format (json, markdown, html)
         */
        format?: 'json' | 'markdown' | 'html';
    };
}
/**
 * A maintenance task
 */
export interface Task {
    /**
     * Task identifier
     */
    id: string;
    /**
     * Task type
     */
    type: string;
    /**
     * Task description
     */
    description?: string;
    /**
     * Whether task is enabled
     */
    enabled?: boolean;
    /**
     * Task-specific configuration
     */
    config?: Record<string, any>;
}
/**
 * Result of a phase execution
 */
export interface PhaseResult {
    /**
     * Phase name
     */
    phase: string;
    /**
     * Whether the phase succeeded
     */
    success: boolean;
    /**
     * Phase execution timestamp
     */
    timestamp: Date;
    /**
     * Phase execution data
     */
    data?: any;
    /**
     * Errors encountered during phase
     */
    errors?: string[];
}
/**
 * Scan results
 */
export interface ScanResult {
    /**
     * Repository information
     */
    repository: {
        name: string;
        owner: string;
        defaultBranch: string;
    };
    /**
     * Scanned files
     */
    files: string[];
    /**
     * Repository metadata
     */
    metadata: Record<string, any>;
}
/**
 * Analysis findings
 */
export interface AnalysisResult {
    /**
     * Findings from analysis
     */
    findings: Finding[];
    /**
     * Analysis summary
     */
    summary: {
        total: number;
        byType: Record<string, number>;
    };
}
/**
 * A finding from analysis
 */
export interface Finding {
    /**
     * Finding ID
     */
    id: string;
    /**
     * Finding type
     */
    type: string;
    /**
     * Severity level
     */
    severity: 'info' | 'warning' | 'error';
    /**
     * Finding message
     */
    message: string;
    /**
     * File path if applicable
     */
    file?: string;
    /**
     * Suggested fix
     */
    suggestion?: string;
}
/**
 * Execution plan
 */
export interface Plan {
    /**
     * Actions to be taken
     */
    actions: PlannedAction[];
    /**
     * Estimated changes
     */
    changes: {
        files: string[];
        additions: number;
        deletions: number;
    };
}
/**
 * A planned action
 */
export interface PlannedAction {
    /**
     * Action type
     */
    type: string;
    /**
     * Action description
     */
    description: string;
    /**
     * Target (file, issue, PR, etc.)
     */
    target?: string;
    /**
     * Action details
     */
    details?: any;
}
/**
 * Proposal for changes
 */
export interface Proposal {
    /**
     * Proposal title
     */
    title: string;
    /**
     * Proposal description
     */
    description: string;
    /**
     * Proposed changes
     */
    changes: Change[];
    /**
     * Whether requires manual approval
     */
    requiresApproval: boolean;
}
/**
 * A proposed change
 */
export interface Change {
    /**
     * Change type
     */
    type: 'create' | 'update' | 'delete';
    /**
     * Target file or resource
     */
    target: string;
    /**
     * Change content
     */
    content?: string;
    /**
     * Change reason
     */
    reason: string;
}
/**
 * Context passed through phases
 */
export interface GroundkeeperContext {
    /**
     * Configuration
     */
    config: GroundkeeperConfig;
    /**
     * Current working directory
     */
    workingDirectory: string;
    /**
     * Results from each phase
     */
    results: {
        scan?: ScanResult;
        analyze?: AnalysisResult;
        plan?: Plan;
        propose?: Proposal;
    };
    /**
     * Whether running in GitHub Actions
     */
    isGitHubActions: boolean;
    /**
     * GitHub token if available
     */
    githubToken?: string;
}
//# sourceMappingURL=types.d.ts.map