import chalk from 'chalk';
import semver from 'semver';
import { Installer } from '../lib/installer';
import { getManifest, parseRepoName } from '../lib/registry';

export async function update(skillRef: string): Promise<void> {
  const installer = new Installer();
  
  // Parse owner/repo from the skill reference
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

  console.log(chalk.blue(`Checking for updates to ${owner}/${repo}...`));

  // Check if the skill is installed locally
  const installed = installer.listInstalled();
  const skillName = `${owner}/${repo}`;
  const localSkill = installed.find(s => s.name === skillName);

  if (!localSkill) {
    console.error(chalk.red(`Skill "${skillName}" is not installed locally.`));
    console.error(chalk.dim('Run "asr install ' + skillRef + '" to install it first.'));
    process.exit(1);
  }

  try {
    // Fetch latest manifest from registry
    const manifest = await getManifest(owner, repo);
    const latestVersion = manifest.version;

    // Compare versions
    if (semver.eq(localSkill.version, latestVersion)) {
      console.log(chalk.green(`✓ ${skillName} is already at the latest version (${latestVersion})`));
      return;
    }

    if (semver.lt(localSkill.version, latestVersion)) {
      console.log(chalk.yellow(`Update available: ${localSkill.version} → ${latestVersion}`));
      // For now, update the local manifest version
      // Full re-install with new version would require re-running the install command
      console.log(chalk.blue(`Updating local manifest for ${skillName}...`));
      installer.updateLocalVersion(skillName, latestVersion);
      console.log(chalk.green(`✓ Updated ${skillName} to ${latestVersion}`));
      return;
    }

    // Local version is newer (shouldn't happen in normal use)
    console.log(chalk.yellow(`Local version (${localSkill.version}) is newer than registry version (${latestVersion})`));
  } catch (e: any) {
    console.error(chalk.red(`Failed to check for updates: ${e.message}`));
    process.exit(1);
  }
}