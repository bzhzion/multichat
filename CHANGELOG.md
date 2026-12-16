# Changelog

Toutes les modifications notables de ce projet sont consignées dans ce fichier.

Le format suit [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/), et le projet adhère au
[Semantic Versioning](https://semver.org/lang/fr/).

## [Unreleased]

### Ajouté

- Tests des adresses piégées (balise HTML, retour à la ligne suivi d'un ordre IRC, `javascript:`).

### Sécurité

- Le déploiement utilise un jeton Cloudflare limité aux droits Pages, au lieu d'un jeton qui
  ouvrait aussi Workers, R2 et D1.

## [1.2.0] - 2026-12-16

### Sécurité

- Les caractères invisibles qui changent l'ordre d'affichage (forçage droite-à-gauche U+202E,
  isolats, marques bidi, contrôles, BOM, espace de largeur nulle) sont retirés des messages et des
  pseudos : n'importe quel compte Twitch pouvait faire lire dans l'overlay autre chose que ce qui
  était écrit (`utils/texte.ts`).
- En-têtes de sécurité servis par Pages (`out/_headers`, écrit au `postbuild`) : CSP stricte (les
  scripts du site et, par empreinte, le script en ligne de Next.js ; emotes Twitch et WebSocket du
  chat seulement), HSTS, `Referrer-Policy: no-referrer`, `Permissions-Policy`,
  `Cross-Origin-Opener-Policy`. Le contrôle de publication vérifie qu'ils sont servis tels quels.

### Corrigé

- Une adresse avec un segment mal encodé (`/zerator/%E0%A4%A`) laissait une page blanche : le
  segment est maintenant ignoré.

### Ajouté

- Tests (`npm test`, `tests/texte.test.ts`), lancés par la CI avant la construction ; prouvés
  rouges en retirant chacun des deux correctifs.

## [1.1.2] - 2026-12-16

### Corrigé

- Le lien GitHub de la page d'accueil pointait encore vers l'ancien dépôt `painteau/multichat`.

### Modifié

- README allégé : plus de section sur la publication ni sur les secrets du dépôt.

## [1.1.1] - 2026-12-15

### Modifié

- Nouvelle adresse : <https://multichat.breizhzion.com> (`multichat.onode.fr` sert toujours le
  même site). Le contrôle de publication vérifie désormais les assets sur cette adresse.
- README réécrit : utilisation, fonctionnement, origine du projet et ce que la réécriture a
  modernisé.
- Dépôt public dans l'organisation `bzhzion`. Commentaire de `deploy.yml` mis à jour.

### Ajouté

- **Analyse de securite** (`.github/workflows/securite.yml`, workflow partage `security-scan.yml`) : failles connues des dependances et des images, deux fois par semaine et a chaque push ; une faille nouvelle ou une panne part en notification ntfy.

## [1.1.0] - 2026-12-15

### Modifié

- Mise en page entièrement adaptative, éprouvée sur six formats (320, 390, paysage 844 x 390,
  tablette 768, 1280, 1920) : aucun débordement, chaque message en pleine largeur.
- Taille du texte en `clamp(1.5rem, 1rem + 4vw, 4rem)` : environ 29 px sur un petit téléphone,
  32 px sur un iPhone, 47 px sur une tablette, 64 px dès 1200 px. En paysage sur un téléphone, elle
  se règle sur la hauteur.
- Marges et emotes en `em` : elles suivent le texte. Les emotes passaient de 28 px fixes à 1,25 em
  (de 36 à 80 px), chargées en taille 3.0 pour rester nettes.
- Zones sûres de l'iPhone (`viewport-fit=cover`, `env(safe-area-inset-*)`) et hauteurs en `dvh`.
- Accueil : titre et texte adaptatifs, adresse d'exemple qui se coupe, lien de 44 px de haut au
  moins, contour de focus visible.

### Corrigé

- Le défilement automatique faisait aussi défiler la page parente quand l'overlay était intégré
  dans une iframe (`scrollIntoView`) : il ne fait plus défiler que sa propre fenêtre.
- Le défilement doux respecte `prefers-reduced-motion`.

## [1.0.2] - 2026-12-15

### Corrigé

- Affichage sur téléphone : les fonds colorés ne couvraient que la moitié de l'écran et le texte
  débordait à droite. Trois causes : le flux en `100vw` (qui compte la barre de défilement), les
  pseudos et mots longs qui ne se coupaient pas (`min-width: 0` et `overflow-wrap: anywhere`), et
  une balise viewport sans `initial-scale=1`, qui laissait Safari iOS dézoomer toute la page dès
  qu'un contenu débordait.
- Taille du texte adaptée à l'écran : `clamp(1.5rem, 8vw, 4rem)`, soit 64 px au plus comme avant
  pour un overlay en 1080p, environ 31 px sur un téléphone.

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
