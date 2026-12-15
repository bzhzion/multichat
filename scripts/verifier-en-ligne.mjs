// Contrôle sur l'EFFET de la publication : le site en ligne doit servir ce qui vient d'être
// construit dans out/. Un 200 ne prouve rien (Pages sert index.html pour tout chemin inconnu),
// on compare donc le CONTENU, page et fichiers d'assets un par un.
//
// Usage : node scripts/verifier-en-ligne.mjs https://multichat.onode.fr
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const base = (process.argv[2] || '').replace(/\/$/, '');
if (!/^https?:\/\//.test(base)) {
  console.error('Usage : node scripts/verifier-en-ligne.mjs https://hote');
  process.exit(2);
}

const racine = fileURLToPath(new URL('../out/', import.meta.url));
const fichiers = (dossier) =>
  readdirSync(dossier).flatMap((nom) => {
    const chemin = join(dossier, nom);
    return statSync(chemin).isDirectory() ? fichiers(chemin) : [chemin];
  });

const attendu = (chemin) => readFileSync(join(racine, chemin));
const cible = (chemin) => `${base}${chemin}?verif=${Date.now()}`;

// Pages peut mettre quelques secondes à propager un déploiement : on réessaie.
// VERIF_ESSAIS=1 sert à prouver le contrôle rouge sans attendre.
const ESSAIS = Number(process.env.VERIF_ESSAIS || 10);

let echecs = 0;
const comparer = async (urlChemin, local) => {
  for (let essai = 1; essai <= ESSAIS; essai++) {
    const reponse = await fetch(cible(urlChemin), { redirect: 'manual' });
    const corps = Buffer.from(await reponse.arrayBuffer());
    if (reponse.status === 200 && corps.equals(local)) {
      console.log(`OK  ${urlChemin}`);
      return;
    }
    if (essai === ESSAIS) {
      console.error(`ÉCHEC ${urlChemin} : HTTP ${reponse.status}, ${corps.length} octets (attendu ${local.length})`);
      echecs++;
      return;
    }
    await new Promise((r) => setTimeout(r, 6000));
  }
};

const index = attendu('index.html');
await comparer('/', index);
// Le repli SPA : une adresse de chaînes doit servir la même page.
await comparer('/zerator/mistermv/ponce', index);
for (const fichier of fichiers(join(racine, '_next'))) {
  await comparer('/' + relative(racine, fichier).split(sep).join('/'), readFileSync(fichier));
}

if (echecs > 0) {
  console.error(`${echecs} fichier(s) en ligne différent(s) de la construction.`);
  process.exit(1);
}
console.log('Le site en ligne sert exactement la construction.');
