#!/usr/bin/env python3
"""Refresh or verify the inline-script CSP hashes in su.grades index.html and _headers.

Usage:
  python3 refresh-csp.py          # Recompute and update index.html & _headers in place
  python3 refresh-csp.py --check  # Verify CSP matches current inline scripts (CI)
"""
from pathlib import Path
import base64
import hashlib
import re
import sys

CSP_COMMENT = '<!-- CSP hashes: regenerate with refresh-csp.py when inline scripts change. -->'
CSP_META_RE = re.compile(
    re.escape(CSP_COMMENT) + r'<meta http-equiv="Content-Security-Policy" content="[^"]*">'
)
HEADERS_CSP_RE = re.compile(r'^(\s*Content-Security-Policy:\s*).*$', re.M)
SCRIPT_RE = re.compile(r'<script\b([^>]*)>([\s\S]*?)</script\s*>', re.I)
INLINE_STYLE_TAG_RE = re.compile(r'<style\b', re.I)


def build_csp_policies(html: str) -> tuple[str, str, list[str]]:
    scripts = SCRIPT_RE.findall(html)
    hashes: list[str] = []
    for attrs, code in scripts:
        if re.search(r'\bsrc\s*=', attrs, re.I):
            continue
        # Non-executable JSON-LD blocks do not need script-src hashes.
        if re.search(r'\btype\s*=\s*["\']?application/ld\+json\b', attrs, re.I):
            continue
        if not code.strip():
            continue
        digest = base64.b64encode(hashlib.sha256(code.encode('utf-8')).digest()).decode('ascii')
        hashes.append(f"'sha256-{digest}'")

    if len(hashes) != 3:
        raise SystemExit(f'Unexpected executable inline script count: {len(hashes)} (expected 3)')

    if INLINE_STYLE_TAG_RE.search(html):
        raise SystemExit('Found inline <style> tag in index.html; move styles to external CSS.')

    base_directives = [
        "default-src 'self'",
        "base-uri 'none'",
        "object-src 'none'",
        "frame-src 'none'",
        "script-src 'self' " + ' '.join(hashes),
        "style-src 'self' https://fonts.googleapis.com",
        "font-src 'self' https://fonts.gstatic.com",
        "img-src 'self' data: blob:",
        "connect-src 'self'",
        "worker-src 'self' blob:",
        "form-action 'self' https://formsubmit.co",
    ]
    meta_policy = '; '.join(base_directives)
    http_policy = '; '.join(base_directives[:4] + ["frame-ancestors 'none'"] + base_directives[4:])
    return meta_policy, http_policy, hashes


def main() -> int:
    check_only = '--check' in sys.argv[1:]
    root = Path(__file__).resolve().parent
    index_path = root / 'index.html'
    headers_path = root / '_headers'

    original = index_path.read_text(encoding='utf-8')
    stripped = CSP_META_RE.sub('', original)
    meta_policy, http_policy, hashes = build_csp_policies(stripped)

    marker = '<meta name="google-site-verification"'
    if marker not in stripped:
        raise SystemExit(f'Missing expected marker in index.html: {marker}')

    meta = f'{CSP_COMMENT}<meta http-equiv="Content-Security-Policy" content="{meta_policy}">'
    updated = stripped.replace(marker, meta + marker, 1)
    if '<meta name="referrer"' not in updated:
        updated = updated.replace(
            meta,
            meta + '<meta name="referrer" content="strict-origin-when-cross-origin">',
            1,
        )

    headers_original = headers_path.read_text(encoding='utf-8') if headers_path.exists() else None
    headers_updated = (
        HEADERS_CSP_RE.sub(lambda m: m.group(1) + http_policy, headers_original, count=1)
        if headers_original is not None
        else None
    )

    if check_only:
        stale = []
        if original != updated:
            stale.append('index.html')
        if headers_original is not None and headers_original != headers_updated:
            stale.append('_headers')
        if stale:
            print(f'CSP mismatch in {", ".join(stale)}. Run `python3 refresh-csp.py` to update.', file=sys.stderr)
            return 1
        print(f'CSP check passed ({len(hashes)} executable inline script hashes, zero unsafe-inline styles).')
        return 0

    index_path.write_text(updated, encoding='utf-8')
    if headers_updated is not None:
        headers_path.write_text(headers_updated, encoding='utf-8')
    print(f'Updated CSP in index.html & _headers ({len(hashes)} inline script hashes, strict style-src).')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
