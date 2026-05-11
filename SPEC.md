# Agent Skills Registry - Specification

## Project Overview
A GitHub-based registry for AI agent skills with version pinning, dependency resolution, and one-click install commands for Claude Code, Codex, Cursor, and OpenClaw.

## Problem Statement
Skills for AI coding agents are exploding but fragmented across repos. No standard registry, versioning, or dependency management exists. Developers waste time hunting for good skills across different sources.

## Solution
- **Registry Format**: JSON-based skill manifest with metadata, dependencies, and install commands
- **GitHub-based**: Skills published as repos with `skill.json` at root
- **CLI Tool**: `asr` (agent-skills-registry) CLI for searching, installing, and managing skills
- **Multi-backend Support**: Native install commands for Claude Code, Codex, Cursor, and OpenClaw

## Core Features

### 1. Skill Manifest Format
```json
{
  "name": "react-component-gen",
  "version": "1.0.0",
  "description": "Generates React components from specs",
  "author": "github-user",
  "tags": ["react", "components", "generation"],
  "dependencies": ["typescript-helpers@^1.0.0"],
  "conflicts": ["legacy-react-gen"],
  "install": {
    "claude-code": "claude code skill install react-component-gen",
    "codex": "codex skill add react-component-gen",
    "cursor": "cursor skills add react-component-gen",
    "openclaw": "claude skill add react-component-gen"
  },
  "keywords": ["react", "frontend", "component"]
}
```

### 2. CLI Commands
- `asr search <query>` - Search skills by name, tag, or keyword
- `asr install <skill-name>` - Install a skill for current agent backend
- `asr list` - List installed skills
- `asr info <skill>` - Show skill details and dependencies
- `asr publish` - Publish current directory as a skill
- `asr init` - Initialize a new skill in current directory
- `asr update <skill>` - Update a skill to latest version

### 3. Registry Index
- GitHub repo `agent-skills-registry` serves as the public index
- Skills discovered via GitHub search API (topic: agent-skill)
- Cached index for offline CLI usage
- Version resolution with semver support

### 4. Dependency Resolution
- Parse skill dependencies from manifest
- Detect conflicts between installed skills
- Topological sort for installation order
- Circular dependency detection

## Tech Stack
- Node.js with TypeScript
- Commander.js for CLI
- Chalk for colored output
- GitHub REST API for discovery
- Semver for version matching

## Acceptance Criteria
1. CLI can search for skills via GitHub API
2. CLI can install a skill manifest locally
3. CLI can display skill info with dependencies
4. Dependency resolution works for simple chains
5. Version pinning works with semver ranges
6. Works on Windows (primary platform)
7. README with quick start guide

## File Structure
```
agent-skills-registry/
├── SPEC.md
├── README.md
├── package.json
├── tsconfig.json
├── src/
│   ├── index.ts           # CLI entry point
│   ├── commands/
│   │   ├── search.ts      # Search command
│   │   ├── install.ts     # Install command
│   │   ├── list.ts        # List command
│   │   ├── info.ts        # Info command
│   │   ├── init.ts        # Initialize new skill
│   │   └── publish.ts     # Publish to registry
│   ├── lib/
│   │   ├── manifest.ts    # Skill manifest parsing
│   │   ├── registry.ts    # GitHub registry client
│   │   ├── resolver.ts    # Dependency resolver
│   │   └── installer.ts  # Skill installer
│   └── types.ts           # TypeScript types
└── .gitignore
```