import chalk from 'chalk';
import { getManifest, parseRepoName } from '../lib/registry';
import { DependencyResolver } from '../lib/resolver';

export async function info(skillRef: string): Promise<void> {
  // Parse the skill reference
  let owner: string, repo: string;
  try {
    const parsed = parseRepoName(skillRef);
    owner = parsed.owner;
    repo = parsed.repo;
  } catch (e: any) {
    console.error(chalk.red(`Invalid skill reference: ${skillRef}`));
    process.exit(1);
  }
  
  console.log(chalk.blue(`Fetching info for ${owner}/${repo}...`));
  
  try {
    const manifest = await getManifest(owner, repo);
    
    console.log(chalk.green(`\n${chalk.bold.underline(manifest.name)}`));
    console.log(chalk.dim(`v${manifest.version} | by ${manifest.author || 'unknown'}\n`));
    
    if (manifest.description) {
      console.log(manifest.description);
      console.log();
    }
    
    // Show tags
    if (manifest.tags && manifest.tags.length > 0) {
      console.log(chalk.bold('Tags: ') + manifest.tags.map((t: string) => chalk.cyan(t)).join(', '));
    }
    
    // Show keywords
    if (manifest.keywords && manifest.keywords.length > 0) {
      console.log(chalk.bold('Keywords: ') + manifest.keywords.join(', '));
    }
    
    // Show dependencies
    if (manifest.dependencies && manifest.dependencies.length > 0) {
      console.log(chalk.bold('\nDependencies:'));
      for (const dep of manifest.dependencies) {
        console.log(chalk.dim(`  - ${dep}`));
      }
    }
    
    // Show conflicts
    if (manifest.conflicts && manifest.conflicts.length > 0) {
      console.log(chalk.bold('\nConflicts:'));
      for (const conflict of manifest.conflicts) {
        console.log(chalk.red(`  - ${conflict}`));
      }
    }
    
    // Show install commands
    if (manifest.install) {
      console.log(chalk.bold('\nInstall commands:'));
      const backends = Object.keys(manifest.install);
      for (const backend of backends) {
        const cmd = manifest.install[backend];
        if (cmd) {
          console.log(chalk.dim(`  ${backend}: ${cmd}`));
        }
      }
    }
    
    // Show dependency resolution info
    console.log(chalk.bold('\nDependency tree:'));
    const resolver = new DependencyResolver();
    const resolved = await resolver.resolve(manifest);
    for (const dep of resolved) {
      const indent = '  '.repeat(dep.path.length - 1);
      console.log(`${indent}${chalk.cyan(dep.name)}@${dep.version}`);
    }
  } catch (e: any) {
    console.error(chalk.red(`Failed to fetch skill info: ${e.message}`));
    process.exit(1);
  }
}