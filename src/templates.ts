/**
 * JSON Schema Templates
 * Pre-built schema templates for common use cases
 * @module templates
 */

import { SchemaTemplate } from './types';

/**
 * API-related schema templates
 */
export const apiTemplates: SchemaTemplate[] = [
  {
    name: 'REST API Response',
    description: 'Standard REST API response structure with data, status, and pagination',
    category: 'api',
    schema: {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      title: 'API Response',
      type: 'object',
      required: ['status', 'data'],
      properties: {
        status: {
          type: 'string',
          enum: ['success', 'error'],
          description: 'Response status',
        },
        data: {
          type: 'object',
          description: 'Response payload',
        },
        message: {
          type: 'string',
          description: 'Human-readable message',
        },
        pagination: {
          type: 'object',
          properties: {
            page: { type: 'integer', minimum: 1 },
            limit: { type: 'integer', minimum: 1 },
            total: { type: 'integer', minimum: 0 },
            hasNext: { type: 'boolean' },
            hasPrev: { type: 'boolean' },
          },
        },
        timestamp: {
          type: 'string',
          format: 'date-time',
        },
      },
    },
  },
  {
    name: 'API Error',
    description: 'Standardized API error response',
    category: 'api',
    schema: {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      title: 'API Error',
      type: 'object',
      required: ['status', 'error'],
      properties: {
        status: { type: 'string', const: 'error' },
        error: {
          type: 'object',
          required: ['code', 'message'],
          properties: {
            code: { type: 'string', description: 'Error code' },
            message: { type: 'string', description: 'Error message' },
            details: { type: 'object' },
            stack: { type: 'string' },
          },
        },
        requestId: { type: 'string', format: 'uuid' },
        timestamp: { type: 'string', format: 'date-time' },
      },
    },
  },
  {
    name: 'Webhook Payload',
    description: 'Generic webhook event payload structure',
    category: 'api',
    schema: {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      title: 'Webhook Event',
      type: 'object',
      required: ['event', 'timestamp'],
      properties: {
        event: {
          type: 'string',
          description: 'Event type identifier',
        },
        timestamp: {
          type: 'string',
          format: 'date-time',
        },
        payload: {
          type: 'object',
          description: 'Event-specific data',
        },
        signature: {
          type: 'string',
          description: 'Webhook signature for verification',
        },
        source: {
          type: 'string',
          description: 'Source system identifier',
        },
      },
    },
  },
];

/**
 * Configuration schema templates
 */
export const configTemplates: SchemaTemplate[] = [
  {
    name: 'Application Config',
    description: 'Application configuration with environment-specific settings',
    category: 'config',
    schema: {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      title: 'Application Configuration',
      type: 'object',
      required: ['app', 'server'],
      properties: {
        app: {
          type: 'object',
          required: ['name', 'version'],
          properties: {
            name: { type: 'string' },
            version: { type: 'string' },
            description: { type: 'string' },
            env: {
              type: 'string',
              enum: ['development', 'staging', 'production'],
            },
          },
        },
        server: {
          type: 'object',
          properties: {
            host: { type: 'string', default: '0.0.0.0' },
            port: { type: 'integer', minimum: 1, maximum: 65535, default: 3000 },
            ssl: {
              type: 'object',
              properties: {
                enabled: { type: 'boolean', default: false },
                cert: { type: 'string' },
                key: { type: 'string' },
              },
            },
          },
        },
        database: {
          type: 'object',
          properties: {
            host: { type: 'string' },
            port: { type: 'integer' },
            name: { type: 'string' },
            username: { type: 'string' },
            password: { type: 'string' },
            ssl: { type: 'boolean', default: true },
            poolSize: { type: 'integer', default: 10 },
          },
        },
        logging: {
          type: 'object',
          properties: {
            level: {
              type: 'string',
              enum: ['debug', 'info', 'warn', 'error'],
              default: 'info',
            },
            format: {
              type: 'string',
              enum: ['json', 'simple'],
              default: 'json',
            },
            output: { type: 'string' },
          },
        },
      },
    },
  },
  {
    name: 'Feature Flags',
    description: 'Feature flag configuration for gradual rollouts',
    category: 'config',
    schema: {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      title: 'Feature Flags',
      type: 'object',
      properties: {
        features: {
          type: 'array',
          items: {
            type: 'object',
            required: ['name', 'enabled'],
            properties: {
              name: { type: 'string' },
              enabled: { type: 'boolean' },
              rollout: {
                type: 'object',
                properties: {
                  percentage: { type: 'integer', minimum: 0, maximum: 100 },
                  users: { type: 'array', items: { type: 'string' } },
                  groups: { type: 'array', items: { type: 'string' } },
                },
              },
              dependencies: {
                type: 'array',
                items: { type: 'string' },
              },
            },
          },
        },
      },
    },
  },
];

/**
 * Data model templates
 */
export const dataTemplates: SchemaTemplate[] = [
  {
    name: 'User Profile',
    description: 'User profile data model',
    category: 'data',
    schema: {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      title: 'User Profile',
      type: 'object',
      required: ['id', 'email'],
      properties: {
        id: { type: 'string', format: 'uuid' },
        email: { type: 'string', format: 'email' },
        username: { type: 'string', minLength: 3, maxLength: 50 },
        profile: {
          type: 'object',
          properties: {
            firstName: { type: 'string' },
            lastName: { type: 'string' },
            avatar: { type: 'string', format: 'uri' },
            bio: { type: 'string', maxLength: 500 },
            location: { type: 'string' },
            website: { type: 'string', format: 'uri' },
          },
        },
        preferences: {
          type: 'object',
          properties: {
            language: { type: 'string', default: 'en' },
            timezone: { type: 'string' },
            notifications: {
              type: 'object',
              properties: {
                email: { type: 'boolean', default: true },
                push: { type: 'boolean', default: true },
                sms: { type: 'boolean', default: false },
              },
            },
          },
        },
        metadata: {
          type: 'object',
          properties: {
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
            lastLogin: { type: 'string', format: 'date-time' },
            loginCount: { type: 'integer', minimum: 0 },
          },
        },
        roles: {
          type: 'array',
          items: { type: 'string' },
          default: ['user'],
        },
        status: {
          type: 'string',
          enum: ['active', 'inactive', 'suspended', 'deleted'],
          default: 'active',
        },
      },
    },
  },
  {
    name: 'Product Catalog',
    description: 'E-commerce product catalog item',
    category: 'data',
    schema: {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      title: 'Product',
      type: 'object',
      required: ['id', 'name', 'price'],
      properties: {
        id: { type: 'string' },
        sku: { type: 'string' },
        name: { type: 'string', minLength: 1 },
        description: { type: 'string' },
        category: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            path: { type: 'string' },
          },
        },
        price: {
          type: 'object',
          required: ['amount', 'currency'],
          properties: {
            amount: { type: 'number', minimum: 0 },
            currency: { type: 'string', default: 'USD' },
            compareAt: { type: 'number', minimum: 0 },
          },
        },
        inventory: {
          type: 'object',
          properties: {
            quantity: { type: 'integer', minimum: 0 },
            reserved: { type: 'integer', minimum: 0 },
            available: { type: 'integer', minimum: 0 },
            lowStockThreshold: { type: 'integer', default: 10 },
          },
        },
        attributes: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              name: { type: 'string' },
              value: {},
              type: { type: 'string' },
            },
          },
        },
        images: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              url: { type: 'string', format: 'uri' },
              alt: { type: 'string' },
              position: { type: 'integer' },
            },
          },
        },
        variants: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              options: { type: 'object' },
              price: { type: 'number' },
              sku: { type: 'string' },
            },
          },
        },
        status: {
          type: 'string',
          enum: ['draft', 'active', 'archived'],
          default: 'draft',
        },
        tags: {
          type: 'array',
          items: { type: 'string' },
        },
        metadata: {
          type: 'object',
          additionalProperties: true,
        },
      },
    },
  },
];

/**
 * Form schema templates
 */
export const formTemplates: SchemaTemplate[] = [
  {
    name: 'Contact Form',
    description: 'Standard contact form schema',
    category: 'form',
    schema: {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      title: 'Contact Form',
      type: 'object',
      required: ['name', 'email', 'message'],
      properties: {
        name: {
          type: 'string',
          minLength: 2,
          maxLength: 100,
          title: 'Full Name',
        },
        email: {
          type: 'string',
          format: 'email',
          title: 'Email Address',
        },
        phone: {
          type: 'string',
          pattern: '^\\+?[1-9]\\d{1,14}$',
          title: 'Phone Number',
        },
        subject: {
          type: 'string',
          enum: ['general', 'support', 'sales', 'feedback'],
          default: 'general',
          title: 'Subject',
        },
        message: {
          type: 'string',
          minLength: 10,
          maxLength: 5000,
          title: 'Message',
        },
        priority: {
          type: 'string',
          enum: ['low', 'medium', 'high'],
          default: 'medium',
        },
        attachments: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              name: { type: 'string' },
              size: { type: 'integer' },
              type: { type: 'string' },
              url: { type: 'string' },
            },
          },
        },
        newsletter: {
          type: 'boolean',
          default: false,
          title: 'Subscribe to newsletter',
        },
      },
    },
  },
  {
    name: 'Registration Form',
    description: 'User registration form with validation',
    category: 'form',
    schema: {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      title: 'User Registration',
      type: 'object',
      required: ['username', 'email', 'password', 'confirmPassword'],
      properties: {
        username: {
          type: 'string',
          minLength: 3,
          maxLength: 30,
          pattern: '^[a-zA-Z0-9_-]+$',
        },
        email: {
          type: 'string',
          format: 'email',
        },
        password: {
          type: 'string',
          minLength: 8,
          pattern: '^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d).+$',
        },
        confirmPassword: {
          type: 'string',
          const: { $data: '1/password' },
        },
        profile: {
          type: 'object',
          properties: {
            firstName: { type: 'string' },
            lastName: { type: 'string' },
            dateOfBirth: {
              type: 'string',
              format: 'date',
            },
            country: { type: 'string' },
          },
        },
        terms: {
          type: 'boolean',
          const: true,
          description: 'Must accept terms and conditions',
        },
        marketing: {
          type: 'boolean',
          default: false,
        },
      },
    },
  },
];

/**
 * Get all available templates
 */
export function getAllTemplates(): SchemaTemplate[] {
  return [
    ...apiTemplates,
    ...configTemplates,
    ...dataTemplates,
    ...formTemplates,
  ];
}

/**
 * Get templates by category
 */
export function getTemplatesByCategory(category: SchemaTemplate['category']): SchemaTemplate[] {
  return getAllTemplates().filter(t => t.category === category);
}

/**
 * Get a template by name
 */
export function getTemplateByName(name: string): SchemaTemplate | undefined {
  return getAllTemplates().find(t => t.name.toLowerCase() === name.toLowerCase());
}

/**
 * Get template categories
 */
export function getTemplateCategories(): Array<{ id: SchemaTemplate['category']; name: string }> {
  return [
    { id: 'api', name: 'API & Webhooks' },
    { id: 'config', name: 'Configuration' },
    { id: 'data', name: 'Data Models' },
    { id: 'form', name: 'Forms' },
    { id: 'other', name: 'Other' },
  ];
}
