import { describe, it, expect } from 'vitest';
import {
    buildQueryParams,
    buildTransformationUrl,
} from '../src/url-builder';
import { TransformationOptions, UrlBuilderConfig } from '../src';

const BASE: UrlBuilderConfig = {
    baseUrl: 'https://example.com/image',
};

const BASE_WITH_SLASH: UrlBuilderConfig = {
    baseUrl: 'https://example.com/image/',
};

const HTTP_BASE: UrlBuilderConfig = {
    baseUrl: 'http://example.com/image',
};

describe('buildQueryParams – basic behavior', () => {
    it('returns empty string when no options are provided', () => {
        expect(buildQueryParams({})).toBe('');
    });

    it('uses aliases by default', () => {
        const params = buildQueryParams({
            width: 300,
            height: 200,
        });

        expect(params).toBe('w=300&h=200');
    });

    it('uses long names when mode=long', () => {
        const params = buildQueryParams(
            { width: 300, height: 200 },
            'long'
        );

        expect(params).toBe('width=300&height=200');
    });

    it('skips undefined and null values', () => {
        const params = buildQueryParams({
            width: 100,
            height: undefined,
            format: undefined,
        });

        expect(params).toBe('w=100');
    });
});

describe('buildQueryParams – normalization', () => {
    it('strips # from background color', () => {
        const params = buildQueryParams({
            background: '#ff00ff',
        });

        expect(params).toBe('bg=ff00ff');
    });

    it('leaves non-string background values untouched', () => {
        // defensive runtime behavior
        const params = buildQueryParams({
            background: 123 as any,
        });

        expect(params).toBe('bg=123');
    });
});

describe('buildQueryParams – resize & format options', () => {
    it('handles resize and format options', () => {
        const params = buildQueryParams({
            width: 400,
            height: 300,
            dpr: 2,
            mode: 'FIT',
            format: 'webp',
            quality: 75,
            stripMetadata: true,
        });

        expect(params).toBe('w=400&h=300&dpr=2&rm=FIT&f=webp&q=75&st=true');
    });
});

describe('buildQueryParams – effects', () => {
    it('handles all effect options', () => {
        const params = buildQueryParams({
            blur: 5,
            brightness: 10,
            contrast: 20,
            grayscale: true,
            saturation: 30,
            sepia: true,
            sharpen: 40,
            noise: 15,
            rotate: 90,
        });

        expect(params).toBe('bl=5&br=10&ct=20&gs=true&sa=30&sp=true&sh=40&ns=15&rt=90');
    });
});

describe('buildQueryParams – border options', () => {
    it('handles border options', () => {
        const params = buildQueryParams({
            border: {
                width: 3,
                color: '#000000',
                radius: 12,
            },
        });

        expect(params).toBe('bo.w=3&bo.c=000000&bo.r=12');
    });
});

describe('buildQueryParams – crop options', () => {
    it('handles crop options with focus position', () => {
        const params = buildQueryParams({
            crop: {
                width: 200,
                height: 150,
                focus: {
                    position: {
                        x: 10,
                        y: 20,
                    },
                },
                afterResize: true,
            },
        });

        expect(params).toBe('cr.x=10&cr.y=20&cr.w=200&cr.h=150&cr.ar=true');
    });

    it('handles crop type and objectType', () => {
        const params = buildQueryParams({
            crop: {
                type: 'OBJECT',
                objectType: 'FACE',
                width: 300,
                height: 300,
            },
        });

        expect(params).toBe('cr.t=OBJECT&cr.o=FACE&cr.w=300&cr.h=300');
    });
});

describe('buildQueryParams – text options', () => {
    it('handles text options', () => {
        const params = buildQueryParams({
            text: {
                text: 'Hello',
                color: 'ff0000',
                opacity: 80,
                size: 50,
                font: 'Arial',
                fontSize: 24,
                position: 'CENTER',
            },
        });

        expect(params).toBe('tx=Hello&tx.c=ff0000&tx.o=80&tx.s=50&tx.f=Arial&tx.fs=24&tx.p=CENTER');
    });
});

describe('buildQueryParams – watermark options', () => {
    it('handles watermark options', () => {
        const params = buildQueryParams({
            watermark: {
                name: 'logo',
                opacity: 60,
                size: 30,
                width: 100,
                height: 80,
                position: 'BOTTOM_RIGHT',
            },
        });

        expect(params).toBe('wm=logo&wm.o=60&wm.s=30&wm.w=100&wm.h=80&wm.p=BOTTOM_RIGHT');
    });
});

describe('buildTransformationUrl – baseUrl handling', () => {
    it('works with https baseUrl', () => {
        const url = buildTransformationUrl(BASE, { width: 100 });

        expect(url).toBe('https://example.com/image?w=100');
    });

    it('works with http baseUrl', () => {
        const url = buildTransformationUrl(HTTP_BASE, { width: 100 });

        expect(url).toBe('http://example.com/image?w=100');
    });

    it('removes trailing slash from baseUrl', () => {
        const url = buildTransformationUrl(BASE_WITH_SLASH, { width: 100 });

        expect(url).toBe('https://example.com/image?w=100');
    });
});

describe('buildTransformationUrl – original flag', () => {
    it('returns original URL and ignores other options', () => {
        const url = buildTransformationUrl(BASE, {
            original: true,
            width: 500,
            blur: 10,
        });

        expect(url).toBe('https://example.com/image?original');
    });
});

describe('buildTransformationUrl – URL encoding', () => {
    it('encodes text values using URLSearchParams', () => {
        const url = buildTransformationUrl(BASE, {
            text: {
                text: 'Hello world!',
            },
        });

        // URLSearchParams encodes space as + and ! as %21
        expect(url).toBe(
            'https://example.com/image?tx=Hello+world%21'
        );
    });

    it('encodes special characters', () => {
        const url = buildTransformationUrl(BASE, {
            text: {
                text: '50% off & more',
            },
        });

        expect(url).toBe(
            'https://example.com/image?tx=50%25+off+%26+more'
        );
    });
});

describe('buildTransformationUrl – FULL COVERAGE (all params)', () => {
    it('builds a URL with all transformation options present', () => {
        const options: TransformationOptions = {
            width: 800,
            height: 600,
            dpr: 2,
            mode: 'FILL',
            background: '#ffffff',

            format: 'jpeg',
            quality: 85,
            stripMetadata: true,

            blur: 4,
            brightness: 10,
            contrast: 20,
            grayscale: false,
            saturation: 30,
            sepia: true,
            sharpen: 40,
            noise: 15,
            rotate: 180,

            border: {
                width: 2,
                color: '#000000',
                radius: 8,
            },

            crop: {
                width: 400,
                height: 300,
                focus: {
                    position: {
                        x: 50,
                        y: 60,
                    },
                },
                afterResize: true,
            },

            text: {
                text: 'SALE',
                color: '#ff0000',
                opacity: 90,
                size: 40,
                font: 'Helvetica',
                fontSize: 22,
                position: 'TOP_RIGHT',
            },

            watermark: {
                name: 'brand',
                opacity: 50,
                size: 25,
                width: 120,
                height: 80,
                position: 'BOTTOM_LEFT',
            },
        };

        const url = buildTransformationUrl(BASE, options);

        expect(url).toBe(
            'https://example.com/image?' +
            'w=800&h=600&dpr=2&rm=FILL&bg=ffffff&' +
            'f=jpeg&q=85&st=true&' +
            'bl=4&br=10&ct=20&gs=false&sa=30&sp=true&sh=40&ns=15&rt=180&' +
            'bo.w=2&bo.c=000000&bo.r=8&' +
            'cr.x=50&cr.y=60&cr.w=400&cr.h=300&cr.ar=true&' +
            'tx=SALE&tx.c=ff0000&tx.o=90&tx.s=40&tx.f=Helvetica&tx.fs=22&tx.p=TOP_RIGHT&' +
            'wm=brand&wm.o=50&wm.s=25&wm.w=120&wm.h=80&wm.p=BOTTOM_LEFT'
        );
    });
});
