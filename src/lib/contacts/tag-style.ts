import type { CSSProperties } from 'react';

/**
 * Chip colours for a user-picked hex (tags, pipeline stages). Users choose
 * one colour; mixing it toward the card and foreground tokens turns it into
 * a pastel fill with a label that stays readable in light and dark mode.
 */
export function tagStyle(color: string): CSSProperties {
  return {
    backgroundColor: `color-mix(in oklab, ${color} 14%, var(--card))`,
    color: `color-mix(in oklab, ${color} 68%, var(--foreground))`,
  };
}
