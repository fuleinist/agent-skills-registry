// Skill manifest types
export interface SkillManifest {
  name: string;
  version: string;
  description: string;
  author?: string;
  tags?: string[];
  dependencies?: string[];
  conflicts?: string[];
  install?: InstallCommands;
  keywords?: string[];
  homepage?: string;
  repository?: string;
}

export interface InstallCommands {
  "claude-code"?: string;
  "codex"?: string;
  "cursor"?: string;
  "openclaw"?: string;
  [key: string]: string | undefined;
}

export interface ResolvedDependency {
  name: string;
  version: string;
  manifest: SkillManifest;
  path: string[];
}

export interface InstallResult {
  success: boolean;
  skill: string;
  version: string;
  dependencies: ResolvedDependency[];
  errors: string[];
}

// CLI configuration
export interface CLIConfig {
  registry: string;
  cacheDir: string;
  backend: SupportedBackend;
}

export type SupportedBackend = 'claude-code' | 'codex' | 'cursor' | 'openclaw';

export interface SearchResult {
  name: string;
  description: string;
  author: string;
  stars: number;
  tags: string[];
  url: string;
}

// Version specifier types
export interface VersionSpec {
  range: string;
  satisfiedBy: (version: string) => boolean;
}