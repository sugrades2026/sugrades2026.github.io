# Security Policy

## Scope & Privacy Model
`su.grades` is a 100% client-side static web application with **no backend database, no user accounts, and no analytics/tracking scripts**.

- Course scores, GPA rows, graduation averages, personal countdowns, credit goals, and selected final exams stay in your browser (`localStorage` / `IndexedDB`).
- Syllabus PDFs are parsed entirely inside your browser via a local `pdf.js` bundle (`enableScripting: false`, `isEvalSupported: false`, `enableXfa: false`, `useWasm: false`).
- GPA scenario share links encode their payload inside the URL fragment (`#/gpa?share=...`) so course/grade data is never transmitted to web servers or CDN access logs.

## Security Hardening Checklist
- **Content Security Policy (CSP):** Strict `script-src` SHA-256 hashes (verified in CI via `python3 refresh-csp.py --check`), `object-src 'none'`, `base-uri 'none'`, `frame-src 'none'`, and **no** `style-src 'unsafe-inline'`.
- **Clickjacking & HTTP Headers:** GitHub Pages alone does not allow custom HTTP response headers (`X-Frame-Options`, `frame-ancestors`, `HSTS`). To enforce full HTTP headers, front the site with Cloudflare (free tier) or Cloudflare Pages using the included `_headers` file (automatically synced by `refresh-csp.py`).
- **Issue Reporting Form (FormSubmit):** Replace the raw email address in `index.html` (`action="https://formsubmit.co/..."`) with FormSubmit’s obfuscated random activation hash (`https://formsubmit.co/<your-hash>`) once activated via FormSubmit email confirmation to prevent bot harvesting.
- **Vendored Dependencies:** All third-party JS bundles are pinned locally and integrity-tracked in `vendor-manifest.json`.

## Reporting a Vulnerability
If you discover a security or privacy issue, please report it responsibly via GitHub Security Advisories (preferred) or by contacting the maintainer at `sugrades2026@gmail.com`. Please avoid sharing sensitive personal or student data in reports.
