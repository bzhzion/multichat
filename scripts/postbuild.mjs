// Cloudflare Pages sert index.html pour toute adresse inconnue (mode SPA)
// SEULEMENT si le site n'a pas de 404.html à la racine. Next.js en exporte un :
// on le retire, sinon /zerator/mistermv tomberait sur la page d'erreur.
import { existsSync, rmSync } from 'node:fs';

const page404 = new URL('../out/404.html', import.meta.url);
if (existsSync(page404)) rmSync(page404);
if (existsSync(page404)) {
  console.error('out/404.html est toujours là : le repli SPA ne marchera pas.');
  process.exit(1);
}
console.log('Repli SPA : out/404.html retiré.');
