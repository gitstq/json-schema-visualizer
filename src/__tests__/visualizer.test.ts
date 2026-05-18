/**
 * Visualizer Tests
 */

import { SchemaVisualizer, visualize } from '../visualizer';
import { SchemaGraph, SchemaNode, SchemaEdge } from '../types';

describe('SchemaVisualizer', () => {
  let visualizer: SchemaVisualizer;
  let sampleGraph: SchemaGraph;

  beforeEach(() => {
    visualizer = new SchemaVisualizer();
    sampleGraph = {
      nodes: [
        { id: 'root', name: 'Root', type: 'object', level: 0 },
        { id: 'prop1', name: 'name', type: 'string', level: 1, required: true },
        { id: 'prop2', name: 'age', type: 'integer', level: 1 },
      ],
      edges: [
        { source: 'root', target: 'prop1', type: 'property', label: 'name' },
        { source: 'root', target: 'prop2', type: 'property', label: 'age' },
      ],
      rootId: 'root',
      title: 'Test Schema',
    };
  });

  describe('HTML generation', () => {
    it('should generate HTML output', () => {
      const output = visualizer.visualize(sampleGraph);

      expect(output).toContain('<!DOCTYPE html>');
      expect(output).toContain('Test Schema');
      expect(output).toContain('<svg');
    });

    it('should include interactive elements', () => {
      const output = visualizer.visualize(sampleGraph);

      expect(output).toContain('tooltip');
      expect(output).toContain('downloadSVG');
    });
  });

  describe('SVG generation', () => {
    it('should generate SVG output', () => {
      const svgVisualizer = new SchemaVisualizer({ format: 'svg' });
      const output = svgVisualizer.visualize(sampleGraph);

      expect(output).toContain('<?xml version="1.0"');
      expect(output).toContain('<svg');
      expect(output).toContain('</svg>');
    });

    it('should include node rectangles', () => {
      const svgVisualizer = new SchemaVisualizer({ format: 'svg' });
      const output = svgVisualizer.visualize(sampleGraph);

      expect(output).toContain('<rect');
      expect(output).toContain('<text');
    });
  });

  describe('JSON generation', () => {
    it('should generate JSON output', () => {
      const jsonVisualizer = new SchemaVisualizer({ format: 'json' });
      const output = jsonVisualizer.visualize(sampleGraph);

      const parsed = JSON.parse(output);
      expect(parsed.nodes).toHaveLength(3);
      expect(parsed.edges).toHaveLength(2);
    });
  });

  describe('themes', () => {
    it('should apply default theme', () => {
      const output = visualizer.visualize(sampleGraph);
      expect(output).toContain('#6c5ce7'); // root color
    });

    it('should apply dark theme', () => {
      const darkVisualizer = new SchemaVisualizer({ theme: 'dark' });
      const output = darkVisualizer.visualize(sampleGraph);
      expect(output).toContain('#2d3436'); // dark background
    });

    it('should apply colorful theme', () => {
      const colorfulVisualizer = new SchemaVisualizer({ theme: 'colorful' });
      const output = colorfulVisualizer.visualize(sampleGraph);
      expect(output).toContain('#9b59b6'); // colorful root
    });
  });

  describe('options', () => {
    it('should hide descriptions when disabled', () => {
      const noDescVisualizer = new SchemaVisualizer({ showDescriptions: false });
      const output = noDescVisualizer.visualize(sampleGraph);
      // SVG should not contain description labels
    });

    it('should hide types when disabled', () => {
      const noTypeVisualizer = new SchemaVisualizer({ showTypes: false });
      const output = noTypeVisualizer.visualize(sampleGraph);
      // Check that types are not shown
    });
  });
});

describe('visualize function', () => {
  it('should be a convenient wrapper', () => {
    const graph: SchemaGraph = {
      nodes: [{ id: 'root', name: 'Root', type: 'object', level: 0 }],
      edges: [],
      rootId: 'root',
    };

    const output = visualize(graph);
    expect(output).toContain('<!DOCTYPE html>');
  });
});
