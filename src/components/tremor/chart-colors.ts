// ============================================================
// Tremor chartColors [v0.1.0] — copied from tremorlabs/tremor.
//
// The Tremor charts source uses these helpers to map a category
// name to a stable Tailwind color class (`bg-violet-500`,
// `fill-blue-500`, …). Tremor's "Raw" distribution is copy-paste
// — there is no `@tremor/raw` npm package — so the canonical
// approach is to vendor the file and customise locally: the palette
// below is ours (the theme tones in globals.css), the helpers are
// upstream's.
//
// Source: https://github.com/tremorlabs/tremor/blob/main/src/utils/chartColors.ts
// License: Apache 2.0 (Tremor)
// ============================================================

export type ColorUtility = "bg" | "stroke" | "fill" | "text"

export const chartColors = {
  ink: {
    bg: "bg-chart-1",
    stroke: "stroke-chart-1",
    fill: "fill-chart-1",
    text: "text-chart-1",
  },
  stone: {
    bg: "bg-chart-2",
    stroke: "stroke-chart-2",
    fill: "fill-chart-2",
    text: "text-chart-2",
  },
  blue: {
    bg: "bg-tone-blue-solid",
    stroke: "stroke-tone-blue-solid",
    fill: "fill-tone-blue-solid",
    text: "text-tone-blue-solid",
  },
  emerald: {
    bg: "bg-tone-green-solid",
    stroke: "stroke-tone-green-solid",
    fill: "fill-tone-green-solid",
    text: "text-tone-green-solid",
  },
  violet: {
    bg: "bg-tone-violet-solid",
    stroke: "stroke-tone-violet-solid",
    fill: "fill-tone-violet-solid",
    text: "text-tone-violet-solid",
  },
  amber: {
    bg: "bg-tone-amber-solid",
    stroke: "stroke-tone-amber-solid",
    fill: "fill-tone-amber-solid",
    text: "text-tone-amber-solid",
  },
  rose: {
    bg: "bg-tone-red-solid",
    stroke: "stroke-tone-red-solid",
    fill: "fill-tone-red-solid",
    text: "text-tone-red-solid",
  },
  gray: {
    bg: "bg-muted",
    stroke: "stroke-muted-foreground",
    fill: "fill-muted-foreground",
    text: "text-muted-foreground",
  },
} as const satisfies {
  [color: string]: {
    [key in ColorUtility]: string
  }
}

export type AvailableChartColorsKeys = keyof typeof chartColors

export const AvailableChartColors: AvailableChartColorsKeys[] = Object.keys(
  chartColors,
) as Array<AvailableChartColorsKeys>

export const constructCategoryColors = (
  categories: string[],
  colors: AvailableChartColorsKeys[],
): Map<string, AvailableChartColorsKeys> => {
  const categoryColors = new Map<string, AvailableChartColorsKeys>()
  categories.forEach((category, index) => {
    categoryColors.set(category, colors[index % colors.length])
  })
  return categoryColors
}

export const getColorClassName = (
  color: AvailableChartColorsKeys,
  type: ColorUtility,
): string => {
  const fallbackColor = {
    bg: "bg-muted",
    stroke: "stroke-muted-foreground",
    fill: "fill-muted-foreground",
    text: "text-muted-foreground",
  }
  return chartColors[color]?.[type] ?? fallbackColor[type]
}
