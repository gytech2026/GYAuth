# Security Policy

## Supported status

This repository is a development/demo snapshot. **No production authentication release is currently supported or certified.**

## Do not open public issues for vulnerabilities

If you find a suspected vulnerability, contact the repository owner privately through GitHub's security advisory feature for `gytech2026/GYAuth`. Do not include credentials, real TOTP secrets, recovery codes, private keys or personal data in any report.

## Secret handling

- Never commit `.env`, private keys, signing material, recovery codes, real user data or production logs.
- The demo uses fictional sample data only, stored locally in the browser.
- Production authentication requires architecture review and independent security testing before rollout; see `docs/gyauth-authentication-app/RELEASE-READINESS.md`.
