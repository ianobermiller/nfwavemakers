import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

// Exercise the worker emitted into the deployable site, including its redirects.
const source = readFileSync(new URL('../_site/_worker.js', import.meta.url), 'utf8');
const { default: worker } = await import(
  `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`
);
const html = '<!doctype html><div id="root"></div>';

function assets(response) {
  return { ASSETS: { fetch: async () => response } };
}

test('a missing chunk cannot become a cacheable HTML success', async () => {
  const response = await worker.fetch(
    new Request('https://nfwavemakers.com/assets/removed-build.js'),
    assets(
      new Response(html, {
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'public, max-age=14400',
        },
      }),
    ),
  );
  assert.equal(response.status, 404);
  assert.equal(response.headers.get('Cache-Control'), 'no-store');
  assert.match(response.headers.get('Content-Type'), /^text\/plain/);
  assert.equal(await response.text(), 'Not found');
});

test('HTML at every client route is uncached, including the SPA fallback', async () => {
  for (const path of ['/', '/index.html', '/dashboard', '/ballots', '/lessons/2026/1']) {
    const response = await worker.fetch(
      new Request(`https://nfwavemakers.com${path}`),
      assets(
        new Response(html, {
          headers: {
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'public, max-age=14400',
          },
        }),
      ),
    );
    assert.equal(response.status, 200, path);
    assert.equal(response.headers.get('Cache-Control'), 'no-store', path);
    assert.equal(await response.text(), html, path);
  }
});

test('existing JavaScript keeps its content and caching headers', async () => {
  const response = await worker.fetch(
    new Request('https://nfwavemakers.com/assets/current-build.js'),
    assets(
      new Response('export const loaded = true;', {
        headers: {
          'Content-Type': 'application/javascript',
          'Cache-Control': 'public, max-age=14400',
        },
      }),
    ),
  );
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('Content-Type'), 'application/javascript');
  assert.equal(response.headers.get('Cache-Control'), 'public, max-age=14400');
  assert.equal(await response.text(), 'export const loaded = true;');
});

test('asset errors are not cached', async () => {
  const response = await worker.fetch(
    new Request('https://nfwavemakers.com/assets/removed-build.css'),
    assets(new Response('Not found', { status: 404 })),
  );
  assert.equal(response.status, 404);
  assert.equal(response.headers.get('Cache-Control'), 'no-store');
});

test('legacy host redirects preserve the path and query', async () => {
  for (const host of ['www.nfwavemakers.com', 'ballots.nfwavemakers.com']) {
    const response = await worker.fetch(new Request(`https://${host}/dashboard?from=old`), {});
    assert.equal(response.status, 301);
    assert.equal(response.headers.get('Location'), 'https://nfwavemakers.com/dashboard?from=old');
  }
});
