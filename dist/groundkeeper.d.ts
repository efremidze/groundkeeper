import { GroundkeeperContext, PhaseResult } from './types';
/**
 * Main Groundkeeper runner
 */
export declare class Groundkeeper {
    private context;
    constructor(workingDirectory: string, configPath?: string);
    /**
     * Run Groundkeeper with all phases
     */
    run(): Promise<PhaseResult[]>;
    /**
     * Run specific phases
     */
    runPhases(phaseNames: string[]): Promise<PhaseResult[]>;
    /**
     * Get the context
     */
    getContext(): GroundkeeperContext;
}
//# sourceMappingURL=groundkeeper.d.ts.map