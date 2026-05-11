import chalk from 'chalk';
import { getManifest, parseRepoName } from '../lib/registry';
import { Installer } from '../lib/installer';
import { SupportedBackend } from '../types';

export async function install(skillRef: string, backend?: string): Promise<void> {
  const installer = new Installer();
  
  // Parse the skill reference
  let owner: string, repo: string;
  try {
    const parsed = parseRepoName(skillRef);
    owner = parsed.owner;
    repo = parsed.repo;
  } catch (e: any) {
    console.error(chalk.red(`Invalid skill reference: ${skillRef}`));
    console.error(chalk.dim('Expected format: owner/repo or https://github.com/owner/repo'));
    process.exit(1);
  }
  
  // Determine backend
  const targetBackend = (backend as SupportedBackend) || 
    (process.env.ASR_BACKEND as SupportedBackend) || 
    'claude-code';
  
  console.log(chalk.blue(`Installing ${owner}/${repo} for ${targetBackend}...`));
  
  try {
    // Fetch manifest from GitHub
    const manifest = await getManifest(owner, repo);
    console.log(chalk.green(`Found skill: ${manifest.name}@${manifest.version}`));
    
    // Install the skill
    const result = await installer.installSkill(manifest, targetBackend);
    
    if (result.success) {
      console.log(chalk.green(`\n✓ Successfully installed ${result.skill}@${result.version}`));
      if (result.dependencies.length > 0) {
        console.log(chalk.dim(`  (with ${result.dependencies.length} dependencies)`));
      }
    } else {
      console.error(chalk.red(`\n✗ Installation failed:`));
      for (const error of result.errors) {
        console.error(chalk.red(`  - ${error}`));
      }
      process.exit(1);
    }
  } catch (e: any) {
    console.error(chalk.red(`Installation failed: ${e.message}`));
    process.exit(1);
  }
}