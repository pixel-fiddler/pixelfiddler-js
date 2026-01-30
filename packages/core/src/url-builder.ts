import { BuildTransformationConfig, TransformationOptions } from './types';
import { getFinalUrl, getNestedValue } from './utils';
import { PARAMS } from './config';

/**
 * Determines which parameter names to use in the query string.
 * - `'short'` - Use abbreviated aliases (e.g., `w`, `h`, `q`)
 * - `'long'` - Use full parameter names (e.g., `width`, `height`, `quality`)
 */
export type NameMode = 'short' | 'long';

/**
 * Converts transformation options into a URL-encoded query string.
 *
 * Iterates through all defined parameters in the PARAMS config, extracts values
 * from the options object using their paths, applies any normalization functions
 * (e.g., stripping `#` from hex colors), and returns a URL-encoded query string.
 *
 * @param options - The transformation options object
 * @param mode - Whether to use short aliases or long parameter names (default: `'short'`)
 * @returns URL-encoded query string (without leading `?`)
 *
 * @example
 * ```ts
 * // Using short aliases (default)
 * buildQueryParams({ width: 800, height: 600, quality: 80 });
 * // => 'w=800&h=600&q=80'
 *
 * // Using long parameter names
 * buildQueryParams({ width: 800, format: 'webp' }, 'long');
 * // => 'width=800&format=webp'
 *
 * // Nested options
 * buildQueryParams({ border: { width: 2, color: '#ff0000' } });
 * // => 'bo.w=2&bo.c=ff0000'
 * ```
 */
export const buildTransformationQueryParams = (
    options: TransformationOptions,
    mode: NameMode = 'short'
): string => {
    const params: Array<[string, string]> = [];

    for (const spec of PARAMS) {
        const value = getNestedValue(options, spec.path);
        if (value == null) continue;

        const name =
            mode === 'short' && spec.short ? spec.short : spec.long;

        let normalized = value
        if ('normalize' in spec) {
            normalized = spec.normalize(value)
        }

        params.push([name, String(normalized)]);
    }


    return new URLSearchParams(
        params.map(([k, v]) => [k, v])
    ).toString();

};

/**
 * Builds a complete transformation URL from a base URL and transformation options.
 *
 * Combines the configured base URL with query parameters generated from the
 * transformation options. Handles the special `original` flag which returns
 * the unmodified source image.
 *
 * @param src - Absolute or relative path to your image
 * @param config - Configuration containing the base URL for the image
 * @param transformations - The transformation options to apply
 * @param mode - Whether to use short aliases or long parameter names (default: `'short'`)
 * @returns The complete URL string with query parameters
 *
 * @example
 * ```ts
 * const config = { baseUrl: 'https://example.com/images/photo.jpg' };
 *
 * // Basic resize
 * buildTransformationUrl(config, { width: 400, height: 300 });
 * // => 'https://example.com/images/photo.jpg?w=400&h=300'
 *
 * // Multiple transformations
 * buildTransformationUrl(config, {
 *   width: 800,
 *   format: 'webp',
 *   quality: 85,
 *   blur: 5
 * });
 * // => 'https://example.com/images/photo.jpg?w=800&f=webp&q=85&bl=5'
 *
 * // Request original image (no transformations)
 * buildTransformationUrl(config, { original: true });
 * // => 'https://example.com/images/photo.jpg?original'
 *
 * // Using long parameter names
 * buildTransformationUrl(config, { width: 400 }, 'long');
 * // => 'https://example.com/images/photo.jpg?width=400'
 * ```
 */
export const buildTransformationUrl = (
    {src, transformations = {}, baseUrl, mode = 'short'}: BuildTransformationConfig
) => {
    const url = getFinalUrl(src, baseUrl)

    if (transformations.original) {
        return `${url}?original`;
    }

    if(transformations?.alias) {
        return `${url}?a=${transformations?.alias}`
    }

    const query = buildTransformationQueryParams(transformations, mode);

    return `${url}?${query}`;
};
