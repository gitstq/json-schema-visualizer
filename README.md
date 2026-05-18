<div align="center">

# 🎨 JSON Schema Visualizer

**Transform complex JSON schemas into beautiful, interactive diagrams**

[![npm version](https://badge.fury.io/js/json-schema-visualizer.svg)](https://www.npmjs.com/package/json-schema-visualizer)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue.svg)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-14%2B-green.svg)](https://nodejs.org/)

[English](#english) | [简体中文](#简体中文) | [繁體中文](#繁體中文)

</div>

---

<a name="english"></a>
## 🇺🇸 English

### 🎉 Project Introduction

JSON Schema Visualizer is a powerful tool that transforms complex JSON schemas into beautiful, interactive visual diagrams. Whether you're designing APIs, documenting data models, or explaining schema structures to your team, this tool makes it easy to understand and communicate complex schema relationships.

**Key Pain Points Solved:**
- 📊 Difficulty understanding nested JSON schema structures
- 🎨 Lack of visual representation for schema documentation
- 🔄 Time-consuming manual diagram creation
- 👥 Communication barriers between technical and non-technical teams

**Self-Developed Differentiation:**
- 🚀 Real-time interactive visualization with collapsible nodes
- 🎨 4 built-in themes + custom styling support
- 📦 10+ pre-built schema templates for common use cases
- 🔧 Both CLI and web interface for flexible workflows
- 💾 Multiple export formats (HTML, SVG, JSON)

### ✨ Core Features

| Feature | Description | Emoji |
|---------|-------------|-------|
| **📊 Interactive Visualization** | Collapsible nodes, zoom, pan, and tooltips | 🎯 |
| **🎨 Multiple Themes** | Default, Dark, Light, and Colorful themes | 🌈 |
| **📐 Flexible Layouts** | Vertical and horizontal tree layouts | 📏 |
| **📦 Schema Templates** | 10+ templates for API, Config, Data, and Forms | 📝 |
| **🔧 CLI & Web** | Use via command line or web interface | 💻 |
| **💾 Export Options** | HTML, SVG, and JSON formats | 💾 |
| **🔍 Schema Validation** | Built-in validation with helpful error messages | ✅ |
| **⚡ High Performance** | Efficient parsing of large schemas | 🚀 |

### 🚀 Quick Start

#### Installation

```bash
# Install globally
npm install -g json-schema-visualizer

# Or use with npx
npx json-schema-visualizer <schema.json>
```

#### Requirements

- **Node.js**: >= 14.0.0
- **npm**: >= 6.0.0

#### Basic Usage

```bash
# Visualize a schema file
json-schema-viz visualize schema.json

# Start web server
json-schema-viz serve

# Use a template
json-schema-viz template "User Profile" -o user.json
```

### 📖 Detailed Usage Guide

#### CLI Commands

```bash
# Visualize with custom options
json-schema-viz viz schema.json -o output.html -t dark -f html

# Available options:
# -o, --output <file>     Output file path
# -f, --format <format>   Output format: html, svg, json (default: html)
# -t, --theme <theme>     Color theme: default, dark, light, colorful
# -d, --direction <dir>   Layout: vertical, horizontal
# --no-descriptions       Hide property descriptions
# --max-depth <n>         Maximum depth to visualize

# Start web server
json-schema-viz serve -p 3456 --open

# List available templates
json-schema-viz templates

# Get a specific template
json-schema-viz template "REST API Response" -o api.json

# Validate a schema
json-schema-viz validate schema.json
```

#### Web Interface

```bash
# Start the server
json-schema-viz serve

# Then open http://localhost:3456 in your browser
```

The web interface provides:
- 📝 Real-time schema editing with syntax highlighting
- 🎨 Interactive visualization with tooltips
- 📋 Template browser and loader
- 💾 One-click export to SVG/PNG

#### Programmatic API

```typescript
import { parseSchema, visualize } from 'json-schema-visualizer';

// Parse a schema
const graph = parseSchema({
  type: 'object',
  properties: {
    name: { type: 'string' },
    age: { type: 'integer' }
  }
});

// Generate visualization
const html = visualize(graph, {
  format: 'html',
  theme: 'dark',
  showDescriptions: true
});
```

### 💡 Design Philosophy & Roadmap

**Design Philosophy:**
- 🎯 **Simplicity First**: Easy to install, easy to use
- 🔧 **Developer-Friendly**: Both CLI and programmatic APIs
- 🎨 **Beautiful Defaults**: Great-looking visualizations out of the box
- 🌐 **Universal**: Works with any valid JSON Schema

**Technology Choices:**
- **TypeScript**: Type safety and excellent IDE support
- **Node.js**: Cross-platform compatibility
- **Express**: Lightweight web server
- **SVG**: Scalable, interactive graphics

**Roadmap:**
- [ ] 🔄 Real-time collaboration
- [ ] 📊 Schema diff visualization
- [ ] 🎨 Custom node styling
- [ ] 🔌 Plugin system
- [ ] 📱 Mobile-optimized viewer
- [ ] 🌐 Browser extension

### 📦 Packaging & Deployment

#### As a CLI Tool

```bash
# Install globally
npm install -g json-schema-visualizer

# Use anywhere
json-schema-viz <command>
```

#### As a Library

```bash
# Install in your project
npm install json-schema-visualizer
```

```typescript
import { parseSchema, visualize, startServer } from 'json-schema-visualizer';
```

#### Building from Source

```bash
# Clone repository
git clone https://github.com/gitstq/json-schema-visualizer.git
cd json-schema-visualizer

# Install dependencies
npm install

# Build
npm run build

# Run tests
npm test

# Start development server
npm run dev
```

### 🤝 Contributing Guidelines

We welcome contributions! Please follow these guidelines:

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'feat: add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

**Commit Message Convention:**
- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation changes
- `style:` Code style changes
- `refactor:` Code refactoring
- `test:` Test changes
- `chore:` Build/tool changes

### 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

---

<a name="简体中文"></a>
## 🇨🇳 简体中文

### 🎉 项目介绍

JSON Schema Visualizer 是一款强大的工具，可将复杂的 JSON Schema 转换为美观的交互式可视化图表。无论您是在设计 API、记录数据模型，还是向团队解释 Schema 结构，这款工具都能让您轻松理解和传达复杂的 Schema 关系。

**解决的核心痛点：**
- 📊 难以理解嵌套的 JSON Schema 结构
- 🎨 缺乏 Schema 文档的可视化表示
- 🔄 手动创建图表耗时费力
- 👥 技术团队与非技术团队之间的沟通障碍

**自研差异化亮点：**
- 🚀 实时交互式可视化，支持可折叠节点
- 🎨 4 种内置主题 + 自定义样式支持
- 📦 10+ 种预构建 Schema 模板，覆盖常见用例
- 🔧 同时支持 CLI 和 Web 界面，工作流程灵活
- 💾 多种导出格式（HTML、SVG、JSON）

### ✨ 核心特性

| 特性 | 描述 | 图标 |
|---------|-------------|-------|
| **📊 交互式可视化** | 可折叠节点、缩放、平移和工具提示 | 🎯 |
| **🎨 多主题支持** | 默认、暗黑、明亮和彩色主题 | 🌈 |
| **📐 灵活布局** | 垂直和水平树形布局 | 📏 |
| **📦 Schema 模板** | 10+ 种 API、配置、数据和表单模板 | 📝 |
| **🔧 CLI 与 Web** | 通过命令行或 Web 界面使用 | 💻 |
| **💾 导出选项** | 支持 HTML、SVG 和 JSON 格式 | 💾 |
| **🔍 Schema 验证** | 内置验证，提供友好的错误提示 | ✅ |
| **⚡ 高性能** | 高效解析大型 Schema | 🚀 |

### 🚀 快速开始

#### 安装

```bash
# 全局安装
npm install -g json-schema-visualizer

# 或使用 npx
npx json-schema-visualizer <schema.json>
```

#### 环境要求

- **Node.js**: >= 14.0.0
- **npm**: >= 6.0.0

#### 基本用法

```bash
# 可视化 Schema 文件
json-schema-viz visualize schema.json

# 启动 Web 服务器
json-schema-viz serve

# 使用模板
json-schema-viz template "User Profile" -o user.json
```

### 📖 详细使用指南

#### CLI 命令

```bash
# 使用自定义选项可视化
json-schema-viz viz schema.json -o output.html -t dark -f html

# 可用选项：
# -o, --output <file>     输出文件路径
# -f, --format <format>   输出格式：html、svg、json（默认：html）
# -t, --theme <theme>     颜色主题：default、dark、light、colorful
# -d, --direction <dir>   布局方向：vertical、horizontal
# --no-descriptions       隐藏属性描述
# --max-depth <n>         可视化的最大深度

# 启动 Web 服务器
json-schema-viz serve -p 3456 --open

# 列出可用模板
json-schema-viz templates

# 获取特定模板
json-schema-viz template "REST API Response" -o api.json

# 验证 Schema
json-schema-viz validate schema.json
```

#### Web 界面

```bash
# 启动服务器
json-schema-viz serve

# 然后在浏览器中打开 http://localhost:3456
```

Web 界面提供：
- 📝 带语法高亮的实时 Schema 编辑
- 🎨 带工具提示的交互式可视化
- 📋 模板浏览器和加载器
- 💾 一键导出为 SVG/PNG

#### 程序化 API

```typescript
import { parseSchema, visualize } from 'json-schema-visualizer';

// 解析 Schema
const graph = parseSchema({
  type: 'object',
  properties: {
    name: { type: 'string' },
    age: { type: 'integer' }
  }
});

// 生成可视化
const html = visualize(graph, {
  format: 'html',
  theme: 'dark',
  showDescriptions: true
});
```

### 💡 设计理念与路线图

**设计理念：**
- 🎯 **简洁优先**：易于安装，易于使用
- 🔧 **开发者友好**：同时提供 CLI 和程序化 API
- 🎨 **美观默认**：开箱即用的精美可视化效果
- 🌐 **通用性**：适用于任何有效的 JSON Schema

**技术选型：**
- **TypeScript**：类型安全和优秀的 IDE 支持
- **Node.js**：跨平台兼容性
- **Express**：轻量级 Web 服务器
- **SVG**：可缩放、可交互的图形

**路线图：**
- [ ] 🔄 实时协作
- [ ] 📊 Schema 差异可视化
- [ ] 🎨 自定义节点样式
- [ ] 🔌 插件系统
- [ ] 📱 移动端优化查看器
- [ ] 🌐 浏览器扩展

### 📦 打包与部署

#### 作为 CLI 工具

```bash
# 全局安装
npm install -g json-schema-visualizer

# 随处使用
json-schema-viz <command>
```

#### 作为库

```bash
# 在项目中安装
npm install json-schema-visualizer
```

```typescript
import { parseSchema, visualize, startServer } from 'json-schema-visualizer';
```

#### 从源码构建

```bash
# 克隆仓库
git clone https://github.com/gitstq/json-schema-visualizer.git
cd json-schema-visualizer

# 安装依赖
npm install

# 构建
npm run build

# 运行测试
npm test

# 启动开发服务器
npm run dev
```

### 🤝 贡献指南

我们欢迎贡献！请遵循以下指南：

1. **Fork** 仓库
2. **创建** 功能分支 (`git checkout -b feature/amazing-feature`)
3. **提交** 您的更改 (`git commit -m 'feat: add amazing feature'`)
4. **推送** 到分支 (`git push origin feature/amazing-feature`)
5. **打开** Pull Request

**提交信息规范：**
- `feat:` 新功能
- `fix:` Bug 修复
- `docs:` 文档更改
- `style:` 代码样式更改
- `refactor:` 代码重构
- `test:` 测试更改
- `chore:` 构建/工具更改

### 📄 开源协议

本项目采用 **MIT 协议** 开源 - 详见 [LICENSE](LICENSE) 文件。

---

<a name="繁體中文"></a>
## 🇹