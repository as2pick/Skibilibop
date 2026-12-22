import type { TextStyle } from "react-native";

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
} as const;

export type FontWeight =
  | "regular"
  | "medium"
  | "semibold"
  | "bold"
  | "extrabold";

export const fontWeightMap: Record<FontWeight, TextStyle["fontWeight"]> = {
  regular: "400",
  medium: "500",
  semibold: "600",
  bold: "700",
  extrabold: "800",
};

export type TextColorRole = "primary" | "secondary" | "tertiary";

export interface TypographyToken {
  fontSize: number;
  lineHeight: number;
  weight: FontWeight;
  defaultColor: TextColorRole;
}

export const typography = {
  "heading.hero": {
    fontSize: 32,
    lineHeight: 40,
    weight: "bold",
    defaultColor: "primary",
  },
  "heading.page": {
    fontSize: 24,
    lineHeight: 30,
    weight: "bold",
    defaultColor: "primary",
  },
  "heading.section": {
    fontSize: 20,
    lineHeight: 26,
    weight: "semibold",
    defaultColor: "primary",
  },

  "cardTitle.lg": {
    fontSize: 18,
    lineHeight: 24,
    weight: "bold",
    defaultColor: "primary",
  },
  "cardTitle.md": {
    fontSize: 16,
    lineHeight: 22,
    weight: "semibold",
    defaultColor: "primary",
  },
  "cardTitle.sm": {
    fontSize: 14,
    lineHeight: 18,
    weight: "bold",
    defaultColor: "primary",
  },

  "metric.xl": {
    fontSize: 32,
    lineHeight: 40,
    weight: "bold",
    defaultColor: "primary",
  },
  "metric.lg": {
    fontSize: 26,
    lineHeight: 33,
    weight: "bold",
    defaultColor: "primary",
  },
  "metric.md": {
    fontSize: 22,
    lineHeight: 28,
    weight: "bold",
    defaultColor: "primary",
  },
  "metric.sm": {
    fontSize: 16,
    lineHeight: 22,
    weight: "semibold",
    defaultColor: "primary",
  },
  "metric.xs": {
    fontSize: 14,
    lineHeight: 18,
    weight: "medium",
    defaultColor: "primary",
  },

  "body.lg": {
    fontSize: 16,
    lineHeight: 22,
    weight: "medium",
    defaultColor: "primary",
  },
  "body.md": {
    fontSize: 14,
    lineHeight: 20,
    weight: "medium",
    defaultColor: "primary",
  },
  "body.sm": {
    fontSize: 12,
    lineHeight: 16,
    weight: "medium",
    defaultColor: "primary",
  },

  "control.lg": {
    fontSize: 20,
    lineHeight: 26,
    weight: "semibold",
    defaultColor: "primary",
  },
  "control.md": {
    fontSize: 16,
    lineHeight: 22,
    weight: "semibold",
    defaultColor: "primary",
  },
  "control.sm": {
    fontSize: 14,
    lineHeight: 18,
    weight: "semibold",
    defaultColor: "primary",
  },
  "control.xs": {
    fontSize: 12,
    lineHeight: 16,
    weight: "medium",
    defaultColor: "primary",
  },

  "badge.md": {
    fontSize: 14,
    lineHeight: 18,
    weight: "semibold",
    defaultColor: "primary",
  },
  "badge.sm": {
    fontSize: 12,
    lineHeight: 16,
    weight: "semibold",
    defaultColor: "primary",
  },

  "meta.md": {
    fontSize: 14,
    lineHeight: 18,
    weight: "medium",
    defaultColor: "primary",
  },
  "meta.sm": {
    fontSize: 12,
    lineHeight: 16,
    weight: "medium",
    defaultColor: "primary",
  },
} as const satisfies Record<string, TypographyToken>;

export type TypographyPreset = keyof typeof typography;
