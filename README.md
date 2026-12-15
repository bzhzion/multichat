# multichat

Les chats Twitch de plusieurs chaînes dans un seul flux, pour suivre un stream à plusieurs sans
jongler entre les onglets. Pensé comme un overlay pour OBS, il marche aussi tel quel sur un
téléphone.

**En ligne sur <https://multichat.breizhzion.com>**

## Utilisation

Mettre les chaînes dans l'adresse, séparées par des `/` :

```
https://multichat.breizhzion.com/zerator/mistermv/ponce
```

Les messages des trois chats arrivent dans le même flux, chacun précédé du nom de sa chaîne, avec
les emotes et les couleurs de pseudo. Pour un overlay, ajouter l'adresse comme source
« Navigateur » dans OBS.

## Comment ça marche

- **Aucun serveur.** Le site est une page statique. C'est le navigateur qui se connecte lui-même,
  en anonyme, au chat Twitch (`@twurple/chat`) : pas de compte, pas de jeton, aucun secret, et rien
  ne passe par nous.
- **Une seule page pour toutes les adresses.** Les chaînes se lisent dans l'adresse du navigateur.
  Cloudflare Pages sert la même page pour toute adresse inconnue, à condition que le site n'ait
  pas de `404.html` à la racine : `scripts/postbuild.mjs` retire celui que Next.js exporte.
- **Mémoire bornée.** Seuls les 200 derniers messages sont gardés, pour qu'un overlay ouvert des
  heures ne grossisse pas sans fin.
- **Adaptatif.** Le texte suit la taille de l'écran (environ 32 px sur un iPhone, 64 px en 1080p),
  les emotes suivent le texte, les zones sûres de l'iPhone sont respectées, et le défilement
  devient instantané si le système demande moins d'animations.

## D'où vient ce projet

C'est une réécriture de **multichat**, l'outil de Justin Schweigert (2021, licence MIT), lui-même
inspiré de [MultiTwitch](https://github.com/bhamrick/multitwitch). L'idée et l'interface sont les
siennes ; tout le reste a été remis à neuf :

| | Avant | Maintenant |
|---|---|---|
| Framework | Next.js 12, React 17 | Next.js 16, React 19 |
| Chat Twitch | `@twurple/chat` 5 | `@twurple/chat` 8 |
| Outils | TypeScript 4, ESLint 7 | TypeScript 5, ESLint 9 |
| Hébergement | conteneur Docker sur un serveur, `next dev` sur Node 16 | site statique sur Cloudflare Pages |
| Failles connues | plusieurs, dont CVE-2025-29927 | `npm audit` : 0 |
| Téléphone | texte qui déborde, fonds coupés | mise en page adaptative |

Le détail de chaque version est dans [`CHANGELOG.md`](CHANGELOG.md).

## Développement

Node.js 20.9 ou plus.

```bash
npm install
npm run dev        # serveur de développement
npm run lint
npm run build      # export statique dans out/
npx wrangler pages dev out --port 8091   # sert out/ comme Cloudflare Pages
```

Hook de changelog, une fois par clone : `git config core.hooksPath .githooks`.

## Publication

Sur tag `vX.Y.Z` seulement (`.github/workflows/deploy.yml`) : lint, `npm audit`, construction,
envoi au projet Cloudflare Pages `multichat`, puis `scripts/verifier-en-ligne.mjs`, qui compare le
site en ligne à la construction, fichier par fichier. Secrets de dépôt : `CLOUDFLARE_API_TOKEN` et
`CLOUDFLARE_ACCOUNT_ID`.

## Licence

MIT, voir [`LICENSE`](LICENSE). L'avis de copyright de Justin Schweigert est conservé, comme la
licence l'exige.
