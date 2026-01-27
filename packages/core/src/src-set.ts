import { buildTransformationUrl, NameMode } from './url-builder';
import { TransformationOptions } from './types';
import { clampMax, getFinalUrl, nearest, parseVW } from './utils';

/**
 * Maximum supported image width
 */
export const MAX_IMAGE_WIDTH = 4096;

/**
 * Default device breakpoints for responsive srcset generation
 */
export const DEFAULT_DEVICE_BREAKPOINTS = [
    320,
    375,
    640,
    768,
    1024,
    1280,
    1536,
    1920,
    2048,
    3840
] as const;

/**
 * Default image breakpoints for smaller images (icons, thumbnails)
 */
export const DEFAULT_IMAGE_BREAKPOINTS = [16, 32, 48, 64, 96, 128, 256, 384] as const;

/**
 * Options for responsive image attributes generation
 */
export interface ResponsiveImageOptions {
    /**
     * The `sizes` attribute value (e.g., "100vw", "(max-width: 768px) 100vw, 50vw").
     * When provided, generates width descriptors (`w`) for responsive layouts.
     */
    sizes?: string;
    /**
     * Fixed display width in CSS pixels.
     * When provided without `sizes`, generates DPR descriptors (`x`).
     */
    width?: number;
    /** Device breakpoints for viewport-based sizing (default: DEFAULT_DEVICE_BREAKPOINTS) */
    deviceBreakpoints?: number[];
    /** Image breakpoints for smaller images (default: DEFAULT_IMAGE_BREAKPOINTS) */
    imageBreakpoints?: number[];
    /** Base transformation options to apply to all variants */
    transformations?: TransformationOptions;
    /** Whether to use short or long parameter names (default: 'short') */
    mode?: NameMode;
    maxDpr?: number
}

/**
 * Result of responsive image attributes generation
 */
export interface ResponsiveImageResult {
    /** The src attribute value (largest/default variant) */
    src: string;
    /** The srcset attribute value */
    srcSet?: string;
    /** The sizes attribute value (for width descriptors) */
    sizes?: string;
    /** The width attribute value (when explicitly provided) */
    width?: number;
}

/**
 * Calculates candidate widths and descriptor type based on input options.
 */
const DEFAULT_MAX_DPR = 2;

function calculatesCandidateWidths(params: {
    allBreakpoints: number[];
    deviceBreakpoints: number[];
    explicitWidth?: number;
    sizesAttr?: string;
    maxDpr: number
}): { candidates: number[]; descriptor: 'w' | 'x' } {
    const {
        allBreakpoints,
        deviceBreakpoints,
        explicitWidth,
        sizesAttr,
        maxDpr
    } = params;

    if (!allBreakpoints.length || !deviceBreakpoints.length) {
        return {candidates: [], descriptor: 'w'};
    }

    const minDevice = deviceBreakpoints[0]!;
    const maxDevice = deviceBreakpoints[deviceBreakpoints.length - 1]!;

    const vwRatios = parseVW(sizesAttr);
    const hasVW = vwRatios.length > 0;


    // When no sizes with vw definition is provided go for x descriptor
    if (explicitWidth && !hasVW) {
        const DPRs = [1, 2, 3, 4].filter(item => item <= maxDpr);

        const candidates = Array.from(
            new Set(
                DPRs
                    .map(dpr => nearest(allBreakpoints, explicitWidth * dpr))
                    .map(clampMax)
            )
        ).filter(w => w <= MAX_IMAGE_WIDTH);

        return {
            candidates,
            descriptor: 'x'
        };
    }


    // Sizes with vw → w descriptors ----
    if (hasVW) {
        const lowestRatio = Math.min(...vwRatios) / 100;
        const minRequiredPx = minDevice * lowestRatio;


        return {
            // Responsive layout only uses device breakpoints
            candidates: deviceBreakpoints.filter(w => w >= minRequiredPx && w <= MAX_IMAGE_WIDTH),
            descriptor: 'w',
        };
    }

    // No sizes & no explicit width → device-based w ----
    const upperLimit = maxDevice * maxDpr;

    return {
        candidates: allBreakpoints.filter(w => w <= upperLimit),
        descriptor: 'w'
    };
}

/**
 * Generates responsive image attributes (src, srcSet, sizes) for optimal loading.
 *
 * Supports two strategies:
 * 1. **Responsive (with `sizes`)**: Uses width descriptors (`w`) for fluid layouts
 *    where image size varies with viewport.
 * 2. **Fixed width (with `width`)**: Uses DPR descriptors (`x`) for fixed-size
 *    images that need high-DPI support.
 *
 * @param imageSrc - Relative or an absolute path to the image
 * @param baseUrl - This should be your baseURL endpoint for the source from PixelFiddle Dashboard.
 * @param options - Options for responsive image generation
 * @returns Object containing src, srcSet, and optionally sizes attributes
 *
 * @example
 * ```ts
 * const config = { baseUrl: 'https://example.com/photo.jpg' };
 *
 * // Responsive image with sizes attribute (uses `w` descriptors)
 * createResponsiveAttributes(config, { sizes: '(max-width: 768px) 100vw, 50vw' });
 * // => {
 * //   src: '...?w=3840',
 * //   srcSet: '...?w=640 640w, ...?w=750 750w, ..., ...?w=3840 3840w',
 * //   sizes: '(max-width: 768px) 100vw, 50vw'
 * // }
 *
 * // Fixed-width image (uses `x` descriptors)
 * createResponsiveAttributes(config, { width: 400 });
 * // => {
 * //   src: '...?w=384',
 * //   srcSet: '...?w=384 1x, ...?w=828 2x',
 * //   width: 400
 * // }
 *
 * // With transformations
 * createResponsiveAttributes(config, {
 *   sizes: '100vw',
 *   transformations: { format: 'WEBP', quality: 80 }
 * });
 * ```
 */
export const createResponsiveAttributes = (
    imageSrc: string,
    baseUrl?: string,
    options?: ResponsiveImageOptions
): ResponsiveImageResult => {
    const {
        sizes,
        width,
        deviceBreakpoints = [...DEFAULT_DEVICE_BREAKPOINTS],
        imageBreakpoints = [...DEFAULT_IMAGE_BREAKPOINTS],
        transformations = {},
        mode = 'short',
        maxDpr = DEFAULT_MAX_DPR
    } = options || {}

    // If transformations.width is set, it takes precedence as the base width
    const baseWidth = transformations.width ?? width;

    const sortedDeviceBreakpoints = [...deviceBreakpoints].sort((a, b) => a - b);
    const sortedImageBreakpoints = [...imageBreakpoints].sort((a, b) => a - b);

    const allBreakpoints = [...new Set([...sortedImageBreakpoints, ...sortedDeviceBreakpoints])].sort((a, b) => a - b);

    const {candidates, descriptor} = calculatesCandidateWidths({
        allBreakpoints,
        deviceBreakpoints: sortedDeviceBreakpoints,
        ...(baseWidth !== undefined && {explicitWidth: baseWidth}),
        ...(sizes !== undefined && {sizesAttr: sizes}),
        maxDpr
    });

    if (candidates.length === 0) {
        // Fallback: no valid candidates, return base URL
        return {src: getFinalUrl(imageSrc, baseUrl)};
    }

    // Build srcSet entries
    const srcSetEntries = candidates.map((w, index,) => buildSrcEntries(imageSrc, w, index, transformations, mode, descriptor, baseUrl));

    // Default src is the largest candidate
    const largestWidth = candidates[candidates.length - 1]!;
    const src = buildTransformationUrl({
            src: imageSrc,
            baseUrl,
            transformations: {
                ...transformations,
                width: largestWidth
            },
            mode
        }
    );

    const endSizes = sizes ?? (descriptor === 'w' ? '100vw' : undefined);

    return {
        src,
        ...(endSizes ? {sizes: endSizes} : {}),
        srcSet: srcSetEntries.join(', '),
        ...(width !== undefined ? {width} : {}),
    };
};

function buildSrcEntries(imageSrc: string, width: number, index: number, transformations: TransformationOptions, mode: NameMode, descriptor: 'w' | 'x',  baseUrl?: string,): string {
    const url = buildTransformationUrl({
            src: imageSrc,
            baseUrl,
            transformations: {...transformations, width: width},
            mode
        }
    );

    const desc = descriptor === 'w' ? `${width}w` : `${index + 1}x`;

    return `${url} ${desc}`;
}
