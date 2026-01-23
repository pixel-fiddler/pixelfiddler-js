# @pixelfiddler/core

Core utilities for building [PixelFiddler](https://pixel-fiddler.com) image transformation URLs.

## Installation

```bash
npm install @pixelfiddler/core
# or
pnpm add @pixelfiddler/core
# or
yarn add @pixelfiddler/core
```

## Usage

```typescript
import { buildTransformationUrl, buildQueryParams } from '@pixelfiddler/core';

// Build a complete transformation URL
const url = buildTransformationUrl(
  { baseUrl: 'https://cdn.pixelfiddler.com/images/photo.jpg' },
  {
    width: 800,
    height: 600,
    format: 'webp',
    quality: 85,
  }
);
// => 'https://cdn.pixelfiddler.com/images/photo.jpg?w=800&h=600&f=webp&q=85'

// Or just get the query string
const params = buildQueryParams({
  width: 400,
  blur: 5,
  grayscale: true,
});
// => 'w=400&bl=5&gs=true'
```

## API

### `buildTransformationUrl(config, options, mode?)`

Builds a complete transformation URL.

| Parameter | Type | Description |
|-----------|------|-------------|
| `config` | `UrlBuilderConfig` | Configuration with `baseUrl` |
| `options` | `TransformationOptions` | Transformation options |
| `mode` | `'short' \| 'long'` | Parameter naming mode (default: `'short'`) |

### `buildQueryParams(options, mode?)`

Converts transformation options to a URL-encoded query string.

| Parameter | Type | Description |
|-----------|------|-------------|
| `options` | `TransformationOptions` | Transformation options |
| `mode` | `'short' \| 'long'` | Parameter naming mode (default: `'short'`) |

## Transformation Options

### Resize

```typescript
{
  width: 800,           // Target width (px)
  height: 600,          // Target height (px)
  dpr: 2,               // Device pixel ratio (1-4)
  mode: 'FIT',          // 'FILL' | 'FIT' | 'PAD' | 'FORCE' | 'COVER'
  background: '#ffffff' // Background color for PAD mode
}
```

### Format & Quality

```typescript
{
  format: 'webp',       // 'jpeg' | 'png' | 'webp' | 'avif' | 'gif' | 'auto'
  quality: 85,          // 1-100
  stripMetadata: true   // Remove EXIF data
}
```

### Effects

```typescript
{
  blur: 5,              // Gaussian blur (0-100)
  brightness: 10,       // Brightness adjustment (0-100)
  contrast: 20,         // Contrast adjustment (0-100)
  saturation: 30,       // Saturation adjustment (0-100)
  sharpen: 15,          // Sharpen intensity (0-100)
  noise: 5,             // Add noise (0-100)
  grayscale: true,      // Convert to grayscale
  sepia: true,          // Apply sepia effect
  rotate: 90            // Rotation (0 | 90 | 180 | 270)
}
```

### Border

```typescript
{
  border: {
    width: 2,           // Border width (px)
    color: '#000000',   // Border color
    radius: 8           // Corner radius (px)
  }
}
```

### Crop

```typescript
{
  crop: {
    type: 'SIMPLE',           // 'SIMPLE' | 'OBJECT'
    objectType: 'FACE',       // 'FACE' | 'UPPER_BODY' (for OBJECT type)
    width: 400,
    height: 300,
    focus: {
      type: 'AUTO',           // 'SPECIFIED' | 'AUTO'
      strategy: 'SMART',      // 'CENTER' | 'SMART' | 'DETAIL'
      position: { x: 50, y: 50 }  // For SPECIFIED type
    },
    afterResize: true
  }
}
```

### Text Overlay

```typescript
{
  text: {
    text: 'Hello World',
    color: '#ffffff',
    opacity: 80,
    size: 50,
    font: 'Arial',
    fontSize: 24,
    position: 'CENTER',
    background: '#000000',
    backgroundOpacity: 50
  }
}
```

### Watermark

```typescript
{
  watermark: {
    name: 'logo',           // Predefined watermark name
    opacity: 50,
    size: 25,               // Size as percentage
    width: 100,             // Or explicit dimensions
    height: 50,
    position: 'BOTTOM_RIGHT'
  }
}
```

### Special Options

```typescript
{
  original: true,   // Return original image (no transformations)
  alias: 'thumb'    // Use predefined transformation alias
}
```

## Parameter Aliases

By default, short parameter names are used for smaller URLs:

| Option | Short | Long |
|--------|-------|------|
| width | `w` | `width` |
| height | `h` | `height` |
| format | `f` | `format` |
| quality | `q` | `quality` |
| blur | `bl` | `blur` |
| ... | ... | ... |

Use `mode: 'long'` for full parameter names:

```typescript
buildQueryParams({ width: 800 }, 'long');
// => 'width=800'
```

## TypeScript

Full TypeScript support with exported types:

```typescript
import type {
  TransformationOptions,
  ResizeOptions,
  CropOptions,
  TextOptions,
  WatermarkOptions,
  UrlBuilderConfig,
} from '@pixelfiddler/core';
```

## License

MIT
