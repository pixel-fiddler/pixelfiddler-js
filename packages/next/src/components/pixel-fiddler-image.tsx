import { useContext, useMemo } from 'react'
import Image, { ImageProps } from 'next/image'
import { buildTransformationUrl, parseNumberLikeParam, TransformationOptions, } from '@pixelfiddler/core'
import { PixelFiddlerContext } from '../provider/pixel-fiddler-context'
import { loader } from '../utils/loader';

export interface PixelFiddlerImageProps
    extends Omit<ImageProps, 'src' | 'loader' | 'sizes'> {
    /** Src to your image - can be both relative or absolute.
     * If it's relative, it will be attached to baseUrl from config
     * If it's absolute, it will be left as is
     */
    src: string
    /** Base URL from PixelFiddler Dashboard.
     * Can be omitted if provided via PixelFiddlerProvider
     */
    baseUrl?: string
    /**
     * Sizes attribute for responsive images
     * e.g. "(max-width: 768px) 100vw, 50vw"
     */
    sizes?: string
    /**
     * Whether automatic generation of srcset should be enabled.
     * @default true
     */
    responsive?: boolean
    /**
     * Transformation options to apply
     */
    transformations?: TransformationOptions
}

export function PixelFiddlerImage({
                                      src,
                                      transformations,
                                      baseUrl,
                                      responsive = true,
                                      unoptimized = false,
                                      quality,
                                      ...imageProps
                                  }: PixelFiddlerImageProps) {
    const context = useContext(PixelFiddlerContext)
    const finalBaseUrl = baseUrl || context?.config?.baseUrl


    const srcWithoutTransformations = useMemo(() => {
        return buildTransformationUrl({
            baseUrl: finalBaseUrl,
            src
        })
    }, [src])

    if (unoptimized) {
        return <Image unoptimized={true}
                      src={buildTransformationUrl({src, baseUrl: finalBaseUrl})}
                      {...imageProps}
        />
    }

    if (!responsive) {
        return <Image
            unoptimized={true}
            src={buildTransformationUrl(
                {
                    src,
                    baseUrl: finalBaseUrl,
                    transformations: {
                        ...transformations,
                        quality: quality && parseNumberLikeParam(quality),
                    }
                }
            )
            }
            {...imageProps}
        />
    }

    return (
        <Image
            loader={({src, width}) => loader(
                {
                    width,
                    src,
                    transformations: {
                        ...transformations,
                        quality: quality && parseNumberLikeParam(quality),
                    },
                    baseUrl: finalBaseUrl
            })}
            src={srcWithoutTransformations}
            {...imageProps}
        />
    )
}
