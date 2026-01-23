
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


export type Path<T> = {
    [K in keyof T]-?:
    | [K]
    | (Drillable<T[K]> extends never
    ? never
    : [K, ...Path<Drillable<T[K]>>]);
}[keyof T];

export type PathValue<T, P extends readonly any[]> =
    P extends readonly [infer K, ...infer R]
        ? K extends keyof T
            ? R extends []
                ? T[K]
                : PathValue<T[K], R>
            : never
        : never;
