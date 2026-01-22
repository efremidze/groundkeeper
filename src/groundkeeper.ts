import * as path from 'path';
import { GroundkeeperContext, PhaseResult } from './types';
import { ConfigLoader } from './config';
import { ScanPhase, AnalyzePhase, PlanPhase, ProposePhase, ActPhase, Phase } from './phases';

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

    return this.executePhases(this.createPhases());
  }

  /**
   * Run specific phases
   */
  async runPhases(phaseNames: string[]): Promise<PhaseResult[]> {
    console.log(`🔧 Starting Groundkeeper (phases: ${phaseNames.join(', ')})...\n`);

    const phaseMap = this.createPhaseMap();
    const phases: Phase[] = [];

    for (const phaseName of phaseNames) {
      const phase = phaseMap.get(phaseName);
      
      if (!phase) {
        console.error(`Unknown phase: ${phaseName}`);
        continue;
      }

      phases.push(phase);
    }

    return this.executePhases(phases);
  }

  /**
   * Get the context
   */
  getContext(): GroundkeeperContext {
    return this.context;
  }

  private createPhases(): Phase[] {
    return [
      new ScanPhase(),
      new AnalyzePhase(),
      new PlanPhase(),
      new ProposePhase(),
      new ActPhase(),
    ];
  }

  private createPhaseMap(): Map<string, Phase> {
    return new Map(this.createPhases().map(phase => [phase.name, phase]));
  }

  private async executePhases(phases: Phase[]): Promise<PhaseResult[]> {
    const results: PhaseResult[] = [];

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
}
