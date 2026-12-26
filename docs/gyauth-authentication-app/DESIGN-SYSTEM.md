# GYAuth Pulse — Brand & Design System

## 1. Brand idea

**GYAuth Pulse** is the official verification companion for GYAuth: calm, private and always within reach. The visual language is not a generic security dashboard and deliberately avoids the stock shield/padlock/fingerprint composition for its app mark.

The mark is an **abstract G built from a broken, thick ice-blue orbit**, cut by a second thin orbital ellipse and a small bright satellite/halo point. It sits on a deep-sea blue rounded square with a restrained top-left glow. It reads as a glint of light circling an identity rather than a product-security cliché.

Source: [`brand/app-icon.svg`](../../mobile/gyauth-pulse/brand/app-icon.svg) · PWA assets in [`public/icons`](../../mobile/gyauth-pulse/public/icons).

- **Primary mark:** 512 × 512 rounded square (corner radius 116), deep gradient `#104B78 → #082B49 → #031426`, ice G gradient `#E6FAFF → #86E4FF → #2E9BFF`.
- **Orbit ring:** 11 px ice line at −28°; dotted second orbit at +34°; small white/cyan satellite at upper right.
- **Small-size check:** the G stroke is 58 units wide on a 512 canvas (~11%); the icon remains legible at 32–48 px in the app header. PNG exports: 180 (apple touch), 192, 512, maskable 512.
- **Motion:** the word "Pulse" is a gentle breathing dot/orbit in welcome/splash only; reduced-motion users get a static mark. No auto-playing video or neon glow.

## 2. Color system

All app color variables live in `src/styles.css` under `:root / html[data-theme='light']` and `html[data-theme='dark']`. The app theme can be **Light, Dark or System**; System follows `prefers-color-scheme` live.

### Core semantic tokens

| Role | Light | Dark |
|---|---|---|
| App canvas `--bg` | `#f1f7fc` | `#071a2b` |
| Outer desktop background `--outer-bg` | `#dceaf6` | `#020b14` |
| Surface `--surface` | `#ffffff` | `#0c243a` |
| Raised surface (sheets) `--surface-raised` | `#ffffff` | `#102c46` |
| Soft surface `--surface-soft` | `#f3f8fd` | `#0a2035` |
| Primary text `--ink` | `#092238` | `#f1f8ff` |
| Secondary text `--ink-soft` | `#2e475e` | `#d7e8f6` |
| Muted `--muted` | `#5c7288` | `#9db7ce` |
| Faint `--faint` | `#7d92a6` | `#7695af` |
| Divider `--line` | `#d9e6f1` | `rgba(154,207,246,.17)` |
| Strong divider `--line-strong` | `#c4d7e7` | `rgba(154,207,246,.29)` |
| Brand `--brand` | `#0a6eae` | `#7ce2ff` |
| Brand strong `--brand-strong` | `#07517d` | `#a6edff` |
| Brand mid `--brand-mid` | `#168bcb` | `#3ab9f3` |
| Brand wash `--brand-soft` | `#e3f3fc` | `rgba(76,181,243,.14)` |
| Ice highlight `--ice` | `#2aa6d8` | `#91e9ff` |
| Primary CTA gradient `--primary-grad` | `#0a6eae → #168bcb` | `#37b9ee → #8fe8ff` |
| On-primary text | `#fff` | `#042139` |

### Status tokens

| State | Light text / wash | Dark text / wash | Usage |
|---|---|---|---|
| Success / Approved / Verified | `#127a57` on `#e7f7ef` | `#69e1b4` on `rgba(44,191,143,.13)` | verified block, approved outcome/status, current device dot |
| Waiting / Pending | brand blue on brand wash | ice blue on dark brand wash | awaiting response, pending status |
| Denied / Danger / Error | `#b4233c` on `#fff0f2` | `#ff9eb0` on `rgba(255,98,128,.12)` | denied outcome/status, destructive buttons, errors |
| Expired / Warning | `#986011` on `#fff4e3` / `#956108` on `#fff5df` | `#ffc370` / `#ffd17d` on warm translucent wash | expired status, demo lab, offline banner |
| Neutral / Info | muted on soft surface | muted on dark soft surface | helper copy, demo notices |

Status is never conveyed by color alone: each badge has a distinct icon and text; outcomes have headings and copy.

## 3. Typography

- **UI / body:** platform system sans stack (`-apple-system`, `Segoe UI`, Roboto, `Noto Sans`, Helvetica Neue, Arial). No web-font download.
- **Demo codes / device ids / step counters:** system monospace stack with `font-variant-numeric: tabular-nums`; display size `clamp(2.02rem, 9.6vw, 2.62rem)`; letter-spacing `.08em`; grouped 3+3 for glanceability.
- **Hierarchy:** H1 1.72 rem/650/−.035em; card heading ~.9 rem/650; eyebrow .63 rem/750/uppercase letter .11em; body .7–.84 rem; micro labels .61–.68 rem. All rem-based so OS/browser zoom and the in-app **Large** text setting (root `112.5%`) scale them together.
- **Long text:** wrapping is enabled on labels/accounts; emails use `overflow-wrap:anywhere` inside flexible cards; no hard-coded line-height fixed heights on text containers; buttons wrap rather than clipping. The responsive test exercises a 36-char account label, Malay copy, large text at 360 px with no horizontal overflow.

## 4. Spacing, shape, elevation

| Token / pattern | Value |
|---|---|
| Base spacing rhythm | 4 px; common 8 / 12 / 16 / 20 / 24 / 32 |
| Small radius `--radius-sm` | 12 px (inner icon tiles, chips) |
| Medium `--radius-md` | 18 px (cards/outcome blocks) |
| Large `--radius-lg` | 24 px (account/request/help cards) |
| XL `--radius-xl` | 30 px (sheets/special) |
| Phone shell (desktop review) | 40 px radius, max 480 px wide; soft deep-sea ambient |
| Elevation `--shadow` | subtle 1 px rim + long soft shadow, light mode; a quiet top highlight/rim in dark mode |
| Large elevation `--shadow-lg` | bottom sheets and welcome demo card |
| Liquid glass | only sticky app topbar, bottom nav, and sheet scrim/backdrop; opaque surfaces behind all body copy to preserve readability |

## 5. Component rules

| Component | Rules |
|---|---|
| Primary button | Pill, `min-height: 44 px` (large 50 px), brand gradient, dark ink in dark theme, subtle lift; disabled opacity + real `disabled` attribute |
| Secondary / ghost / danger | Secondary uses surface + line; danger uses danger wash/text/border; destructive actions always require explicit confirmation sheet |
| Icon button | 40×40 visually, clear `aria-label`; star uses `aria-pressed`; chevrons/decorative icons `aria-hidden` |
| Search / inputs / selects | 44 px min height, 13 px radius, visible focus ring, label always present; error state uses text + border + `aria-invalid` |
| Bottom navigation | Exactly four tabs with distinct line icons (identity-hex, inbox/request, history/pulse, sliders), active state uses brand wash + label, `aria-current="page"`; badge shows pending count and has accessible label |
| Bottom sheet / dialog | `role="dialog"`, `aria-modal="true"`, labelled title/description; focus moves inside, focus trap on Tab, Escape closes, restores focus to trigger; mobile slides from bottom; desktop centres; scrollable body with sticky actions |
| Toast | Fixed `role="status"` live region; auto-dismiss ~3.2 s; non-blocking; text feedback for copy/save/delete/reset |
| Status badge | Icon + text + soft wash; approved green check, denied red X, expired amber hourglass, pending blue clock |
| Cards | 1 px line, soft elevation, 18–24 px radius, no arbitrary glass blur; interior padding 12–20 px; no default uniform "menu icon" repetition |
| Loading | Animated spinner + text label for full states; skeleton cards for list loading; shimmer and spinner respect reduced motion |
| Empty | Soft geometric icon tile, heading, explanation, actionable CTA when relevant |
| Error | Distinct alert icon tile, plain-language message, retry/back action (solely demo simulation) |

## 6. Accessibility standards

- **Semantics:** native `<button>`, `<a>`, `<select>`, `<input type="radio">`, `<details>/<summary>`, headings hierarchy, `<main id="pulse-main">`, `<nav aria-label>`, lists/dl for data.
- **Labels:** every visible button/anchor has visible text or an `aria-label`; every form control is associated with a visible `<label>`; icon-only controls have explicit names (star, more, notification bell, close, refresh, back, chevron actions). Automated responsive/E2E checks scan visible interactive controls for missing names at 390 px and across viewports; no violations.
- **Focus:** visible `:focus-visible` outline on every interactive element; bottom sheets trap Tab focus and restore to trigger; keyboard E2E can reach and operate controls.
- **Screen readers:** status outcomes use `aria-live="polite"`; toasts are `role="status" aria-live="polite" aria-atomic="true"`; pending count is reflected in the bell's accessible label; decorative icons are `aria-hidden`; icons in screenshot use alt text; the Demo tag is real text.
- **Motion:** `prefers-reduced-motion` media query zeroes animations/transitions globally; in-app Reduce motion switch sets `html[data-reduce-motion='true']` and disables pulse/orbit/scan/transition effects. No essential operation depends on motion.
- **Zoom / text size:** relative units, 112.5% text-size mode, browser zoom; responsive test at 360 px with Malay, large text, and a long account label finds no horizontal overflow and passes accessible-name checks.
- **Contrast:** text/surfaces chosen for WCAG AA-equivalent contrast; status uses dark text on light tint / light text on dark translucent tint; focus rings use dedicated `--focus`. (A formal third-party WCAG audit is still listed as a pre-release task.)
- **No hidden critical info:** overflow menu, notification sheet, and all help/terms text are reachable by keyboard; nothing relies on hover.

## 7. Token implementation example

```css
/* Light */
:root, html[data-theme='light'] {
  --bg: #f1f7fc; --surface: #ffffff; --ink: #092238;
  --brand: #0a6eae; --brand-soft: #e3f3fc; --line: #d9e6f1;
  --success: #127a57; --warning: #956108; --danger: #b4233c;
}
/* Dark (System resolves to data-theme via matchMedia in DemoContext) */
html[data-theme='dark'] {
  --bg: #071a2b; --surface: #0c243a; --ink: #f1f8ff;
  --brand: #7ce2ff; --brand-soft: rgba(76,181,243,.14);
  --line: rgba(154,207,246,.17);
}
```

## 8. Brand preview

![GYAuth Pulse app icon](../../mobile/gyauth-pulse/public/icons/icon-512.png)

Live app screenshots: see [`screenshots/`](screenshots/) — light, dark, Malay large-text, Chinese system-dark.
