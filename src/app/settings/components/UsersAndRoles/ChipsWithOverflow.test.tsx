import React from 'react';
import '@testing-library/jest-dom';
import { act, render, screen } from '@testing-library/react';
import { ChipsWithOverflow } from './ChipsWithOverflow';

describe('ChipsWithOverflow', () => {
  const originalOffsetTop = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetTop');
  const originalOffsetParent = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetParent');
  const originalRaf = global.requestAnimationFrame;
  const originalCaf = global.cancelAnimationFrame;

  let rafQueue: FrameRequestCallback[] = [];

  const flushRaf = (max = 20) => {
    for (let i = 0; i < max; i += 1) {
      if (rafQueue.length === 0) return;
      const batch = rafQueue;
      rafQueue = [];
      act(() => {
        batch.forEach((cb) => cb(0));
      });
    }
  };

  beforeAll(() => {
    Object.defineProperty(HTMLElement.prototype, 'offsetParent', {
      configurable: true,
      get() {
        return document.body;
      },
    });

    Object.defineProperty(HTMLElement.prototype, 'offsetTop', {
      configurable: true,
      get() {
        const parent = this.parentElement;
        if (!parent) return 0;
        const children = Array.from(parent.children);
        const idx = children.indexOf(this);
        const perRow = 2;
        return Math.floor(Math.max(0, idx) / perRow) * 10;
      },
    });

    global.requestAnimationFrame = ((cb: FrameRequestCallback) => {
      rafQueue.push(cb);
      return rafQueue.length;
    }) as unknown as typeof global.requestAnimationFrame;

    global.cancelAnimationFrame = ((id: number) => {
      rafQueue = rafQueue.filter((_, idx) => idx !== id - 1);
    }) as unknown as typeof global.cancelAnimationFrame;
  });

  afterAll(() => {
    if (originalOffsetTop) {
      Object.defineProperty(HTMLElement.prototype, 'offsetTop', originalOffsetTop);
    }
    if (originalOffsetParent) {
      Object.defineProperty(HTMLElement.prototype, 'offsetParent', originalOffsetParent);
    }
    global.requestAnimationFrame = originalRaf;
    global.cancelAnimationFrame = originalCaf;
  });

  it('shows +N when items overflow beyond two rows', () => {
    render(
      <ChipsWithOverflow
        values={['a', 'b', 'c', 'd', 'e', 'f']}
        emptyLabel=""
        maxRows={2}
      />,
    );

    flushRaf();

    expect(screen.getByText('+3')).toBeInTheDocument();
  });

  it('collapses to a single "Все" chip when "Все" is present', () => {
    render(<ChipsWithOverflow values={['Все', 'c1', 'c2']} emptyLabel="" maxRows={2} />);

    flushRaf();

    expect(screen.getByText('Все')).toBeInTheDocument();
    expect(screen.queryByText(/\+\d+/)).toBeNull();
  });
});


