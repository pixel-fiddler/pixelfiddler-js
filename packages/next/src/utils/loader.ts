import { ImageLoaderProps } from 'next/image';
import { buildTransformationUrl, TransformationOptions } from '@pixelfiddler/core';

type PixelFiddlerLoaderProps = ImageLoaderProps & {
    baseUrl?: string,
    transformations?: TransformationOptions
}

type PixelFiddlerLoader = (props: PixelFiddlerLoaderProps) => string

export const loader: PixelFiddlerLoader = ({src, baseUrl, width: loaderWidth, transformations}) => {
    return buildTransformationUrl({
        src,
        baseUrl,
        transformations: {
            ...transformations,
            width: transformations?.width || loaderWidth,
        },
    })
}
