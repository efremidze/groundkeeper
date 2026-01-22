import { CaretakerContext, PhaseResult } from './types';
/**
 * Main Caretaker runner
 */
export declare class Caretaker {
    private context;
    constructor(workingDirectory: string, configPath?: string);
    /**
     * Run Caretaker with all phases
     */
    run(): Promise<PhaseResult[]>;
    /**
     * Run specific phases
     */
    runPhases(phaseNames: string[]): Promise<PhaseResult[]>;
    /**
     * Get the context
     */
    getContext(): CaretakerContext;
}
//# sourceMappingURL=caretaker.d.ts.map