# multichat

[MultiTwitch](https://github.com/bhamrick/multitwitch), but for streamers. Allows smaller streamers without the ability to squad stream to easily keep up with not only their chat, but the chats of their co-streamers as well.

En ligne sur <https://multichat.onode.fr/chaine1/chaine2/chaine3>.

## Fonctionnement

Site 100 % statique (export de Next.js 16) servi par Cloudflare Pages. Le navigateur se connecte
lui-même, en anonyme, au chat Twitch : il n'y a aucun serveur, aucun secret.

Une seule page sert toutes les adresses : les chaînes se lisent dans l'adresse du navigateur. Le
repli SPA de Pages sert `index.html` pour toute adresse inconnue, à condition que le site n'ait pas
de `404.html` à la racine : `scripts/postbuild.mjs` retire celui que Next.js exporte.

## Développement

Node.js 20.9 ou plus.

```bash
npm install
npm run dev        # serveur de développement
npm run lint
npm run build      # export dans out/
npx wrangler pages dev out --port 8091   # sert out/ comme Cloudflare Pages
```

Hook de changelog, une fois par clone : `git config core.hooksPath .githooks`.

## Publication

Sur tag `vX.Y.Z` seulement (`.github/workflows/deploy.yml`) : construction, envoi au projet Pages
`multichat`, puis `scripts/verifier-en-ligne.mjs`, qui compare le site en ligne à la construction,
fichier par fichier. Secrets de dépôt : `CLOUDFLARE_API_TOKEN` et `CLOUDFLARE_ACCOUNT_ID`.
