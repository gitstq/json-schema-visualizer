/**
 * JSON Schema Visualizer - Type Definitions
 * @module types
 */

/**
 * Supported JSON Schema versions
 */
export type SchemaVersion = 'draft-07' | '2019-09' | '2020-12';

/**
 * JSON Schema property types
 */
export type SchemaPropertyType = 
  | 'string' 
  | 'number' 
  | 'integer' 
  | 'boolean' 
  | 'array' 
  | 'object' 
  | 'null';

/**
 * Node types in the visualization graph
 */
export type NodeType = 
  | 'root' 
  | 'object' 
  | 'array' 
  | 'string' 
  | 'number' 
  | 'integer' 
  | 'boolean' 
  | 'null' 
  | 'ref' 
  | 'anyOf' 
  | 'oneOf' 
  | 'allOf' 
  | 'enum';

/**
 * Represents a node in the schema visualization
 */
export interface SchemaNode {
  id: string;
  name: string;
  type: NodeType;
  description?: string;
  required?: boolean;
  properties?: SchemaNode[];
  items?: SchemaNode;
  enum?: unknown[];
  default?: unknown;
  examples?: unknown[];
  pattern?: string;
  format?: string;
  minimum?: number;
  maximum?: number;
  minLength?: number;
  maxLength?: number;
  minItems?: number;
  maxItems?: number;
  ref?: string;
  children?: SchemaNode[];
  collapsed?: boolean;
  level: number;
}

/**
 * Represents an edge in the visualization graph
 */
export interface SchemaEdge {
  source: string;
  target: string;
  label?: string;
  type: 'property' | 'item' | 'ref' | 'composition';
}

/**
 * Complete graph representation of a schema
 */
export interface SchemaGraph {
  nodes: SchemaNode[];
  edges: SchemaEdge[];
  rootId: string;
  title?: string;
  description?: string;
  version?: string;
}

/**
 * Parser options
 */
export interface ParserOptions {
  /** JSON Schema version to use */
  version?: SchemaVersion;
  /** Maximum depth to parse */
  maxDepth?: number;
  /** Whether to resolve $ref references */
  resolveRefs?: boolean;
  /** External schema definitions for resolving refs */
  externalSchemas?: Record<string, unknown>;
}

/**
 * Visualization options
 */
export interface VisualizerOptions {
  /** Output format */
  format?: 'svg' | 'png' | 'pdf' | 'html' | 'json';
  /** Layout direction */
  direction?: 'vertical' | 'horizontal';
  /** Theme name */
  theme?: 'default' | 'dark' | 'light' | 'colorful';
  /** Whether to show descriptions */
  showDescriptions?: boolean;
  /** Whether to show types */
  showTypes?: boolean;
  /** Whether to show required indicators */
  showRequired?: boolean;
  /** Node width */
  nodeWidth?: number;
  /** Node height */
  nodeHeight?: number;
  /** Spacing between nodes */
  spacing?: number;
  /** Custom CSS styles */
  customStyles?: string;
}

/**
 * CLI options
 */
export interface CLIOptions {
  /** Input file path */
  input: string;
  /** Output file path */
  output?: string;
  /** Output format */
  format?: VisualizerOptions['format'];
  /** Start web server */
  serve?: boolean;
  /** Server port */
  port?: number;
  /** Open browser automatically */
  open?: boolean;
  /** Theme */
  theme?: VisualizerOptions['theme'];
  /** Layout direction */
  direction?: VisualizerOptions['direction'];
  /** Show descriptions */
  descriptions?: boolean;
  /** Maximum depth */
  maxDepth?: number;
  /** Silent mode */
  silent?: boolean;
}

/**
 * Template definition
 */
export interface SchemaTemplate {
  name: string;
  description: string;
  category: 'api' | 'config' | 'data' | 'form' | 'other';
  schema: unknown;
}

/**
 * Validation result
 */
export interface ValidationResult {
  valid: boolean;
  errors?: Array<{
    path: string;
    message: string;
    severity: 'error' | 'warning';
  }>;
}

/**
 * Server configuration
 */
export interface ServerConfig {
  port: number;
  host: string;
  open: boolean;
  staticPath?: string;
}
