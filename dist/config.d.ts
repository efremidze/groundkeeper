import { GroundkeeperConfig } from './types';
/**
 * Load and parse caretaker configuration
 */
export declare class ConfigLoader {
    /**
     * Load configuration from a file
     * @param configPath Path to configuration file
     * @returns Parsed configuration
     */
    static loadConfig(configPath: string): GroundkeeperConfig;
    /**
     * Validate configuration
     * @param config Configuration to validate
     * @returns Whether configuration is valid
     */
    static validateConfig(config: GroundkeeperConfig): boolean;
    /**
     * Merge configuration with defaults
     * @param config Partial configuration
     * @returns Complete configuration
     */
    private static mergeWithDefaults;
    /**
     * Find configuration file in directory
     * @param directory Directory to search
     * @returns Path to configuration file or null
     */
    static findConfigFile(directory: string): string | null;
}
//# sourceMappingURL=config.d.ts.map