import { Caretaker } from '../caretaker';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';

describe('Caretaker', () => {
  let tempDir: string;

  beforeEach(() => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'caretaker-test-'));
    
    // Create a basic config file
    const configContent = `
version: '1.0'
actions:
  generateReports: true
output:
  directory: .caretaker
  format: markdown
`;
    fs.writeFileSync(path.join(tempDir, 'caretaker.yml'), configContent);
    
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
      const caretaker = new Caretaker(tempDir);
      const results = await caretaker.run();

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
      const caretaker = new Caretaker(tempDir);
      await caretaker.run();

      const reportPath = path.join(tempDir, '.caretaker', 'report.md');
      expect(fs.existsSync(reportPath)).toBe(true);

      const reportContent = fs.readFileSync(reportPath, 'utf8');
      expect(reportContent).toContain('# Caretaker Report');
      expect(reportContent).toContain('Generated:');
    });

    it('should collect repository information', async () => {
      const caretaker = new Caretaker(tempDir);
      await caretaker.run();

      const context = caretaker.getContext();
      expect(context.results.scan).toBeDefined();
      expect(context.results.scan?.repository).toBeDefined();
      expect(context.results.scan?.files).toContain('README.md');
      expect(context.results.scan?.files).toContain('LICENSE');
    });
  });

  describe('runPhases', () => {
    it('should execute only specified phases', async () => {
      const caretaker = new Caretaker(tempDir);
      const results = await caretaker.runPhases(['scan', 'analyze']);

      expect(results).toHaveLength(2);
      expect(results[0].phase).toBe('scan');
      expect(results[1].phase).toBe('analyze');
    });
  });

  describe('context', () => {
    it('should initialize context correctly', () => {
      const caretaker = new Caretaker(tempDir);
      const context = caretaker.getContext();

      expect(context.config).toBeDefined();
      expect(context.workingDirectory).toBe(tempDir);
      expect(context.results).toEqual({});
    });
  });
});
