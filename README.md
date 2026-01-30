# PixelFiddler JS SDK

Official JavaScript/TypeScript SDK for [PixelFiddler](https://pixel-fiddler.com) image transformation service.

## Packages

This monorepo contains three packages:

| Package | Description | Version |
|---------|-------------|---------|
| [@pixelfiddler/core](./packages/core) | Core utilities for building transformation URLs | [![npm](https://img.shields.io/npm/v/@pixelfiddler/core)](https://www.npmjs.com/package/@pixelfiddler/core) |
| [@pixelfiddler/react](./packages/react) | React components with automatic responsive images | [![npm](https://img.shields.io/npm/v/@pixelfiddler/react)](https://www.npmjs.com/package/@pixelfiddler/react) |
| [@pixelfiddler/next](./packages/next) | Next.js Image component with PixelFiddler loader | [![npm](https://img.shields.io/npm/v/@pixelfiddler/next)](https://www.npmjs.com/package/@pixelfiddler/next) |

## Installation

Choose the package that fits your project:

```bash
# Core utilities (vanilla JS/TS)
npm install @pixelfiddler/core

# React components
npm install @pixelfiddler/react

# Next.js components
npm install @pixelfiddler/next
```

## Quick Start

### Core (Vanilla JS/TS)

```typescript
import { buildTransformationUrl } from '@pixelfiddler/core';

const url = buildTransformationUrl({
  src: '/photo.jpg',
  baseUrl: 'https://cdn.example.com',
  transformations: {
    width: 800,
    format: 'WEBP',
    quality: 85,
  }
});
```

### React

```tsx
import { PixelFiddlerImage } from '@pixelfiddler/react';

<PixelFiddlerImage
  src="https://cdn.example.com/photo.jpg"
  alt="My image"
  width={800}
  transformations={{ format: 'WEBP' }}
/>
```

### Next.js 

```tsx
import { PixelFiddlerImage } from '@pixelfiddler/next';

<PixelFiddlerImage
  src="https://cdn.example.com/photo.jpg"
  alt="My image"
  width={800}
  height={600}
  transformations={{ format: 'WEBP' }}
/>
```

## Features

- **URL Building** - Generate optimized transformation URLs with short parameter names
- **Responsive Images** - Automatic `srcset` generation for optimal loading
- **DPR Support** - High-DPI/Retina display support with `x` descriptors
- **TypeScript** - Full type safety with exported types
- **Tree-shakeable** - ESM and CJS builds for optimal bundle size

## Transformation Options

All packages support the same transformation options:

- **Resize**: `width`, `height`, `dpr`, `mode`, `background`
- **Format**: `format` (WEBP, AVIF, JPG, PNG, GIF), `quality`, `stripMetadata`
- **Effects**: `blur`, `brightness`, `contrast`, `saturation`, `sharpen`, `grayscale`, `sepia`, `rotate`
- **Border**: `width`, `color`, `radius`
- **Crop**: Smart cropping with face/object detection
- **Text**: Text overlays with customizable font, color, position
- **Watermark**: Predefined watermarks with positioning

See the [core package README](./packages/core/README.md) for full documentation.

## Development

### Prerequisites

- Node.js >= 18
- pnpm >= 8

### Setup

```bash
# Install dependencies
pnpm install

# Build all packages
pnpm build

# Run tests
pnpm test

# Type check
pnpm typecheck
```

### Scripts

| Script | Description |
|--------|-------------|
| `pnpm build` | Build all packages |
| `pnpm test` | Run tests in all packages |
| `pnpm test:coverage` | Run tests with coverage |
| `pnpm typecheck` | Type check all packages |
| `pnpm lint` | Lint all packages |
| `pnpm clean` | Clean build artifacts |

## License

MIT
