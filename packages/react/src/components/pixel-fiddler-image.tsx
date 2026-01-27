import { ImgHTMLAttributes, useContext, useMemo } from 'react';
import { buildTransformationUrl, createResponsiveAttributes, TransformationOptions, } from '@pixelfiddler/core';
import { PixelFiddlerContext } from '../provider/pixel-fiddler-context';

export interface PixelFiddlerImageProps
    extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'width' | 'sizes'> {
    /** Src to your image - can be both relative or absolute.
     * If it's relative, it will be attached to baseUrl from config
     * If it's absolute, it will be left as is
     * */
    src: string
    /** This should be your baseURL endpoint for the source from PixelFiddle Dashboard. You can skip this property if
     * you either pass it in PixelFiddlerProvider or pass an absolute path to src property.
     *
     * */
    baseUrl?: string
    /**
     * The sizes attribute for responsive images (e.g., "100vw", "(max-width: 768px) 100vw, 50vw").
     * Required if no fixed width was provided, and you want the image to be responsive
     */
    sizes?: string;
    /**
     * Decides whether srcSet should be built automatically for responsive images. In case `width` is passed, this will result in srcSet with `x` (dpr) descriptor.
     *
     *
     * If you want responsiveness based on layout, then you must pass `sizes` property for this to function properly e.g `(max-width: 768px) 100vw, 50vw")`
     * which will generate srcSet based on vw
     *
     *
     * Ignored if `transformation.width` is set.
     * @default true
     */
    responsive?: boolean
    /**
     * Display width in CSS pixels.
     */
    width?: number | `${number}`;
    /** Transformation options to apply */
    transformations?: TransformationOptions;
    /** Custom device breakpoints for responsive srcset */
    deviceBreakpoints?: number[];
    /** Custom image breakpoints for smaller images */
    imageBreakpoints?: number[];
}

export function PixelFiddlerImage({
                                      src,
                                      sizes,
                                      width,
                                      transformations,
                                      baseUrl,
                                      deviceBreakpoints,
                                      imageBreakpoints,
                                      responsive = true,
                                      ...imgProps
                                  }: PixelFiddlerImageProps) {

    const context = useContext(PixelFiddlerContext);


    const imageAttrs = useMemo(() => {
        const finalBaseUrl = baseUrl || context?.config.baseUrl

        const hasWidthTransformation = transformations?.width

        if (responsive && !hasWidthTransformation) {
            if (width && sizes) {
                console.warn(
                    '[PixelFiddlerImage] Both `width` and `sizes` were provided. ' +
                    '`sizes` will be ignored and a fixed-width DPR srcSet will be generated.'
                );
            }

            return createResponsiveAttributes(src, finalBaseUrl, {
                width: width && +width,
                sizes,
                deviceBreakpoints,
                imageBreakpoints,
                transformations
            });
        }
        return {
            src: buildTransformationUrl({src, baseUrl, transformations}),
        };

    }, [src, sizes, transformations, deviceBreakpoints, imageBreakpoints, width, baseUrl, context?.config.baseUrl, responsive]);

    return (
        <>
            <img
                src={imageAttrs.src || src}
                srcSet={imageAttrs.srcSet}
                sizes={imageAttrs.sizes}
                width={imageAttrs.width || width}
                {...imgProps}
            />
        </>
    );
}
