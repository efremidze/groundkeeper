import { GroundkeeperContext, PhaseResult } from '../types';
/**
 * Base class for all phases
 */
export declare abstract class Phase {
    /**
     * Phase name
     */
    abstract name: string;
    /**
     * Execute the phase
     * @param context Groundkeeper context
     * @returns Phase result
     */
    execute(context: GroundkeeperContext): Promise<PhaseResult>;
    /**
     * Run the phase logic
     * @param context Groundkeeper context
     * @returns Phase-specific data
     */
    protected abstract run(context: GroundkeeperContext): Promise<any>;
}
//# sourceMappingURL=Phase.d.ts.map