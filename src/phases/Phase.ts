import { GroundkeeperContext, PhaseResult } from '../types';

/**
 * Base class for all phases
 */
export abstract class Phase {
  /**
   * Phase name
   */
  abstract name: string;

  /**
   * Execute the phase
   * @param context Groundkeeper context
   * @returns Phase result
   */
  async execute(context: GroundkeeperContext): Promise<PhaseResult> {
    console.log(`[${this.name}] Starting phase...`);
    const startTime = Date.now();

    try {
      const data = await this.run(context);
      const duration = Date.now() - startTime;

      console.log(`[${this.name}] Phase completed in ${duration}ms`);

      return {
        phase: this.name,
        success: true,
        timestamp: new Date(),
        data,
      };
    } catch (error) {
      const duration = Date.now() - startTime;
      console.error(`[${this.name}] Phase failed after ${duration}ms:`, error);

      return {
        phase: this.name,
        success: false,
        timestamp: new Date(),
        errors: [error instanceof Error ? error.message : String(error)],
      };
    }
  }

  /**
   * Run the phase logic
   * @param context Groundkeeper context
   * @returns Phase-specific data
   */
  protected abstract run(context: GroundkeeperContext): Promise<any>;
}
