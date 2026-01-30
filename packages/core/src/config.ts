import { ParamSpec, Path } from './util-types';
import { TransformationOptions } from './types';
import { normalizeHex } from './utils';

export const PARAMS = [
    {path: ['alias'], long: 'alias', short: 'a'},
    {path: ['width'], long: 'width', short: 'w'},
    {path: ['height'], long: 'height', short: 'h'},
    {path: ['dpr'], long: 'dpr', short: 'dpr'},
    {path: ['mode'], long: 'mode', short: 'rm'},
    {
        path: ['background'],
        long: 'background',
        short: 'bg',
        normalize: (v) => typeof v === 'string' ? normalizeHex(v) : v
    },

    {path: ['format'], long: 'format', short: 'f'},
    {path: ['quality'], long: 'quality', short: 'q'},
    {path: ['stripMetadata'], long: 'stripMetadata', short: 'st'},

    {path: ['blur'], long: 'blur', short: 'bl'},
    {path: ['brightness'], long: 'brightness', short: 'br'},
    {path: ['contrast'], long: 'contrast', short: 'ct'},
    {path: ['grayscale'], long: 'grayscale', short: 'gs'},
    {path: ['saturation'], long: 'saturation', short: 'sa'},
    {path: ['sepia'], long: 'sepia', short: 'sp'},
    {path: ['sharpen'], long: 'sharpen', short: 'sh'},
    {path: ['noise'], long: 'noise', short: 'ns'},
    {path: ['rotate'], long: 'rotate', short: 'rt'},

    {path: ['border', 'width'], long: 'border.width', short: 'bo.w'},
    {
        path: ['border', 'color'],
        long: 'border.color',
        short: 'bo.c',
        normalize: (v) => typeof v === 'string' ? normalizeHex(v) : v
    },
    {path: ['border', 'radius'], long: 'border.radius', short: 'bo.r'},

    {path: ['crop', 'type'], long: 'crop.type', short: 'cr.t'},
    {path: ['crop', 'objectType'], long: 'crop.objectType', short: 'cr.o'},
    {path: ['crop', 'focus', 'position', 'x'], long: 'crop.x', short: 'cr.x'},
    {path: ['crop', 'focus', 'position', 'y'], long: 'crop.y', short: 'cr.y'},
    {path: ['crop', 'focus', 'strategy'], long: 'crop', short: 'cr'},
    {path: ['crop', 'width'], long: 'crop.width', short: 'cr.w'},
    {path: ['crop', 'height'], long: 'crop.height', short: 'cr.h'},
    {path: ['crop', 'afterResize'], long: 'crop.afterResize', short: 'cr.ar'},

    {path: ['text', 'text'], long: 'text', short: 'tx'},
    {
        path: ['text', 'color'],
        long: 'text.color',
        short: 'tx.c',
        normalize: (v) => typeof v === 'string' ? normalizeHex(v) : v
    },
    {path: ['text', 'opacity'], long: 'text.opacity', short: 'tx.o'},
    {path: ['text', 'size'], long: 'text.size', short: 'tx.s'},
    {path: ['text', 'font'], long: 'text.font', short: 'tx.f'},
    {path: ['text', 'fontSize'], long: 'text.fontSize', short: 'tx.fs'},
    {path: ['text', 'position'], long: 'text.position', short: 'tx.p'},
    {
        path: ['text', 'background'],
        long: 'text.background',
        short: 'tx.bg',
        normalize: (v) => typeof v === 'string' ? normalizeHex(v) : v
    },
    {path: ['text', 'backgroundOpacity'], long: 'text.backgroundOpacity', short: 'tx.bg.o'},

    {path: ['watermark', 'name'], long: 'watermark', short: 'wm'},
    {path: ['watermark', 'opacity'], long: 'watermark.opacity', short: 'wm.o'},
    {path: ['watermark', 'size'], long: 'watermark.size', short: 'wm.s'},
    {path: ['watermark', 'width'], long: 'watermark.width', short: 'wm.w'},
    {path: ['watermark', 'height'], long: 'watermark.height', short: 'wm.h'},
    {path: ['watermark', 'position'], long: 'watermark.position', short: 'wm.p'},
] as const satisfies readonly ParamSpec<
    TransformationOptions,
    Path<TransformationOptions>
>[];
