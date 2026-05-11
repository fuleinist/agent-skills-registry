import chalk from 'chalk';
import { searchSkills } from '../lib/registry';

export async function search(query: string, limit = 20): Promise<void> {
  console.log(chalk.blue(`Searching for skills matching "${query}"...`));
  
  try {
    const results = await searchSkills(query, limit);
    
    if (results.length === 0) {
      console.log(chalk.yellow('No skills found matching your query.'));
      console.log(chalk.dim('Tip: Make sure to add "topic:agent-skill" to your skills.'));
      return;
    }
    
    console.log(chalk.green(`\nFound ${results.length} skill(s):\n`));
    
    for (const result of results) {
      console.log(chalk.bold(`${result.name}`));
      console.log(chalk.dim(`  by ${result.author} | ⭐ ${result.stars}`));
      console.log(`  ${result.description || 'No description'}`);
      console.log(`  ${chalk.cyan(result.url)}`);
      console.log();
    }
  } catch (e: any) {
    console.error(chalk.red(`Search failed: ${e.message}`));
    process.exit(1);
  }
}