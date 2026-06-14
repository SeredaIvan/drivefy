import React from 'react';

interface H1Props {
  children: React.ReactNode;
  /**
   * Colour of the main (non-accent) text. When `true` it renders in white
   * (for dark backgrounds, e.g. the hero); otherwise in the project's dark
   * navy (`brand-navy-dark`) for light backgrounds. The accent `<span>` inside
   * keeps its own colour and is not affected by this prop.
   */
  white?: boolean;
  className?: string;
}

// Matches a Tailwind font-size utility (e.g. `text-4xl`, `text-[32px]`,
// `md:text-[48px]`) so a caller can override the default hero size via
// `className` without it clashing with the built-in size.
const SIZE_TOKEN = /^(?:[a-z]+:)?text-(?:\[|\d?xl|xs|sm|base|lg)/;

/**
 * Page-level heading with project typography. The base text colour switches
 * between dark navy and white via the `white` prop; wrap any highlighted part
 * in `<span className="text-brand-accent">…</span>`.
 *
 * Defaults to the hero size (`text-4xl md:text-6xl`). Pass your own
 * `text-*` size in `className` to override it for smaller page headings.
 */
export const H1: React.FC<H1Props> = ({ children, white = false, className = '' }) => {
  const hasCustomSize = className.split(/\s+/).some((c) => SIZE_TOKEN.test(c));
  const sizeClasses = hasCustomSize ? '' : 'text-4xl md:text-6xl';
  const colorClass = white ? 'text-white' : 'text-brand-navy-dark';

  return (
    <h1 className={`font-bold leading-tight ${sizeClasses} ${colorClass} ${className}`.replace(/\s+/g, ' ').trim()}>
      {children}
    </h1>
  );
};
