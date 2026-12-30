---
title: "url-shortener"
summary: "hardened edge url shortener, zero-js anti-phishing interstitial, privacy-safe analytics, and chaotic evil lengthener on cloudflare workers, hono, and d1."
year: 2026
order: 3
stack:
  - typescript
  - hono
  - cloudflare workers
  - d1
liveUrl: "https://s.tegarwk.dev/"
repoUrl: "https://github.com/tgr-wjya/url-shortener"
metrics:
  - label: "bundle size"
    value: "63.4 kib gzipped (single worker + ssr)"
  - label: "interstitial csp"
    value: "default-src 'none' (zero js, stored-xss immune)"
  - label: "auth & rate limit"
    value: "sha-256 timingsafeequal + cf-connecting-ip"
  - label: "analytics"
    value: "non-blocking waitUntil() d1 writes (zero raw ip)"
---

## why it exists

a generic crud url shortener is easy to build and even easier to abuse as an open redirector for phishing or spam. rebuilding my earlier bun + redis prototype onto cloudflare workers and d1 was an exercise in making a live, public-facing backend service genuinely safe to run on my own domain (`s.tegarwk.dev`).

## architecture

a single hono + `@hono/zod-openapi` worker serves both the generated openapi 3.1 api (`/openapi.json`, scalar `/docs`) and minimal dark ssr pages (`/`, `/evil/:code`, `/:code`) with zero spa build overhead.

link creation and management require `X-API-Key` verified via sha-256 + `crypto.subtle.timingSafeEqual` so strangers can never mint redirects under `s.tegarwk.dev`. public visitors can still test curated demo links and a read-only url security validator + evil lengthener preview without writing to d1.

## security & tradeoffs

the anti-phishing confirmation page renders parsed `scheme`, `host`, and `path` via server-escaped html under a zero-script csp (`default-src 'none'`) with explicit proceed and cancel links — no forced countdown auto-redirects and no inline `<script>` interpolation of untrusted urls.

url validation blocks non-http(s) schemes, embedded credentials, localhost/private/link-local/cgnat ipv4 and ipv6 (including hex and decimal ip forms), self-redirect loops, reserved slugs, and high-abuse tlds, while warning on punycode (`xn--`) lookalike domains. click counts and coarse analytics (`country`, `referer_host`, `device_class`, no raw ips) run inside `ctx.executionCtx.waitUntil(...)` so redirects stay fast.
