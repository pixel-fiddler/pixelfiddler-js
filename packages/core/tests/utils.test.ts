import { describe, it, expect } from 'vitest';
import { normalizeHex, removeTrailingSlash, getNestedValue } from '../src/utils';

describe('normalizeHex', () => {
    it('removes # prefix from hex color', () => {
        expect(normalizeHex('#ff0000')).toBe('ff0000');
    });

    it('returns value unchanged if no # prefix', () => {
        expect(normalizeHex('ff0000')).toBe('ff0000');
    });

    it('handles short hex colors', () => {
        expect(normalizeHex('#fff')).toBe('fff');
    });

    it('handles empty string', () => {
        expect(normalizeHex('')).toBe('');
    });

    it('only removes first # character', () => {
        expect(normalizeHex('##fff')).toBe('#fff');
    });
});

describe('removeTrailingSlash', () => {
    it('removes trailing slash from URL', () => {
        expect(removeTrailingSlash('https://example.com/')).toBe('https://example.com');
    });

    it('returns URL unchanged if no trailing slash', () => {
        expect(removeTrailingSlash('https://example.com')).toBe('https://example.com');
    });

    it('handles URL with path and trailing slash', () => {
        expect(removeTrailingSlash('https://example.com/path/')).toBe('https://example.com/path');
    });

    it('handles empty string', () => {
        expect(removeTrailingSlash('')).toBe('');
    });

    it('only removes last slash', () => {
        expect(removeTrailingSlash('https://example.com/path/to/')).toBe('https://example.com/path/to');
    });
});

describe('getNestedValue', () => {
    it('gets top-level value', () => {
        const obj = { width: 100 };
        expect(getNestedValue(obj, ['width'] as const)).toBe(100);
    });

    it('gets nested value at depth 2', () => {
        const obj = { border: { width: 5 } };
        expect(getNestedValue(obj, ['border', 'width'] as const)).toBe(5);
    });

    it('gets nested value at depth 3', () => {
        const obj = { crop: { focus: { type: 'AUTO' } } };
        expect(getNestedValue(obj, ['crop', 'focus', 'type'] as const)).toBe('AUTO');
    });

    it('gets nested value at depth 4', () => {
        const obj = { crop: { focus: { position: { x: 50 } } } };
        expect(getNestedValue(obj, ['crop', 'focus', 'position', 'x'] as const)).toBe(50);
    });

    it('returns undefined for missing top-level key', () => {
        const obj = { width: 100 };
        // @ts-ignore
        expect(getNestedValue(obj, ['height'] as const)).toBeUndefined();
    });

    it('returns undefined for missing nested key', () => {
        const obj = { border: { width: 5 } };
        // @ts-ignore
        expect(getNestedValue(obj, ['border', 'color'] as const)).toBeUndefined();
    });

    it('returns undefined when parent is null', () => {
        const obj = { border: null };
        expect(getNestedValue(obj, ['border', 'width'] as const)).toBeUndefined();
    });

    it('returns undefined when parent is undefined', () => {
        const obj = { border: undefined };
        expect(getNestedValue(obj, ['border', 'width'] as const)).toBeUndefined();
    });

    it('returns undefined for deeply missing path', () => {
        const obj = { crop: {} };
        // @ts-ignore
        expect(getNestedValue(obj, ['crop', 'focus', 'position', 'x'] as const)).toBeUndefined();
    });

    it('handles string values', () => {
        const obj = { text: { color: '#ff0000' } };
        expect(getNestedValue(obj, ['text', 'color'] as const)).toBe('#ff0000');
    });

    it('handles boolean values', () => {
        const obj = { crop: { afterResize: true } };
        expect(getNestedValue(obj, ['crop', 'afterResize'] as const)).toBe(true);
    });

    it('handles false boolean value', () => {
        const obj = { strip: false };
        expect(getNestedValue(obj, ['strip'] as const)).toBe(false);
    });

    it('handles zero value', () => {
        const obj = { blur: 0 };
        expect(getNestedValue(obj, ['blur'] as const)).toBe(0);
    });

    it('handles empty string value', () => {
        const obj = { text: { text: '' } };
        expect(getNestedValue(obj, ['text', 'text'] as const)).toBe('');
    });
});
