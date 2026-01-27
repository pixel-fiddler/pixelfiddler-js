import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { useContext } from 'react';
import {
    PixelFiddlerProvider,
    PixelFiddlerContext,
} from '../src/provider/pixel-fiddler-context';

// Test component to access context
function TestConsumer() {
    const context = useContext(PixelFiddlerContext);
    return (
        <div data-testid="context-value">
            {context ? JSON.stringify(context.config) : 'no-context'}
        </div>
    );
}

describe('PixelFiddlerProvider', () => {
    it('provides config to children', () => {
        const config = { baseUrl: 'https://example.com' };

        render(
            <PixelFiddlerProvider config={config}>
                <TestConsumer />
            </PixelFiddlerProvider>
        );

        const element = screen.getByTestId('context-value');
        expect(element.textContent).toBe(JSON.stringify(config));
    });


    it('renders children', () => {
        render(
            <PixelFiddlerProvider config={{ baseUrl: 'https://example.com' }}>
                <div data-testid="child">Child content</div>
            </PixelFiddlerProvider>
        );

        expect(screen.getByTestId('child')).toBeDefined();
        expect(screen.getByText('Child content')).toBeDefined();
    });

    it('renders multiple children', () => {
        render(
            <PixelFiddlerProvider config={{ baseUrl: 'https://example.com' }}>
                <div data-testid="child1">First</div>
                <div data-testid="child2">Second</div>
            </PixelFiddlerProvider>
        );

        expect(screen.getByTestId('child1')).toBeDefined();
        expect(screen.getByTestId('child2')).toBeDefined();
    });
});

describe('PixelFiddlerContext', () => {
    it('is null outside of provider', () => {
        render(<TestConsumer />);

        const element = screen.getByTestId('context-value');
        expect(element.textContent).toBe('no-context');
    });

    it('can be nested (inner provider wins)', () => {
        const outerConfig = { baseUrl: 'https://outer.example.com' };
        const innerConfig = { baseUrl: 'https://inner.example.com' };

        render(
            <PixelFiddlerProvider config={outerConfig}>
                <PixelFiddlerProvider config={innerConfig}>
                    <TestConsumer />
                </PixelFiddlerProvider>
            </PixelFiddlerProvider>
        );

        const element = screen.getByTestId('context-value');
        expect(element.textContent).toContain('inner.example.com');
        expect(element.textContent).not.toContain('outer.example.com');
    });
});
