import { describe, expect, it } from 'vitest';
import { buildTransformationQueryParams, buildTransformationUrl, TransformationOptions, } from '../src';
import { CROP_FOCUS } from '../src/types';

const TEST_PATH = '/source/example.jpg'

const BASE_URL = 'https://example.com'

const BASE_URL_WITH_SLASH = "https://example.com/"

const HTTP_BASE = "http://example.com";

describe('buildTransformationQueryParams – basic behavior', () => {
    it('returns empty string when no options are provided', () => {
        expect(buildTransformationQueryParams({})).toBe('');
    });

    it('uses aliases by default', () => {
        const params = buildTransformationQueryParams({
            width: 300,
            height: 200,
        });

        expect(params).toBe('w=300&h=200');
    });

    it('uses long names when mode=long', () => {
        const params = buildTransformationQueryParams(
            {width: 300, height: 200},
            'long'
        );

        expect(params).toBe('width=300&height=200');
    });

    it('skips undefined and null values', () => {
        const params = buildTransformationQueryParams({
            width: 100,
            height: undefined,
            format: undefined,
        });

        expect(params).toBe('w=100');
    });
});

describe('buildTransformationQueryParams – normalization', () => {
    it('strips # from background color', () => {
        const params = buildTransformationQueryParams({
            background: '#ff00ff',
        });

        expect(params).toBe('bg=ff00ff');
    });

    it('leaves non-string background values untouched', () => {
        // defensive runtime behavior
        const params = buildTransformationQueryParams({
            background: 123 as any,
        });

        expect(params).toBe('bg=123');
    });
});

describe('buildTransformationQueryParams – resize & format options', () => {
    it('handles resize and format options', () => {
        const params = buildTransformationQueryParams({
            width: 400,
            height: 300,
            dpr: 2,
            mode: 'FIT',
            format: "WEBP",
            quality: 75,
            stripMetadata: true,
        });

        expect(params).toBe('w=400&h=300&dpr=2&rm=FIT&f=WEBP&q=75&st=true');
    });
});

describe('buildTransformationQueryParams – effects', () => {
    it('handles all effect options', () => {
        const params = buildTransformationQueryParams({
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

describe('buildTransformationQueryParams – border options', () => {
    it('handles border options', () => {
        const params = buildTransformationQueryParams({
            border: {
                width: 3,
                color: '#000000',
                radius: 12,
            },
        });

        expect(params).toBe('bo.w=3&bo.c=000000&bo.r=12');
    });
});

describe('buildTransformationQueryParams – crop options', () => {
    it('handles crop options with focus position', () => {
        const params = buildTransformationQueryParams({
            crop: {
                width: 200,
                height: 150,
                focus: {
                    type: CROP_FOCUS.SPECIFIED,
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
        const params = buildTransformationQueryParams({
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

describe('buildTransformationQueryParams – text options', () => {
    it('handles text options', () => {
        const params = buildTransformationQueryParams({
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

describe('buildTransformationQueryParams – watermark options', () => {
    it('handles watermark options', () => {
        const params = buildTransformationQueryParams({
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
        const url = buildTransformationUrl({src: TEST_PATH, baseUrl: BASE_URL, transformations: {width: 100}});

        expect(url).toBe('https://example.com/source/example.jpg?w=100');
    });

    it('works with http baseUrl', () => {
        const url = buildTransformationUrl({src: TEST_PATH, baseUrl: HTTP_BASE, transformations: {width: 100}});

        expect(url).toBe('http://example.com/source/example.jpg?w=100');
    });

    it('removes trailing slash from baseUrl', () => {
        const url = buildTransformationUrl({src: TEST_PATH, baseUrl: BASE_URL_WITH_SLASH,  transformations: {width: 100}});

        expect(url).toBe('https://example.com/source/example.jpg?w=100');
    });

    it('strips existing query params from path', () => {
        const PATH_WITH_QUERY = `${TEST_PATH}?w=500&q=80`
        const url = buildTransformationUrl({src: PATH_WITH_QUERY, baseUrl: BASE_URL, transformations: {width: 200}});

        expect(url).toBe('https://example.com/source/example.jpg?w=200');
        expect(url).not.toContain('?w=500');
        expect(url).not.toContain('q=80');
    });

    it('handles path with leading slash', () => {
        const url = buildTransformationUrl({src: '/source/example.jpg', baseUrl: BASE_URL, transformations: {width: 100}});

        expect(url).toBe('https://example.com/source/example.jpg?w=100');
    });

    it('handles path without leading slash', () => {
        const url = buildTransformationUrl({src: 'source/example.jpg', baseUrl: BASE_URL, transformations: {width: 100}});

        expect(url).toBe('https://example.com/source/example.jpg?w=100');
    });

    it('handles baseUrl with trailing slash and path without leading slash', () => {
        const url = buildTransformationUrl({src: 'source/example.jpg', baseUrl: BASE_URL_WITH_SLASH, transformations: {width: 100}});

        expect(url).toBe('https://example.com/source/example.jpg?w=100');
    });

    it('handles absolute URL (ignores baseUrl)', () => {
        const url = buildTransformationUrl({src: 'https://cdn.other.com/images/photo.jpg', baseUrl: BASE_URL, transformations: {width: 100}});

        expect(url).toBe('https://cdn.other.com/images/photo.jpg?w=100');
    });

    it('handles absolute http URL', () => {
        const url = buildTransformationUrl({src: 'http://cdn.other.com/photo.jpg', baseUrl: BASE_URL, transformations: {width: 100}});

        expect(url).toBe('http://cdn.other.com/photo.jpg?w=100');
    });

    it('strips query params from absolute URL', () => {
        const url = buildTransformationUrl({src: 'https://cdn.other.com/photo.jpg?old=param', baseUrl: BASE_URL, transformations: {width: 100}});

        expect(url).toBe('https://cdn.other.com/photo.jpg?w=100');
    });
});

describe('buildTransformationUrl – original flag', () => {
    it('returns original URL and ignores other options', () => {
        const url = buildTransformationUrl({src: TEST_PATH, baseUrl: BASE_URL, transformations: {
            original: true,
            width: 500,
            blur: 10,
        }});

        expect(url).toBe('https://example.com/source/example.jpg?original');
    });
});

describe('buildTransformationUrl – alias', () => {
    it('returns only alias in query when alias is provided', () => {
        const url = buildTransformationUrl({src: TEST_PATH, baseUrl: BASE_URL, transformations: {alias: 'my-preset'}});

        expect(url).toBe('https://example.com/source/example.jpg?a=my-preset');
    });

    it('ignores other transformations when alias is provided', () => {
        const url = buildTransformationUrl({src: TEST_PATH, baseUrl: BASE_URL, transformations: {
            alias: 'thumbnail',
            width: 500,
            height: 300,
            quality: 80,
            blur: 10,
            format: 'WEBP',
        }});

        expect(url).toBe('https://example.com/source/example.jpg?a=thumbnail');
    });

    it('does not include alias param when alias is not provided', () => {
        const url = buildTransformationUrl({src: TEST_PATH, baseUrl: BASE_URL, transformations: {width: 100}});

        expect(url).not.toContain('a=');
        expect(url).toBe('https://example.com/source/example.jpg?w=100');
    });
});

describe('buildTransformationUrl – URL encoding', () => {
    it('encodes text values using URLSearchParams', () => {
        const url = buildTransformationUrl({src: TEST_PATH, baseUrl: BASE_URL,  transformations: {
            text: {
                text: 'Hello world!',
            },
        }});

        // URLSearchParams encodes space as + and ! as %21
        expect(url).toBe(
            'https://example.com/source/example.jpg?tx=Hello+world%21'
        );
    });

    it('encodes special characters', () => {
        const url = buildTransformationUrl({src: TEST_PATH, baseUrl: BASE_URL, transformations: {
            text: {
                text: '50% off & more',
            },
        }});

        expect(url).toBe(
            'https://example.com/source/example.jpg?tx=50%25+off+%26+more'
        );
    });
});

describe('buildTransformationUrl – FULL COVERAGE (all params)', () => {
    it('builds a URL with all transformation options present', () => {
        const transformations: TransformationOptions = {
            width: 800,
            height: 600,
            dpr: 2,
            mode: 'FILL',
            background: '#ffffff',

            format: 'JPG',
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
                    type: CROP_FOCUS.SPECIFIED,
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

        const url = buildTransformationUrl({src: TEST_PATH, baseUrl: BASE_URL, transformations});

        expect(url).toBe(
            'https://example.com/source/example.jpg?' +
            'w=800&h=600&dpr=2&rm=FILL&bg=ffffff&' +
            'f=JPG&q=85&st=true&' +
            'bl=4&br=10&ct=20&gs=false&sa=30&sp=true&sh=40&ns=15&rt=180&' +
            'bo.w=2&bo.c=000000&bo.r=8&' +
            'cr.x=50&cr.y=60&cr.w=400&cr.h=300&cr.ar=true&' +
            'tx=SALE&tx.c=ff0000&tx.o=90&tx.s=40&tx.f=Helvetica&tx.fs=22&tx.p=TOP_RIGHT&' +
            'wm=brand&wm.o=50&wm.s=25&wm.w=120&wm.h=80&wm.p=BOTTOM_LEFT'
        );
    });
});
