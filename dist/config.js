"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConfigLoader = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const yaml = __importStar(require("js-yaml"));
/**
 * Default configuration
 */
const DEFAULT_CONFIG = {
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
        directory: '.caretaker',
        format: 'markdown',
    },
};
/**
 * Load and parse caretaker configuration
 */
class ConfigLoader {
    /**
     * Load configuration from a file
     * @param configPath Path to configuration file
     * @returns Parsed configuration
     */
    static loadConfig(configPath) {
        try {
            const absolutePath = path.resolve(configPath);
            if (!fs.existsSync(absolutePath)) {
                console.warn(`Configuration file not found: ${absolutePath}`);
                console.log('Using default configuration');
                return DEFAULT_CONFIG;
            }
            const fileContent = fs.readFileSync(absolutePath, 'utf8');
            // yaml.load() is safe by default in v4+
            const parsedConfig = yaml.load(fileContent);
            // Merge with defaults
            return this.mergeWithDefaults(parsedConfig);
        }
        catch (error) {
            console.error(`Error loading configuration: ${error}`);
            throw error;
        }
    }
    /**
     * Validate configuration
     * @param config Configuration to validate
     * @returns Whether configuration is valid
     */
    static validateConfig(config) {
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
    static mergeWithDefaults(config) {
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
    static findConfigFile(directory) {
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
exports.ConfigLoader = ConfigLoader;
//# sourceMappingURL=config.js.map