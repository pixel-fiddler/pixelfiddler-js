import { describe, it, expect } from 'vitest';
import {
    createResponsiveAttributes,
} from '../src';

const BASE_URL = "https://example.com"

const PATH_EXAMPLE = "/source/photo.jpg"

describe('createResponsiveAttributes – size attribute - w descriptors', () => {
    it('generates width descriptors when sizes are provided', () => {
        const result = createResponsiveAttributes(PATH_EXAMPLE, BASE_URL, {
            sizes: '100vw',
        });

        expect(result.sizes).toBe('100vw');
        // Check for width descriptor format (e.g., "640w")
        expect(result.srcSet).toMatch(/\d+w/);
        // Should not have x descriptors (e.g., "1x", "2x")
        expect(result.srcSet).not.toMatch(/\s\dx/);
    });

    it('filters breakpoints based on vw percentage in sizes', () => {
        const result = createResponsiveAttributes(PATH_EXAMPLE, BASE_URL, {
            sizes: '50vw',
            deviceBreakpoints: [640, 1200, 1920],
            imageBreakpoints: [],
        });

        // 50vw of 640px = 320px minimum, so all breakpoints >= 320 should be included
        expect(result.srcSet).toContain('640w');
        expect(result.srcSet).toContain('1200w');
        expect(result.srcSet).toContain('1920w');
    });

    it('uses smallest vw value for filtering when multiple are present', () => {
        const result = createResponsiveAttributes(PATH_EXAMPLE, BASE_URL, {
            sizes: '(max-width: 768px) 100vw, 50vw',
            deviceBreakpoints: [320, 640, 1200],
            imageBreakpoints: [],
        });

        // 50vw is the smallest, so min = 320 * 0.5 = 160px
        expect(result.srcSet).toContain('320w');
        expect(result.sizes).toBe('(max-width: 768px) 100vw, 50vw');
    });

    it('uses all breakpoints when sizes has no vw values', () => {
        const result = createResponsiveAttributes(PATH_EXAMPLE, BASE_URL, {
            sizes: '500px',
            deviceBreakpoints: [640, 1200],
            imageBreakpoints: [64, 128],
        });

        expect(result.srcSet).toContain('64w');
        expect(result.srcSet).toContain('128w');
        expect(result.srcSet).toContain('640w');
        expect(result.srcSet).toContain('1200w');
    });

    it('returns passed sizes attribute unchanged', () => {
        const sizes = '(max-width: 600px) 100vw, (max-width: 1200px) 50vw, 33vw';
        const result = createResponsiveAttributes(PATH_EXAMPLE, BASE_URL, { sizes });

        expect(result.sizes).toBe(sizes);
    });
});

describe('createResponsiveAttributes – no width or sizes', () => {
    it('uses device breakpoints with w descriptors when neither sizes nor width provided', () => {
        const result = createResponsiveAttributes(PATH_EXAMPLE, BASE_URL, {
            deviceBreakpoints: [640, 1200, 1920],
            imageBreakpoints: [],
        });

        expect(result.srcSet).toContain('640w');
        expect(result.srcSet).toContain('1200w');
        expect(result.srcSet).toContain('1920w');
        expect(result.sizes).toBe('100vw'); // default sizes
    });

    it('defaults to 100vw for sizes when not provided', () => {
        const result = createResponsiveAttributes(PATH_EXAMPLE, BASE_URL, {});

        expect(result.sizes).toBe('100vw');
    });
});

describe('createResponsiveAttributes – explicit x descriptors', () => {
    it('generates DPR descriptors when width is provided', () => {
        const result = createResponsiveAttributes(PATH_EXAMPLE, BASE_URL, {
            width: 400,
            deviceBreakpoints: [384, 640, 828, 1200],
            imageBreakpoints: [],
        });

        expect(result.srcSet).toContain('1x');
        expect(result.srcSet).toContain('2x');
        // Should not have width descriptors (e.g., "640w")
        expect(result.srcSet).not.toMatch(/\d+w/);
        expect(result.width).toBe(400);
    });

    it('snaps to nearest breakpoint for 1x and 2x', () => {
        const result = createResponsiveAttributes(PATH_EXAMPLE, BASE_URL, {
            width: 400,
            deviceBreakpoints: [384, 640, 828],
            imageBreakpoints: [],
        });

        // 400 -> nearest is 640, 800 -> nearest is 828
        expect(result.srcSet).toContain('w=640');
        expect(result.srcSet).toContain('w=828');
    });

    it('does not include sizes attribute for x descriptors', () => {
        const result = createResponsiveAttributes(PATH_EXAMPLE, BASE_URL, {
            width: 400,
        });

        expect(result.sizes).toBeUndefined();
    });

    it('returns width in result', () => {
        const result = createResponsiveAttributes(PATH_EXAMPLE, BASE_URL, {
            width: 500,
        });

        expect(result.width).toBe(500);
    });

    it('uses transformations.width as base when provided', () => {
        const result = createResponsiveAttributes(PATH_EXAMPLE, BASE_URL, {
            width: 300, // display width
            deviceBreakpoints: [400, 800, 1200, 1600],
            imageBreakpoints: [],
            transformations: { width: 800, format: 'WEBP' }, // transformation width takes precedence
        });

        // Should use 800 as base: 1x=800, 2x=1600, 3x=2400 (snapped to breakpoints)
        expect(result.srcSet).toContain('w=800');
        expect(result.srcSet).toContain('w=1600');
        expect(result.srcSet).toContain('1x');
        expect(result.srcSet).toContain('2x');
        // Display width should still be returned
        expect(result.width).toBe(300);
    });
});

describe('createResponsiveAttributes – custom breakpoints', () => {
    it('uses custom device breakpoints', () => {
        const result = createResponsiveAttributes(PATH_EXAMPLE, BASE_URL, {
            sizes: '100vw',
            deviceBreakpoints: [500, 1000, 1500],
            imageBreakpoints: [],
        });

        expect(result.srcSet).toContain('500w');
        expect(result.srcSet).toContain('1000w');
        expect(result.srcSet).toContain('1500w');
        expect(result.srcSet).not.toContain('640w');
    });

    it('uses custom image breakpoints combined with device breakpoints', () => {
        // Use sizes without vw to include all breakpoints
        const result = createResponsiveAttributes(PATH_EXAMPLE, BASE_URL, {
            sizes: '500px',
            deviceBreakpoints: [640],
            imageBreakpoints: [100, 200, 300],
        });

        // Image breakpoints should be included alongside device breakpoints
        expect(result.srcSet).toContain('100w');
        expect(result.srcSet).toContain('200w');
        expect(result.srcSet).toContain('300w');
        expect(result.srcSet).toContain('640w');
    });

    it('merges and deduplicates device and image breakpoints', () => {
        const result = createResponsiveAttributes(PATH_EXAMPLE, BASE_URL, {
            sizes: '100vw',
            deviceBreakpoints: [200, 400],
            imageBreakpoints: [100, 200, 300],
        });

        // 200 appears in both, should only appear once
        const matches = result.srcSet?.match(/200w/g);
        expect(matches?.length).toBe(1);
    });

    it('sorts breakpoints in ascending order', () => {
        const result = createResponsiveAttributes(PATH_EXAMPLE, BASE_URL, {
            sizes: '100vw',
            deviceBreakpoints: [1000, 500],
            imageBreakpoints: [750],
        });

        const srcSet = result.srcSet!;
        const widths = srcSet.match(/(\d+)w/g)!.map((w) => parseInt(w));

        for (let i = 1; i < widths.length; i++) {
            expect(widths[i]).toBeGreaterThan(widths[i - 1]!);
        }
    });
});

describe('createResponsiveAttributes – MAX_IMAGE_WIDTH cap', () => {
    it('filters out breakpoints exceeding MAX_IMAGE_WIDTH', () => {
        const result = createResponsiveAttributes(PATH_EXAMPLE, BASE_URL, {
            sizes: '100vw',
            deviceBreakpoints: [1920, 3840, 5000, 8000],
            imageBreakpoints: [],
        });

        expect(result.srcSet).toContain('1920w');
        expect(result.srcSet).toContain('3840w');
        expect(result.srcSet).not.toContain('5000w');
        expect(result.srcSet).not.toContain('8000w');
    });

    it('caps 2x variant at MAX_IMAGE_WIDTH for explicit width', () => {
        const result = createResponsiveAttributes(PATH_EXAMPLE, BASE_URL, {
            width: 3000,
            deviceBreakpoints: [3000, 4096, 6000],
            imageBreakpoints: [],
        });

        expect(result.srcSet).not.toContain('6000');
        // Should have entries up to 4096 max
        expect(result.srcSet).toContain('w=');
    });
});

describe('createResponsiveAttributes – edge cases', () => {
    it('returns base URL when no valid candidates', () => {
        const result = createResponsiveAttributes(PATH_EXAMPLE, BASE_URL, {
            sizes: '100vw',
            deviceBreakpoints: [],
            imageBreakpoints: [],
        });

        expect(result.src).toBe(`https://example.com/source/photo.jpg`);
        expect(result.srcSet).toBeUndefined();
    });

    it('handles empty options', () => {
        const result = createResponsiveAttributes(PATH_EXAMPLE, BASE_URL);

        expect(result.src).toBeDefined();
        expect(result.srcSet).toBeDefined();
    });

    it('src is the largest candidate', () => {
        const result = createResponsiveAttributes(PATH_EXAMPLE, BASE_URL, {
            sizes: '100vw',
            deviceBreakpoints: [640, 1200, 1920],
            imageBreakpoints: [],
        });

        expect(result.src).toContain('w=1920');
    });
});

describe('createResponsiveAttributes – srcSet format', () => {
    it('formats w descriptors correctly', () => {
        const result = createResponsiveAttributes(PATH_EXAMPLE, BASE_URL, {
            sizes: '100vw',
            deviceBreakpoints: [640, 1200],
            imageBreakpoints: [],
        });

        expect(result.srcSet).toMatch(/\?w=640 640w/);
        expect(result.srcSet).toMatch(/\?w=1200 1200w/);
    });

    it('formats x descriptors correctly', () => {
        const result = createResponsiveAttributes(PATH_EXAMPLE, BASE_URL, {
            width: 400,
            deviceBreakpoints: [400, 500, 800, 1000],
            imageBreakpoints: [],
        });

        // Should have 1x and 2x descriptors
        expect(result.srcSet).toMatch(/1x/);
        expect(result.srcSet).toMatch(/2x/);
    });

    it('separates srcSet entries with comma and space', () => {
        const result = createResponsiveAttributes(PATH_EXAMPLE, BASE_URL, {
            sizes: '100vw',
            deviceBreakpoints: [640, 1200],
            imageBreakpoints: [],
        });

        expect(result.srcSet).toContain(', ');
    });
});
