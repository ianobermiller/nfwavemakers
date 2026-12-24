import { cpSync, createReadStream, existsSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import stylex from '@stylexjs/unplugin';
import react from '@vitejs/plugin-react';
import type { Connect, Plugin } from 'vite';
import { defineConfig } from 'vite';
import { CSS_TARGETS, downlevelCss } from './scripts/downlevel-css';
import { Features } from 'lightningcss';

const root = fileURLToPath(new URL('.', import.meta.url));
const imagesDir = resolve(root, 'images');

const imageTypes: Record<string, string> = {
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
};

const worker = `export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (
      url.hostname === "www.nfwavemakers.com" ||
      url.hostname === "ballots.nfwavemakers.com"
    ) {
      url.hostname = "nfwavemakers.com";
      return Response.redirect(url.toString(), 301);
    }
    const response = await env.ASSETS.fetch(request);
    const isHtml = response.headers.get("Content-Type")?.split(";")[0].trim() === "text/html";
    // Pages falls back to index.html for missing files, including old chunks.
    // Never let that HTML become a successful, cacheable module response.
    if (url.pathname.startsWith("/assets/") && isHtml) {
      return new Response(request.method === "HEAD" ? null : "Not found", {
        status: 404,
        headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
      });
    }
    if (isHtml || response.status >= 400) {
      const uncached = new Response(response.body, response);
      uncached.headers.set("Cache-Control", "no-store");
      return uncached;
    }
    return response;
  },
};
`;

function serveImages(): Connect.NextHandleFunction {
  return (req, res, next) => {
    const rel = decodeURIComponent((req.url ?? '/').split('?')[0] ?? '/').replace(/^\/+/, '');
    const file = resolve(imagesDir, rel);
    if (!file.startsWith(imagesDir + sep) || !existsSync(file) || !statSync(file).isFile()) {
      next();
      return;
    }
    res.setHeader('Content-Type', imageTypes[extname(file)] ?? 'application/octet-stream');
    createReadStream(file).pipe(res);
  };
}

function clubSite(): Plugin {
  let outDir = resolve(root, '_site');
  return {
    name: 'club-site',
    configResolved(config) {
      outDir = config.build.outDir;
    },
    configureServer(server) {
      server.middlewares.use('/images', serveImages());
    },
    configurePreviewServer(server) {
      server.middlewares.use('/images', serveImages());
    },
    closeBundle() {
      cpSync(imagesDir, join(outDir, 'images'), { recursive: true });
      writeFileSync(join(outDir, '_worker.js'), worker);
    },
  };
}

export default defineConfig({
  define: {
    'import.meta.env.VITE_BUILD_TIME': JSON.stringify(new Date().toISOString()),
  },
  plugins: [
    stylex.vite({
      useCSSLayers: false,
      dev: process.env['NODE_ENV'] === 'development',
      runtimeInjection: false,
      lightningcssOptions: {
        targets: CSS_TARGETS,
        include:
          Features.Colors | Features.Nesting | Features.MediaQueries | Features.LogicalProperties,
      },
    }),
    react(),
    downlevelCss(),
    clubSite(),
  ],
  resolve: {
    alias: [{ find: /^@\//, replacement: `${resolve(root, 'src')}/` }],
  },
  envDir: '.',
  build: {
    outDir: '_site',
    manifest: true,
  },
});
