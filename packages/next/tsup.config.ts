import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm', 'cjs'],
  dts: true,
  splitting: false,
  sourcemap: true,
  clean: true,
  // Turned off because for now it doesn't give too much of a benefit, but also strips down use-client from all components
  treeshake: false,
  minify: false,
  external: ['react', 'next', 'next/image'],
  banner: {
    js: '"use client";',
  },
});
