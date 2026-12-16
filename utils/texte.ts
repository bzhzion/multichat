// Les messages et les pseudos viennent de n'importe quel compte Twitch : du texte non fiable,
// affiché tel quel dans un overlay. React échappe le HTML, mais pas les caractères invisibles
// qui changent l'ordre d'affichage. Un U+202E (forçage droite-à-gauche) retourne la fin d'un
// message et permet de faire lire autre chose que ce qui est écrit.
//
// Retirés : contrôles C0 et C1, marques et forçages bidirectionnels, isolats, BOM, espace de
// largeur nulle. Gardés : U+200D (liant des émojis composés) et U+200C (nécessaire au persan).
const INVISIBLES =
  /[\u0000-\u0008\u000B-\u001F\u007F-\u009F؜​‎‏‪-‮⁦-⁩﻿]/g;

export const nettoyerTexte = (texte: string): string => texte.replace(INVISIBLES, '');

// Les chaînes se lisent dans le chemin de l'adresse : /chaine1/chaine2. Un segment mal encodé
// (`%E0%A4%A`) fait lever decodeURIComponent : il est ignoré au lieu de laisser une page blanche.
export const lireChaines = (chemin: string): string[] =>
  chemin
    .split('/')
    .map((segment) => {
      try {
        return decodeURIComponent(segment).trim().toLowerCase();
      } catch {
        return '';
      }
    })
    .filter((segment) => /^[a-z0-9_]{1,25}$/.test(segment));
