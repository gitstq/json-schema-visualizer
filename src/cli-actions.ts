/**
 * CLI Actions - Shared action implementations
 * @module cli-actions
 */

import { readFileSync, writeFileSync, existsSync } from 'fs';
import { resolve } from 'path';
import { parseSchema, validateSchema } from './parser';
import { visualize } from './visualizer';
import { VisualizerOptions } from './types';

/**
 * Visualize action implementation
 */
export async function visualizeAction(input: string, options: {
  output?: string;
  format?: string;
  theme?: string;
  direction?: string;
  descriptions?: boolean;
  maxDepth?: string;
}): Promise<void> {
  const inputPath = resolve(input);
  
  if (!existsSync(inputPath)) {
    console.error(`❌ Error: File not found: ${input}`);
    process.exit(1);
  }

  // Read and parse schema
  const content = readFileSync(inputPath, 'utf-8');
  let schema: unknown;
  
  try {
    schema = JSON.parse(content);
  } catch (err) {
    console.error('❌ Error: Invalid JSON in input file');
    process.exit(1);
  }

  // Validate schema
  const validation = validateSchema(schema);
  if (!validation.valid) {
    console.warn('⚠️  Schema validation warnings:');
    validation.errors?.forEach(e => console.warn(`  - ${e.path}: ${e.message}`));
  }

  // Parse and visualize
  console.log('🔍 Parsing schema...');
  const graph = parseSchema(schema, { maxDepth: parseInt(options.maxDepth || '10') });
  
  console.log(`✅ Found ${graph.nodes.length} nodes, ${graph.edges.length} edges`);

  const visualizerOptions: VisualizerOptions = {
    format: (options.format || 'html') as VisualizerOptions['format'],
    theme: (options.theme || 'default') as VisualizerOptions['theme'],
    direction: (options.direction || 'vertical') as VisualizerOptions['direction'],
    showDescriptions: options.descriptions !== false,
  };

  console.log('🎨 Generating visualization...');
  const output = visualize(graph, visualizerOptions);

  // Determine output path
  let outputPath: string;
  if (options.output) {
    outputPath = resolve(options.output);
  } else {
    const ext = options.format === 'json' ? '.json' : 
                options.format === 'svg' ? '.svg' : '.html';
    outputPath = inputPath.replace(/\.json$/, '') + '-visualization' + ext;
  }

  // Write output
  writeFileSync(outputPath, output, 'utf-8');
  console.log(`✅ Visualization saved to: ${outputPath}`);
}
