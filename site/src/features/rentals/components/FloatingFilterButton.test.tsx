import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import React from 'react';
import { FloatingFilterButton } from './FloatingFilterButton';

// Capture IntersectionObserver instances so we can fire footer-visibility events.
let ioInstances: Array<{ cb: IntersectionObserverCallback }>;

class IOCapture {
  cb: IntersectionObserverCallback;
  constructor(cb: IntersectionObserverCallback) {
    this.cb = cb;
    ioInstances.push(this);
  }
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
  takeRecords = vi.fn(() => []);
}

const makeRef = (top: number) =>
  ({ current: { getBoundingClientRect: () => ({ top }) } }) as unknown as React.RefObject<HTMLDivElement | null>;

const wrapper = () => screen.getByText('Фільтри та сортування').closest('div.fixed')!;

describe('FloatingFilterButton', () => {
  beforeEach(() => {
    ioInstances = [];
    vi.stubGlobal('IntersectionObserver', IOCapture);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('is hidden while the sentinel is in the viewport', () => {
    render(
      <FloatingFilterButton onClick={vi.fn()} activeFiltersCount={0} triggerRef={makeRef(0)} />,
    );
    expect(wrapper().className).toMatch(/opacity-0/);
  });

  it('becomes visible after the sentinel scrolls above the viewport', () => {
    render(
      <FloatingFilterButton onClick={vi.fn()} activeFiltersCount={0} triggerRef={makeRef(-200)} />,
    );
    expect(wrapper().className).toMatch(/opacity-100/);
  });

  it('hides again when the footer becomes visible', () => {
    render(
      <FloatingFilterButton onClick={vi.fn()} activeFiltersCount={0} triggerRef={makeRef(-200)} />,
    );
    // simulate footer entering the viewport
    act(() => {
      ioInstances[0].cb(
        [{ isIntersecting: true } as IntersectionObserverEntry],
        {} as IntersectionObserver,
      );
    });
    expect(wrapper().className).toMatch(/opacity-0/);
  });

  it('shows the active-filters badge only when the count is positive', () => {
    const { rerender } = render(
      <FloatingFilterButton onClick={vi.fn()} activeFiltersCount={3} triggerRef={makeRef(-200)} />,
    );
    expect(screen.getByText('3')).toBeInTheDocument();
    rerender(
      <FloatingFilterButton onClick={vi.fn()} activeFiltersCount={0} triggerRef={makeRef(-200)} />,
    );
    expect(screen.queryByText('0')).not.toBeInTheDocument();
  });

  it('calls onClick when pressed', () => {
    const onClick = vi.fn();
    render(
      <FloatingFilterButton onClick={onClick} activeFiltersCount={0} triggerRef={makeRef(-200)} />,
    );
    screen.getByRole('button').click();
    expect(onClick).toHaveBeenCalledOnce();
  });
});
