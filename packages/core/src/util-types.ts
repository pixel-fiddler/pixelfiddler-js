
export type ParamSpec<T, P extends Path<T>> = {
    path: P;
    long: string;
    short?: string;
    normalize?: (
        value: Extract<PathValue<T, P>, Primitive>
    ) => Primitive;
};

export type Primitive = string | number | boolean;
export type Drillable<T> =
    T extends Primitive | undefined ? never :
        T extends object ? T :
            never;

/**
 * UnionKeys extracts all keys from a union type (not just common keys)
 */
type UnionKeys<T> = T extends T ? keyof T : never;

/**
 * UnionPick picks a key from any member of a union that has that key
 */
type UnionPick<T, K extends UnionKeys<T>> = T extends T
    ? K extends keyof T
        ? T[K]
        : never
    : never;

/**
 * Path type that distributes over unions to capture all possible paths
 */
export type Path<T> = T extends T ? {
    [K in UnionKeys<T>]-?:
    | [K]
    | (Drillable<UnionPick<T, K>> extends never
    ? never
    : [K, ...Path<Drillable<UnionPick<T, K>>>]);
}[UnionKeys<T>] : never;

export type PathValue<T, P extends readonly any[]> =
    P extends readonly [infer K, ...infer R]
        ? K extends keyof T
            ? R extends []
                ? T[K]
                : PathValue<T[K], R>
            : never
        : never;
