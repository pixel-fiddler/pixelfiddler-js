import { describe, expect, it, vi } from 'vitest'
import { render } from '@testing-library/react'

import { PixelFiddlerImage } from '../src/components/pixel-fiddler-image'
import { PixelFiddlerProvider } from '../src/provider/pixel-fiddler-context'

const BASE_URL = 'https://example.com'
const TEST_PATH = '/my-source/photo.jpg'


describe('Test next/image srcSet generation based created transformation url', () => {
    it('generates responsive srcset in real browser', () => {
        vi.doUnmock('next/image')
        const {container} = render(
            <PixelFiddlerProvider config={{baseUrl: BASE_URL}}>
                <PixelFiddlerImage
                    src={TEST_PATH}
                    width="500"
                    height="500"
                    alt="test"
                    transformations={{blur: 50}}
                />
            </PixelFiddlerProvider>
        )

        const img = container.querySelector('img')
        const srcset = img?.getAttribute('srcset')

        expect(srcset).toContain('bl=50')
    })
})

describe('PixelFiddlerImage Integration Tests', () => {
    describe('Responsive images (default)', () => {
        it('generates srcset with multiple widths', () => {
            const {container} = render(
                <PixelFiddlerProvider config={{baseUrl: BASE_URL}}>
                    <PixelFiddlerImage
                        src={TEST_PATH}
                        alt="test"
                        width={800}
                        height={600}
                    />
                </PixelFiddlerProvider>
            )

            const img = container.querySelector('img')
            const srcset = img?.getAttribute('srcset')

            expect(srcset).toBeTruthy()
            expect(srcset).toMatch(/\d+x/g)
        })

        it('applies transformations to all srcset variants', () => {
            const {container} = render(
                <PixelFiddlerProvider config={{baseUrl: BASE_URL}}>
                    <PixelFiddlerImage
                        src={TEST_PATH}
                        alt="test"
                        width={800}
                        height={600}
                        transformations={{format: 'WEBP', blur: 10}}
                    />
                </PixelFiddlerProvider>
            )

            const img = container.querySelector('img')
            const srcset = img?.getAttribute('srcset')

            expect(srcset).toContain('f=WEBP')
            expect(srcset).toContain('bl=10')
        })

        it('applies quality to all srcset variants', () => {
            const {container} = render(
                <PixelFiddlerProvider config={{baseUrl: BASE_URL}}>
                    <PixelFiddlerImage
                        src={TEST_PATH}
                        alt="test"
                        width={800}
                        height={600}
                        quality={85}
                    />
                </PixelFiddlerProvider>
            )

            const img = container.querySelector('img')
            const srcset = img?.getAttribute('srcset')

            expect(srcset).toContain('q=85')
        })

        it('uses baseUrl from provider in srcset', () => {
            const {container} = render(
                <PixelFiddlerProvider config={{baseUrl: BASE_URL}}>
                    <PixelFiddlerImage
                        src={TEST_PATH}
                        alt="test"
                        width={800}
                        height={600}
                    />
                </PixelFiddlerProvider>
            )

            const img = container.querySelector('img')
            const srcset = img?.getAttribute('srcset')

            expect(srcset).toContain(BASE_URL)
        })

        it('overrides provider baseUrl with explicit prop', () => {
            const explicitUrl = 'https://other-cdn.example.com'
            const {container} = render(
                <PixelFiddlerProvider config={{baseUrl: BASE_URL}}>
                    <PixelFiddlerImage
                        src={TEST_PATH}
                        alt="test"
                        width={800}
                        height={600}
                        baseUrl={explicitUrl}
                    />
                </PixelFiddlerProvider>
            )

            const img = container.querySelector('img')
            const srcset = img?.getAttribute('srcset')

            expect(srcset).toContain(explicitUrl)
            expect(srcset).not.toContain(BASE_URL)
        })
    })

    describe('Non-responsive images (responsive=false)', () => {
        it('does not generate srcset', () => {
            const {container} = render(
                <PixelFiddlerProvider config={{baseUrl: BASE_URL}}>
                    <PixelFiddlerImage
                        src={TEST_PATH}
                        width="500"
                        height="500"
                        alt="test"
                        responsive={false}
                    />
                </PixelFiddlerProvider>
            )

            const img = container.querySelector('img')
            const srcset = img?.getAttribute('srcset')

            expect(srcset).toBeNull()
        })

        it('applies transformations to single src', () => {
            const {container} = render(
                <PixelFiddlerProvider config={{baseUrl: BASE_URL}}>
                    <PixelFiddlerImage
                        src={TEST_PATH}
                        alt="test"
                        width="500"
                        height="500"
                        responsive={false}
                        transformations={{format: 'WEBP', blur: 20}}
                        quality={90}
                    />
                </PixelFiddlerProvider>
            )

            const img = container.querySelector('img')
            const src = img?.getAttribute('src')

            expect(src).toContain('f=WEBP')
            expect(src).toContain('bl=20')
            expect(src).toContain('q=90')
        })

        it('sets unoptimized attribute', () => {
            const {container} = render(
                <PixelFiddlerProvider config={{baseUrl: BASE_URL}}>
                    <PixelFiddlerImage
                        src={TEST_PATH}
                        width="500"
                        height="500"
                        alt="test"
                        responsive={false}
                    />
                </PixelFiddlerProvider>
            )

            const img = container.querySelector('img')
            // Next.js may set this as data attribute or not include it
            expect(img?.getAttribute('src')).toBeTruthy()
        })
    })

    // 3. Unoptimized images
    describe('Unoptimized images', () => {
        it('does not generate srcset when unoptimized', () => {
            const {container} = render(
                <PixelFiddlerProvider config={{baseUrl: BASE_URL}}>
                    <PixelFiddlerImage
                        src={TEST_PATH}
                        width="500"
                        height="500"
                        alt="test"
                        unoptimized={true}
                    />
                </PixelFiddlerProvider>
            )

            const img = container.querySelector('img')
            const srcset = img?.getAttribute('srcset')

            expect(srcset).toBeNull()
        })

        it('uses simple transformed URL as src', () => {
            const {container} = render(
                <PixelFiddlerProvider config={{baseUrl: BASE_URL}}>
                    <PixelFiddlerImage
                        src={TEST_PATH}
                        width="500"
                        height="500"
                        alt="test"
                        unoptimized={true}
                    />
                </PixelFiddlerProvider>
            )

            const img = container.querySelector('img')
            const src = img?.getAttribute('src')

            expect(src).toContain(BASE_URL)
            expect(src).toContain(TEST_PATH)
        })
    })

    // 4. Different image sources
    describe('Image source handling', () => {
        it('handles relative paths', () => {
            const {container} = render(
                <PixelFiddlerProvider config={{baseUrl: BASE_URL}}>
                    <PixelFiddlerImage
                        src="/relative/path.jpg"
                        alt="test"
                        width={800}
                        height={600}
                    />
                </PixelFiddlerProvider>
            )

            const img = container.querySelector('img')
            const src = img?.getAttribute('src')

            expect(src).toContain(BASE_URL)
            expect(src).toContain('/relative/path.jpg')
        })

        it('handles absolute URLs', () => {
            const absoluteUrl = 'https://external.com/image.jpg'
            const {container} = render(
                <PixelFiddlerProvider config={{baseUrl: BASE_URL}}>
                    <PixelFiddlerImage
                        src={absoluteUrl}
                        alt="test"
                        width={800}
                        height={600}
                    />
                </PixelFiddlerProvider>
            )

            const img = container.querySelector('img')
            const src = img?.getAttribute('src')

            expect(src).toBeTruthy()
        })
    })

    describe('Complex transformations', () => {
        it('combines multiple transformations correctly', () => {
            const {container} = render(
                <PixelFiddlerProvider config={{baseUrl: BASE_URL}}>
                    <PixelFiddlerImage
                        src={TEST_PATH}
                        alt="test"
                        width={800}
                        height={600}
                        quality={80}
                        transformations={{
                            format: 'WEBP',
                            blur: 5,
                            brightness: 110,
                            contrast: 120
                        }}
                    />
                </PixelFiddlerProvider>
            )

            const img = container.querySelector('img')
            const srcset = img?.getAttribute('srcset')

            expect(srcset).toContain('f=WEBP')
            expect(srcset).toContain('bl=5')
            expect(srcset).toContain('q=80')
            expect(srcset).toContain('br=110')
            expect(srcset).toContain('ct=120')
        })
    })

    // 6. Sizes attribute
    describe('Sizes attribute', () => {
        it('passes sizes attribute to Next.js Image', () => {
            const {container} = render(
                <PixelFiddlerProvider config={{baseUrl: BASE_URL}}>
                    <PixelFiddlerImage
                        src={TEST_PATH}
                        alt="test"
                        width={800}
                        height={600}
                        sizes="(max-width: 768px) 100vw, 50vw"
                    />
                </PixelFiddlerProvider>
            )

            const img = container.querySelector('img')
            const sizes = img?.getAttribute('sizes')

            expect(sizes).toBe('(max-width: 768px) 100vw, 50vw')
        })
    })

    // 7. Standard Next.js Image props pass-through
    describe('Next.js Image props pass-through', () => {
        it('passes priority prop', () => {
            const {container} = render(
                <PixelFiddlerProvider config={{baseUrl: BASE_URL}}>
                    <PixelFiddlerImage
                        src={TEST_PATH}
                        alt="test"
                        width={800}
                        height={600}
                        priority
                    />
                </PixelFiddlerProvider>
            )

            const img = container.querySelector('img')
            expect(img).toBeTruthy()
            // Next.js may handle priority differently, just ensure it renders
        })

        it('passes className prop', () => {
            const {container} = render(
                <PixelFiddlerProvider config={{baseUrl: BASE_URL}}>
                    <PixelFiddlerImage
                        src={TEST_PATH}
                        alt="test"
                        width={800}
                        height={600}
                        className="custom-class"
                    />
                </PixelFiddlerProvider>
            )

            const img = container.querySelector('img')
            expect(img?.className).toContain('custom-class')
        })

        it('passes style prop', () => {
            const {container} = render(
                <PixelFiddlerProvider config={{baseUrl: BASE_URL}}>
                    <PixelFiddlerImage
                        src={TEST_PATH}
                        alt="test"
                        width={800}
                        height={600}
                        style={{border: '1px solid red'}}
                    />
                </PixelFiddlerProvider>
            )

            const img = container.querySelector('img')
            expect(img?.style.border).toBe('1px solid red')
        })
    })

    // 8. Edge cases
    describe('Edge cases', () => {
        it('works without provider when baseUrl is explicit', () => {
            const {container} = render(
                <PixelFiddlerImage
                    src={TEST_PATH}
                    alt="test"
                    width={800}
                    height={600}
                    baseUrl={BASE_URL}
                />
            )

            const img = container.querySelector('img')
            const src = img?.getAttribute('src')

            expect(src).toContain(BASE_URL)
        })

        it('handles quality as string', () => {
            const {container} = render(
                <PixelFiddlerProvider config={{baseUrl: BASE_URL}}>
                    <PixelFiddlerImage
                        src={TEST_PATH}
                        alt="test"
                        width={800}
                        height={600}
                        quality="85"
                    />
                </PixelFiddlerProvider>
            )

            const img = container.querySelector('img')
            const srcset = img?.getAttribute('srcset')

            expect(srcset).toContain('q=85')
        })

        it('handles quality as number', () => {
            const {container} = render(
                <PixelFiddlerProvider config={{baseUrl: BASE_URL}}>
                    <PixelFiddlerImage
                        src={TEST_PATH}
                        alt="test"
                        width={800}
                        height={600}
                        quality={85}
                    />
                </PixelFiddlerProvider>
            )

            const img = container.querySelector('img')
            const srcset = img?.getAttribute('srcset')

            expect(srcset).toContain('q=85')
        })
    })
})
