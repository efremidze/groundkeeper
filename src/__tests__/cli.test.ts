import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import { execSync } from 'child_process';

describe('CLI', () => {
  let tempDir: string;
  const cliPath = path.join(__dirname, '../../dist/cli.js');

  beforeEach(() => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'groundkeeper-cli-test-'));
  });

  afterEach(() => {
    if (fs.existsSync(tempDir)) {
      fs.rmSync(tempDir, { recursive: true });
    }
  });

  describe('init command', () => {
    it('should create groundkeeper.yml in non-existent directory', () => {
      const targetDir = path.join(tempDir, 'new-dir');
      
      const output = execSync(`node ${cliPath} init -d ${targetDir}`, {
        encoding: 'utf8',
      });

      expect(output).toContain('Created');
      expect(fs.existsSync(path.join(targetDir, 'groundkeeper.yml'))).toBe(true);
      
      const content = fs.readFileSync(path.join(targetDir, 'groundkeeper.yml'), 'utf8');
      expect(content).toContain("version: '1.0'");
      expect(content).toContain('repository:');
      expect(content).toContain('tasks:');
    });

    it('should create groundkeeper.yml in existing directory', () => {
      const output = execSync(`node ${cliPath} init -d ${tempDir}`, {
        encoding: 'utf8',
      });

      expect(output).toContain('Created');
      expect(fs.existsSync(path.join(tempDir, 'groundkeeper.yml'))).toBe(true);
    });

    it('should fail if groundkeeper.yml already exists', () => {
      // Create the file first
      execSync(`node ${cliPath} init -d ${tempDir}`);

      // Try to create it again
      try {
        execSync(`node ${cliPath} init -d ${tempDir}`, {
          encoding: 'utf8',
        });
        fail('Should have thrown an error');
      } catch (error: any) {
        expect(error.message).toContain('already exists');
      }
    });
  });

  describe('version', () => {
    it('should display version', () => {
      const output = execSync(`node ${cliPath} --version`, {
        encoding: 'utf8',
      });

      expect(output.trim()).toMatch(/^\d+\.\d+\.\d+$/);
    });
  });
});
