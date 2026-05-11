import semver from 'semver';
import { SkillManifest, ResolvedDependency } from '../types';

export class DependencyResolver {
  private cache: Map<string, SkillManifest> = new Map();
  
  /**
   * Resolve dependencies for a skill manifest
   */
  async resolve(manifest: SkillManifest): Promise<ResolvedDependency[]> {
    const resolved: ResolvedDependency[] = [];
    const visited = new Set<string>();
    const path: string[] = [];
    
    await this.resolveRecursive(manifest, resolved, visited, path);
    
    return resolved;
  }
  
  private async resolveRecursive(
    manifest: SkillManifest,
    resolved: ResolvedDependency[],
    visited: Set<string>,
    path: string[]
  ): Promise<void> {
    const key = `${manifest.name}@${manifest.version}`;
    
    // Check for circular dependencies
    if (path.includes(key)) {
      throw new Error(`Circular dependency detected: ${path.join(' -> ')} -> ${key}`);
    }
    
    // Skip already resolved
    if (visited.has(key)) {
      return;
    }
    
    visited.add(key);
    path.push(key);
    
    // Add this manifest
    resolved.push({
      name: manifest.name,
      version: manifest.version,
      manifest,
      path: [...path]
    });
    
    // Resolve dependencies
    if (manifest.dependencies && manifest.dependencies.length > 0) {
      for (const dep of manifest.dependencies) {
        const depManifest = this.parseDependency(dep);
        if (depManifest) {
          // In a real implementation, this would fetch from registry
          // For now, we just validate the format
          await this.resolveRecursive(depManifest, resolved, visited, path);
        }
      }
    }
    
    path.pop();
  }
  
  /**
   * Parse a dependency string like "package@^1.0.0"
   */
  parseDependency(depStr: string): SkillManifest | null {
    const match = depStr.match(/^([^@]+)@(.+)$/);
    if (!match) {
      return null;
    }
    
    return {
      name: match[1],
      version: match[2],
      description: ''
    };
  }
  
  /**
   * Check if a version satisfies a range
   */
  satisfies(version: string, range: string): boolean {
    try {
      return semver.satisfies(version, range);
    } catch {
      return false;
    }
  }
  
  /**
   * Find the best version from a list
   */
  findBestVersion(versions: string[], range: string): string | null {
    const validVersions = versions.filter(v => this.satisfies(v, range));
    if (validVersions.length === 0) return null;
    
    return validVersions.sort((a, b) => semver.rcompare(a, b))[0];
  }
  
  /**
   * Detect conflicts between skills
   */
  detectConflicts(skills: SkillManifest[]): string[] {
    const conflicts: string[] = [];
    const nameMap = new Map<string, string>();
    
    for (const skill of skills) {
      if (nameMap.has(skill.name)) {
        conflicts.push(`Duplicate skill: ${skill.name}`);
      } else {
        nameMap.set(skill.name, skill.version);
      }
      
      // Check declared conflicts
      if (skill.conflicts) {
        for (const conflict of skill.conflicts) {
          if (nameMap.has(conflict)) {
            conflicts.push(`${skill.name} conflicts with ${conflict}`);
          }
        }
      }
    }
    
    return conflicts;
  }
  
  /**
   * Topological sort for installation order
   */
  topologicalSort(dependencies: ResolvedDependency[]): ResolvedDependency[] {
    const depsMap = new Map<string, ResolvedDependency>();
    const inDegree = new Map<string, number>();
    const adjList = new Map<string, string[]>();
    
    for (const dep of dependencies) {
      depsMap.set(dep.name, dep);
      inDegree.set(dep.name, 0);
      adjList.set(dep.name, []);
    }
    
    // Build graph
    for (const dep of dependencies) {
      if (dep.manifest.dependencies) {
        for (const depStr of dep.manifest.dependencies) {
          const parsed = this.parseDependency(depStr);
          if (parsed && depsMap.has(parsed.name)) {
            adjList.get(parsed.name)!.push(dep.name);
            inDegree.set(dep.name, (inDegree.get(dep.name) || 0) + 1);
          }
        }
      }
    }
    
    // Kahn's algorithm
    const queue: string[] = [];
    for (const [name, degree] of inDegree) {
      if (degree === 0) queue.push(name);
    }
    
    const sorted: ResolvedDependency[] = [];
    while (queue.length > 0) {
      const name = queue.shift()!;
      sorted.push(depsMap.get(name)!);
      
      for (const neighbor of adjList.get(name) || []) {
        const newDegree = (inDegree.get(neighbor) || 0) - 1;
        inDegree.set(neighbor, newDegree);
        if (newDegree === 0) queue.push(neighbor);
      }
    }
    
    if (sorted.length !== dependencies.length) {
      throw new Error('Circular dependency detected');
    }
    
    return sorted;
  }
}