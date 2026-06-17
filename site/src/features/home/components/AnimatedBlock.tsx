'use client';

import React from 'react';
import { useInView } from '../hooks/useInView';

type Direction = 'up' | 'left' | 'right' | 'zoom';

interface AnimatedBlockProps {
  children: React.ReactNode;
  direction?: Direction;
  delay?: number;
  className?: string;
}

const hiddenTransforms: Record<Direction, string> = {
  up: 'translate-y-10',
  left: '-translate-x-12',
  right: 'translate-x-12',
  zoom: 'scale-95',
};

export const AnimatedBlock: React.FC<AnimatedBlockProps> = ({
  children,
  direction = 'up',
  delay = 0,
  className = '',
}) => {
  const { ref, inView } = useInView();

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out will-change-transform ${
        inView
          ? 'opacity-100 translate-x-0 translate-y-0 scale-100'
          : `opacity-0 ${hiddenTransforms[direction]}`
      } ${className}`}
    >
      {children}
    </div>
  );
};
