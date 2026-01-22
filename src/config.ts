import * as fs from 'fs';
import * as path from 'path';
import * as yaml from 'js-yaml';
import { GroundkeeperConfig } from './types';

/**
 * Default configuration
 */
const DEFAULT_CONFIG: GroundkeeperConfig = {
  version: '1.0',
  repository: {
    defaultBranch: 'main',
  },
  tasks: [],
  actions: {
    createPullRequests: false,
    createIssues: false,
    generateReports: true,
  },
  output: {
    directory: '.groundkeeper',
    format: 'markdown',
  },
};

/**
 * Load and parse groundkeeper configuration
 */
export class ConfigLoader {
  /**
   * Load configuration from a file
   * @param configPath Path to configuration file
   * @returns Parsed configuration
   */
  static loadConfig(configPath: string): GroundkeeperConfig {
    try {
      const absolutePath = path.resolve(configPath);
      
      if (!fs.existsSync(absolutePath)) {
        console.warn(`Configuration file not found: ${absolutePath}`);
        console.log('Using default configuration');
        return DEFAULT_CONFIG;
      }

      const fileContent = fs.readFileSync(absolutePath, 'utf8');
      // yaml.load() is safe by default in v4+
      const parsedConfig = yaml.load(fileContent) as Partial<GroundkeeperConfig>;

      // Merge with defaults
      return this.mergeWithDefaults(parsedConfig);
    } catch (error) {
      console.error(`Error loading configuration: ${error}`);
      throw error;
    }
  }

  /**
   * Validate configuration
   * @param config Configuration to validate
   * @returns Whether configuration is valid
   */
  static validateConfig(config: GroundkeeperConfig): boolean {
    if (!config.version) {
      throw new Error('Configuration must have a version');
    }

    // Validate version format
    if (!config.version.match(/^\d+\.\d+$/)) {
      throw new Error('Version must be in format X.Y');
    }

    // Validate tasks
    if (config.tasks) {
      for (const task of config.tasks) {
        if (!task.id) {
          throw new Error('Each task must have an id');
        }
        if (!task.type) {
          throw new Error('Each task must have a type');
        }
      }
    }

    // Validate output format
    if (config.output?.format) {
      const validFormats = ['json', 'markdown', 'html'];
      if (!validFormats.includes(config.output.format)) {
        throw new Error(`Invalid output format: ${config.output.format}. Must be one of: ${validFormats.join(', ')}`);
      }
    }

    return true;
  }

  /**
   * Merge configuration with defaults
   * @param config Partial configuration
   * @returns Complete configuration
   */
  private static mergeWithDefaults(config: Partial<GroundkeeperConfig>): GroundkeeperConfig {
    return {
      version: config.version || DEFAULT_CONFIG.version,
      repository: {
        ...DEFAULT_CONFIG.repository,
        ...config.repository,
      },
      tasks: config.tasks || DEFAULT_CONFIG.tasks,
      actions: {
        ...DEFAULT_CONFIG.actions,
        ...config.actions,
      },
      output: {
        ...DEFAULT_CONFIG.output,
        ...config.output,
      },
    };
  }

  /**
   * Find configuration file in directory
   * @param directory Directory to search
   * @returns Path to configuration file or null
   */
  static findConfigFile(directory: string): string | null {
    const possibleNames = ['groundkeeper.yml', 'groundkeeper.yaml', '.groundkeeper.yml', '.groundkeeper.yaml'];
    
    for (const name of possibleNames) {
      const filePath = path.join(directory, name);
      if (fs.existsSync(filePath)) {
        return filePath;
      }
    }

    return null;
  }
}
