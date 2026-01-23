/**
 * Helper type to extract values from const objects
 */
type ObjectValue<T> = T[keyof T];

/**
 * Resize mode for image transformations
 */
export type ResizeMode = 'FILL' | 'FIT' | 'PAD' | 'FORCE' | 'COVER';

/**
 * Output image format - null or empty means AUTO
 */
export type ImageFormat = 'jpeg' | 'png' | 'webp' | 'avif' | 'gif'

/**
 * Position for text overlays and watermarks
 */
export type Position =
    | 'TOP_LEFT'
    | 'TOP_CENTER'
    | 'TOP_RIGHT'
    | 'CENTER_LEFT'
    | 'CENTER'
    | 'CENTER_RIGHT'
    | 'BOTTOM_LEFT'
    | 'BOTTOM_CENTER'
    | 'BOTTOM_RIGHT';

/**
 * Crop focus type
 */
export const CROP_FOCUS = {
    SPECIFIED: 'SPECIFIED',
    AUTO: 'AUTO',
} as const;

export type CropFocus = ObjectValue<typeof CROP_FOCUS>;

/**
 * Crop focus strategy for AUTO focus
 */
export const CROP_FOCUS_STRATEGY = {
    CENTER: 'CENTER',
    SMART: 'SMART',
    DETAIL: 'DETAIL',
} as const;

export type CropFocusStrategy = ObjectValue<typeof CROP_FOCUS_STRATEGY>;

/**
 * Crop type
 */
export const CROP_TYPE = {
    SIMPLE: 'SIMPLE',
    OBJECT: 'OBJECT',
} as const;

export type CropType = ObjectValue<typeof CROP_TYPE>;

/**
 * Object type for smart cropping
 */
export const CROP_OBJECT_TYPE = {
    FACE: 'FACE',
    UPPER_BODY: 'UPPER_BODY',
} as const;

export type CropObjectType = ObjectValue<typeof CROP_OBJECT_TYPE>;

/**
 * Rotation angle in degrees (clockwise)
 */
export type RotationAngle = 0 | 90 | 180 | 270;

/**
 * Device pixel ratio for high-density displays
 */
export type DevicePixelRatio = 1 | 2 | 3 | 4;

/**
 * Hex color string (with or without #)
 */
export type HexColor = string;

/**
 * Resize transformation options
 */
export interface ResizeOptions {
    /** Target width in pixels (1-4096) */
    width?: number;
    /** Target height in pixels (1-4096) */
    height?: number;
    /** Device pixel ratio for retina displays */
    dpr?: DevicePixelRatio;
    /** Resize strategy */
    mode?: ResizeMode;
    /** Background color for PAD mode (hex) */
    background?: HexColor;
}

/**
 * Format and quality options
 */
export interface FormatOptions {
    /** Output format */
    format?: ImageFormat;
    /** Quality level (1-100) */
    quality?: number;
    /** Strip metadata from output */
    stripMetadata?: boolean;
}

/**
 * Effect transformation options
 */
export interface EffectOptions {
    /** Gaussian blur intensity (0-100) */
    blur?: number;
    /** Brightness adjustment (0-100) */
    brightness?: number;
    /** Contrast adjustment (0-100) */
    contrast?: number;
    /** Convert to grayscale */
    grayscale?: boolean;
    /** Saturation adjustment (0-100) */
    saturation?: number;
    /** Apply sepia effect */
    sepia?: boolean;
    /** Sharpen intensity (0-100) */
    sharpen?: number;
    /** Add noise intensity (0-100) */
    noise?: number;
    /** Rotation angle */
    rotate?: RotationAngle;
}

/**
 * Border options
 */
export interface BorderOptions {
    /** Border width in pixels */
    width?: number;
    /** Border color (hex) */
    color?: HexColor;
    /** Corner radius in pixels (1-2000) */
    radius?: number;
}

/**
 * Crop focus position for SPECIFIED focus type
 */
export interface CropFocusPosition {
    x?: number;
    y?: number;
}

/**
 * Crop focus options
 */
export interface CropFocusOptions {
    /** Focus type - SPECIFIED (manual position) or AUTO (strategy-based) */
    type?: CropFocus;
    /** Manual focus position when type is SPECIFIED */
    position?: CropFocusPosition;
    /** Auto focus strategy when type is AUTO */
    strategy?: CropFocusStrategy;
}

/**
 * Crop options
 */
export interface CropOptions {
    /** Crop type - SIMPLE or OBJECT */
    type?: CropType;
    /** Object type for OBJECT crop type */
    objectType?: CropObjectType;
    /** Focus options */
    focus?: CropFocusOptions;
    /** Crop width in pixels */
    width?: number;
    /** Crop height in pixels */
    height?: number;
    /** Apply crop after resize */
    afterResize?: boolean;
}

/**
 * Text overlay options
 */
export interface TextOptions {
    /** Text content to render */
    text?: string;
    /** Text color (hex) */
    color?: HexColor;
    /** Text opacity (0-100) */
    opacity?: number;
    /** Background color behind text (hex) */
    background?: HexColor;
    /** Background opacity (0-100) */
    backgroundOpacity?: number;
    /** Text size as percentage of image (1-100) */
    size?: number;
    /** Font family name */
    font?: string;
    /** Font size in pixels */
    fontSize?: number;
    /** Text position */
    position?: Position;
}

/**
 * Watermark options
 */
export interface WatermarkOptions {
    /** Watermark name (predefined in dashboard) */
    name?: string;
    /** Watermark opacity (0-100) */
    opacity?: number;
    /** Watermark size as percentage (1-100) */
    size?: number;
    /** Watermark width in pixels */
    width?: number;
    /** Watermark height in pixels */
    height?: number;
    /** Watermark position */
    position?: Position;
}

/**
 * All transformation options combined
 */
export interface TransformationOptions
    extends ResizeOptions,
        FormatOptions,
        EffectOptions {
    /** Border options */
    border?: BorderOptions;
    /** Crop options */
    crop?: CropOptions;
    /** Text overlay options */
    text?: TextOptions;
    /** Watermark options */
    watermark?: WatermarkOptions;
    /** Use predefined transformation alias */
    alias?: string;
    /** Return original image without transformations */
    original?: boolean;
}

/**
 * Configuration for PixelFiddler client
 */
export interface PixelFiddlerConfig {
    /** Base URL for the CDN (defaults to https://cdn.pixel-fiddler.com) */
    baseUrl?: string;
    /** Secret key for URL signing */
    signatureKey?: string;
}

/**
 * URL builder configuration (internal)
 */
export interface UrlBuilderConfig extends PixelFiddlerConfig {
    /** Resolved base URL */
    baseUrl: string;
}

/**
 * Mapping of transformation options to query parameter names
 */
export interface QueryParameterMapping {
    /** Full parameter name */
    name: string;
    /** Short alias */
    alias?: string;
}


