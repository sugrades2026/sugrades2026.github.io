---
version: 1.0
name: su.grades — Sabancı + Apple Hybrid Design System
base: VoltAgent/awesome-design-md (design-md/apple/DESIGN.md)
description: An Apple-inspired minimalist student tool combining Apple's gallery surfaces (#ffffff / #f5f5f7 / #000000), SF Pro typography, frosted translucent navigation, zero decorative shadows, hairline dividers, and full-pill CTAs with Sabancı University's signature Navy (#002776) interactive accent.

colors:
  primary: "#002776"          # Sabancı Navy — single interactive accent on light surfaces
  primary-hover: "#0b348c"    # Slightly lifted navy hover
  primary-focus: "#003cb3"    # Keyboard focus ring root
  primary-on-dark: "#66a3ff"  # Sky Sabancı Blue — high-contrast interactive accent on dark tiles
  ink: "#1d1d1f"              # Apple Near-Black Ink for headlines & body on light surfaces
  ink-muted-80: "#333333"     # Secondary strong text on Pearl surfaces
  ink-muted: "#6e6e73"        # Quiet supporting copy (WCAG AA compliant on white & parchment)
  body-on-dark: "#f5f5f7"     # Crisp off-white text on dark surfaces
  body-muted-dark: "#a1a1a6"  # Secondary text on dark tiles
  canvas: "#ffffff"           # Pure white utility cards
  canvas-parchment: "#f5f5f7" # Signature Apple off-white page canvas & footer
  surface-pearl: "#fafafc"    # Secondary capsule / button surface
  surface-black: "#000000"    # OLED pure black dark canvas
  surface-tile-1: "#1d1d1f"   # Primary dark card surface
  surface-tile-2: "#272729"   # Secondary elevated dark card / result surface
  surface-tile-3: "#141416"   # Recessed dark input well
  hairline: "#d2d2d7"         # 1px structural borders on light surfaces
  divider-soft: "#e8e8ed"     # Inner row separators on light surfaces
  hairline-dark: "rgba(255, 255, 255, 0.12)"
  on-primary: "#ffffff"
  on-primary-dark: "#001433"

typography:
  display-stack: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', Inter, system-ui, 'Segoe UI', sans-serif"
  body-stack: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, system-ui, 'Segoe UI', sans-serif"
  hero-display:
    fontSize: "clamp(36px, 5vw, 56px)"
    fontWeight: 600
    lineHeight: 1.07
    letterSpacing: "-0.028em"
  display-lg:
    fontSize: "clamp(30px, 4vw, 44px)"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-0.022em"
  card-title:
    fontSize: "21px"
    fontWeight: 600
    lineHeight: 1.19
    letterSpacing: "-0.018em"
  body:
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.47
    letterSpacing: "-0.015em"
  caption:
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.43
    letterSpacing: "-0.01em"
  fine-print:
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "-0.005em"

rounded:
  sm: "8px"
  md: "11px"
  lg: "18px"
  pill: "9999px"

spacing:
  xxs: "4px"
  xs: "8px"
  sm: "12px"
  md: "17px"
  lg: "24px"
  xl: "32px"
  xxl: "48px"
  section: "64px"
---

# su.grades Design System (`DESIGN.md`)

Adapted from [`VoltAgent/awesome-design-md`](https://github.com/VoltAgent/awesome-design-md/blob/main/design-md/apple/DESIGN.md) (Apple design language) with **Sabancı Navy (`#002776`)** preserved as the single interactive brand color.

## Core Principles

1. **Quiet Chrome, Clear Numbers:** UI chrome recedes so grades, GPAs, and exam dates speak immediately. No decorative gradients and no decorative shadows on cards or buttons.
2. **Surface Contrast Over Borders:** Light mode rests `#ffffff` utility cards on `#f5f5f7` parchment canvas; dark mode rests `#1d1d1f` / `#272729` near-black tiles on `#000000` OLED void. Only whisper-soft `1px` hairlines separate elements.
3. **Single Brand Accent:** Every primary button, link, and focus ring uses Sabancı Navy (`#002776` on light, `#66a3ff` on dark). Alternating dark-tile emphasis (such as `.finals-banner`) uses solid `#002776` with crisp white pill CTAs.
4. **Apple Tight Typography:** Prefer native `-apple-system` (SF Pro Display / SF Pro Text on Apple platforms, Inter fallback elsewhere). Headlines sit at weight `600` (not `800`) with tight negative letter-spacing; numeric displays always enable `font-variant-numeric: tabular-nums`.
5. **Frosted Sticky Surfaces:** The global top header and mobile sticky GPA bar use translucent surfaces with `backdrop-filter: saturate(180%) blur(20px)` and a `1px` hairline edge.
6. **Two Shape Grammars:** Cards use `18px` (`--su-radius-lg`), form fields use `11px` (`--su-radius-md`), and primary actions, pills, badges, and search inputs use full pill `9999px` (`--su-radius-pill`).
7. **Strict CSP Compliance:** All styling lives exclusively in external stylesheets (`main.css`, `components.css`, `final-exams.css`, `ui-refinements.css`, `gpa-ux.css`). Never introduce inline `<style>` tags or inline `style=""` attributes.
8. **Touch Targets & Motion:** Minimum `44px` interactive height on primary controls and mobile inputs; active micro-press `scale(0.96)`; respect `prefers-reduced-motion: reduce`.
