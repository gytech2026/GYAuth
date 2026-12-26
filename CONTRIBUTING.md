# Contributing to GYAuth

Thanks for helping improve the GYAuth Authentication App (GYAuth Pulse). This public repository is the official app download and documentation home; the GYAuth website source is private.

## Ground rules

- **Never commit secrets or real user data.** No `.env`, private keys, OIDC keys, recovery codes, production logs, databases, signing keystores or real TOTP secrets.
- Treat `mobile/gyauth-pulse` as a clearly labelled **Demo** until production authentication architecture and security reviews are completed.
- Never invent download links, support contacts, store listings, test results or completed review claims.
- Use the built-in fictional sample services/accounts for demo changes and tests.

## Local checks

```powershell
cd mobile/gyauth-pulse
npm ci
npm test
npm run test:e2e
npm run test:responsive
npm run build
```

Document environment-specific results rather than hiding them.

## Pull requests

1. Open a focused branch/PR using the template.
2. Describe user-visible behaviour, files changed, tests run and actual results.
3. Include screenshots for UI changes; check 360 px, dark theme and large text where relevant.
4. For security-sensitive changes (authentication, QR login, device keys, recovery, OTP storage, policy enforcement), **do not self-approve**. Escalate to an experienced authentication owner and independent review before any production use.
5. Sign-off requires passing checks and resolving review comments. Maintainers may decline production-deployment requests that lack the release gates.

## Reporting security issues

Use GitHub's private security advisory channel as described in [SECURITY.md](SECURITY.md). Do not open a public issue with exploit details or credentials.
