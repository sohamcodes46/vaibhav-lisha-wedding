import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function gujLocaleBuildPlugin() {
  const injectGujDefaults = (html) =>
    html
      .replace('<html lang="en">', '<html lang="gu" data-default-lang="gu">')
      .replace(
        '<meta property="og:url" content="https://www.vaibhavlisha.love/" />',
        '<meta property="og:url" content="https://www.vaibhavlisha.love/guj/" />'
      );

  return {
    name: 'guj-locale-build',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url) return next();
        const [pathname, search = ''] = req.url.split('?');
        if (pathname === '/guj') {
          res.statusCode = 302;
          res.setHeader('Location', `/guj/${search ? `?${search}` : ''}`);
          res.end();
          return;
        }
        if (pathname === '/guj/' || pathname === '/guj/index.html') {
          const htmlPath = path.resolve(server.config.root, 'index.html');
          const raw = fs.readFileSync(htmlPath, 'utf-8');
          server
            .transformIndexHtml(req.url, injectGujDefaults(raw))
            .then((transformed) => {
              res.setHeader('Content-Type', 'text/html');
              res.end(transformed);
            })
            .catch(next);
          return;
        }
        if (pathname.startsWith('/guj/')) {
          req.url = pathname.slice(4) + (search ? `?${search}` : '');
        }
        next();
      });
    },
    closeBundle() {
      const distDir = path.resolve(process.cwd(), 'dist');
      const gujDir = path.join(distDir, 'guj');
      const legacyGuDir = path.join(distDir, 'gu');
      if (!fs.existsSync(distDir)) return;

      fs.rmSync(legacyGuDir, { recursive: true, force: true });
      fs.rmSync(gujDir, { recursive: true, force: true });
      fs.mkdirSync(gujDir, { recursive: true });

      for (const entry of fs.readdirSync(distDir)) {
        if (entry === 'guj' || entry === 'gu' || entry === 'v1') continue;
        fs.cpSync(path.join(distDir, entry), path.join(gujDir, entry), { recursive: true });
      }

      const gujIndex = path.join(gujDir, 'index.html');
      if (fs.existsSync(gujIndex)) {
        const html = fs.readFileSync(gujIndex, 'utf-8');
        fs.writeFileSync(gujIndex, injectGujDefaults(html));
      }
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), gujLocaleBuildPlugin()],
});
