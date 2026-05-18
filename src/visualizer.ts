/**
 * JSON Schema Visualizer
 * Generates visual representations of schema graphs
 * @module visualizer
 */

import { SchemaGraph, SchemaNode, VisualizerOptions } from './types';

/**
 * Default visualizer options
 */
const DEFAULT_OPTIONS: VisualizerOptions = {
  format: 'html',
  direction: 'vertical',
  theme: 'default',
  showDescriptions: true,
  showTypes: true,
  showRequired: true,
  nodeWidth: 200,
  nodeHeight: 60,
  spacing: 40,
};

/**
 * Theme definitions
 */
const THEMES: Record<string, Record<string, string>> = {
  default: {
    background: '#f8f9fa',
    root: '#6c5ce7',
    object: '#0984e3',
    array: '#00b894',
    string: '#fdcb6e',
    number: '#e17055',
    integer: '#d63031',
    boolean: '#74b9ff',
    null: '#b2bec3',
    ref: '#a29bfe',
    anyOf: '#fd79a8',
    oneOf: '#e84393',
    allOf: '#00cec9',
    enum: '#fab1a0',
    text: '#2d3436',
    border: '#dfe6e9',
    line: '#b2bec3',
  },
  dark: {
    background: '#2d3436',
    root: '#a29bfe',
    object: '#74b9ff',
    array: '#55efc4',
    string: '#ffeaa7',
    number: '#ff7675',
    integer: '#fd79a8',
    boolean: '#74b9ff',
    null: '#636e72',
    ref: '#a29bfe',
    anyOf: '#fd79a8',
    oneOf: '#e84393',
    allOf: '#00cec9',
    enum: '#fab1a0',
    text: '#dfe6e9',
    border: '#636e72',
    line: '#636e72',
  },
  light: {
    background: '#ffffff',
    root: '#6c5ce7',
    object: '#0984e3',
    array: '#00b894',
    string: '#fdcb6e',
    number: '#e17055',
    integer: '#d63031',
    boolean: '#74b9ff',
    null: '#b2bec3',
    ref: '#a29bfe',
    anyOf: '#fd79a8',
    oneOf: '#e84393',
    allOf: '#00cec9',
    enum: '#fab1a0',
    text: '#2d3436',
    border: '#dfe6e9',
    line: '#b2bec3',
  },
  colorful: {
    background: '#f8f9fa',
    root: '#9b59b6',
    object: '#3498db',
    array: '#2ecc71',
    string: '#f1c40f',
    number: '#e67e22',
    integer: '#e74c3c',
    boolean: '#1abc9c',
    null: '#95a5a6',
    ref: '#8e44ad',
    anyOf: '#e91e63',
    oneOf: '#9c27b0',
    allOf: '#00bcd4',
    enum: '#ff5722',
    text: '#2c3e50',
    border: '#bdc3c7',
    line: '#95a5a6',
  },
};

/**
 * Schema Visualizer class
 */
export class SchemaVisualizer {
  private options: VisualizerOptions;
  private theme: Record<string, string>;

  constructor(options: VisualizerOptions = {}) {
    this.options = { ...DEFAULT_OPTIONS, ...options };
    this.theme = THEMES[this.options.theme || 'default'];
  }

  /**
   * Generate visualization based on format
   */
  visualize(graph: SchemaGraph): string {
    switch (this.options.format) {
      case 'svg':
        return this.generateSVG(graph);
      case 'html':
        return this.generateHTML(graph);
      case 'json':
        return JSON.stringify(graph, null, 2);
      default:
        return this.generateHTML(graph);
    }
  }

  /**
   * Generate SVG visualization
   */
  private generateSVG(graph: SchemaGraph): string {
    const { nodes, edges } = graph;
    const positions = this.calculateLayout(nodes, edges);
    
    const width = Math.max(...positions.map(p => p.x)) + this.options.nodeWidth! + 100;
    const height = Math.max(...positions.map(p => p.y)) + this.options.nodeHeight! + 100;

    let svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
      <polygon points="0 0, 10 3.5, 0 7" fill="${this.theme.line}" />
    </marker>
  </defs>
  <rect width="100%" height="100%" fill="${this.theme.background}"/>`;

    // Draw edges
    for (const edge of edges) {
      const sourcePos = positions.find(p => p.id === edge.source);
      const targetPos = positions.find(p => p.id === edge.target);
      if (sourcePos && targetPos) {
        svg += this.drawEdge(sourcePos, targetPos, edge.label);
      }
    }

    // Draw nodes
    for (let i = 0; i < nodes.length; i++) {
      svg += this.drawNode(nodes[i], positions[i]);
    }

    svg += '</svg>';
    return svg;
  }

  /**
   * Generate HTML visualization with interactive features
   */
  private generateHTML(graph: SchemaGraph): string {
    const svg = this.generateSVG(graph);
    const theme = this.theme;

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${graph.title || 'JSON Schema Visualization'}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: ${theme.background};
      color: ${theme.text};
      min-height: 100vh;
    }
    .header {
      background: linear-gradient(135deg, ${theme.root}, ${theme.object});
      color: white;
      padding: 20px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    }
    .header h1 { font-size: 24px; margin-bottom: 8px; }
    .header p { opacity: 0.9; font-size: 14px; }
    .toolbar {
      background: white;
      padding: 15px 20px;
      border-bottom: 1px solid ${theme.border};
      display: flex;
      gap: 15px;
      flex-wrap: wrap;
      align-items: center;
    }
    .toolbar button {
      padding: 8px 16px;
      border: 1px solid ${theme.border};
      background: white;
      border-radius: 6px;
      cursor: pointer;
      font-size: 13px;
      transition: all 0.2s;
    }
    .toolbar button:hover {
      background: ${theme.background};
      border-color: ${theme.root};
    }
    .toolbar button.primary {
      background: ${theme.root};
      color: white;
      border-color: ${theme.root};
    }
    .legend {
      display: flex;
      gap: 15px;
      flex-wrap: wrap;
      margin-left: auto;
    }
    .legend-item {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
    }
    .legend-color {
      width: 16px;
      height: 16px;
      border-radius: 4px;
    }
    .container {
      padding: 20px;
      overflow: auto;
    }
    .svg-container {
      background: white;
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.08);
      padding: 20px;
      display: inline-block;
    }
    .node {
      cursor: pointer;
      transition: opacity 0.2s;
    }
    .node:hover {
      opacity: 0.8;
    }
    .tooltip {
      position: absolute;
      background: rgba(0,0,0,0.9);
      color: white;
      padding: 10px 15px;
      border-radius: 6px;
      font-size: 13px;
      max-width: 300px;
      z-index: 1000;
      display: none;
      pointer-events: none;
    }
    .tooltip h4 { margin-bottom: 5px; font-size: 14px; }
    .tooltip p { opacity: 0.8; margin: 3px 0; }
    .stats {
      background: white;
      padding: 15px 20px;
      border-top: 1px solid ${theme.border};
      font-size: 13px;
      color: #666;
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>🎨 ${graph.title || 'JSON Schema Visualization'}</h1>
    ${graph.description ? `<p>${graph.description}</p>` : ''}
  </div>
  
  <div class="toolbar">
    <button onclick="expandAll()">Expand All</button>
    <button onclick="collapseAll()">Collapse All</button>
    <button class="primary" onclick="downloadSVG()">Download SVG</button>
    <button class="primary" onclick="downloadPNG()">Download PNG</button>
    
    <div class="legend">
      <div class="legend-item"><div class="legend-color" style="background:${theme.root}"></div>Root</div>
      <div class="legend-item"><div class="legend-color" style="background:${theme.object}"></div>Object</div>
      <div class="legend-item"><div class="legend-color" style="background:${theme.array}"></div>Array</div>
      <div class="legend-item"><div class="legend-color" style="background:${theme.string}"></div>String</div>
      <div class="legend-item"><div class="legend-color" style="background:${theme.number}"></div>Number</div>
      <div class="legend-item"><div class="legend-color" style="background:${theme.boolean}"></div>Boolean</div>
      <div class="legend-item"><div class="legend-color" style="background:${theme.ref}"></div>Reference</div>
    </div>
  </div>
  
  <div class="container">
    <div class="svg-container" id="svg-container">
      ${svg}
    </div>
  </div>
  
  <div class="stats">
    📊 Nodes: ${graph.nodes.length} | Edges: ${graph.edges.length} | Max Depth: ${Math.max(...graph.nodes.map(n => n.level))}
  </div>
  
  <div class="tooltip" id="tooltip"></div>

  <script>
    const graphData = ${JSON.stringify(graph)};
    
    // Add interactivity
    document.querySelectorAll('.node').forEach(node => {
      node.addEventListener('mouseenter', showTooltip);
      node.addEventListener('mouseleave', hideTooltip);
      node.addEventListener('click', toggleNode);
    });
    
    function showTooltip(e) {
      const nodeId = e.currentTarget.dataset.nodeId;
      const node = graphData.nodes.find(n => n.id === nodeId);
      if (!node) return;
      
      const tooltip = document.getElementById('tooltip');
      tooltip.innerHTML = \`
        <h4>\${node.name}</h4>
        <p><strong>Type:</strong> \${node.type}</p>
        \${node.required ? '<p><strong>Required:</strong> Yes</p>' : ''}
        \${node.description ? '<p><strong>Description:</strong> ' + node.description + '</p>' : ''}
        \${node.default !== undefined ? '<p><strong>Default:</strong> ' + JSON.stringify(node.default) + '</p>' : ''}
        \${node.enum ? '<p><strong>Enum:</strong> ' + node.enum.join(', ') + '</p>' : ''}
      \`;
      tooltip.style.display = 'block';
      tooltip.style.left = e.pageX + 10 + 'px';
      tooltip.style.top = e.pageY + 10 + 'px';
    }
    
    function hideTooltip() {
      document.getElementById('tooltip').style.display = 'none';
    }
    
    function toggleNode(e) {
      // Toggle node expansion/collapsing
      console.log('Toggle node:', e.currentTarget.dataset.nodeId);
    }
    
    function expandAll() {
      document.querySelectorAll('.node').forEach(n => n.style.opacity = '1');
    }
    
    function collapseAll() {
      // Collapse all non-root nodes
      document.querySelectorAll('.node[data-level="0"]').forEach(n => n.style.opacity = '1');
    }
    
    function downloadSVG() {
      const svg = document.querySelector('svg');
      const blob = new Blob([svg.outerHTML], { type: 'image/svg+xml' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'schema-visualization.svg';
      a.click();
      URL.revokeObjectURL(url);
    }
    
    function downloadPNG() {
      const svg = document.querySelector('svg');
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      
      const svgData = new XMLSerializer().serializeToString(svg);
      const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);
      
      img.onload = function() {
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);
        const a = document.createElement('a');
        a.href = canvas.toDataURL('image/png');
        a.download = 'schema-visualization.png';
        a.click();
        URL.revokeObjectURL(url);
      };
      img.src = url;
    }
  </script>
</body>
</html>`;
  }

  /**
   * Calculate node positions using a tree layout algorithm
   */
  private calculateLayout(
    nodes: SchemaNode[],
    edges: { source: string; target: string }[]
  ): Array<{ id: string; x: number; y: number; level: number }> {
    const positions: Array<{ id: string; x: number; y: number; level: number }> = [];
    const nodeMap = new Map<string, SchemaNode>();
    const childrenMap = new Map<string, string[]>();

    // Build maps
    for (const node of nodes) {
      nodeMap.set(node.id, node);
      childrenMap.set(node.id, []);
    }

    for (const edge of edges) {
      const children = childrenMap.get(edge.source) || [];
      children.push(edge.target);
      childrenMap.set(edge.source, children);
    }

    // Find root node (level 0)
    const rootNode = nodes.find(n => n.level === 0);
    if (!rootNode) return positions;

    // Simple tree layout
    const levelWidth = this.options.nodeWidth! + this.options.spacing!;
    const levelHeight = this.options.nodeHeight! + this.options.spacing!;

    const layoutNode = (nodeId: string, x: number, y: number): number => {
      const node = nodeMap.get(nodeId);
      if (!node) return x;

      positions.push({ id: nodeId, x, y, level: node.level });

      const children = childrenMap.get(nodeId) || [];
      if (children.length === 0) return x + levelWidth;

      let childX = x;
      const childY = y + levelHeight;

      for (const childId of children) {
        childX = layoutNode(childId, childX, childY);
      }

      // Center parent over children
      const firstChild = positions.find(p => p.id === children[0]);
      const lastChild = positions.find(p => p.id === children[children.length - 1]);
      if (firstChild && lastChild) {
        const parentPos = positions.find(p => p.id === nodeId);
        if (parentPos) {
          parentPos.x = (firstChild.x + lastChild.x) / 2;
        }
      }

      return Math.max(x + levelWidth, childX);
    };

    layoutNode(rootNode.id, 50, 50);

    return positions;
  }

  /**
   * Draw a single node
   */
  private drawNode(node: SchemaNode, position: { x: number; y: number }): string {
    const { x, y } = position;
    const width = this.options.nodeWidth!;
    const height = this.options.nodeHeight!;
    const color = this.theme[node.type] || this.theme.object;
    const textColor = ['string', 'number', 'integer', 'boolean'].includes(node.type) 
      ? '#2d3436' 
      : '#ffffff';

    const displayName = node.name.length > 20 
      ? node.name.substring(0, 17) + '...' 
      : node.name;

    const typeLabel = this.options.showTypes ? ` (${node.type})` : '';
    const requiredLabel = this.options.showRequired && node.required ? ' *' : '';

    return `
  <g class="node" data-node-id="${node.id}" data-level="${node.level}">
    <rect x="${x}" y="${y}" width="${width}" height="${height}" 
          rx="8" ry="8" fill="${color}" stroke="${this.theme.border}" stroke-width="2"/>
    <text x="${x + width/2}" y="${y + height/2 - 5}" 
          text-anchor="middle" font-size="12" font-weight="bold" fill="${textColor}">
      ${this.escapeXml(displayName)}${requiredLabel}
    </text>
    <text x="${x + width/2}" y="${y + height/2 + 12}" 
          text-anchor="middle" font-size="10" fill="${textColor}" opacity="0.8">
      ${node.type}${typeLabel}
    </text>
    ${node.ref ? `<circle cx="${x + width - 10}" cy="${y + 10}" r="4" fill="#fff"/>` : ''}
  </g>`;
  }

  /**
   * Draw an edge between nodes
   */
  private drawEdge(
    source: { x: number; y: number },
    target: { x: number; y: number },
    label?: string
  ): string {
    const nodeWidth = this.options.nodeWidth!;
    const nodeHeight = this.options.nodeHeight!;
    
    const x1 = source.x + nodeWidth / 2;
    const y1 = source.y + nodeHeight;
    const x2 = target.x + nodeWidth / 2;
    const y2 = target.y;

    // Bezier curve for smoother lines
    const midY = (y1 + y2) / 2;
    const path = `M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`;

    let edge = `
  <path d="${path}" fill="none" stroke="${this.theme.line}" stroke-width="2" marker-end="url(#arrowhead)"/>`;

    if (label && this.options.showDescriptions) {
      edge += `
  <text x="${(x1 + x2) / 2}" y="${midY - 5}" 
        text-anchor="middle" font-size="10" fill="${this.theme.text}">
    ${this.escapeXml(label)}
  </text>`;
    }

    return edge;
  }

  /**
   * Escape XML special characters
   */
  private escapeXml(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }
}

/**
 * Generate visualization from a schema graph
 * @param graph - The schema graph to visualize
 * @param options - Visualization options
 * @returns The visualization output
 */
export function visualize(graph: SchemaGraph, options?: VisualizerOptions): string {
  const visualizer = new SchemaVisualizer(options);
  return visualizer.visualize(graph);
}
