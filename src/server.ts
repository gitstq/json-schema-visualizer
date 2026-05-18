/**
 * JSON Schema Visualizer - Web Server
 * Provides a web interface for visualizing schemas
 * @module server
 */

import express from 'express';
import { readFileSync, existsSync } from 'fs';
import { join, resolve } from 'path';
import { parseSchema } from './parser';
import { visualize } from './visualizer';
import { getAllTemplates, getTemplateByName } from './templates';
import { ServerConfig } from './types';

/**
 * Default server configuration
 */
const DEFAULT_CONFIG: ServerConfig = {
  port: 3456,
  host: 'localhost',
  open: true,
};

/**
 * Create and configure the Express server
 */
export function createServer(config: Partial<ServerConfig> = {}): express.Application {
  const finalConfig = { ...DEFAULT_CONFIG, ...config };
  const app = express();

  // Middleware
  app.use(express.json({ limit: '10mb' }));
  app.use(express.static(join(__dirname, 'assets')));

  // Main page
  app.get('/', (req, res) => {
    res.send(renderMainPage());
  });

  // API: Visualize schema
  app.post('/api/visualize', (req, res) => {
    try {
      const { schema, options = {} } = req.body;
      
      if (!schema) {
        return res.status(400).json({ error: 'Schema is required' });
      }

      const graph = parseSchema(schema);
      const html = visualize(graph, { format: 'html', ...options });
      
      res.json({ success: true, html, graph });
    } catch (error) {
      res.status(400).json({ 
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  });

  // API: Get templates
  app.get('/api/templates', (req, res) => {
    const templates = getAllTemplates().map(t => ({
      name: t.name,
      description: t.description,
      category: t.category,
    }));
    res.json({ templates });
  });

  // API: Get template by name
  app.get('/api/templates/:name', (req, res) => {
    const template = getTemplateByName(req.params.name);
    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }
    res.json({ template });
  });

  // API: Validate schema
  app.post('/api/validate', (req, res) => {
    try {
      const { schema } = req.body;
      
      if (!schema) {
        return res.status(400).json({ error: 'Schema is required' });
      }

      // Basic validation
      const errors: string[] = [];
      
      if (typeof schema !== 'object') {
        errors.push('Schema must be an object');
      } else {
        if (!schema.type && !schema.$ref && !schema.anyOf && !schema.oneOf && !schema.allOf) {
          errors.push('Schema should have a type, $ref, or composition keyword');
        }
      }

      res.json({ 
        valid: errors.length === 0, 
        errors: errors.length > 0 ? errors : undefined 
      });
    } catch (error) {
      res.status(400).json({ 
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  });

  // Health check
  app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  return app;
}

/**
 * Start the server
 */
export async function startServer(config: Partial<ServerConfig> = {}): Promise<void> {
  const finalConfig = { ...DEFAULT_CONFIG, ...config };
  const app = createServer(finalConfig);

  return new Promise((resolve, reject) => {
    const server = app.listen(finalConfig.port, finalConfig.host, () => {
      const url = `http://${finalConfig.host}:${finalConfig.port}`;
      console.log(`
🎨 JSON Schema Visualizer Server
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📍 Server running at: ${url}
📖 API Documentation: ${url}/api/docs
💡 Press Ctrl+C to stop
      `);

      // Open browser if requested
      if (finalConfig.open) {
        import('open').then(({ default: open }) => {
          open(url).catch(() => {
            // Ignore open errors
          });
        });
      }

      resolve();
    });

    server.on('error', (err) => {
      reject(err);
    });
  });
}

/**
 * Render the main HTML page
 */
function renderMainPage(): string {
  const templates = getAllTemplates();
  const categories = [...new Set(templates.map(t => t.category))];

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>JSON Schema Visualizer</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: #f5f7fa;
      min-height: 100vh;
    }
    .header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 30px;
      text-align: center;
    }
    .header h1 { font-size: 32px; margin-bottom: 10px; }
    .header p { opacity: 0.9; font-size: 16px; }
    .container {
      max-width: 1400px;
      margin: 0 auto;
      padding: 30px;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 30px;
    }
    @media (max-width: 900px) {
      .container { grid-template-columns: 1fr; }
    }
    .panel {
      background: white;
      border-radius: 12px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.08);
      overflow: hidden;
    }
    .panel-header {
      background: #f8f9fa;
      padding: 20px;
      border-bottom: 1px solid #e9ecef;
      font-weight: 600;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .panel-body {
      padding: 20px;
    }
    textarea, select {
      width: 100%;
      padding: 12px;
      border: 1px solid #dee2e6;
      border-radius: 8px;
      font-family: 'Monaco', 'Menlo', monospace;
      font-size: 13px;
      resize: vertical;
    }
    textarea { min-height: 400px; }
    select { margin-bottom: 15px; cursor: pointer; }
    .btn {
      padding: 12px 24px;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-size: 14px;
      font-weight: 600;
      transition: all 0.2s;
    }
    .btn-primary {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
    }
    .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(102,126,234,0.4); }
    .btn-secondary {
      background: #e9ecef;
      color: #495057;
    }
    .btn-secondary:hover { background: #dee2e6; }
    .toolbar {
      display: flex;
      gap: 10px;
      margin-bottom: 15px;
      flex-wrap: wrap;
    }
    #output {
      min-height: 400px;
      background: #f8f9fa;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #6c757d;
    }
    #output.has-content {
      display: block;
      background: white;
    }
    .error {
      background: #f8d7da;
      color: #721c24;
      padding: 15px;
      border-radius: 8px;
      margin-bottom: 15px;
    }
    .success {
      background: #d4edda;
      color: #155724;
      padding: 15px;
      border-radius: 8px;
      margin-bottom: 15px;
    }
    .stats {
      display: flex;
      gap: 20px;
      padding: 15px 20px;
      background: #f8f9fa;
      border-top: 1px solid #e9ecef;
      font-size: 13px;
      color: #6c757d;
    }
    .stat-item { display: flex; align-items: center; gap: 5px; }
    .loading {
      display: inline-block;
      width: 20px;
      height: 20px;
      border: 3px solid #f3f3f3;
      border-top: 3px solid #667eea;
      border-radius: 50%;
      animation: spin 1s linear infinite;
    }
    @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
  </style>
</head>
<body>
  <div class="header">
    <h1>🎨 JSON Schema Visualizer</h1>
    <p>Transform complex JSON schemas into beautiful, interactive diagrams</p>
  </div>
  
  <div class="container">
    <div class="panel">
      <div class="panel-header">
        <span>📄 Input Schema</span>
        <select id="templateSelect">
          <option value="">-- Load Template --</option>
          ${categories.map(cat => `
            <optgroup label="${cat.toUpperCase()}">
              ${templates.filter(t => t.category === cat).map(t => `
                <option value="${t.name}">${t.name}</option>
              `).join('')}
            </optgroup>
          `).join('')}
        </select>
      </div>
      <div class="panel-body">
        <div class="toolbar">
          <button class="btn btn-primary" onclick="visualize()">🎨 Visualize</button>
          <button class="btn btn-secondary" onclick="format()">✨ Format</button>
          <button class="btn btn-secondary" onclick="clearInput()">🗑️ Clear</button>
        </div>
        <div id="message"></div>
        <textarea id="schemaInput" placeholder="Paste your JSON Schema here...">{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "title": "Example Schema",
  "type": "object",
  "properties": {
    "name": {
      "type": "string",
      "description": "User name"
    },
    "age": {
      "type": "integer",
      "minimum": 0
    },
    "email": {
      "type": "string",
      "format": "email"
    }
  },
  "required": ["name", "email"]
}</textarea>
      </div>
    </div>
    
    <div class="panel">
      <div class="panel-header">
        <span>🖼️ Visualization</span>
        <div>
          <button class="btn btn-secondary" onclick="downloadSVG()" id="downloadBtn" style="display:none">💾 Download SVG</button>
        </div>
      </div>
      <div class="panel-body">
        <div id="output">
          <div style="text-align: center;">
            <div style="font-size: 48px; margin-bottom: 15px;">📊</div>
            <p>Enter a JSON Schema and click "Visualize"</p>
          </div>
        </div>
      </div>
      <div class="stats" id="stats" style="display: none;">
        <div class="stat-item">📊 <span id="nodeCount">0</span> nodes</div>
        <div class="stat-item">🔗 <span id="edgeCount">0</span> edges</div>
        <div class="stat-item">📏 Depth: <span id="depth">0</span></div>
      </div>
    </div>
  </div>

  <script>
    let currentVisualization = null;

    // Load template when selected
    document.getElementById('templateSelect').addEventListener('change', async (e) => {
      const name = e.target.value;
      if (!name) return;
      
      try {
        const res = await fetch('/api/templates/' + encodeURIComponent(name));
        const data = await res.json();
        if (data.template) {
          document.getElementById('schemaInput').value = JSON.stringify(data.template.schema, null, 2);
        }
      } catch (err) {
        showMessage('Failed to load template', 'error');
      }
    });

    async function visualize() {
      const input = document.getElementById('schemaInput').value;
      const output = document.getElementById('output');
      const downloadBtn = document.getElementById('downloadBtn');
      
      if (!input.trim()) {
        showMessage('Please enter a JSON Schema', 'error');
        return;
      }

      try {
        const schema = JSON.parse(input);
        output.innerHTML = '<div class="loading"></div>';
        
        const res = await fetch('/api/visualize', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ schema })
        });
        
        const data = await res.json();
        
        if (data.success) {
          output.innerHTML = data.html;
          output.classList.add('has-content');
          downloadBtn.style.display = 'inline-block';
          currentVisualization = data.html;
          
          // Update stats
          if (data.graph) {
            document.getElementById('nodeCount').textContent = data.graph.nodes.length;
            document.getElementById('edgeCount').textContent = data.graph.edges.length;
            document.getElementById('depth').textContent = Math.max(...data.graph.nodes.map(n => n.level));
            document.getElementById('stats').style.display = 'flex';
          }
          
          showMessage('Visualization generated successfully!', 'success');
        } else {
          throw new Error(data.error || 'Unknown error');
        }
      } catch (err) {
        output.innerHTML = '<div style="text-align: center;"><div style="font-size: 48px; margin-bottom: 15px;">❌</div><p>Failed to visualize schema</p></div>';
        output.classList.remove('has-content');
        downloadBtn.style.display = 'none';
        showMessage(err.message, 'error');
      }
    }

    function format() {
      const input = document.getElementById('schemaInput');
      try {
        const schema = JSON.parse(input.value);
        input.value = JSON.stringify(schema, null, 2);
        showMessage('Schema formatted!', 'success');
      } catch (err) {
        showMessage('Invalid JSON: ' + err.message, 'error');
      }
    }

    function clearInput() {
      document.getElementById('schemaInput').value = '';
      document.getElementById('output').innerHTML = '<div style="text-align: center;"><div style="font-size: 48px; margin-bottom: 15px;">📊</div><p>Enter a JSON Schema and click "Visualize"</p></div>';
      document.getElementById('output').classList.remove('has-content');
      document.getElementById('downloadBtn').style.display = 'none';
      document.getElementById('stats').style.display = 'none';
      document.getElementById('templateSelect').value = '';
    }

    function downloadSVG() {
      if (!currentVisualization) return;
      const blob = new Blob([currentVisualization], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'schema-visualization.html';
      a.click();
      URL.revokeObjectURL(url);
    }

    function showMessage(text, type) {
      const msg = document.getElementById('message');
      msg.innerHTML = '<div class="' + type + '">' + text + '</div>';
      setTimeout(() => msg.innerHTML = '', 3000);
    }

    // Auto-visualize on Ctrl+Enter
    document.getElementById('schemaInput').addEventListener('keydown', (e) => {
      if (e.ctrlKey && e.key === 'Enter') {
        visualize();
      }
    });
  </script>
</body>
</html>`;
}
