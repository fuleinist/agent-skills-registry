import chalk from 'chalk';
import * as fs from 'fs';
import * as path from 'path';
import { createTemplate, writeManifest } from '../lib/manifest';

export async function init(name?: string): Promise<void> {
  const cwd = process.cwd();
  const packageJsonPath = path.join(cwd, 'package.json');
  
  // Try to infer name from package.json
  let skillName = name;
  if (!skillName && fs.existsSync(packageJsonPath)) {
    try {
      const pkg = JSON.parse(fs.readFileSync(packageJsonPath, 'utf-8'));
      skillName = pkg.name;
    } catch {
      // Ignore
    }
  }
  
  if (!skillName) {
    console.error(chalk.red('Could not determine skill name.'));
    console.error(chalk.dim('Please provide a name: asr init <name>'));
    process.exit(1);
  }
  
  // Check if manifest already exists
  const manifestPath = path.join(cwd, 'skill.json');
  if (fs.existsSync(manifestPath)) {
    console.error(chalk.red(`Skill manifest already exists at ${manifestPath}`));
    process.exit(1);
  }
  
  // Create template
  const manifest = createTemplate(skillName);
  writeManifest(cwd, manifest);
  
  console.log(chalk.green(`✓ Created skill.json for "${skillName}"`));
  console.log(chalk.dim('Edit skill.json to add details, then publish with "asr publish"'));
}