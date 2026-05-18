#!/usr/bin/env node
/**
 * JSON Schema Visualizer - CLI
 * Command-line interface for visualizing JSON schemas
 * @module cli
 */

import { Command } from 'commander';
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { resolve } from 'path';
import { validateSchema } from './parser';
import { startServer } from './server';
import { getAllTemplates, getTemplateByName } from './templates';

const program = new Command();

program
  .name('json-schema-viz')
  .description('🎨 JSON Schema Visualizer - Transform complex schemas into beautiful diagrams')
  .version('1.0.0');

program
  .command('visualize')
  .alias('viz')
  .description('Visualize a JSON Schema file')
  .argument('<input>', 'Input JSON Schema file')
  .option('-o, --output <file>', 'Output file path')
  .option('-f, --format <format>', 'Output format (html, svg, json)', 'html')
  .option('-t, --theme <theme>', 'Color theme (default, dark, light, colorful)', 'default')
  .option('-d, --direction <dir>', 'Layout direction (vertical, horizontal)', 'vertical')
  .option('--no-descriptions', 'Hide property descriptions')
  .option('--max-depth <n>', 'Maximum depth to visualize', '10')
  .action(async (input: string, options) => {
    try {
      const { visualizeAction } = await import('./cli-actions');
      await visualizeAction(input, options);
    } catch (error) {
      console.error('❌ Error:', error instanceof Error ? error.message : 'Unknown error');
      process.exit(1);
    }
  });

program
  .command('serve')
  .alias('server')
  .description('Start the web server for interactive visualization')
  .option('-p, --port <port>', 'Server port', '3456')
  .option('-h, --host <host>', 'Server host', 'localhost')
  .option('--no-open', 'Do not open browser automatically')
  .action(async (options) => {
    try {
      await startServer({
        port: parseInt(options.port),
        host: options.host,
        open: options.open,
      });
    } catch (error) {
      console.error('❌ Error starting server:', error instanceof Error ? error.message : 'Unknown error');
      process.exit(1);
    }
  });

program
  .command('templates')
  .alias('t')
  .description('List available schema templates')
  .option('-c, --category <cat>', 'Filter by category')
  .action((options) => {
    const templates = getAllTemplates();
    
    console.log('\n📋 Available Templates\n');
    
    const categories = options.category 
      ? [options.category]
      : [...new Set(templates.map(t => t.category))];

    for (const category of categories) {
      const categoryTemplates = templates.filter(t => t.category === category);
      if (categoryTemplates.length > 0) {
        console.log(`${category.toUpperCase()}:`);
        categoryTemplates.forEach(t => {
          console.log(`  • ${t.name}`);
          console.log(`    ${t.description}`);
        });
        console.log('');
      }
    }
  });

program
  .command('template')
  .alias('tmpl')
  .description('Output a template schema')
  .argument('<name>', 'Template name')
  .option('-o, --output <file>', 'Output file path')
  .action((name: string, options) => {
    const template = getTemplateByName(name);
    
    if (!template) {
      console.error(`❌ Error: Template not found: ${name}`);
      console.log('\nUse "json-schema-viz templates" to list available templates.');
      process.exit(1);
    }

    const schemaJson = JSON.stringify(template.schema, null, 2);
    
    if (options.output) {
      writeFileSync(resolve(options.output), schemaJson, 'utf-8');
      console.log(`✅ Template saved to: ${options.output}`);
    } else {
      console.log('\n' + schemaJson);
    }
  });

program
  .command('validate')
  .alias('val')
  .description('Validate a JSON Schema file')
  .argument('<input>', 'Input JSON Schema file')
  .action((input: string) => {
    try {
      const inputPath = resolve(input);
      
      if (!existsSync(inputPath)) {
        console.error(`❌ Error: File not found: ${input}`);
        process.exit(1);
      }

      const content = readFileSync(inputPath, 'utf-8');
      let schema: unknown;
      
      try {
        schema = JSON.parse(content);
      } catch (err) {
        console.error('❌ Error: Invalid JSON in input file');
        process.exit(1);
      }

      const validation = validateSchema(schema);
      
      if (validation.valid) {
        console.log('✅ Schema is valid');
        if (validation.errors) {
          console.log('\n⚠️  Warnings:');
          validation.errors.forEach(e => console.log(`  - [${e.severity}] ${e.path}: ${e.message}`));
        }
      } else {
        console.error('❌ Schema validation failed:');
        validation.errors?.forEach(e => console.error(`  - [${e.severity}] ${e.path}: ${e.message}`));
        process.exit(1);
      }
    } catch (error) {
      console.error('❌ Error:', error instanceof Error ? error.message : 'Unknown error');
      process.exit(1);
    }
  });

// Default command (visualize)
program
  .argument('[input]', 'Input JSON Schema file')
  .option('-o, --output <file>', 'Output file path')
  .option('-f, --format <format>', 'Output format', 'html')
  .option('-t, --theme <theme>', 'Color theme', 'default')
  .option('-s, --serve', 'Start web server after visualization')
  .option('-p, --port <port>', 'Server port', '3456')
  .action(async (input: string | undefined, options) => {
    if (!input) {
      program.help();
      return;
    }

    // Import visualize action
    const { visualizeAction } = await import('./cli-actions');
    await visualizeAction(input, options);

    // Start server if requested
    if (options.serve) {
      console.log('\n🚀 Starting web server...\n');
      await startServer({ port: parseInt(options.port), open: true });
    }
  });

// Parse arguments
program.parse();

// Show help if no arguments
if (process.argv.length <= 2) {
  program.help();
}
