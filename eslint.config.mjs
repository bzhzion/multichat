import coreWebVitals from 'eslint-config-next/core-web-vitals';
import typescript from 'eslint-config-next/typescript';

const config = [
  ...coreWebVitals,
  ...typescript,
  {
    rules: {
      // Export statique sans optimiseur d'image : les emotes viennent déjà
      // du CDN de Twitch, en taille fixe. Une balise <img> suffit.
      '@next/next/no-img-element': 'off',
    },
  },
  { ignores: ['.next/', 'out/', 'node_modules/', '.wrangler/', 'next-env.d.ts'] },
];

export default config;
