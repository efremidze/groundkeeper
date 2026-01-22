import { Phase } from './Phase';
import { CaretakerContext, Proposal } from '../types';
/**
 * Propose phase - Creates concrete proposals for changes
 */
export declare class ProposePhase extends Phase {
    name: string;
    protected run(context: CaretakerContext): Promise<Proposal>;
    /**
     * Create change from action
     */
    private createChangeFromAction;
    /**
     * Generate proposal title
     */
    private generateProposalTitle;
    /**
     * Generate proposal description
     */
    private generateProposalDescription;
    /**
     * Check if changes require approval
     */
    private requiresApproval;
}
//# sourceMappingURL=ProposePhase.d.ts.map