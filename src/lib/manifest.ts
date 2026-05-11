import * as fs from 'fs';
import * as path from 'path';
import { SkillManifest } from '../types';

const MANIFEST_FILENAME = 'skill.json';

/**
 * Parse a skill manifest from a file
 */
export function parseManifest(filePath: string): SkillManifest {
  const content = fs.readFileSync(filePath, 'utf-8');
  return parseManifestContent(content);
}

/**
 * Parse manifest content from JSON string
 */
export function parseManifestContent(content: string): SkillManifest {
  const manifest = JSON.parse(content) as SkillManifest;
  validateManifest(manifest);
  return manifest;
}

/**
 * Validate manifest structure
 */
export function validateManifest(manifest: SkillManifest): void {
  if (!manifest.name) {
    throw new Error('Manifest must have a name');
  }
  if (!manifest.version) {
    throw new Error('Manifest must have a version');
  }
  if (!manifest.description) {
    throw new Error('Manifest must have a description');
  }
  
  // Validate version format (semver)
  if (!/^\d+\.\d+\.\d+/.test(manifest.version)) {
    throw new Error(`Invalid version format: ${manifest.version}. Expected semver (e.g., 1.0.0)`);
  }
  
  // Validate install commands
  if (manifest.install) {
    const validBackends = ['claude-code', 'codex', 'cursor', 'openclaw'];
    const backends = Object.keys(manifest.install);
    for (const backend of backends) {
      if (!validBackends.includes(backend)) {
        throw new Error(`Unknown backend: ${backend}`);
      }
    }
  }
}

/**
 * Write a manifest to a file
 */
export function writeManifest(dir: string, manifest: SkillManifest): void {
  const manifestPath = path.join(dir, MANIFEST_FILENAME);
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf-8');
}

/**
 * Check if a directory contains a skill manifest
 */
export function hasManifest(dir: string): boolean {
  return fs.existsSync(path.join(dir, MANIFEST_FILENAME));
}

/**
 * Get the path to a manifest in a directory
 */
export function getManifestPath(dir: string): string {
  return path.join(dir, MANIFEST_FILENAME);
}

/**
 * Find manifest in current directory or parent directories
 */
export function findManifest(startDir: string): string | null {
  let current = startDir;
  let prev = '';
  
  while (current !== prev) {
    const manifestPath = path.join(current, MANIFEST_FILENAME);
    if (fs.existsSync(manifestPath)) {
      return manifestPath;
    }
    prev = current;
    current = path.dirname(current);
  }
  
  return null;
}

/**
 * Create a default manifest template
 */
export function createTemplate(name: string): SkillManifest {
  return {
    name,
    version: '1.0.0',
    description: '',
    author: '',
    tags: [],
    dependencies: [],
    conflicts: [],
    install: {
      'claude-code': '',
      'codex': '',
      'cursor': '',
      'openclaw': ''
    },
    keywords: []
  };
}