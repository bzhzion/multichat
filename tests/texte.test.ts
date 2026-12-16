import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lireChaines, nettoyerTexte } from '../utils/texte.ts';

const RLO = String.fromCodePoint(0x202e);
const ZWSP = String.fromCodePoint(0x200b);
const ZWJ = String.fromCodePoint(0x200d);

test('le forçage droite-à-gauche est retiré', () => {
  assert.equal(nettoyerTexte(`gg ${RLO}gnp.exe`), 'gg gnp.exe');
});

test('isolats, marques bidi, BOM, espace de largeur nulle et contrôles sont retirés', () => {
  const sale = [0x2066, 0x2067, 0x2068, 0x2069, 0x200e, 0x200f, 0x061c, 0xfeff, 0x200b, 0x07, 0x1b, 0x85]
    .map((c) => String.fromCodePoint(c))
    .join('');
  assert.equal(nettoyerTexte(`a${sale}b`), 'ab');
  assert.equal(nettoyerTexte(`x${ZWSP}y`), 'xy');
});

test('les émojis composés et le texte ordinaire restent intacts', () => {
  const famille = `👨${ZWJ}👩${ZWJ}👧`;
  assert.equal(nettoyerTexte(famille), famille);
  assert.equal(nettoyerTexte('Salut à tous, 안녕하세요 !'), 'Salut à tous, 안녕하세요 !');
});

test('les chaînes valides sont lues, en minuscules', () => {
  assert.deepEqual(lireChaines('/ZeratoR/mistermv/ponce'), ['zerator', 'mistermv', 'ponce']);
});

test('un segment mal encodé est ignoré sans lever', () => {
  assert.deepEqual(lireChaines('/zerator/%E0%A4%A/ponce'), ['zerator', 'ponce']);
});

test('un segment invalide ou trop long est ignoré', () => {
  assert.deepEqual(lireChaines('/a.b/<script>/' + 'x'.repeat(26) + '/ok_1'), ['ok_1']);
});
