# Design Brief

## Direction

Gamer's Ascension — Dark fantasy RPG aesthetic for personal progression gamification with bold, multi-hued accent colors.

## Tone

Maximalist gaming interface: high-energy, celebratory, action-oriented. Vibrant accents cut through deep charcoal to signal consequence and reward.

## Differentiation

Four context-aware accent colors (purple/ability, blue/defense, green/growth, orange/fire) create visual scanning hierarchy and reinforce RPG progression theme.

## Color Palette

| Token      | OKLCH              | Role                         |
|------------|-------------------|------------------------------|
| background | 0.14 0.01 260     | Deep charcoal base           |
| foreground | 0.92 0.01 260     | High-contrast light text     |
| card       | 0.18 0.014 260    | Elevated section containers  |
| primary    | 0.65 0.25 300     | Purple magic/ability actions |
| secondary  | 0.22 0.02 260     | Dark muted backgrounds       |
| accent     | 0.65 0.25 300     | Purple primary highlight     |
| destructive| 0.55 0.22 25      | Red warning/fire actions     |
| chart-1    | 0.65 0.25 300     | Purple XP/magic bars         |
| chart-2    | 0.6 0.22 220      | Blue defense/water tracking  |
| chart-3    | 0.65 0.22 145     | Green growth/habits/nature   |
| chart-4    | 0.7 0.2 65        | Orange fire/cardio/intensity |

## Typography

- Display: Space Grotesk — futuristic, geometric, RPG-like headings and hero text
- Body: DM Sans — clean, legible on dark backgrounds, supports all UI scales
- Mono: Geist Mono — for stat displays, level numbers, XP counters

## Elevation & Depth

Cards elevated with subtle shadows (0 2px 8px rgba(0,0,0,0.3)) and 4px borders. Character profile card uses 0 8px 16px for emphasis. No glow or neon shadows.

## Structural Zones

| Zone       | Background          | Border                | Notes                          |
|-----------|-------------------|----------------------|--------------------------------|
| Header    | card (0.18)       | border (0.28)        | Character profile + level bar  |
| Content   | background (0.14) | —                     | Main dashboard grid            |
| Section   | card (0.18)       | subtle or none        | Workout/habits/martial cards   |
| Footer    | card (0.18)       | border (0.28)         | Nav tabs + voice agent toggle  |

## Spacing & Rhythm

Base 4px grid: 8px (micro), 12px (compact), 16px (standard), 24px (generous), 32px (section). Cards 16px internal padding, 24px between sections. Mobile-first: single column until md breakpoint.

## Component Patterns

- Buttons: Four semantic colors — purple (primary), blue (info), green (success/habits), orange (warning/intensity). Rounded-md (8px), bold text, 48px min-height (mobile tap target).
- Cards: 4px radius, 0.18 background with 0.28 border, 2px shadow elevation.
- Badges: Inline color dots with level titles, small text (12px), pill-shaped (full radius).
- XP Bar: Animated gradient (purple→blue→green→orange) with smooth transition on level-up.

## Motion

- Entrance: Fade + subtle scale (0.3s ease-out) on page load.
- Hover: Lift shadow, slight color brighten on interactive elements.
- Level-up: Full-screen scale animation (0.8s cubic-bezier(0.34, 1.56, 0.64, 1)) with floating particles and celebration flourish.
- Decorative: Floating habit streak badges (3s infinite ease-in-out).

## Constraints

- No full-page gradients; layers and composition create depth.
- All accent colors AA+ contrast on dark background.
- Mobile-first: 16px base font, 1.5 line-height for legibility.
- RPG theme: avoid rounded-full borders except for badges; use 4-8px radii for UI integrity.

## Signature Detail

Multi-color accent buttons (purple/blue/green/orange) by action type create visual scanning hierarchy and reinforce the RPG progression gamification without decoration.
