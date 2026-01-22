import { Groundkeeper } from '../groundkeeper';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';

describe('Groundkeeper', () => {
  let tempDir: string;

  beforeEach(() => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'groundkeeper-test-'));
    
    // Create a basic config file
    const configContent = `
version: '1.0'
actions:
  generateReports: true
output:
  directory: .groundkeeper
  format: markdown
`;
    fs.writeFileSync(path.join(tempDir, 'groundkeeper.yml'), configContent);
    
    // Create a basic repository structure
    fs.writeFileSync(path.join(tempDir, 'README.md'), '# Test Project');
    fs.writeFileSync(path.join(tempDir, 'LICENSE'), 'MIT License');
  });

  afterEach(() => {
    if (fs.existsSync(tempDir)) {
      fs.rmSync(tempDir, { recursive: true });
    }
  });

  describe('run', () => {
    it('should execute all phases successfully', async () => {
      const groundkeeper = new Groundkeeper(tempDir);
      const results = await groundkeeper.run();

      expect(results).toHaveLength(5); // scan, analyze, plan, propose, act
      expect(results[0].phase).toBe('scan');
      expect(results[0].success).toBe(true);
      expect(results[1].phase).toBe('analyze');
      expect(results[1].success).toBe(true);
      expect(results[2].phase).toBe('plan');
      expect(results[2].success).toBe(true);
      expect(results[3].phase).toBe('propose');
      expect(results[3].success).toBe(true);
      expect(results[4].phase).toBe('act');
      expect(results[4].success).toBe(true);
    });

    it('should generate a report file', async () => {
      const groundkeeper = new Groundkeeper(tempDir);
      await groundkeeper.run();

      const reportPath = path.join(tempDir, '.groundkeeper', 'report.md');
      expect(fs.existsSync(reportPath)).toBe(true);

      const reportContent = fs.readFileSync(reportPath, 'utf8');
      expect(reportContent).toContain('# Groundkeeper Report');
      expect(reportContent).toContain('Generated:');
    });

    it('should collect repository information', async () => {
      const groundkeeper = new Groundkeeper(tempDir);
      await groundkeeper.run();

      const context = groundkeeper.getContext();
      expect(context.results.scan).toBeDefined();
      expect(context.results.scan?.repository).toBeDefined();
      expect(context.results.scan?.files).toContain('README.md');
      expect(context.results.scan?.files).toContain('LICENSE');
    });
  });

  describe('runPhases', () => {
    it('should execute only specified phases', async () => {
      const groundkeeper = new Groundkeeper(tempDir);
      const results = await groundkeeper.runPhases(['scan', 'analyze']);

      expect(results).toHaveLength(2);
      expect(results[0].phase).toBe('scan');
      expect(results[1].phase).toBe('analyze');
    });
  });

  describe('context', () => {
    it('should initialize context correctly', () => {
      const groundkeeper = new Groundkeeper(tempDir);
      const context = groundkeeper.getContext();

      expect(context.config).toBeDefined();
      expect(context.workingDirectory).toBe(tempDir);
      expect(context.results).toEqual({});
    });
  });
});
