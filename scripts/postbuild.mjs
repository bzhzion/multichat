// Après `next build` : prépare out/ pour Cloudflare Pages.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';

const out = new URL('../out/', import.meta.url);

// 1. Repli SPA. Pages sert index.html pour toute adresse inconnue SEULEMENT si le site n'a pas
// de 404.html à la racine. Next.js en exporte un : on le retire, sinon /zerator/mistermv
// tomberait sur la page d'erreur.
const page404 = new URL('404.html', out);
if (existsSync(page404)) rmSync(page404);
if (existsSync(page404)) {
  console.error('out/404.html est toujours là : le repli SPA ne marchera pas.');
  process.exit(1);
}
console.log('Repli SPA : out/404.html retiré.');

// 2. En-têtes de sécurité (out/_headers, lu par Pages). La CSP autorise les scripts du site et,
// par leur empreinte, les scripts en ligne de Next.js : leur contenu change à chaque
// construction, d'où un calcul ici plutôt qu'un fichier écrit à la main. Le script
// __NEXT_DATA__ (type application/json) n'est jamais exécuté : il n'a pas besoin d'empreinte.
const empreintes = new Set();
for (const nom of readdirSync(out).filter((n) => n.endsWith('.html'))) {
  const html = readFileSync(new URL(nom, out), 'utf8');
  for (const [, attributs, code] of html.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g)) {
    const type = /\btype="([^"]*)"/.exec(attributs)?.[1];
    if (type && type !== 'text/javascript' && type !== 'module') continue;
    empreintes.add(`'sha256-${createHash('sha256').update(code, 'utf8').digest('base64')}'`);
  }
}

const csp = [
  "default-src 'self'",
  `script-src 'self' ${[...empreintes].sort().join(' ')}`.trim(),
  // Les couleurs de chaque message passent par un attribut style.
  "style-src 'self' 'unsafe-inline'",
  // Emotes Twitch.
  "img-src 'self' https://static-cdn.jtvnw.net",
  // Chat Twitch en anonyme, par WebSocket (@twurple/chat).
  'connect-src wss://irc-ws.chat.twitch.tv',
  "font-src 'self'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'self'",
].join('; ');

const enTetes = `/*
  Content-Security-Policy: ${csp}
  Strict-Transport-Security: max-age=31536000
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
  Cross-Origin-Opener-Policy: same-origin
`;
writeFileSync(new URL('_headers', out), enTetes);
console.log(`En-têtes : out/_headers écrit, ${empreintes.size} script(s) en ligne autorisé(s) par empreinte.`);
