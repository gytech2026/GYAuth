# GYAuth Pulse — Page Inventory & Interaction Guide

> All screens are explicitly marked **Demo**. The whole app is local-only; no button sends a request to GYAuth or any server.

## Navigation map

```
Splash → Welcome (first launch / Replay welcome)
           ├─ View setup guide → Help & About → Back to welcome
           └─ Start demo → App shell
App shell: sticky topbar (brand, Demo pill, simulated notifications bell)
           ├─ Authenticator (default tab)
           │    ├─ Add demo account sheet (Scan demo QR / Enter demo details)
           │    ├─ Account actions sheet → Rename sheet / Remove confirm sheet
           │    └─ Search / sort / favorite / copy feedback / empty / no-results
           ├─ Requests
           │    ├─ Pending tab / Processed tab / empty state
           │    └─ Request detail → Approve confirm / Deny + reason sheet
           │                        └─ Outcome (approved / denied / expired)
           ├─ Activity
           │    ├─ All / Approved / Denied / Expired filters
           │    └─ Activity detail sheet
           └─ Settings
                ├─ Theme / language / reduce motion / text size
                ├─ Notification demo switches
                ├─ Linked devices → Devices page → Device detail + rename/remove
                ├─ Help & About → Setup / Other apps / Switch phones / Lost device / Can't verify / About
                ├─ Privacy sheet / Open-source licenses sheet
                └─ Demo lab → state simulator / offline / reset confirm / replay welcome
Notifications bell → simulated notification inbox → click item → Requests detail
```

Devices sits inside Settings (with a clear entry row and count) to keep the primary bottom navigation to four items: **Authenticator, Requests, Activity, Settings**. The Settings tab stays highlighted while Devices or Help is open, and every subview has a Back button.

---

## Screen-by-screen

### 1. Splash & Welcome / onboarding

| Item | Implementation |
|---|---|
| Brand splash | Deep-sea animated orb/rings with original icon, product name, descriptor and a persistent Demo pill; motion is reduced under `prefers-reduced-motion` or the in-app Reduce motion preference |
| First launch | Shown once until "Start demo"; persisted in demo state (`onboarded: true`). Subsequent launches skip straight to Authenticator |
| Purpose intro | Headline "Your identity, in your hand.", short subtitle, three feature rows: approve with context, clear codes, activity |
| Clear demo boundary | "A working demo — not a live authenticator." and explicit local-only fictional data notice; `Demo` badges on every screen |
| Start demo | Sets `onboarded` and enters Authenticator |
| View setup guide | Opens the full Help & About experience before onboarding; "Back to welcome" returns |
| Language | English / 简体中文 / Bahasa Melayu; changes the entire welcome copy immediately |
| Official vs third-party | "Official recommendation" badge; "Prefer another TOTP app?" panel names Google Authenticator, Microsoft Authenticator and other compatible TOTP apps; link to compare in Help |
| No upfront permissions | No camera/notification/geolocation calls; an instrumented E2E test confirms zero permission API calls through onboarding |

### 2. Authenticator (home)

**Seeded demo accounts (4):**

| Service (fictional) | Account label | Demo email | Favorite |
|---|---|---|---|
| Alder Workspace | Work account | demo@alder.example | Yes |
| Northstar Mail | Personal inbox | personal@northstar.example | No |
| Orbit Cloud | Side project | studio@orbit.example | Yes |
| Lumen Notes | Studio notes | notes@lumen.example | No |

A fifth built-in sample, **Harbor Design** (`hello@harbor.example`), is initially absent so the Add flow can be demonstrated; deleting any added sample allows re-adding it.

| Feature | Behaviour |
|---|---|
| Demo code | Large monospace six digits grouped `000 000`; deterministic from public id + 30-second local clock window; updates live; explicitly labelled Demo code / never used to sign in |
| Countdown ring | SVG ring + seconds label; turns urgent colour at ≤5 s; transition slows smoothly; screen-reader friendly text also says "Refreshes in Ns" |
| Copy | Clipboard API with fallback; shows "Copied" temporarily and a toast "Demo code copied for {service}"; records recent use; if copy is unavailable the toast exposes the demo code text instead of faking success |
| Search | Search by service, label or email; live count; clear button; distinct "No matches" state with Clear search |
| Favorites | Star button per card with `aria-pressed`; persists; favorite cards get a subtle edge accent |
| Sort | Favorites first (default) / Name A–Z / Recently used; accessible select |
| Add account | Opens bottom sheet with two tabs: **Scan demo QR** (simulated viewfinder, camera explicitly off, choose built-in sample to simulate scan) and **Enter demo details** (select one fixed built-in sample, read-only fake key). No free-form secret or real account data is accepted |
| Duplicate add | Already-added built-in samples are disabled and explained; reducer also ignores duplicates/unknown ids |
| Rename | Account actions → Rename sheet; label trim/normalise; 1–36 chars; inline validation; demo account title unchanged, label/account context updates |
| Remove | Account actions → Remove → confirmation sheet explains it only removes local demo data; cancel/confirm |
| Empty state | When no demo accounts remain → "No demo accounts yet" with Add a sample account |
| No-results state | Search yields nothing → "No matches" + Clear search |
| Offline | Bundled data; offline banner if actual browser offline or Offline preview enabled; built PWA reloads offline through service worker |

### 3. Add demo account sheet

- **Scan demo QR:** viewfinder corners, animated line (disabled under reduced motion), selected sample preview; each sample row has "Simulate scanning {service}". Existing samples are disabled. Camera note: "Camera access is off. Choose a built-in sample to simulate a scan." Nothing calls `getUserMedia`.
- **Enter demo details:** built-in sample selector; preview of service/email; read-only demo key field (fixed `DEMO-…` placeholder); note it is not a TOTP secret; "Add this built-in sample" button; duplicate error state.
- Closing via X, Close label, backdrop or Escape restores focus to the trigger.

### 4. Requests (sign-in approvals)

**Fixture data (all fictional):**

| Request | Service / account | Device · browser · approximate location | State |
|---|---|---|---|
| `req-alder` | Alder Workspace / Work account | Windows desktop · Chrome 132 on Windows 11 · Kuala Lumpur, Malaysia | Pending; number match **47**; expires ~8 min after first launch |
| `req-northstar` | Northstar Mail / Personal inbox | iPhone 15 · Safari on iOS 18 · Penang, Malaysia | Pending; number match **82**; ≈6 min |
| `req-harbor-done` | Harbor Design / Design studio | MacBook Air · Safari on macOS · Kuala Lumpur | Processed · Approved |
| `req-orbit-done` | Orbit Cloud / Side project | Unknown Linux desktop · Firefox · Singapore | Processed · Denied (unrecognised device) |
| `req-lumen-done` | Lumen Notes / Studio notes | Windows desktop · Edge · Johor Bahru | Processed · Expired |

**Views and interactions**

- **Pending tab:** pending count, cards with service badge, account, waiting badge, device, approximate location, expiry, View details. When none pending → "You're all caught up" empty state. Expired overdue requests are reconciled by a local `TICK` reducer on a 5-second interval.
- **Processed tab:** approved/denied/expired requests sorted by resolution time; status badge + relative resolved time; empty state if no processed items.
- **Request detail:** back button; service hero; account; status; **Number matching** panel with large two-digit code and explicit instruction to approve only if the number matches the screen where signing in; expiry chip; full details (application, account, device, browser/platform, approximate location, requested time); note that it is a demo.
- **Approve:** opens confirmation sheet explicitly saying no real login session will be approved; confirm records approved locally, writes one activity event, moves request to Processed; duplicate approve/deny/expire is guarded by reducer (`status !== 'pending'` no-op) and the action buttons disappear.
- **Deny:** opens confirmation sheet with "Denying is always safe…" plus required radio group: *I didn't try to sign in / I don't recognise this device / Something looks wrong*. Confirm records denied + reason + one activity event. Denied outcome displays a clear **"Good call — request denied"** explanation, the selected reason, and a real **Account security settings** link to `https://gyauth.great-site.net/account/security` opening in a new tab (`rel="noopener noreferrer"`) plus note that this demo never changes the real account.
- **Expired:** each pending detail has a clearly marked demo-only "Let this request expire (demo)" action; it resolves as expired, records activity, disables further actions and shows an explanation that nothing was approved. Overdue pending requests expire via `TICK` as well.
- **Processed outcome:** approved / denied / expired cards replace the action area with appropriate title and explanation; processed details never re-enable decision buttons.
- **Simulated notifications:** topbar bell with unread count opens a sheet listing pending requests and recent processed statuses. Each item is a button; selecting it closes the sheet and opens the corresponding request detail. No push permission is requested; sheet subtitle states "Nothing is pushed to your phone."
- **Refresh demo requests:** visible refresh icon spins briefly in a local loading simulation.

### 5. Activity

- Grouped by local calendar date with headings **Today / Yesterday / earlier date** (locale-aware).
- Rows show outcome icon, fictional service, account label, device, status badge and date/time.
- Filter chips: **All / Approved / Denied / Expired** with `aria-pressed`; no matching rows gives a distinct "No matching records" state with **Clear filter**.
- Tapping a row opens the accessible Activity details sheet: outcome, application, account, device, approximate location, local time; denial reason when present; persistent Demo activity disclaimer (not a GYAuth security log).
- Seed activities: one approved today, one denied + one expired yesterday, one approved earlier. New approvals/denials/expiries in Requests prepend a matching Activity row and increment counts.
- Demo lab provides true **loading** (skeletons), **load error** (with Try again → normal) and **empty** states.

### 6. Linked devices (inside Settings)

- **Fixture devices:** Cobalt Pixel 9 (Android 16, current demo device), Harbor iPad Air (iPadOS 18, last active 2 hours ago), Slate Galaxy Tab (Android 15, last active yesterday). All names are fictional.
- List rows show distinct phone/tablet icon, platform, last-active relative time, current-device pill for the current device.
- Device detail: large device icon, name, platform, current badge/note, details (platform, last active, added, demo device ID), Rename + Remove actions.
- Rename sheet validates 1–40 chars; toast confirmation; updates list/detail.
- Remove confirmation sheet explains local-only effect; confirming removes non-current device and returns to list with toast. Current device's Remove button is disabled with an explanation; reducer refuses to remove it.
- Help tiles: **Getting a new phone** and **Lost or stolen device?** open the relevant Help topic and return to Devices on Back. No real device association is read or modified.

### 7. Settings

| Section | Controls and actual behaviour |
|---|---|
| Appearance | Theme segmented control: System / Light / Dark → sets `html[data-theme]`; System reacts to `prefers-color-scheme`; Language selector (English / 简体中文 / Bahasa Melayu) updates every screen immediately and sets `html[lang]` |
| Accessibility | Reduce motion switch → sets `html[data-reduce-motion]` disabling pulse/orbit/scan/transition animations; Text size Default/Large → scales root typography via `html[data-text-size]`; system/browser font scaling remains respected through relative units |
| Notifications (demo) | Sign-in requests / Request results / Security activity switches; saved locally with toast; explicit note that no system notification permission is requested |
| Linked devices | Opens Devices page, count shown |
| Help & About | Opens Help page |
| Privacy in this demo | Sheet explains localStorage-only fictional data, no camera/notification collection, clearing site data removes demo |
| Open-source licenses | Sheet lists React/React DOM/Vite and points to `THIRD_PARTY_NOTICES.md` |
| Version / build | `1.0.0-demo.2`, Demo pill, "Demo build · local-only" |
| Demo lab | Data state: Normal / Empty / Loading / Load error (applies to Requests & Activity); Offline preview switch; Reset demo data (confirmation → restore fixtures); Replay welcome screen |
| Reset | Confirmation sheet explains scope; confirms reset all demo accounts/requests/activity/devices/preferences; stays inside app and shows toast |

### 8. Help & About

Topics in horizontally scrollable accessible tabs (with `aria-current="page"`):

1. **Setup guide** — five numbered visual steps: open GYAuth account → choose authenticator → scan QR (explains demo never opens camera) → enter six-digit code → store recovery codes safely. Includes demo notice.
2. **Other apps** — explains GYAuth Pulse is recommended but not required; cards for Google Authenticator, Microsoft Authenticator and other compatible TOTP apps (6-digit, 30-second, time-based); each marked Demo only.
3. **Switching phones** — guidance to keep another sign-in method/recovery code and enrol on new phone; demo tip to reset sample devices.
4. **Lost device** — guidance to review account security/sessions from trusted device, contact GYAuth administrator; never share setup key/code; demo tip that device removal edits local sample data only.
5. **Can't verify** — automatic date/time check, 30-second refresh, recovery code/administrator guidance.
6. **About** — official description, **Official app availability: not yet available for public download; coming soon** (no download link/store buttons), official website link `https://gyauth.great-site.net` (opened new tab, `rel="noopener noreferrer"`), support channel worded as "Your GYAuth administrator — no public support email is listed in the repository." (no invented email/phone), version and Demo build type.

---

## Scan to Sign In (demo)

Entry: a distinct dark deep-sea CTA on the **Authenticator** home, separate from Add account. It never opens a real camera and never requests a browser permission; the scanner and OS settings are explicitly simulated.

1. **First-use permission explanation** — describes camera purpose and states nothing is recorded/uploaded; choices Continue to demo scanner, Don't allow, Not now.
2. **Denied** — explains camera access is off, offers **Back** and **Open settings**.
3. **Simulated Settings** — labelled camera permission row and Allow camera for demo → scanner; never touches real OS settings.
4. **Scanner** — simulated viewfinder plus four built-in sample QR buttons: Valid sign-in code, Expired code, Invalid code, Already used code.
5. **Confirm sign-in** — separate from TOTP add/TOTP request detail. Shows target service, account label/email, browser, device, approximate location, requested time. Scanning alone never approves; only explicit **Approve sign in** or **Reject** records a result.
6. **Results** — approved/rejected copy says no real login was performed; invalid/expired/already-used results offer Scan another code. Approved/rejected action adds one Activity event for Alder Workspace · Work account · MacBook Air · Kuala Lumpur, Malaysia. A second scan of the valid sample after a decision reports Already handled and never duplicates the Activity entry.
7. **Activity** — approved scan appears under Approved; rejected scan appears under Denied with unrecognized-device reason; View activity is available from result screen.

All samples are fictional. No QR payload is generated, parsed, validated or sent to GYAuth; production Scan to Sign In remains a release gate.
