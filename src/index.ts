#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import { search } from './commands/search';
import { install } from './commands/install';
import { list } from './commands/list';
import { info } from './commands/info';
import { init } from './commands/init';
import { publish } from './commands/publish';
import { update } from './commands/update';

const program = new Command();

program
  .name('asr')
  .description('Agent Skills Registry - Install and manage AI agent skills')
  .version('0.1.0');

// Search command
program
  .command('search <query>')
  .description('Search for skills in the registry')
  .option('-l, --limit <number>', 'Maximum results to show', '20')
  .action(async (query, options) => {
    await search(query, parseInt(options.limit));
  });

// Install command
program
  .command('install <skill>')
  .description('Install a skill (format: owner/repo)')
  .option('-b, --backend <backend>', 'Target backend (claude-code, codex, cursor, openclaw)')
  .action(async (skill, options) => {
    await install(skill, options.backend);
  });

// List command
program
  .command('list')
  .description('List installed skills')
  .action(async () => {
    await list();
  });

// Info command
program
  .command('info <skill>')
  .description('Show skill details and dependencies')
  .action(async (skill) => {
    await info(skill);
  });

// Init command
program
  .command('init [name]')
  .description('Initialize a new skill in the current directory')
  .action(async (name) => {
    await init(name);
  });

// Publish command
program
  .command('publish')
  .description('Publish the current directory as a skill')
  .action(async () => {
    await publish();
  });

// Update command
program
  .command('update <skill>')
  .description('Update a skill to the latest version')
  .action(async (skill) => {
    await update(skill);
  });

// Help banner
program.on('--help', () => {
  console.log('');
  console.log(chalk.bold('Examples:'));
  console.log('  ' + chalk.dim('$ asr search react'));
  console.log('  ' + chalk.dim('$ asr install mattpocock/ts-error-translator'));
  console.log('  ' + chalk.dim('$ asr init my-awesome-skill'));
  console.log('');
  console.log(chalk.bold('Quick start:'));
  console.log('  1. Find a skill: asr search <topic>');
  console.log('  2. Install it: asr install owner/repo');
  console.log('  3. List installed: asr list');
  console.log('');
});

program.parse();