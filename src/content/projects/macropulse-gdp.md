---
title: "macropulse-gdp"
summary: "global economic growth explorer and walk-forward temporal ml platform across 214 economies (2001-2024), with <0.1 ms browser random forest inference and saabas attributions."
year: 2026
order: 4
stack:
  - python
  - typescript
  - scikit-learn
  - cloudflare workers
liveUrl: "https://gdp.tegarwk.dev/"
repoUrl: "https://github.com/tgr-wjya/macropulse-gdp"
metrics:
  - label: "panel coverage"
    value: "4,953 rows · 214 economies (wdi 2001-2024)"
  - label: "normal-regime lift"
    value: "robust r2 0.181 vs 0.017 legacy (mae 2.369 pp)"
  - label: "browser inference"
    value: "80 trees (288 kb) · 8.51e-08 diff vs sklearn"
  - label: "static bundle"
    value: "1.2 mb dist · equal earth svg map, zero tile server"
---

## why it exists

the original coursework version (`pyspark-gdp-dashboard`) ran pyspark and streamlit on 4,524 rows, omitted autoregressive gdp lags, imputed medians across all years before splitting, and evaluated solely on the 2019-2022 covid shock window — producing negative r2 (`-0.08` to `-0.31`) across every model.

rebuilding it into macropulse gdp fixed the temporal leakage and econometrics first, then moved serving to a zero-cold-start static app on cloudflare workers (`gdp.tegarwk.dev`).

## architecture

an offline python pipeline fetches and validates the canonical world bank wdi (2000-2024) panel, builds strictly causal `t-1` autoregressive and macro lag features, runs expanding-window walk-forward cross-validation with fold-local median imputation, and exports three compact json payloads (`800 kb` total).

the frontend renders an area-preserving natural earth 110m equal earth world choropleth (zero external tile dependencies) alongside a pure-typescript 80-tree random forest evaluator (`<0.1 ms`) with exact saabas tree-path attributions (`base_value + sum(attributions) === prediction`), verified against `scikit-learn` across 60 fixtures in ci alongside lighthouse audits.

## key findings

adding causal gdp momentum, 3-year trend, volatility, and growth acceleration lifted normal-regime robust r2 more than 10x over the legacy 7-macro model (`0.181` vs `0.017`) and beat naive persistence (`-0.146`) and 3-year trend (`-0.326`) baselines. separating the 2020-2021 covid shock fold (`mae 7.273 pp` across all lagged models) makes structural-break limits explicit rather than hiding them in a single aggregate score.
