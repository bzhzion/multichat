// Contrôle sur l'EFFET de la publication : le site en ligne doit servir ce qui vient d'être
// construit dans out/. Un 200 ne prouve rien (Pages sert index.html pour tout chemin inconnu),
// on compare donc le CONTENU, octet par octet.
//
// Usage : node scripts/verifier-en-ligne.mjs <domaine> <pages.dev>
//   node scripts/verifier-en-ligne.mjs https://multichat.breizhzion.com https://multichat-2ss.pages.dev
//
// Deux adresses, parce que le domaine proxifié ne peut pas servir de témoin pour le HTML :
// - Cloudflare injecte ses scripts dans le HTML du domaine (le corps n'est plus celui construit) ;
// - une zone du compte peut répondre 403 (page de défi) aux IP de datacenter, donc au runner GitHub.
// Le HTML (accueil et repli SPA) se compare donc sur le .pages.dev de PRODUCTION du projet, et
// tous les assets sur le domaine : ils y sont servis tels quels, ce qui prouve que le domaine
// sert bien ce déploiement-là.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const [domaine, pagesDev] = process.argv.slice(2).map((a) => (a || '').replace(/\/$/, ''));
if (!/^https?:\/\//.test(domaine || '') || !/^https?:\/\//.test(pagesDev || '')) {
  console.error('Usage : node scripts/verifier-en-ligne.mjs https://domaine https://projet.pages.dev');
  process.exit(2);
}

const racine = fileURLToPath(new URL('../out/', import.meta.url));
const fichiers = (dossier) =>
  readdirSync(dossier).flatMap((nom) => {
    const chemin = join(dossier, nom);
    return statSync(chemin).isDirectory() ? fichiers(chemin) : [chemin];
  });

// Pages peut mettre quelques secondes à propager un déploiement : on réessaie.
// VERIF_ESSAIS=1 sert à prouver le contrôle rouge sans attendre.
const ESSAIS = Number(process.env.VERIF_ESSAIS || 10);

let echecs = 0;
const comparer = async (base, urlChemin, local) => {
  for (let essai = 1; essai <= ESSAIS; essai++) {
    const reponse = await fetch(`${base}${urlChemin}?verif=${Date.now()}`, {
      redirect: 'manual',
      headers: { 'User-Agent': 'multichat-site-check', 'Cache-Control': 'no-cache' },
    });
    const corps = Buffer.from(await reponse.arrayBuffer());
    if (reponse.status === 200 && corps.equals(local)) {
      console.log(`OK  ${base}${urlChemin}`);
      return;
    }
    if (essai === ESSAIS) {
      console.error(`ÉCHEC ${base}${urlChemin} : HTTP ${reponse.status}, ${corps.length} octets (attendu ${local.length})`);
      echecs++;
      return;
    }
    await new Promise((r) => setTimeout(r, 6000));
  }
};

const index = readFileSync(join(racine, 'index.html'));
await comparer(pagesDev, '/', index);
// Le repli SPA : une adresse de chaînes doit servir la même page.
await comparer(pagesDev, '/zerator/mistermv/ponce', index);
// En-têtes de sécurité : ceux de out/_headers doivent être servis tels quels. La CSP porte les
// empreintes des scripts en ligne de CETTE construction : une CSP périmée bloquerait le site.
const attendus = Object.fromEntries(
  readFileSync(join(racine, '_headers'), 'utf8')
    .split('\n')
    .filter((l) => /^\s+[A-Za-z-]+:/.test(l))
    .map((l) => {
      const i = l.indexOf(':');
      return [l.slice(0, i).trim().toLowerCase(), l.slice(i + 1).trim()];
    })
);
for (let essai = 1; essai <= ESSAIS; essai++) {
  const reponse = await fetch(`${pagesDev}/?verif=${Date.now()}`, { redirect: 'manual' });
  const ecarts = Object.entries(attendus).filter(([nom, valeur]) => reponse.headers.get(nom) !== valeur);
  if (ecarts.length === 0) {
    console.log(`OK  en-têtes de sécurité (${Object.keys(attendus).length}) sur ${pagesDev}`);
    break;
  }
  if (essai === ESSAIS) {
    for (const [nom] of ecarts) console.error(`ÉCHEC en-tête ${nom} : ${reponse.headers.get(nom)}`);
    echecs++;
    break;
  }
  await new Promise((r) => setTimeout(r, 6000));
}

for (const fichier of fichiers(join(racine, '_next'))) {
  await comparer(domaine, '/' + relative(racine, fichier).split(sep).join('/'), readFileSync(fichier));
}

if (echecs > 0) {
  console.error(`${echecs} fichier(s) en ligne différent(s) de la construction.`);
  process.exit(1);
}
console.log('Le site en ligne sert exactement la construction.');
