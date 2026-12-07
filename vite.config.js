import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function guLocaleBuildPlugin() {
  const injectGuDefaults = (html) =>
    html
      .replace('<html lang="en">', '<html lang="gu" data-default-lang="gu">')
      .replaceAll(
        'Vaibhav &amp; Lisha · Vrindavan Wedding Invitation',
        'વૈભવ અને લીશા · વૃંદાવન લગ્ન આમંત્રણ'
      )
      .replaceAll(
        'Join Vaibhav &amp; Lisha for their Hindu wedding celebrations in Rajkot on 27–28 January 2027.',
        'રાજકોટમાં ૨૭–૨૮ જાન્યુઆરી ૨૦૨૭ ના રોજ વૈભવ અને લીશાના શુભ લગ્ન પ્રસંગે આપ સૌને ભાવભીનું આમંત્રણ.'
      );

  return {
    name: 'gu-locale-build',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url) return next();
        const [pathname, search = ''] = req.url.split('?');
        if (pathname === '/gu') {
          res.statusCode = 302;
          res.setHeader('Location', `/gu/${search ? `?${search}` : ''}`);
          res.end();
          return;
        }
        if (pathname === '/gu/' || pathname === '/gu/index.html') {
          const htmlPath = path.resolve(server.config.root, 'index.html');
          const raw = fs.readFileSync(htmlPath, 'utf-8');
          server
            .transformIndexHtml(req.url, injectGuDefaults(raw))
            .then((transformed) => {
              res.setHeader('Content-Type', 'text/html');
              res.end(transformed);
            })
            .catch(next);
          return;
        }
        if (pathname.startsWith('/gu/')) {
          req.url = pathname.slice(3) + (search ? `?${search}` : '');
        }
        next();
      });
    },
    closeBundle() {
      const distDir = path.resolve(process.cwd(), 'dist');
      const guDir = path.join(distDir, 'gu');
      if (!fs.existsSync(distDir)) return;

      fs.rmSync(guDir, { recursive: true, force: true });
      fs.mkdirSync(guDir, { recursive: true });

      for (const entry of fs.readdirSync(distDir)) {
        if (entry === 'gu' || entry === 'v1') continue;
        fs.cpSync(path.join(distDir, entry), path.join(guDir, entry), { recursive: true });
      }

      const guIndex = path.join(guDir, 'index.html');
      if (fs.existsSync(guIndex)) {
        const html = fs.readFileSync(guIndex, 'utf-8');
        fs.writeFileSync(guIndex, injectGuDefaults(html));
      }
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), guLocaleBuildPlugin()],
});
