import { Phase } from './Phase';
import { CaretakerContext, ScanResult } from '../types';
/**
 * Scan phase - Scans the repository to collect information
 */
export declare class ScanPhase extends Phase {
    name: string;
    protected run(context: CaretakerContext): Promise<ScanResult>;
    /**
     * Get repository information
     */
    private getRepositoryInfo;
    /**
     * Scan files in the repository
     */
    private scanFiles;
    /**
     * Collect repository metadata
     */
    private collectMetadata;
}
//# sourceMappingURL=ScanPhase.d.ts.map