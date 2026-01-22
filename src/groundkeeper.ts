import * as path from 'path';
import { GroundkeeperContext, PhaseResult } from './types';
import { ConfigLoader } from './config';
import { ScanPhase, AnalyzePhase, PlanPhase, ProposePhase, ActPhase } from './phases';

/**
 * Main Groundkeeper runner
 */
export class Groundkeeper {
  private context: GroundkeeperContext;

  constructor(workingDirectory: string, configPath?: string) {
    // Load configuration
    const configFile = configPath || ConfigLoader.findConfigFile(workingDirectory) || 'groundkeeper.yml';
    const config = ConfigLoader.loadConfig(path.resolve(workingDirectory, configFile));

    // Validate configuration
    ConfigLoader.validateConfig(config);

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
  async run(): Promise<PhaseResult[]> {
    console.log('🔧 Starting Groundkeeper...\n');

    const results: PhaseResult[] = [];

    // Execute phases in order
    const phases = [
      new ScanPhase(),
      new AnalyzePhase(),
      new PlanPhase(),
      new ProposePhase(),
      new ActPhase(),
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
  async runPhases(phaseNames: string[]): Promise<PhaseResult[]> {
    console.log(`🔧 Starting Groundkeeper (phases: ${phaseNames.join(', ')})...\n`);

    const results: PhaseResult[] = [];
    const allPhases = {
      scan: new ScanPhase(),
      analyze: new AnalyzePhase(),
      plan: new PlanPhase(),
      propose: new ProposePhase(),
      act: new ActPhase(),
    };

    for (const phaseName of phaseNames) {
      const phase = allPhases[phaseName as keyof typeof allPhases];
      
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
  getContext(): GroundkeeperContext {
    return this.context;
  }
}
