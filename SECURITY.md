# Security Policy

## Supported deployment
Use HTTPS hosting such as GitHub Pages. Do not deploy the app over plain HTTP for public use.

## Secrets
- Only an Audius public API key may be stored in browser settings.
- Never put an Audius bearer token, API secret, private signing key, or personal credential in frontend code, repository files, screenshots, or issue reports.
- If a secret is exposed, revoke it with its provider immediately.

## Local data
Imported audio and preferences are stored in the browser on the current device. Anyone with access to the same unlocked browser profile may be able to access that data. Clearing site data may permanently remove local music.

## Reporting
Please report reproducible security issues privately to the repository owner rather than posting credentials or exploit details publicly.
