/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./*.html", "./assets/js/**/*.js"],
  theme: {
    extend: {
      colors: {
        "deep-moss": "var(--color-primary)",
        "deep-moss-hover": "var(--color-primary-hover)",
        "light-green": "var(--color-light-green)",
        "focus-ring": "var(--color-focus-ring)",
        cream: "var(--color-bg-base)",
        "warm-amber": "var(--color-accent)",
        "alpine-earth": "var(--color-secondary)",
        "text-primary": "var(--color-text-primary)",
        "text-muted": "var(--color-text-muted)",
        "text-on-dark": "var(--color-text-on-dark)",
        "footer-muted": "var(--color-footer-muted)",
        "card-text": "var(--color-card-text)",
        "surface-warm": "var(--color-surface-warm)",
        "surface-muted": "var(--color-surface-muted)",
        success: "var(--color-success)",
        warning: "var(--color-warning)",
        error: "var(--color-error)"
      },
      fontFamily: {
        heading: "var(--font-heading)",
        body: "var(--font-body)"
      },
      fontSize: {
        eyebrow: "var(--font-size-eyebrow)",
        caption: "var(--font-size-caption)",
        nav: "var(--font-size-nav)",
        "body-small": "var(--font-size-body-small)",
        review: "var(--font-size-review)",
        "body-large": "var(--font-size-body-large)",
        "heading-small": "var(--font-size-heading-small)",
        "heading-medium": "var(--font-size-heading-medium)",
        "heading-large": "var(--font-size-heading-large)"
      },
      fontWeight: {
        medium: "var(--font-weight-medium)",
        semibold: "var(--font-weight-semibold)",
        bold: "var(--font-weight-bold)"
      },
      lineHeight: {
        body: "var(--line-height-body)",
        heading: "var(--line-height-heading)"
      },
      spacing: {
        xs: "var(--spacing-xs)",
        sm: "var(--spacing-sm)",
        md: "var(--spacing-md)",
        lg: "var(--spacing-lg)",
        xl: "var(--spacing-xl)",
        "2xl": "var(--spacing-2xl)",
        card: "var(--spacing-card)",
        "section-heading": "var(--spacing-section-heading)",
        "mobile-heading": "var(--spacing-mobile-heading)",
        "mobile-section": "var(--spacing-mobile-section)",
        "hero-content": "var(--spacing-hero-content)",
        "hero-offset": "var(--spacing-hero-offset)",
        "tablet-navigation": "var(--spacing-tablet-navigation)",
        "mobile-navigation": "var(--spacing-mobile-navigation)",
        "mobile-header": "var(--spacing-mobile-header)",
        "mobile-button": "var(--spacing-mobile-button)",
        cta: "var(--spacing-cta)"
      },
      borderRadius: {
        button: "var(--radius-button)",
        card: "var(--radius-route-card)",
        pill: "var(--radius-pill)",
        circle: "var(--radius-circle)"
      },
      boxShadow: {
        card: "var(--shadow-card)",
        "card-hover": "var(--shadow-card-hover)"
      },
      transitionDuration: {
        fast: "var(--duration-fast)"
      },
      maxWidth: {
        site: "var(--container-width)",
        "hero-copy": "var(--hero-copy-width)",
        "hero-paragraph": "var(--hero-paragraph-width)",
        "section-heading": "var(--section-heading-width)",
        "cta-content": "var(--cta-content-width)",
        "cta-heading": "var(--cta-heading-width)"
      },
      minHeight: {
        header: "var(--header-min-height)",
        button: "var(--button-min-height)",
        "button-small": "var(--button-small-min-height)",
        "button-route": "var(--button-route-min-height)"
      }
    }
  }
};