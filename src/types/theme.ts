export type ThemeMode = "light" | "dark" | "system";

export type ThemeColors = {
  background: {
    /** Background of every regular screen. Also used for the nav header and tab bar. */
    app: string;
    /** Backdrop of modals, to elevate modal */
    modal: string;
  };

  surface: {
    /** Default container: cards, modals, bottom sheets, list rows. */
    default: string;
    /** Emphasized container that must stand out from a card (highlighted block, selected tile). */
    raised: string;
    /** Quiet area inside a card or screen: input background, grouped section, skeleton. */
    muted: string;
  };

  text: {
    /** Body text, titles, labels. Default text color everywhere. */
    primary: string;
    /** Secondary text: descriptions, captions, timestamps, placeholders. */
    secondary: string;
    /** Muted/subtle text or inactive icon strokes (softer than secondary). */
    raised: string;
    /** Text and icons placed on brand.primary (filled buttons, active switch label). */
    onBrand: string;
  };

  brand: {
    /** Main interactive color: filled buttons, switch/checkbox/radio/slider active state, outline button text. */
    primary: string;
    /** Tinted soft background: chips, badges, selected list item, secondary button background. */
    soft: string;
    /** Large brand surfaces and illustrations: home header, avatar, hero. Not for buttons with small text. */
    vivid: string;
  };

  border: {
    /** Separators and light outlines: list dividers, card border, header and tab bar border. */
    subtle: string;
    /** Outline of interactive elements: input border, outline button. Use brand.primary on focus, state.warning on error. */
    strong: string;
  };

  state: {
    /** Success confirmations, completed steps, positive values. */
    success: string;
    /** Errors, destructive actions, warnings, notification badge. */
    warning: string;
  };
};
