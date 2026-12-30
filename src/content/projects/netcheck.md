---
title: "netcheck"
summary: "zero-js domain safety & connection inspector on cloudflare workers — checks https, dangling subdomain takeovers, email spoofing (spf/dmarc), browser headers, and dnssec in plain english."
year: 2026
order: 5
stack:
  - typescript
  - hono
  - cloudflare workers
  - dns-over-https
liveUrl: "https://net.tegarwk.dev/"
repoUrl: "https://github.com/tgr-wjya/netcheck"
metrics:
  - label: "client js"
    value: "0 bytes (csp default-src 'none')"
  - label: "check latency"
    value: "~35–140 ms edge doh + http probe"
  - label: "checks covered"
    value: "https/hsts · takeover · spf/dmarc · headers · dnssec"
  - label: "abuse guard"
    value: "ssrf ip blocklist + 20 req/min cf rate limiter"
---

## why it exists

after catching a live dangling-ip subdomain takeover on an old server record under my own domain, i wanted a single calm page where anyone can type a domain and immediately see whether https, dns, email spoofing protection, and cloud pointers are actually safe — without ad clutter or dense security jargon.

## architecture

a single hono worker on cloudflare workers (`146.6 kib` gzipped) renders both the ssr html interface (`/`, `/?domain=...`) and structured json endpoints (`/api/check`, `/api/me`, `/api/health`).

the ui ships zero client-side javascript: forms submit directly to the worker, example links are plain anchors, and raw dns records and response headers live inside native `<details>` disclosures. visitor ip, location, asn, edge pop, and tls metadata come straight from cloudflare's `request.cf`.

## security & tradeoffs

accepting arbitrary user-supplied hostnames from an edge worker requires strict ssrf controls. inputs are normalized and rejected if they contain raw ips, `localhost`, or private/reserved tlds. dns lookups run first over cloudflare doh (`do=true` for dnssec `AD` validation), and any domain resolving to loopback, rfc1918 private, link-local (`169.254.0.0/16`), or cgnat (`100.64.0.0/10`) ranges is blocked before an http probe is sent.

http probes use `redirect: "manual"`, short timeouts, and a bounded `4 kib` body peek only when a `CNAME` matches a known cloud takeover provider (github pages, heroku, s3, azure, netlify, vercel, shopify, fastly, fly.io). per-ip cloudflare rate limiting (`20 checks / 60s`) prevents abuse as a scanning proxy.
