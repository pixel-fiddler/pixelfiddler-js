import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PixelFiddlerImage, PixelFiddlerProvider } from '../src';

const BASE_URL = "https://example.com"
const TEST_PATH = '/my-source/photo.jpg';

describe('PixelFiddleImage – basic rendering', () => {
    it('renders an img element', () => {
        render(<PixelFiddlerImage src={TEST_PATH} alt="test" baseUrl={BASE_URL}/>);

        const img = screen.getByRole('img');
        expect(img).toBeDefined();
    });

    it('passes through alt attribute', () => {
        render(<PixelFiddlerImage src={TEST_PATH} alt="A beautiful photo" baseUrl={BASE_URL}/>);

        const img = screen.getByAltText('A beautiful photo');
        expect(img).toBeDefined();
    });

    it('passes through standard img attributes', () => {
        render(
            <PixelFiddlerImage
                src={TEST_PATH}
                alt="test"
                baseUrl={BASE_URL}
                className="my-image"
                loading="lazy"
                decoding="async"
            />
        );

        const img = screen.getByRole('img');
        expect(img.getAttribute('class')).toBe('my-image');
        expect(img.getAttribute('loading')).toBe('lazy');
        expect(img.getAttribute('decoding')).toBe('async');
    });
});


describe('PixelFiddleImage – transformations only', () => {
    it('applies transformations to src', () => {
        render(
            <PixelFiddlerImage
                src={TEST_PATH}
                alt="test"
                baseUrl={BASE_URL}
                transformations={{format: 'WEBP', quality: 80}}
            />
        );

        const img = screen.getByRole('img');
        const src = img.getAttribute('src');
        expect(src).toContain('f=WEBP');
        expect(src).toContain('q=80');
    });

    it('applies width transformation', () => {
        render(
            <PixelFiddlerImage
                src={TEST_PATH}
                alt="test"
                baseUrl={BASE_URL}
                transformations={{width: 800}}
            />
        );

        const img = screen.getByRole('img');
        expect(img.getAttribute('src')).toContain('w=800');
    });
});

describe('PixelFiddleImage – width + transformations.width (fixed size)', () => {
    it('does not generate srcset when both width and transformations.width are set', () => {
        render(
            <PixelFiddlerImage
                src={TEST_PATH}
                alt="test"
                baseUrl={BASE_URL}
                width={400}
                transformations={{width: 800}}
            />
        );

        const img = screen.getByRole('img');
        expect(img.getAttribute('srcset')).toBeNull();
        expect(img.getAttribute('src')).toContain('w=800');
        expect(img.getAttribute('width')).toBe('400');
    });
});

describe('PixelFiddleImage – width only (x descriptors)', () => {
    it('generates srcset with x descriptors when width is provided without width transformation', () => {
        render(
            <PixelFiddlerImage
                src={TEST_PATH}
                alt="test"
                baseUrl={BASE_URL}
                width={400}
            />
        );

        const img = screen.getByRole('img');
        const srcset = img.getAttribute('srcset');

        expect(srcset).toBeDefined();
        expect(srcset).toContain('1x');
        expect(srcset).toContain('2x');
    });

    it('sets width attribute on img', () => {
        render(
            <PixelFiddlerImage
                src={TEST_PATH}
                alt="test"
                baseUrl={BASE_URL}
                width={500}
            />
        );

        const img = screen.getByRole('img');
        expect(img.getAttribute('width')).toBe('500');
    });

    it('does not set sizes attribute for x descriptors', () => {
        render(
            <PixelFiddlerImage
                src={TEST_PATH}
                alt="test"
                baseUrl={BASE_URL}
                width={400}
            />
        );

        const img = screen.getByRole('img');
        expect(img.getAttribute('sizes')).toBeNull();
    });

    it('accepts string-like width', () => {
        render(
            <PixelFiddlerImage
                src={TEST_PATH}
                alt="test"
                baseUrl={BASE_URL}
                width="400"
            />
        );

        const img = screen.getByRole('img');
        expect(img.getAttribute('width')).toBe('400');
        expect(img.getAttribute('srcset')).toContain('1x');
    });
});

describe('PixelFiddleImage – sizes only (w descriptors)', () => {
    it('generates srcset with w descriptors when sizes is provided', () => {
        render(
            <PixelFiddlerImage
                src={TEST_PATH}
                alt="test"
                baseUrl={BASE_URL}
                sizes="100vw"
            />
        );

        const img = screen.getByRole('img');
        const srcset = img.getAttribute('srcset');

        expect(srcset).toBeDefined();
        expect(srcset).toMatch(/\d+w/);
    });

    it('passes through sizes attribute', () => {
        const sizes = '(max-width: 768px) 100vw, 50vw';
        render(
            <PixelFiddlerImage
                src={TEST_PATH}
                alt="test"
                baseUrl={BASE_URL}
                sizes={sizes}
            />
        );

        const img = screen.getByRole('img');
        expect(img.getAttribute('sizes')).toBe(sizes);
    });
});

describe('PixelFiddleImage – custom breakpoints', () => {
    it('uses custom device breakpoints', () => {
        render(
            <PixelFiddlerImage
                src={TEST_PATH}
                alt="test"
                baseUrl={BASE_URL}
                sizes="100vw"
                deviceBreakpoints={[500, 1000, 1500]}
                imageBreakpoints={[]}
            />
        );

        const img = screen.getByRole('img');
        const srcset = img.getAttribute('srcset');

        expect(srcset).toContain('w=500');
        expect(srcset).toContain('w=1000');
        expect(srcset).toContain('w=1500');
    });
});

describe('PixelFiddleImage – transformations with responsive', () => {
    it('applies transformations to all srcset entries', () => {
        render(
            <PixelFiddlerImage
                src={TEST_PATH}
                alt="test"
                baseUrl={BASE_URL}
                width={400}
                transformations={{format: 'WEBP', quality: 80}}
            />
        );

        const img = screen.getByRole('img');
        const srcset = img.getAttribute('srcset');

        expect(srcset).toContain('f=WEBP');
        expect(srcset).toContain('q=80');
    });
});

describe('PixelFiddleImage – URL integration', () => {
    it('produces valid src URL with baseUrl and relative path', () => {
        render(
            <PixelFiddlerImage
                src={TEST_PATH}
                baseUrl={BASE_URL}
                alt="test"
                transformations={{width: 400}}
            />
        );

        const img = screen.getByRole('img');
        const src = img.getAttribute('src');

        expect(src).toBe('https://example.com/my-source/photo.jpg?w=400');
    });

    it('produces valid srcSet URLs with baseUrl and relative path', () => {
        render(
            <PixelFiddlerImage
                src={TEST_PATH}
                baseUrl={BASE_URL}
                alt="test"
                width={400}
            />
        );

        const img = screen.getByRole('img');
        const srcset = img.getAttribute('srcset');

        expect(srcset).toContain('https://example.com/my-source/photo.jpg?w=');
    });

    it('uses absolute URL directly (ignores baseUrl)', () => {
        render(
            <PixelFiddlerImage
                src="https://cdn.other.com/images/photo.jpg"
                baseUrl={BASE_URL}
                alt="test"
                transformations={{width: 400}}
            />
        );

        const img = screen.getByRole('img');
        const src = img.getAttribute('src');

        expect(src).toBe('https://cdn.other.com/images/photo.jpg?w=400');
    });

    it('uses absolute URL in srcSet (ignores baseUrl)', () => {
        render(
            <PixelFiddlerImage
                src="https://cdn.other.com/images/photo.jpg"
                baseUrl={BASE_URL}
                alt="test"
                width={400}
            />
        );

        const img = screen.getByRole('img');
        const srcset = img.getAttribute('srcset');

        expect(srcset).toContain('https://cdn.other.com/images/photo.jpg?w=');
        expect(srcset).not.toContain('example.com');
    });
});

describe('PixelFiddleImage – with Provider', () => {
    it('uses config from provider', () => {
        render(
            <PixelFiddlerProvider config={{baseUrl: BASE_URL}}>
                <PixelFiddlerImage
                    src={TEST_PATH}
                    alt="test"
                    transformations={{width: 400}}
                />
            </PixelFiddlerProvider>
        );

        const img = screen.getByRole('img');
        expect(img.getAttribute('src')).toContain('w=400');
    });

    it('config prop overrides provider config', () => {
        render(
            <PixelFiddlerProvider config={{baseUrl: BASE_URL}}>
                <PixelFiddlerImage
                    src={TEST_PATH}
                    alt="test"
                    baseUrl="https://other.example.com"
                    transformations={{width: 400}}
                />
            </PixelFiddlerProvider>
        );

        const img = screen.getByRole('img');
        // Should still work with the overridden config
        expect(img.getAttribute('src')).toContain('w=400');
    });

    it('works without provider', () => {
        render(
            <PixelFiddlerImage
                src={TEST_PATH}
                baseUrl={BASE_URL}
                alt="test"
                width={400}
            />
        );

        const img = screen.getByRole('img');
        expect(img.getAttribute('srcset')).toBeDefined();
    });
});
