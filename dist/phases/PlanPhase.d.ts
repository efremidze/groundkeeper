import { Phase } from './Phase';
import { GroundkeeperContext, Plan } from '../types';
/**
 * Plan phase - Creates a plan for actions to take based on analysis
 */
export declare class PlanPhase extends Phase {
    name: string;
    protected run(context: GroundkeeperContext): Promise<Plan>;
    /**
     * Plan action for a finding
     */
    private planActionForFinding;
    /**
     * Plan documentation action
     */
    private planDocumentationAction;
    /**
     * Plan security action
     */
    private planSecurityAction;
    /**
     * Plan GitHub action
     */
    private planGitHubAction;
    /**
     * Estimate affected files
     */
    private estimateAffectedFiles;
    /**
     * Estimate additions
     */
    private estimateAdditions;
    /**
     * Estimate deletions
     */
    private estimateDeletions;
}
//# sourceMappingURL=PlanPhase.d.ts.map