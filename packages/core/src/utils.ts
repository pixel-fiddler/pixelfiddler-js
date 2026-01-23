import { Path, PathValue } from './util-types';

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

