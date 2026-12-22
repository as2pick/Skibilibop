import { ThemeColors } from "@/types/theme";

export const lightTheme: ThemeColors = {
  primary: "hsl(217, 90%, 43%)",
  onPrimary: "hsl(0, 0%, 100%)",

  text: "hsl(0, 0%, 0%)",

  primaryContainer: "hsl(217, 91%, 91%)",
  onPrimaryContainer: "hsl(217, 90%, 15%)",

  secondaryContainer: "hsl(204, 100%, 88%)",
  onSecondaryContainer: "hsl(207, 100%, 10%)",

  background: "hsl(231, 100%, 99%)",
  surface: "hsl(231, 100%, 99%)",
  surfaceContainer: "hsl(220, 50%, 95%)",

  onSurface: "hsl(0, 0%, 12%)",
  onSurfaceVariant: "hsl(160, 2%, 27%)",

  border: "hsl(140, 1%, 46%)",
  tabBar: "hsl(220, 50%, 95%)",

  error: "rgb(186, 26, 26)",
  onError: "hsl(0, 0%, 100%)",
};

export const darkTheme: ThemeColors = {
  primary: "hsl(217, 89%, 82%)",
  onPrimary: "hsl(217, 90%, 23%)",

  text: "hsl(0, 0%, 100%)",

  primaryContainer: "hsl(217, 91%, 33%)",
  onPrimaryContainer: "hsl(217, 91%, 91%)",

  secondaryContainer: "hsl(203, 100%, 23%)",
  onSecondaryContainer: "hsl(204, 100%, 88%)",

  background: "hsl(223, 17%, 8%)",
  surface: "hsl(223, 17%, 8%)",
  surfaceContainer: "hsl(222, 18%, 14%)",

  onSurface: "hsl(255, 7%, 89%)",
  onSurfaceVariant: "hsl(140, 3%, 78%)",

  border: "hsl(224, 8%, 29%)",
  tabBar: "hsl(222, 18%, 14%)",

  error: "hsl(6, 100%, 84%)",
  onError: "hsl(357, 100%, 21%)",
};
