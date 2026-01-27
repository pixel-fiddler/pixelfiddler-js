import { Path, PathValue } from './util-types';
import { MAX_IMAGE_WIDTH } from './src-set';

export const normalizeHex = (value: string) => value.replace('#', '')


export const removeTrailingSlash = (baseUrl: string) => {
    return baseUrl.endsWith('/')
        ? baseUrl.slice(0, -1)
        : baseUrl;
}

export const getNestedValue = <
    T,
    P extends Path<T>
>(
    obj: T,
    path: P
): PathValue<T, P> | undefined =>
    path.reduce<any>(
        (acc, key) => (acc == null ? undefined : acc[key]),
        obj
    );


export const clampMax = (v: number) => Math.min(v, MAX_IMAGE_WIDTH);

export const nearest = (sortedBreakpoints: number[],target: number) =>
    sortedBreakpoints.find(w => w >= target) ?? sortedBreakpoints[sortedBreakpoints.length - 1]!;

export const parseVW = (sizes?: string): number[] => {
    if (!sizes) return [];
    const foundSizes = sizes.match(/(\d+(?:\.\d+)?)vw/g) || []

    return foundSizes.map((size) => parseInt(size, 10))
};

/**
 * Extracts the base URL path without query parameters
 */
const getBaseUrlWithoutQuery = (url: string | undefined): string => {
    if (!url) return '';
    const queryIndex = url.indexOf('?');
    return queryIndex === -1 ? url : url.slice(0, queryIndex);
};

/**
 * Checks if a URL is absolute (starts with http:// or https://)
 */
const isAbsoluteUrl = (url: string | undefined): boolean => {
    if (!url) return false;
    return url.startsWith('http://') || url.startsWith('https://');
};


export function getFinalUrl(src: string, baseUrl?: string): string {
    const cleanSrc = getBaseUrlWithoutQuery(src);

    if (isAbsoluteUrl(cleanSrc)) {
        return removeTrailingSlash(cleanSrc);
    } else {
        // Relative path - combine with baseUrl
        const base = removeTrailingSlash(getBaseUrlWithoutQuery(baseUrl));

        // Ensure path has leading slash for proper URL construction
        const normalizedPath = normalizePath(cleanSrc)
        return `${base}${normalizedPath}`;
    }

}

export function normalizePath(src: string): string {
    return src && !src.startsWith('/') ? `/${src}` : src;
}


export const parseNumberLikeParam = (
    width: number | `${number}`
): number => {
    if (typeof width === 'number') {
        return width;
    }

    const parsed = Number(width);

    if (!Number.isFinite(parsed)) {
        throw new Error(`Invalid width value: ${width}`);
    }

    return parsed;
};
