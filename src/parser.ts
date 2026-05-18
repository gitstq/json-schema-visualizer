/**
 * JSON Schema Parser
 * Parses JSON Schema into an internal graph representation
 * @module parser
 */

import { 
  SchemaNode, 
  SchemaEdge, 
  SchemaGraph, 
  ParserOptions, 
  NodeType,
  SchemaPropertyType,
  ValidationResult 
} from './types';

/**
 * Default parser options
 */
const DEFAULT_OPTIONS: ParserOptions = {
  version: '2020-12',
  maxDepth: 10,
  resolveRefs: true,
  externalSchemas: {},
};

/**
 * Generate unique ID for nodes
 */
let idCounter = 0;
function generateId(prefix = 'node'): string {
  return `${prefix}_${++idCounter}_${Date.now().toString(36)}`;
}

/**
 * Map JSON Schema type to node type
 */
function mapType(type: SchemaPropertyType | SchemaPropertyType[] | undefined): NodeType {
  if (!type) return 'object';
  if (Array.isArray(type)) {
    // Handle union types
    if (type.includes('null') && type.length === 2) {
      return mapType(type.find(t => t !== 'null') as SchemaPropertyType);
    }
    return 'object'; // Multiple types treated as any/object
  }
  
  const typeMap: Record<SchemaPropertyType, NodeType> = {
    'string': 'string',
    'number': 'number',
    'integer': 'integer',
    'boolean': 'boolean',
    'array': 'array',
    'object': 'object',
    'null': 'null',
  };
  
  return typeMap[type] || 'object';
}

/**
 * JSON Schema Parser class
 */
export class SchemaParser {
  private options: ParserOptions;
  private refCache: Map<string, SchemaNode> = new Map();
  private definitions: Map<string, unknown> = new Map();

  constructor(options: ParserOptions = {}) {
    this.options = { ...DEFAULT_OPTIONS, ...options };
  }

  /**
   * Parse a JSON Schema into a graph representation
   */
  parse(schema: unknown, title?: string): SchemaGraph {
    // Reset state
    idCounter = 0;
    this.refCache.clear();
    this.definitions.clear();

    // Validate input
    if (!schema || typeof schema !== 'object') {
      throw new Error('Invalid schema: must be a valid JSON object');
    }

    const schemaObj = schema as Record<string, unknown>;

    // Extract definitions for reference resolution
    this.extractDefinitions(schemaObj);

    // Parse root node
    const rootNode = this.parseNode(
      schemaObj,
      title || (schemaObj.title as string) || 'Root',
      0,
      true
    );

    // Collect all nodes and edges
    const nodes: SchemaNode[] = [];
    const edges: SchemaEdge[] = [];
    this.collectGraphElements(rootNode, nodes, edges);

    return {
      nodes,
      edges,
      rootId: rootNode.id,
      title: title || (schemaObj.title as string),
      description: schemaObj.description as string,
      version: schemaObj.$schema as string,
    };
  }

  /**
   * Extract definitions from schema for reference resolution
   */
  private extractDefinitions(schema: Record<string, unknown>): void {
    const defs = schema.$defs || schema.definitions;
    if (defs && typeof defs === 'object') {
      Object.entries(defs).forEach(([key, value]) => {
        this.definitions.set(`#/$defs/${key}`, value);
        this.definitions.set(`#/definitions/${key}`, value);
      });
    }
  }

  /**
   * Parse a schema node recursively
   */
  private parseNode(
    schema: Record<string, unknown> | boolean,
    name: string,
    level: number,
    required: boolean = false
  ): SchemaNode {
    // Handle boolean schemas
    if (typeof schema === 'boolean') {
      return {
        id: generateId('bool'),
        name,
        type: schema ? 'object' : 'null',
        level,
        required,
      };
    }

    // Handle $ref
    if (this.options.resolveRefs && schema.$ref && typeof schema.$ref === 'string') {
      return this.parseRef(schema.$ref, name, level, required);
    }

    // Handle composition keywords
    if (schema.anyOf) {
      return this.parseComposition('anyOf', schema.anyOf as unknown[], name, level, required, schema);
    }
    if (schema.oneOf) {
      return this.parseComposition('oneOf', schema.oneOf as unknown[], name, level, required, schema);
    }
    if (schema.allOf) {
      return this.parseComposition('allOf', schema.allOf as unknown[], name, level, required, schema);
    }

    const nodeId = generateId();
    const type = mapType(schema.type as SchemaPropertyType);

    const node: SchemaNode = {
      id: nodeId,
      name,
      type,
      description: schema.description as string,
      required,
      default: schema.default,
      examples: schema.examples as unknown[],
      level,
      collapsed: level >= (this.options.maxDepth || 10),
    };

    // Parse type-specific properties
    switch (type) {
      case 'object':
        this.parseObjectProperties(node, schema, level);
        break;
      case 'array':
        this.parseArrayItems(node, schema, level);
        break;
      case 'string':
        this.parseStringConstraints(node, schema);
        break;
      case 'number':
      case 'integer':
        this.parseNumberConstraints(node, schema);
        break;
    }

    // Handle enum
    if (schema.enum) {
      node.enum = schema.enum as unknown[];
      node.type = 'enum';
    }

    return node;
  }

  /**
   * Parse $ref reference
   */
  private parseRef(ref: string, name: string, level: number, required: boolean): SchemaNode {
    // Check cache
    if (this.refCache.has(ref)) {
      const cached = this.refCache.get(ref)!;
      return {
        ...cached,
        id: generateId('ref'),
        name,
        level,
        required,
        ref,
        type: 'ref',
      };
    }

    // Resolve reference
    const resolved = this.definitions.get(ref);
    if (resolved) {
      const node = this.parseNode(resolved as Record<string, unknown>, name, level, required);
      this.refCache.set(ref, node);
      return { ...node, ref };
    }

    // External reference not resolved
    return {
      id: generateId('ref'),
      name,
      type: 'ref',
      ref,
      level,
      required,
    };
  }

  /**
   * Parse composition keywords (anyOf, oneOf, allOf)
   */
  private parseComposition(
    compositionType: 'anyOf' | 'oneOf' | 'allOf',
    schemas: unknown[],
    name: string,
    level: number,
    required: boolean,
    parentSchema: Record<string, unknown>
  ): SchemaNode {
    const nodeId = generateId(compositionType);
    
    const node: SchemaNode = {
      id: nodeId,
      name,
      type: compositionType,
      description: parentSchema.description as string,
      required,
      level,
      children: [],
    };

    node.children = schemas.map((childSchema, index) => {
      if (typeof childSchema === 'object' && childSchema !== null) {
        return this.parseNode(
          childSchema as Record<string, unknown>,
          `${compositionType}[${index}]`,
          level + 1,
          false
        );
      }
      return {
        id: generateId('child'),
        name: `${compositionType}[${index}]`,
        type: 'object',
        level: level + 1,
      };
    });

    return node;
  }

  /**
   * Parse object properties
   */
  private parseObjectProperties(
    node: SchemaNode,
    schema: Record<string, unknown>,
    level: number
  ): void {
    const properties = schema.properties as Record<string, unknown>;
    const required = schema.required as string[] || [];

    if (properties && typeof properties === 'object') {
      node.properties = Object.entries(properties).map(([propName, propSchema]) => {
        const isRequired = required.includes(propName);
        if (typeof propSchema === 'object' && propSchema !== null) {
          return this.parseNode(propSchema as Record<string, unknown>, propName, level + 1, isRequired);
        }
        return {
          id: generateId('prop'),
          name: propName,
          type: 'object',
          required: isRequired,
          level: level + 1,
        };
      });
    }

    // Handle additionalProperties
    if (schema.additionalProperties !== undefined) {
      const additionalProps = schema.additionalProperties;
      if (typeof additionalProps === 'object' && additionalProps !== null) {
        const additionalNode = this.parseNode(
          additionalProps as Record<string, unknown>,
          '[additionalProperties]',
          level + 1,
          false
        );
        if (!node.properties) node.properties = [];
        node.properties.push(additionalNode);
      }
    }
  }

  /**
   * Parse array items
   */
  private parseArrayItems(
    node: SchemaNode,
    schema: Record<string, unknown>,
    level: number
  ): void {
    const items = schema.items;
    
    if (items && typeof items === 'object') {
      node.items = this.parseNode(items as Record<string, unknown>, 'items', level + 1, false);
    }

    // Array constraints
    if (typeof schema.minItems === 'number') {
      node.minItems = schema.minItems;
    }
    if (typeof schema.maxItems === 'number') {
      node.maxItems = schema.maxItems;
    }
  }

  /**
   * Parse string constraints
   */
  private parseStringConstraints(
    node: SchemaNode,
    schema: Record<string, unknown>
  ): void {
    if (typeof schema.minLength === 'number') {
      node.minLength = schema.minLength;
    }
    if (typeof schema.maxLength === 'number') {
      node.maxLength = schema.maxLength;
    }
    if (typeof schema.pattern === 'string') {
      node.pattern = schema.pattern;
    }
    if (typeof schema.format === 'string') {
      node.format = schema.format;
    }
  }

  /**
   * Parse number constraints
   */
  private parseNumberConstraints(
    node: SchemaNode,
    schema: Record<string, unknown>
  ): void {
    if (typeof schema.minimum === 'number') {
      node.minimum = schema.minimum;
    }
    if (typeof schema.maximum === 'number') {
      node.maximum = schema.maximum;
    }
  }

  /**
   * Collect all nodes and edges from the tree
   */
  private collectGraphElements(
    node: SchemaNode,
    nodes: SchemaNode[],
    edges: SchemaEdge[]
  ): void {
    nodes.push(node);

    // Add edges for properties
    if (node.properties) {
      for (const prop of node.properties) {
        edges.push({
          source: node.id,
          target: prop.id,
          label: prop.name,
          type: 'property',
        });
        this.collectGraphElements(prop, nodes, edges);
      }
    }

    // Add edge for array items
    if (node.items) {
      edges.push({
        source: node.id,
        target: node.items.id,
        label: 'items',
        type: 'item',
      });
      this.collectGraphElements(node.items, nodes, edges);
    }

    // Add edges for composition children
    if (node.children) {
      for (const child of node.children) {
        edges.push({
          source: node.id,
          target: child.id,
          type: 'composition',
        });
        this.collectGraphElements(child, nodes, edges);
      }
    }
  }

  /**
   * Validate a JSON Schema
   */
  validate(schema: unknown): ValidationResult {
    const errors: Array<{ path: string; message: string; severity: 'error' | 'warning' }> = [];

    if (!schema || typeof schema !== 'object') {
      return {
        valid: false,
        errors: [{ path: '', message: 'Schema must be a valid JSON object', severity: 'error' }],
      };
    }

    const schemaObj = schema as Record<string, unknown>;

    // Check for required fields
    if (!schemaObj.type && !schemaObj.$ref && !schemaObj.anyOf && !schemaObj.oneOf && !schemaObj.allOf) {
      errors.push({
        path: '',
        message: 'Schema should have a type, $ref, or composition keyword',
        severity: 'warning',
      });
    }

    // Validate type if present
    const validTypes = ['string', 'number', 'integer', 'boolean', 'array', 'object', 'null'];
    if (schemaObj.type && typeof schemaObj.type === 'string' && !validTypes.includes(schemaObj.type)) {
      errors.push({
        path: 'type',
        message: `Invalid type: ${schemaObj.type}`,
        severity: 'error',
      });
    }

    return {
      valid: errors.filter(e => e.severity === 'error').length === 0,
      errors: errors.length > 0 ? errors : undefined,
    };
  }
}

/**
 * Parse a JSON Schema into a graph representation
 * @param schema - The JSON Schema to parse
 * @param options - Parser options
 * @returns The parsed schema graph
 */
export function parseSchema(schema: unknown, options?: ParserOptions): SchemaGraph {
  const parser = new SchemaParser(options);
  return parser.parse(schema);
}

/**
 * Validate a JSON Schema
 * @param schema - The JSON Schema to validate
 * @returns Validation result
 */
export function validateSchema(schema: unknown): ValidationResult {
  const parser = new SchemaParser();
  return parser.validate(schema);
}
