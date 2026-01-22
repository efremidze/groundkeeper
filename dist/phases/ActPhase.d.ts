import { Phase } from './Phase';
import { GroundkeeperContext } from '../types';
/**
 * Act phase - Executes approved actions (only if allowed)
 */
export declare class ActPhase extends Phase {
    name: string;
    protected run(context: GroundkeeperContext): Promise<any>;
    /**
     * Check if acting is allowed based on configuration
     */
    private isActingAllowed;
    /**
     * Generate output reports
     */
    private generateOutputs;
    /**
     * Generate report in specified format
     */
    private generateReport;
    /**
     * Generate JSON report
     */
    private generateJsonReport;
    /**
     * Generate Markdown report
     */
    private generateMarkdownReport;
}
//# sourceMappingURL=ActPhase.d.ts.map