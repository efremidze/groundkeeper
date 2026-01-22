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
exports.Groundkeeper = void 0;
const path = __importStar(require("path"));
const config_1 = require("./config");
const phases_1 = require("./phases");
/**
 * Main Groundkeeper runner
 */
class Groundkeeper {
    constructor(workingDirectory, configPath) {
        // Load configuration
        const configFile = configPath || config_1.ConfigLoader.findConfigFile(workingDirectory) || 'groundkeeper.yml';
        const config = config_1.ConfigLoader.loadConfig(path.resolve(workingDirectory, configFile));
        // Validate configuration
        config_1.ConfigLoader.validateConfig(config);
        // Initialize context
        this.context = {
            config,
            workingDirectory: path.resolve(workingDirectory),
            results: {},
            isGitHubActions: process.env.GITHUB_ACTIONS === 'true',
            githubToken: process.env.GITHUB_TOKEN,
        };
    }
    /**
     * Run Groundkeeper with all phases
     */
    async run() {
        console.log('🔧 Starting Groundkeeper...\n');
        const results = [];
        // Execute phases in order
        const phases = [
            new phases_1.ScanPhase(),
            new phases_1.AnalyzePhase(),
            new phases_1.PlanPhase(),
            new phases_1.ProposePhase(),
            new phases_1.ActPhase(),
        ];
        for (const phase of phases) {
            const result = await phase.execute(this.context);
            results.push(result);
            // Stop if phase failed
            if (!result.success) {
                console.error(`\n❌ Phase '${phase.name}' failed. Stopping execution.\n`);
                break;
            }
            console.log(''); // Add spacing between phases
        }
        console.log('✅ Groundkeeper completed\n');
        return results;
    }
    /**
     * Run specific phases
     */
    async runPhases(phaseNames) {
        console.log(`🔧 Starting Groundkeeper (phases: ${phaseNames.join(', ')})...\n`);
        const results = [];
        const allPhases = {
            scan: new phases_1.ScanPhase(),
            analyze: new phases_1.AnalyzePhase(),
            plan: new phases_1.PlanPhase(),
            propose: new phases_1.ProposePhase(),
            act: new phases_1.ActPhase(),
        };
        for (const phaseName of phaseNames) {
            const phase = allPhases[phaseName];
            if (!phase) {
                console.error(`Unknown phase: ${phaseName}`);
                continue;
            }
            const result = await phase.execute(this.context);
            results.push(result);
            if (!result.success) {
                console.error(`\n❌ Phase '${phase.name}' failed. Stopping execution.\n`);
                break;
            }
            console.log('');
        }
        console.log('✅ Groundkeeper completed\n');
        return results;
    }
    /**
     * Get the context
     */
    getContext() {
        return this.context;
    }
}
exports.Groundkeeper = Groundkeeper;
//# sourceMappingURL=groundkeeper.js.map