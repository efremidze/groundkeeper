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
exports.ScanPhase = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const Phase_1 = require("./Phase");
// Regex to extract repository owner and name from git remote URL
// Matches patterns like: git@github.com:owner/repo.git or https://github.com/owner/repo
const GIT_REMOTE_URL_PATTERN = /url = .*[:\/]([^\/]+)\/([^\/\n]+?)(?:\.git)?$/m;
/**
 * Scan phase - Scans the repository to collect information
 */
class ScanPhase extends Phase_1.Phase {
    constructor() {
        super(...arguments);
        this.name = 'scan';
    }
    async run(context) {
        const workingDir = context.workingDirectory;
        // Get repository information
        const repoInfo = await this.getRepositoryInfo(workingDir, context);
        // Scan files
        const files = await this.scanFiles(workingDir);
        // Collect metadata
        const metadata = await this.collectMetadata(workingDir);
        const result = {
            repository: repoInfo,
            files,
            metadata,
        };
        // Store result in context
        context.results.scan = result;
        return result;
    }
    /**
     * Get repository information
     */
    async getRepositoryInfo(workingDir, context) {
        // Try to get info from git
        let owner = 'unknown';
        let name = 'unknown';
        let defaultBranch = 'main';
        try {
            // Read from .git/config if available
            const gitConfigPath = path.join(workingDir, '.git', 'config');
            if (fs.existsSync(gitConfigPath)) {
                const gitConfig = fs.readFileSync(gitConfigPath, 'utf8');
                const remoteMatch = gitConfig.match(GIT_REMOTE_URL_PATTERN);
                if (remoteMatch) {
                    owner = remoteMatch[1];
                    name = remoteMatch[2];
                }
            }
            // Try to get default branch from HEAD
            const gitHeadPath = path.join(workingDir, '.git', 'HEAD');
            if (fs.existsSync(gitHeadPath)) {
                const headContent = fs.readFileSync(gitHeadPath, 'utf8').trim();
                const branchMatch = headContent.match(/ref: refs\/heads\/(.+)/);
                if (branchMatch) {
                    defaultBranch = branchMatch[1];
                }
            }
        }
        catch (error) {
            console.warn('Could not read git information:', error);
        }
        // Use config override if available
        if (context.config.repository?.defaultBranch) {
            defaultBranch = context.config.repository.defaultBranch;
        }
        return { owner, name, defaultBranch };
    }
    /**
     * Scan files in the repository
     */
    async scanFiles(workingDir) {
        const files = [];
        const ignoreDirs = new Set(['.git', 'node_modules', 'dist', '.groundkeeper']);
        const scanDirectory = (dir) => {
            const entries = fs.readdirSync(dir, { withFileTypes: true });
            for (const entry of entries) {
                if (ignoreDirs.has(entry.name)) {
                    continue;
                }
                const fullPath = path.join(dir, entry.name);
                const relativePath = path.relative(workingDir, fullPath);
                if (entry.isDirectory()) {
                    scanDirectory(fullPath);
                }
                else if (entry.isFile()) {
                    files.push(relativePath);
                }
            }
        };
        scanDirectory(workingDir);
        return files;
    }
    /**
     * Collect repository metadata
     */
    async collectMetadata(workingDir) {
        const metadata = {};
        // Check for package.json
        const packageJsonPath = path.join(workingDir, 'package.json');
        if (fs.existsSync(packageJsonPath)) {
            try {
                const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
                metadata.packageJson = {
                    name: packageJson.name,
                    version: packageJson.version,
                    dependencies: Object.keys(packageJson.dependencies || {}),
                    devDependencies: Object.keys(packageJson.devDependencies || {}),
                };
            }
            catch (error) {
                console.warn('Could not parse package.json:', error);
            }
        }
        // Check for README
        const readmeFiles = ['README.md', 'README.txt', 'README'];
        for (const readme of readmeFiles) {
            const readmePath = path.join(workingDir, readme);
            if (fs.existsSync(readmePath)) {
                metadata.hasReadme = true;
                break;
            }
        }
        // Check for LICENSE
        const licenseFiles = ['LICENSE', 'LICENSE.md', 'LICENSE.txt'];
        for (const license of licenseFiles) {
            const licensePath = path.join(workingDir, license);
            if (fs.existsSync(licensePath)) {
                metadata.hasLicense = true;
                break;
            }
        }
        // Check for .github directory
        const githubDir = path.join(workingDir, '.github');
        if (fs.existsSync(githubDir)) {
            metadata.hasGitHubFolder = true;
            // Check for workflows
            const workflowsDir = path.join(githubDir, 'workflows');
            if (fs.existsSync(workflowsDir)) {
                const workflows = fs.readdirSync(workflowsDir).filter(f => f.endsWith('.yml') || f.endsWith('.yaml'));
                metadata.workflows = workflows;
            }
        }
        return metadata;
    }
}
exports.ScanPhase = ScanPhase;
//# sourceMappingURL=ScanPhase.js.map