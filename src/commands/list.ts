import chalk from 'chalk';
import { Installer } from '../lib/installer';

export async function list(): Promise<void> {
  const installer = new Installer();
  const skills = installer.listInstalled();
  
  if (skills.length === 0) {
    console.log(chalk.yellow('No skills installed yet.'));
    console.log(chalk.dim('Run "asr install <skill>" to install your first skill.'));
    return;
  }
  
  console.log(chalk.green(`Installed skills (${skills.length}):\n`));
  
  for (const skill of skills) {
    console.log(chalk.bold(`${skill.name} `) + chalk.dim(`@${skill.version}`));
    console.log(chalk.dim(`  installed: ${new Date(skill.installedAt).toLocaleDateString()}`));
    console.log();
  }
}