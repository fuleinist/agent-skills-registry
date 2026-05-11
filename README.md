# Agent Skills Registry

A GitHub-based registry for AI agent skills with version pinning, dependency resolution, and one-click install commands for Claude Code, Codex, Cursor, and OpenClaw.

## Installation

```bash
npm install -g agent-skills-registry
```

## Usage

```bash
# Search for skills
asr search react

# Install a skill
asr install owner/skill-name

# List installed skills
asr list

# Show skill details
asr info owner/skill-name

# Create a new skill
asr init my-skill

# Publish your skill
asr publish
```

## For Skill Authors

1. Create a repository with `skill.json` at the root
2. Add the `agent-skill` topic on GitHub
3. Include install commands for each backend:

```json
{
  "name": "my-awesome-skill",
  "version": "1.0.0",
  "description": "An awesome skill for AI agents",
  "install": {
    "claude-code": "claude code skill install my-awesome-skill",
    "codex": "codex skill add my-awesome-skill",
    "cursor": "cursor skills add my-awesome-skill",
    "openclaw": "claude skill add my-awesome-skill"
  }
}
```

## License

MIT