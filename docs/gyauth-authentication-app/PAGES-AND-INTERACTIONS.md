# Pages and Interactions — Formal Interface Preview

**Version:** `1.0.0-preview.1`.

| Screen | Actual preview behaviour |
|---|---|
| Launch / Authenticator | Opens directly to a formal product shell. Top bar: GYAuth Pulse abstract-G mark + **GYAuth Authentication App** + Preview build pill. Page heading, preview not-connected banner, **Accounts** list empty state, disabled **Add account — unavailable** button and explanation. No seeded accounts, sample codes, add samples, camera CTA or simulated flows. |
| Login requests | Bottom nav tab shows not-connected banner/card: real requests and push are not connected; build cannot approve or deny any login. No fake records, count badge or action buttons. |
| Activity | Bottom nav tab shows server-side activity is not connected; no local records presented as account history. |
| Settings | Appearance: System/Light/Dark theme, English/简体中文/Bahasa Melayu selector. Accessibility: reduce-motion switch and Default/Large text. Notifications: clearly marked unavailable; **no simulated toggles**. Links: Linked devices, Help & about, Privacy, Open-source licenses. Footer: version `1.0.0-preview.1`, Preview interface · local preferences only. No Demo lab, reset demo, replay welcome or scenario controls. |
| Linked devices | Opens from Settings with Back. Shows not-connected status; device binding/rename/revocation/recovery unavailable; no fictional devices. |
| Help & about | Opens from Settings with Back. Setup status, other authenticator compatibility (Google Authenticator, Microsoft Authenticator and other TOTP-compatible apps remain valid), availability statement and link to official GYAuth website only. No download/store link in app. |
| Privacy sheet | States preview does not connect accounts, collect analytics or transmit account data; only interface preferences stored on device; production privacy terms will be published before any authentication service is enabled. |
| Licenses sheet | Points to THIRD_PARTY_NOTICES.md and LICENSE in public repo. |

## Removed from the formal interface

- Retired demo pages and fixtures: Accounts samples (Alder/Northstar/Orbit/Lumen), Requests, Activity events, Devices (Cobalt Pixel etc.), Welcome “Start demo”, Demo lab scenarios, offline simulation, replay/reset demo, Help demo downloads.
- Retired Scan to Sign In simulated permission/scanner/sample-QR/approval flow and `scanDemo` data.
- Old demo reducer/auth actions are no-op; old `gyauth-pulse-demo-state-v1` storage is ignored; only new preview preference key is read/written.

## Accessibility & responsive contract

Visible buttons/links/inputs carry accessible names; theme/language/motion/text-size update `documentElement` dataset and persist. Layout is tested at 320/360/390/1024 px, dark theme, Chinese/Malay large text. Full evidence: [TEST-REPORT.md](TEST-REPORT.md).
