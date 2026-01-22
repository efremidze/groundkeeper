import { Phase } from './Phase';
import { GroundkeeperContext, AnalysisResult } from '../types';
/**
 * Analyze phase - Analyzes scanned data and generates findings
 */
export declare class AnalyzePhase extends Phase {
    name: string;
    protected run(context: GroundkeeperContext): Promise<AnalysisResult>;
    /**
     * Analyze a specific task
     */
    private analyzeTask;
    /**
     * Analyze documentation
     */
    private analyzeDocumentation;
    /**
     * Analyze GitHub setup
     */
    private analyzeGitHubSetup;
    /**
     * Analyze dependencies
     */
    private analyzeDependencies;
    /**
     * Analyze security
     */
    private analyzeSecurity;
    /**
     * Summarize findings by type
     */
    private summarizeByType;
}
//# sourceMappingURL=AnalyzePhase.d.ts.map