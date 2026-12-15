import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const INVITE_VARIANTS = {
  k7m9x2: {
    events: 'mandap-muhrat,carnival,bollywood-night',
    guest: 'couple',
  },
  p4w8q1: {
    events: 'mandap-muhrat,carnival,bollywood-night',
    guest: 'family',
  },
  n3v6t8: {
    events: 'all',
    guest: 'couple',
  },
  r2b5y9: {
    events: 'all',
    guest: 'family',
  },
  d8f4h3: {
    events: 'bollywood-night',
    guest: 'couple',
  },
  m6c9z1: {
    events: 'bollywood-night',
    guest: 'family',
  },
};

function injectRouteHtml(html, { isGuj = false, events = null, guest = null, ogPath = '/' } = {}) {
  const attrs = [];
  if (isGuj) attrs.push('lang="gu"', 'data-default-lang="gu"');
  else attrs.push('lang="en"');
  if (events) attrs.push(`data-invite-events="${events}"`);
  if (guest) attrs.push(`data-invite-guest="${guest}"`);

  let out = html
    .replace('<head>', '<head>\n    <base href="/" />')
    .replace('<html lang="en">', `<html ${attrs.join(' ')}>`)
    .replace(
      '<meta property="og:url" content="https://www.vaibhavlisha.love/" />',
      `<meta property="og:url" content="https://www.vaibhavlisha.love${ogPath}" />`
    );
  return out;
}

function gujLocaleBuildPlugin() {
  return {
    name: 'guj-locale-build',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url) return next();
        const [rawPathname, search = ''] = req.url.split('?');
        const qs = search ? `?${search}` : '';

        if (rawPathname === '/' || rawPathname === '/index.html') {
          const linksHtmlPath = path.resolve(server.config.root, 'src/links-home.html');
          if (fs.existsSync(linksHtmlPath)) {
            res.setHeader('Content-Type', 'text/html');
            res.end(fs.readFileSync(linksHtmlPath, 'utf-8'));
            return;
          }
        }

        if (rawPathname === '/links' || rawPathname === '/links/') {
          res.statusCode = 302;
          res.setHeader('Location', `/${qs}`);
          res.end();
          return;
        }

        if (rawPathname === '/guj') {
          res.statusCode = 302;
          res.setHeader('Location', `/guj/${qs}`);
          res.end();
          return;
        }

        if (rawPathname === '/guj/' || rawPathname === '/guj/index.html') {
          const htmlPath = path.resolve(server.config.root, 'index.html');
          const raw = fs.readFileSync(htmlPath, 'utf-8');
          server
            .transformIndexHtml(req.url, injectRouteHtml(raw, { isGuj: true, ogPath: '/guj/' }))
            .then((transformed) => {
              res.setHeader('Content-Type', 'text/html');
              res.end(transformed);
            })
            .catch(next);
          return;
        }

        const segs = rawPathname.split('/').filter(Boolean);
        const slug = segs[0];
        if (slug && INVITE_VARIANTS[slug]) {
          const variant = INVITE_VARIANTS[slug];
          const isGuj = segs[1] === 'guj';

          if (rawPathname === `/${slug}` || (isGuj && rawPathname === `/${slug}/guj`)) {
            res.statusCode = 302;
            res.setHeader('Location', `${rawPathname}/${qs}`);
            res.end();
            return;
          }

          if (
            rawPathname === `/${slug}/` ||
            rawPathname === `/${slug}/index.html` ||
            (isGuj && (rawPathname === `/${slug}/guj/` || rawPathname === `/${slug}/guj/index.html`))
          ) {
            const htmlPath = path.resolve(server.config.root, 'index.html');
            const raw = fs.readFileSync(htmlPath, 'utf-8');
            const ogPath = isGuj ? `/${slug}/guj/` : `/${slug}/`;
            server
              .transformIndexHtml(
                req.url,
                injectRouteHtml(raw, {
                  isGuj,
                  events: variant.events,
                  guest: variant.guest,
                  ogPath,
                })
              )
              .then((transformed) => {
                res.setHeader('Content-Type', 'text/html');
                res.end(transformed);
              })
              .catch(next);
            return;
          }

          const prefix = isGuj ? `/${slug}/guj` : `/${slug}`;
          if (rawPathname.startsWith(`${prefix}/`)) {
            req.url = rawPathname.slice(prefix.length) + qs;
          }
        } else if (rawPathname.startsWith('/guj/')) {
          req.url = rawPathname.slice(4) + qs;
        }

        next();
      });
    },
    closeBundle() {
      const distDir = path.resolve(process.cwd(), 'dist');
      const rootIndex = path.join(distDir, 'index.html');
      if (!fs.existsSync(distDir) || !fs.existsSync(rootIndex)) return;

      const baseHtml = fs.readFileSync(rootIndex, 'utf-8');

      fs.rmSync(path.join(distDir, 'gu'), { recursive: true, force: true });

      const gujDir = path.join(distDir, 'guj');
      fs.rmSync(gujDir, { recursive: true, force: true });
      fs.mkdirSync(gujDir, { recursive: true });
      fs.writeFileSync(
        path.join(gujDir, 'index.html'),
        injectRouteHtml(baseHtml, { isGuj: true, ogPath: '/guj/' })
      );

      for (const [slug, variant] of Object.entries(INVITE_VARIANTS)) {
        const slugDir = path.join(distDir, slug);
        const slugGujDir = path.join(slugDir, 'guj');
        fs.rmSync(slugDir, { recursive: true, force: true });
        fs.mkdirSync(slugGujDir, { recursive: true });

        fs.writeFileSync(
          path.join(slugDir, 'index.html'),
          injectRouteHtml(baseHtml, {
            isGuj: false,
            events: variant.events,
            guest: variant.guest,
            ogPath: `/${slug}/`,
          })
        );
        fs.writeFileSync(
          path.join(slugGujDir, 'index.html'),
          injectRouteHtml(baseHtml, {
            isGuj: true,
            events: variant.events,
            guest: variant.guest,
            ogPath: `/${slug}/guj/`,
          })
        );
      }

      const linksHtmlPath = path.resolve(process.cwd(), 'src/links-home.html');
      if (fs.existsSync(linksHtmlPath)) {
        fs.copyFileSync(linksHtmlPath, rootIndex);
      }
      fs.rmSync(path.join(distDir, 'links'), { recursive: true, force: true });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), gujLocaleBuildPlugin()],
});
