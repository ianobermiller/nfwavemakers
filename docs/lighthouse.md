# Lighthouse measurements

Audited the public homepage using Lighthouse 13.9.1 and headless Chrome on December 24, 2026. Local results use the production Vite build served at `http://127.0.0.1:4178/`, with default mobile simulated throttling and a fresh browser profile per audit.

| Category | Local mobile before | Local mobile after | Local desktop after |
| --- | ---: | ---: | ---: |
| Performance | 100 | 100 | 100 |
| Accessibility | 90 | 100 | 100 |
| Best Practices | 100 | 100 | 100 |
| SEO | 83 | 100 | 100 |

These are laboratory measurements, not field Core Web Vitals or a guarantee of deployed scores. Re-audit the live site after deployment: its injected Cloudflare analytics and network conditions differ from local preview. The initial live mobile audit scored 68/90/100/83, with 3,450 ms total blocking time. A repeat live audit scored 100/90/100/83 with zero blocking time. The performance slowdown was not reproducible; the local fixes establish accessibility and SEO gains, with performance retained at 100.

## Changes

- Darker public call-to-action backgrounds make white button text readable, including hover states.
- Brighter footer copy and persistently underlined links address contrast and link identification failures.
- A static meta description summarizes the club for search results.
- A real `public/robots.txt` replaces the invalid app HTML returned by the SPA fallback.
- Explicit logo dimensions reserve the image aspect ratio before loading.

## Reproduce

```sh
npm run build
npx vite preview --host 127.0.0.1 --port 4178
# In another terminal:
npx --yes lighthouse@13.9.1 http://127.0.0.1:4178/ \
  --chrome-flags="--headless --no-sandbox" \
  --only-categories=performance,accessibility,best-practices,seo \
  --output=json --output=html --output-path=/tmp/lighthouse-mobile
# Add --preset=desktop for a desktop measurement.
```

Keep builds and tests idle while measuring. Compare repeated runs under the same conditions; use production builds rather than the development server.
