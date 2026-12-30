---
title: "edutransit-gis"
summary: "webgis and spatial ml platform mapping transit access for 266 jabodetabek campuses, with <0.1 ms random forest inference in typescript."
year: 2026
order: 1
stack:
  - python
  - typescript
  - maplibre gl
  - cloudflare workers
liveUrl: "https://edutransit.tegarwk.dev/"
repoUrl: "https://github.com/tgr-wjya/edutransit-gis"
metrics:
  - label: "campuses mapped"
    value: "266 (138 transit-isolated, 51.9%)"
  - label: "spatial payload"
    value: "94 mb raw -> 1.8 mb geojson"
  - label: "browser inference"
    value: "<0.1 ms (1.11e-16 diff vs sklearn)"
  - label: "spatial cv accuracy"
    value: "83.6% baseline vs 78.6% (+2 transit)"
---

## why it exists

the first version of this project (`GIS-EduTransit`) was a streamlit app shipping raw shapefiles and running scikit-learn on the server. it worked for a class demo, but cold starts were slow, mobile rendering was clunky, and visitors had to wait just to pan the map.

rebuilding it meant splitting the heavy geospatial math from the serving layer completely so anyone can open the map and test what-if scenarios instantaneously with zero backend.

## architecture

an offline python pipeline handles all metric geometry in UTM48S, simplifies polygons with douglas-peucker, runs spatial cross-validation, and exports six compact web geojson layers (`1.8 mb` total, down from `94 mb` raw shapefiles).

the frontend is a static vite + react + maplibre gl js app served via cloudflare workers static assets (`3.2 mb` output, zero cold starts). instead of calling an api for suitability predictions, the trained 100-tree random forest is serialized to a `0.25 mb` json artifact and evaluated directly in pure typescript alongside saabas tree-path attributions. ci asserts exact probability parity against scikit-learn across all 299 sub-districts (`1.11e-16` max diff).

## key findings

across 266 higher-education institutions in greater jakarta and karawang, `138` campuses (`51.9%`) sit more than 1,000 m from rail and more than 500 m from transjakarta brt corridors, representing `1,126,456` students (`49.0%` of tracked enrollment).

grouping cross-validation folds by municipality (`GroupKFold`) prevented spatial autocorrelation leakage between neighboring sub-districts. adding raw rail and brt distances actually dropped spatial cv accuracy across every model tested (random forest dropped from `83.6%` to `78.6%`) because brt coverage is heavily concentrated inside dki jakarta and shifts outside outer regencies, justifying the simpler 5-feature spatial baseline.
