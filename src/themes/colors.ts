import { ThemeColors, ThemeMode } from "@/types/theme";

export const lightTheme: ThemeColors = {
    background: {
        /** Main screen background. */
        app: "hsl(220, 30%, 92%)",
        /** Modal backdrop. */
        modal: "hsla(231, 35%, 10%, 0.45)",
    },

    surface: {
        /** Default containers: cards, modals, bottom sheets. */
        default: "hsl(0, 0%, 100%)",
        /** Elevated or emphasized containers. */
        raised: "hsl(220, 40%, 95%)",
        /** Quiet areas: inputs, grouped sections, skeletons. */
        muted: "hsl(220, 35%, 88%)",
    },

    text: {
        /** Body text, titles, labels. Default text color everywhere. */
        primary: "hsl(0, 0%, 12%)",
        /** Secondary text: descriptions, captions, timestamps, placeholders. */
        secondary: "hsl(160, 2%, 27%)",
        /** Muted/subtle text or inactive icon strokes (softer than secondary). */
        raised: "hsl(160, 2%, 55%)",
        /** Text and icons placed on brand.primary (filled buttons, active switch label). */
        onBrand: "hsl(0, 0%, 100%)",
    },

    brand: {
        /** Main interactive color: filled buttons, switch/checkbox/radio/slider active state, outline button text. */
        primary: "hsl(217, 90%, 43%)",
        /** Tinted soft background: chips, badges, selected list item, secondary button background. */
        soft: "hsl(217, 91%, 91%)",
        /** Large brand surfaces and illustrations: home header, avatar, hero. Not for buttons with small text. */
        vivid: "hsl(217, 85%, 55%)",
    },

    border: {
        /** Separators and light outlines: list dividers, card border, header and tab bar border. */
        subtle: "hsla(217, 20%, 30%, 0.15)",
        /** Outline of interactive elements: input border, outline button. Use brand.primary on focus, state.warning on error. */
        strong: "hsl(217, 60%, 45%)",
    },

    state: {
        /** Success confirmations, completed steps, positive values. */
        success: "hsl(159, 65%, 35%)",
        /** Errors, destructive actions, warnings, notification badge. */
        warning: "hsl(0, 68%, 41%)",
    },
};

export const darkTheme: ThemeColors = {
    background: {
        /** Main screen background. */
        app: "hsl(225, 20%, 5%)",
        /** Modal backdrop. */
        modal: "hsla(223, 35%, 3%, 0.72)",
    },

    surface: {
        /** Default containers: cards, modals, bottom sheets. */
        default: "hsl(225, 18%, 13%)",
        /** Elevated or emphasized containers. */
        raised: "hsl(225, 16%, 18%)",
        /** Quiet areas: inputs, grouped sections, skeletons. */
        muted: "hsl(225, 15%, 22%)",
    },

    text: {
        /** Body text, titles, labels. Default text color everywhere. */
        primary: "hsl(255, 7%, 89%)",
        /** Secondary text: descriptions, captions, timestamps, placeholders. */
        secondary: "hsl(140, 3%, 78%)",
        /** Muted/subtle text or inactive icon strokes (softer than secondary). */
        raised: "hsl(140, 3%, 55%)",
        /** Text and icons placed on brand.primary (filled buttons, active switch label). */
        onBrand: "hsl(217, 90%, 23%)",
    },

    brand: {
        /** Main interactive color: filled buttons, switch/checkbox/radio/slider active state, outline button text. */
        primary: "hsl(217, 89%, 82%)",
        /** Tinted soft background: chips, badges, selected list item, secondary button background. */
        soft: "hsl(217, 91%, 33%)",
        /** Large brand surfaces and illustrations: home header, avatar, hero. Not for buttons with small text. */
        vivid: "hsl(217, 85%, 65%)",
    },

    border: {
        /** Separators and light outlines: list dividers, card border, header and tab bar border. */
        subtle: "hsl(224, 8%, 29%)",
        /** Outline of interactive elements: input border, outline button. Use brand.primary on focus, state.warning on error. */
        strong: "hsl(217, 60%, 60%)",
    },

    state: {
        /** Success confirmations, completed steps, positive values. */
        success: "hsl(159, 50%, 45%)",
        /** Errors, destructive actions, warnings, notification badge. */
        warning: "hsl(6, 100%, 84%)",
    },
};

export const colors: Record<ThemeMode, ThemeColors> = {
    light: lightTheme,
    dark: darkTheme,
};
