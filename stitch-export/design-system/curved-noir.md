# Curved Noir

Source asset: `assets/4665c217e73b43fbb69c5f8c9aaacf98`
Requested screen stub: `asset-stub-assets_4665c217e73b43fbb69c5f8c9aaacf98`

Stitch exposes this entry as a design system asset, not as a normal screen. Attempts to fetch it through `get_screen` returned an invalid argument / not found response. The design-system content below was retrieved through `list_design_systems`.

## Brand & Style

This design system establishes a premium "Chief of Staff" aesthetic: intelligent, calm, and hyper-organized. It uses a Neo-Brutalist foundation with bold 2px black borders and high-contrast monochrome surfaces, softened through "egg" geometry and extreme corner radii.

The emotional goal is absolute precision and quiet authority. The UI avoids decorative gradients and shadows in favor of flat, bordered architecture for high-level decision-making where clarity is the luxury.

## Core Tokens

- Body font: Hanken Grotesk
- Headline font: Hanken Grotesk
- Color mode: Light
- Primary: `#111111`
- Secondary: `#0055ff`
- Tertiary: `#10b981`
- Neutral: `#f7f7f5`
- Surface: `#f9f9f7`
- On surface: `#1a1c1b`
- Outline: `#747878`
- Roundness: full / pill-shaped interactive elements
- Spacing unit: `8px`
- Desktop container: `1280px`
- Desktop margin: `48px`
- Mobile margin: `16px`
- Gutter: `24px`

## Typography

- Headline XL: Hanken Grotesk, 48px, 800, 56px line-height, -0.02em letter spacing
- Headline LG: Hanken Grotesk, 32px, 700, 40px line-height, -0.01em letter spacing
- Mobile Headline LG: Hanken Grotesk, 28px, 700, 36px line-height
- Title MD: Hanken Grotesk, 20px, 600, 28px line-height
- Body LG: Hanken Grotesk, 18px, 400, 28px line-height
- Body MD: Hanken Grotesk, 16px, 400, 24px line-height
- Label Bold: Hanken Grotesk, 14px, 700, 20px line-height, 0.05em letter spacing
- Label SM: Hanken Grotesk, 12px, 500, 16px line-height

## Component Rules

- Buttons: pill-shaped; primary is black fill with white text; secondary is 2px black border.
- Inputs: light gray fill (`#F0F0EE`) and pill-shaped corners; focus thickens border or changes to blue.
- Chips: small high-contrast badges with heavy-weight text.
- Cards: white containers with 2px black border and large radius.
- Lists: 1px horizontal separators that do not touch container edges.
- Logo: place the K mark top-left in navigation or as a FAB background.
