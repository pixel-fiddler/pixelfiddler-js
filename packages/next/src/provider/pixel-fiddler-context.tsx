import { createContext, type ReactNode } from 'react';
import type { PixelFiddlerConfig } from '@pixelfiddler/core';

export interface PixelFiddlerContextValue {
    config: PixelFiddlerConfig;
}

export const PixelFiddlerContext = createContext<PixelFiddlerContextValue | null>(null);

export interface PixelFiddlerProviderProps {
    children: ReactNode;
    config: PixelFiddlerConfig;
}

export function PixelFiddlerProvider({ children, config }: PixelFiddlerProviderProps) {
    return (
        <PixelFiddlerContext.Provider value={{config}}>
            {children}
        </PixelFiddlerContext.Provider>
    );
}
