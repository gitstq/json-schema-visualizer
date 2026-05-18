/**
 * JSON Schema Visualizer - Main Entry Point
 * @module json-schema-visualizer
 */

// Export types
export * from './types';

// Export parser
export { SchemaParser, parseSchema, validateSchema } from './parser';

// Export visualizer
export { SchemaVisualizer, visualize } from './visualizer';

// Export templates
export {
  apiTemplates,
  configTemplates,
  dataTemplates,
  formTemplates,
  getAllTemplates,
  getTemplatesByCategory,
  getTemplateByName,
  getTemplateCategories,
} from './templates';

// Export server
export { createServer, startServer } from './server';

// Version
export const VERSION = '1.0.0';
