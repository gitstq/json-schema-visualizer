/**
 * Parser Tests
 */

import { SchemaParser, parseSchema, validateSchema } from '../parser';
import { SchemaGraph } from '../types';

describe('SchemaParser', () => {
  let parser: SchemaParser;

  beforeEach(() => {
    parser = new SchemaParser();
  });

  describe('basic parsing', () => {
    it('should parse a simple object schema', () => {
      const schema = {
        type: 'object',
        properties: {
          name: { type: 'string' },
          age: { type: 'integer' },
        },
      };

      const graph = parser.parse(schema);

      expect(graph.nodes).toHaveLength(3); // root + 2 properties
      expect(graph.edges).toHaveLength(2);
      expect(graph.rootId).toBeDefined();
    });

    it('should parse a schema with title', () => {
      const schema = {
        title: 'User',
        type: 'object',
        properties: {},
      };

      const graph = parser.parse(schema);

      expect(graph.title).toBe('User');
    });

    it('should parse nested objects', () => {
      const schema = {
        type: 'object',
        properties: {
          user: {
            type: 'object',
            properties: {
              name: { type: 'string' },
            },
          },
        },
      };

      const graph = parser.parse(schema);

      expect(graph.nodes.length).toBeGreaterThan(2);
    });

    it('should parse arrays', () => {
      const schema = {
        type: 'object',
        properties: {
          items: {
            type: 'array',
            items: { type: 'string' },
          },
        },
      };

      const graph = parser.parse(schema);

      const arrayNode = graph.nodes.find(n => n.name === 'items');
      expect(arrayNode).toBeDefined();
      expect(arrayNode?.type).toBe('array');
    });
  });

  describe('type mapping', () => {
    it('should map all primitive types correctly', () => {
      const types = ['string', 'number', 'integer', 'boolean', 'null'];
      
      for (const type of types) {
        const schema = { type };
        const graph = parser.parse(schema);
        expect(graph.nodes[0].type).toBe(type);
      }
    });

    it('should handle array types', () => {
      const schema = { type: 'array' };
      const graph = parser.parse(schema);
      expect(graph.nodes[0].type).toBe('array');
    });

    it('should handle object types', () => {
      const schema = { type: 'object' };
      const graph = parser.parse(schema);
      expect(graph.nodes[0].type).toBe('object');
    });
  });

  describe('required fields', () => {
    it('should mark required properties', () => {
      const schema = {
        type: 'object',
        required: ['name'],
        properties: {
          name: { type: 'string' },
          age: { type: 'integer' },
        },
      };

      const graph = parser.parse(schema);
      const nameNode = graph.nodes.find(n => n.name === 'name');
      const ageNode = graph.nodes.find(n => n.name === 'age');

      expect(nameNode?.required).toBe(true);
      expect(ageNode?.required).toBe(false);
    });
  });

  describe('composition keywords', () => {
    it('should parse anyOf', () => {
      const schema = {
        anyOf: [
          { type: 'string' },
          { type: 'number' },
        ],
      };

      const graph = parser.parse(schema);
      const rootNode = graph.nodes.find(n => n.level === 0);

      expect(rootNode?.type).toBe('anyOf');
      expect(rootNode?.children).toHaveLength(2);
    });

    it('should parse oneOf', () => {
      const schema = {
        oneOf: [
          { type: 'string' },
          { type: 'number' },
        ],
      };

      const graph = parser.parse(schema);
      const rootNode = graph.nodes.find(n => n.level === 0);

      expect(rootNode?.type).toBe('oneOf');
    });

    it('should parse allOf', () => {
      const schema = {
        allOf: [
          { type: 'object' },
          { type: 'object' },
        ],
      };

      const graph = parser.parse(schema);
      const rootNode = graph.nodes.find(n => n.level === 0);

      expect(rootNode?.type).toBe('allOf');
    });
  });

  describe('enum handling', () => {
    it('should parse enum values', () => {
      const schema = {
        type: 'string',
        enum: ['active', 'inactive', 'pending'],
      };

      const graph = parser.parse(schema);
      const rootNode = graph.nodes[0];

      expect(rootNode.type).toBe('enum');
      expect(rootNode.enum).toEqual(['active', 'inactive', 'pending']);
    });
  });

  describe('validation', () => {
    it('should validate valid schema', () => {
      const schema = { type: 'object' };
      const result = parser.validate(schema);

      expect(result.valid).toBe(true);
    });

    it('should reject non-object schema', () => {
      const result = parser.validate('invalid');

      expect(result.valid).toBe(false);
    });

    it('should warn about missing type', () => {
      const schema = { properties: {} };
      const result = parser.validate(schema);

      expect(result.errors).toBeDefined();
      expect(result.errors!.length).toBeGreaterThan(0);
    });
  });

  describe('max depth', () => {
    it('should respect max depth option', () => {
      const schema = {
        type: 'object',
        properties: {
          level1: {
            type: 'object',
            properties: {
              level2: {
                type: 'object',
                properties: {
                  level3: { type: 'string' },
                },
              },
            },
          },
        },
      };

      const limitedParser = new SchemaParser({ maxDepth: 2 });
      const graph = limitedParser.parse(schema);

      const level3Node = graph.nodes.find(n => n.name === 'level3');
      expect(level3Node?.collapsed).toBe(true);
    });
  });
});

describe('parseSchema function', () => {
  it('should be a convenient wrapper', () => {
    const schema = { type: 'string' };
    const graph = parseSchema(schema);

    expect(graph.nodes).toHaveLength(1);
    expect(graph.nodes[0].type).toBe('string');
  });
});

describe('validateSchema function', () => {
  it('should validate schema', () => {
    const result = validateSchema({ type: 'object' });
    expect(result.valid).toBe(true);
  });
});
