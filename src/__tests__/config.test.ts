import { ConfigLoader } from '../config';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';

describe('ConfigLoader', () => {
  let tempDir: string;

  beforeEach(() => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'groundkeeper-test-'));
  });

  afterEach(() => {
    if (fs.existsSync(tempDir)) {
      fs.rmSync(tempDir, { recursive: true });
    }
  });

  describe('loadConfig', () => {
    it('should load a valid configuration file', () => {
      const configPath = path.join(tempDir, 'groundkeeper.yml');
      const configContent = `
version: '1.0'
repository:
  defaultBranch: main
tasks:
  - id: test
    type: test-type
    enabled: true
`;
      fs.writeFileSync(configPath, configContent);

      const config = ConfigLoader.loadConfig(configPath);

      expect(config.version).toBe('1.0');
      expect(config.repository?.defaultBranch).toBe('main');
      expect(config.tasks).toHaveLength(1);
      expect(config.tasks![0].id).toBe('test');
    });

    it('should return default config when file does not exist', () => {
      const configPath = path.join(tempDir, 'nonexistent.yml');

      const config = ConfigLoader.loadConfig(configPath);

      expect(config.version).toBe('1.0');
      expect(config.actions?.generateReports).toBe(true);
    });
  });

  describe('validateConfig', () => {
    it('should validate a correct configuration', () => {
      const config = {
        version: '1.0',
        tasks: [
          { id: 'test', type: 'test-type' }
        ],
        actions: {
          generateReports: true,
        },
        output: {
          format: 'markdown' as const,
        },
      };

      expect(() => ConfigLoader.validateConfig(config)).not.toThrow();
    });

    it('should throw error if version is missing', () => {
      const config = {
        version: '',
      };

      expect(() => ConfigLoader.validateConfig(config)).toThrow('Configuration must have a version');
    });

    it('should throw error if version format is invalid', () => {
      const config = {
        version: 'invalid',
      };

      expect(() => ConfigLoader.validateConfig(config)).toThrow('Version must be in format X.Y');
    });

    it('should throw error if task is missing id', () => {
      const config = {
        version: '1.0',
        tasks: [
          { type: 'test-type' } as any
        ],
      };

      expect(() => ConfigLoader.validateConfig(config)).toThrow('Each task must have an id');
    });

    it('should throw error if output format is invalid', () => {
      const config = {
        version: '1.0',
        output: {
          format: 'invalid' as any,
        },
      };

      expect(() => ConfigLoader.validateConfig(config)).toThrow('Invalid output format');
    });
  });

  describe('findConfigFile', () => {
    it('should find groundkeeper.yml', () => {
      const configPath = path.join(tempDir, 'groundkeeper.yml');
      fs.writeFileSync(configPath, 'version: "1.0"');

      const found = ConfigLoader.findConfigFile(tempDir);

      expect(found).toBe(configPath);
    });

    it('should find groundkeeper.yaml', () => {
      const configPath = path.join(tempDir, 'groundkeeper.yaml');
      fs.writeFileSync(configPath, 'version: "1.0"');

      const found = ConfigLoader.findConfigFile(tempDir);

      expect(found).toBe(configPath);
    });

    it('should return null if no config file found', () => {
      const found = ConfigLoader.findConfigFile(tempDir);

      expect(found).toBeNull();
    });
  });
});
