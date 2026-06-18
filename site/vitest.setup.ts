import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';
import React from 'react';

afterEach(() => {
  cleanup();
});

// --- next/navigation ---------------------------------------------------------
// Tests that need to assert navigation override these via vi.mocked(...).
export const routerPushMock = vi.fn();
export const routerReplaceMock = vi.fn();
// Mutable holders so tests can control navigation hook return values.
export const navState = { pathname: '/', params: {} as Record<string, string> };

afterEach(() => {
  routerPushMock.mockClear();
  routerReplaceMock.mockClear();
  navState.pathname = '/';
  navState.params = {};
});

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: routerPushMock,
    replace: routerReplaceMock,
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
    prefetch: vi.fn(),
  }),
  usePathname: () => navState.pathname,
  useParams: () => navState.params,
  useSearchParams: () => new URLSearchParams(),
}));

// --- next/link → plain <a> ---------------------------------------------------
vi.mock('next/link', () => ({
  default: ({
    children,
    href,
    ...props
  }: {
    children: React.ReactNode;
    href: string;
  } & React.AnchorHTMLAttributes<HTMLAnchorElement>) =>
    React.createElement('a', { href, ...props }, children),
}));

// --- next/image → plain <img> ------------------------------------------------
vi.mock('next/image', () => ({
  default: ({
    src,
    alt,
    priority,
    fill,
    unoptimized,
    loading,
    sizes,
    ...props
  }: Record<string, unknown>) =>
    React.createElement('img', {
      src: typeof src === 'string' ? src : '',
      alt,
      ...props,
    }),
}));

// --- browser APIs not implemented by jsdom -----------------------------------
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }),
});

class IntersectionObserverMock {
  callback: IntersectionObserverCallback;
  constructor(cb: IntersectionObserverCallback) {
    this.callback = cb;
  }
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
  takeRecords = vi.fn(() => []);
  // helper so tests can manually fire intersections
  trigger(isIntersecting: boolean) {
    this.callback(
      [{ isIntersecting } as IntersectionObserverEntry],
      this as unknown as IntersectionObserver,
    );
  }
}
vi.stubGlobal('IntersectionObserver', IntersectionObserverMock);

class ResizeObserverMock {
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
}
vi.stubGlobal('ResizeObserver', ResizeObserverMock);

// --- window.location ---------------------------------------------------------
// jsdom does not implement navigation, so assigning `location.href` is a no-op
// and throws "Not implemented". Replace it with a plain writable object so code
// that does `window.location.href = 'tel:...'` / `.assign(...)` is observable.
Object.defineProperty(window, 'location', {
  writable: true,
  value: {
    href: 'http://localhost/',
    origin: 'http://localhost',
    protocol: 'http:',
    host: 'localhost',
    hostname: 'localhost',
    port: '',
    pathname: '/',
    search: '',
    hash: '',
    assign: vi.fn(),
    replace: vi.fn(),
    reload: vi.fn(),
  },
});
