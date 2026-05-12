import * as fs from 'fs';
import * as path from 'path';
import { execSync } from 'child_process';
import { SkillManifest, SupportedBackend, InstallResult, ResolvedDependency } from '../types';
import { DependencyResolver } from './resolver';

export class Installer {
  private resolver: DependencyResolver;
  private installDir: string;
  
  constructor(installDir?: string) {
    this.resolver = new DependencyResolver();
    this.installDir = installDir || this.getDefaultInstallDir();
  }
  
  /**
   * Get the default install directory for skills
   */
  private getDefaultInstallDir(): string {
    const home = process.env.HOME || process.env.USERPROFILE || '';
    return path.join(home, '.agent-skills-registry', 'installed');
  }
  
  /**
   * Install a skill for a specific backend
   */
  async installSkill(manifest: SkillManifest, backend: SupportedBackend): Promise<InstallResult> {
    const errors: string[] = [];
    
    // Ensure install directory exists
    if (!fs.existsSync(this.installDir)) {
      fs.mkdirSync(this.installDir, { recursive: true });
    }
    
    // Resolve dependencies
    let dependencies: ResolvedDependency[] = [];
    try {
      dependencies = await this.resolver.resolve(manifest);
    } catch (e: any) {
      errors.push(`Dependency resolution failed: ${e.message}`);
    }
    
    // Get install command for backend
    const installCmd = manifest.install?.[backend];
    if (!installCmd) {
      errors.push(`No install command available for backend: ${backend}`);
      return {
        success: false,
        skill: manifest.name,
        version: manifest.version,
        dependencies,
        errors
      };
    }
    
    // Execute install command
    try {
      console.log(`Installing ${manifest.name}@${manifest.version} for ${backend}...`);
      execSync(installCmd, { stdio: 'inherit' });
    } catch (e: any) {
      errors.push(`Install command failed: ${e.message}`);
    }
    
    // Save manifest locally
    this.saveLocalManifest(manifest, dependencies);
    
    return {
      success: errors.length === 0,
      skill: manifest.name,
      version: manifest.version,
      dependencies,
      errors
    };
  }
  
  /**
   * Save a manifest locally with its dependencies
   */
  private saveLocalManifest(manifest: SkillManifest, dependencies: ResolvedDependency[]): void {
    const skillDir = path.join(this.installDir, manifest.name);
    
    if (!fs.existsSync(skillDir)) {
      fs.mkdirSync(skillDir, { recursive: true });
    }
    
    const localManifest = {
      ...manifest,
      _local: {
        installedAt: new Date().toISOString(),
        dependencies: dependencies.map(d => `${d.name}@${d.version}`)
      }
    };
    
    fs.writeFileSync(
      path.join(skillDir, 'skill.json'),
      JSON.stringify(localManifest, null, 2),
      'utf-8'
    );
  }
  
  /**
   * List installed skills
   */
  listInstalled(): { name: string; version: string; installedAt: string }[] {
    if (!fs.existsSync(this.installDir)) {
      return [];
    }
    
    const skills: { name: string; version: string; installedAt: string }[] = [];
    
    const entries = fs.readdirSync(this.installDir);
    for (const entry of entries) {
      const manifestPath = path.join(this.installDir, entry, 'skill.json');
      if (fs.existsSync(manifestPath)) {
        try {
          const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
          skills.push({
            name: manifest.name,
            version: manifest.version,
            installedAt: manifest._local?.installedAt || 'unknown'
          });
        } catch {
          // Skip invalid manifests
        }
      }
    }
    
    return skills.sort((a, b) => a.name.localeCompare(b.name));
  }
  
  /**
   * Remove an installed skill
   */
  uninstall(skillName: string): boolean {
    const skillDir = path.join(this.installDir, skillName);
    
    if (!fs.existsSync(skillDir)) {
      return false;
    }
    
    fs.rmSync(skillDir, { recursive: true, force: true });
    return true;
  }
  
  /**
   * Get install directory path
   */
  getInstallDir(): string {
    return this.installDir;
  }

  /**
   * Update the version in the local manifest
   */
  updateLocalVersion(skillName: string, newVersion: string): void {
    const skillDir = path.join(this.installDir, skillName);
    const manifestPath = path.join(skillDir, 'skill.json');

    if (!fs.existsSync(manifestPath)) {
      throw new Error(`No manifest found for ${skillName}`);
    }

    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
    manifest.version = newVersion;
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf-8');
  }
}