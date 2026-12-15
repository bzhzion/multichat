# Changelog

Toutes les modifications notables de ce projet sont consignées dans ce fichier.

Le format suit [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/), et le projet adhère au
[Semantic Versioning](https://semver.org/lang/fr/).

## [Unreleased]

## [1.0.1] - 2026-12-15

### Corrigé

- Contrôle en ligne de la publication : le HTML se compare sur `multichat-2ss.pages.dev`, les
  assets sur `multichat.onode.fr`. Sur le domaine, Cloudflare injecte ses scripts dans le HTML et
  la zone répond 403 aux IP du runner GitHub : la v1.0.0 était bien en ligne mais son contrôle
  échouait sur ces deux pages.

## [1.0.0] - 2026-12-15

### Modifié

- Next.js 12.3.5 passe en 16.5.2, React 17 en 19.3, `@twurple/chat` 5 en 8.2, TypeScript 4 en 5,
  ESLint 7 en 9 (configuration plate). `npm audit` : 0 vulnérabilité.
- Le site devient 100 % statique (`output: 'export'`) et se publie sur Cloudflare Pages. Une seule
  page sert toutes les adresses : les chaînes se lisent dans l'adresse du navigateur, et le repli
  SPA de Pages sert `index.html` pour `/chaine1/chaine2`.
- Les emotes passent par `parseChatMessage` et `buildEmoteImageUrl` (API de twurple 8), en simple
  balise `<img>` : il n'y a plus d'optimiseur d'image côté serveur.
- Le flux ne garde que les 200 derniers messages, pour qu'un overlay ouvert des heures ne fasse pas
  grossir la mémoire sans fin. Le défilement suit le message une fois affiché.
- Couleur des liens de l'accueil : `#FF8A8F` (5,6:1 sur le fond) au lieu de `#DA0E1D` (2,5:1).

### Supprimé

- `Dockerfile`, image GHCR et workflow `docker-publish.yml` : plus aucun serveur Node. L'ancienne
  image lançait `next dev` en production, sur Node 16.

### Ajouté

- Publication sur tag `vX.Y.Z` (`.github/workflows/deploy.yml`), avec contrôle du contenu en ligne
  (`scripts/verifier-en-ligne.mjs`).
- `CHANGELOG.md`, hook `.githooks/pre-commit` et garde `changelog-guard.yml`.
