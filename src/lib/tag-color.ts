/** Text colour for a label tinted with a user-picked hue: keeps the hue, stays readable in both modes. */
export function tagTextColor(color: string): string {
  return `color-mix(in oklab, ${color} 55%, var(--foreground))`;
}
