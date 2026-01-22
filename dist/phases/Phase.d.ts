import { CaretakerContext, PhaseResult } from '../types';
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
     * @param context Caretaker context
     * @returns Phase result
     */
    execute(context: CaretakerContext): Promise<PhaseResult>;
    /**
     * Run the phase logic
     * @param context Caretaker context
     * @returns Phase-specific data
     */
    protected abstract run(context: CaretakerContext): Promise<any>;
}
//# sourceMappingURL=Phase.d.ts.map