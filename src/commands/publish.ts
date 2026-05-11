import chalk from 'chalk';
import * as path from 'path';
import { parseManifest, hasManifest } from '../lib/manifest';
import { execSync } from 'child_process';

export async function publish(): Promise<void> {
  const cwd = process.cwd();
  
  // Check if manifest exists
  if (!hasManifest(cwd)) {
    console.error(chalk.red('No skill.json found in current directory.'));
    console.error(chalk.dim('Run "asr init" first to create a skill manifest.'));
    process.exit(1);
  }
  
  // Parse and validate manifest
  const manifestPath = path.join(cwd, 'skill.json');
  try {
    const manifest = parseManifest(manifestPath);
    
    // Basic validation
    if (!manifest.description) {
      console.error(chalk.red('Manifest must have a description before publishing.'));
      process.exit(1);
    }
    
    if (!manifest.install || Object.keys(manifest.install).length === 0) {
      console.error(chalk.red('Manifest must have at least one install command.'));
      process.exit(1);
    }
    
    console.log(chalk.blue(`Publishing ${manifest.name}@${manifest.version}...`));
    
    // Check git status
    try {
      execSync('git status', { stdio: 'pipe' });
    } catch {
      console.error(chalk.red('Not a git repository. Run "git init" first.'));
      process.exit(1);
    }
    
    // Stage files
    console.log(chalk.dim('Staging files...'));
    execSync('git add skill.json', { stdio: 'inherit' });
    
    // Commit if needed
    try {
      execSync('git commit -m "feat: Add skill manifest"', { stdio: 'pipe' });
      console.log(chalk.dim('Committed skill manifest.'));
    } catch {
      // Already committed or nothing to commit
    }
    
    console.log(chalk.green(`\n✓ Skill ${manifest.name} is ready to publish!`));
    console.log(chalk.dim('Push your changes and add the "agent-skill" topic on GitHub.'));
  } catch (e: any) {
    console.error(chalk.red(`Failed to publish: ${e.message}`));
    process.exit(1);
  }
}