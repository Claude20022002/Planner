import { ErreurApi } from '../src/api/client';
import { TAILLE_MAX_OCTETS, avisFichier, basculer, cleErreur, cochable, dansLOrdre, etatDe, fonctionFermee, jourAffiche, poidsLisible, seancesDeParam } from '../src/justificatifs/regles';
import { en, fr } from '../src/justificatifs/textes';

/** Règles des justificatifs sur le téléphone (VSC-03a, lot 2) : états, sélection, fichier acceptable, erreurs par code. */

test('chaque état a une icône ET une clé de texte ; un état inconnu devient « à justifier »', () => {
  for (const e of ['a_justifier', 'en_attente', 'justifiee', 'refusee', 'delai_depasse']) {
    const etat = etatDe({ etat: e });
    expect(etat.icone).toBeTruthy();
    expect(fr.justificatifs.etats[etat.cle]).toBeTruthy();
    expect(en.justificatifs.etats[etat.cle]).toBeTruthy();
  }
  expect(etatDe({ etat: 'inventé' }).cle).toBe('aJustifier');
  expect(etatDe(undefined).cle).toBe('aJustifier');
});

test('seules les absences que le serveur dit déposables se cochent', () => {
  expect(cochable({ peut_deposer: true })).toBe(true);
  expect(cochable({ peut_deposer: false })).toBe(false);
  expect(cochable({})).toBe(false);
});

test('la sélection se bascule, ne dépasse jamais 30 absences et garde l\'ordre de la liste', () => {
  expect(basculer([], 5)).toEqual([5]);
  expect(basculer([5, 6], 5)).toEqual([6]);
  const trente = Array.from({ length: 30 }, (_, i) => i + 1);
  expect(basculer(trente, 31)).toBe(trente);
  expect(dansLOrdre([{ id_affectation: 9 }, { id_affectation: 4 }, { id_affectation: 7 }], [7, 9])).toEqual([9, 7]);
});

test('le paramètre d\'écran « 12,13 » ne laisse passer que des numéros positifs, sans doublon, 30 au plus', () => {
  expect(seancesDeParam('12,13')).toEqual([12, 13]);
  expect(seancesDeParam('12, 12 ,x,-3,0,1.5,')).toEqual([12]);
  expect(seancesDeParam(undefined)).toEqual([]);
  expect(seancesDeParam(Array.from({ length: 40 }, (_, i) => i + 1).join(','))).toHaveLength(30);
});

test('fichier : vide, type hors liste, plus de 5 Mo refusés ; un PDF de 5 Mo exactement part', () => {
  expect(avisFichier({ type: 'application/pdf', octets: 0 })).toBe('vide');
  expect(avisFichier({ type: 'application/msword', octets: 100 })).toBe('typeRefuse');
  expect(avisFichier({ type: 'image/heic', octets: 100 })).toBe('typeRefuse');
  expect(avisFichier({ type: 'application/pdf', octets: TAILLE_MAX_OCTETS + 1 })).toBe('tropLourd');
  expect(avisFichier({ type: 'application/pdf', octets: TAILLE_MAX_OCTETS })).toBeNull();
  expect(avisFichier({ type: 'image/jpeg', octets: 1500 })).toBeNull();
  expect(avisFichier(null)).toBeNull();
});

test('une erreur se traduit par son code, puis par son statut, jamais par un code HTTP à l\'écran', () => {
  expect(cleErreur(new ErreurApi(400, 'x', 'DELAI_DEPASSE'))).toBe('delaiDepasse');
  expect(cleErreur(new ErreurApi(400, 'x', 'PDF_ACTIF'))).toBe('pdfActif');
  expect(cleErreur(new ErreurApi(409, 'x', 'TROP_DE_DEPOTS'))).toBe('tropDeDepots');
  expect(cleErreur(new ErreurApi(0, 'x', 'RESEAU'))).toBe('reseau');
  expect(cleErreur(new ErreurApi(0, 'x', 'LECTURE'))).toBe('lecture');
  expect(cleErreur(new ErreurApi(413, 'x'))).toBe('tropLourd');
  expect(cleErreur(new ErreurApi(429, 'x'))).toBe('tropDeDemandes');
  expect(cleErreur(new ErreurApi(500, 'x'))).toBe('echec');
  expect(cleErreur(undefined)).toBe('echec');
});

test('toute clé d\'erreur que l\'écran peut choisir a sa phrase en français et en anglais', () => {
  const codes = ['DELAI_DEPASSE', 'ABSENCE_DEJA_JUSTIFIEE', 'TROP_DE_DEPOTS', 'PDF_ACTIF', 'ABSENCE_NON_JUSTIFIABLE', 'ABSENCE_INTROUVABLE', 'JUSTIFICATIF_INTROUVABLE', 'DEJA_TRAITE', 'SEANCES_INVALIDES', 'SEANCES_TROP_NOMBREUSES', 'DROIT_REQUIS', 'RESEAU', 'LECTURE'];
  const cles = new Set([...codes.map((c) => cleErreur(new ErreurApi(400, 'x', c))), ...[0, 400, 403, 404, 409, 413, 415, 429, 500].map((s) => cleErreur(new ErreurApi(s, 'x'))), 'tropLourd', 'typeRefuse', 'vide', 'appareilRefuse']);
  for (const cle of cles) {
    expect(fr.justificatifs.erreurs[cle]).toBeTruthy();
    expect(en.justificatifs.erreurs[cle]).toBeTruthy();
  }
});

test('un 404 sans code veut dire fonction fermée ; un 404 avec code est une vraie ressource absente', () => {
  expect(fonctionFermee(new ErreurApi(404, 'Ressource introuvable'))).toBe(true);
  expect(fonctionFermee(new ErreurApi(404, 'x', 'JUSTIFICATIF_INTROUVABLE'))).toBe(false);
  expect(fonctionFermee(new ErreurApi(403, 'x'))).toBe(false);
});

test('textes : mêmes clés en français et en anglais, aucun texte vide', () => {
  const cles = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' ? cles(v, `${p}${k}.`) : [`${p}${k}`]));
  const textes = (o) => Object.values(o).flatMap((v) => (typeof v === 'object' ? textes(v) : [v]));
  expect(cles(en).sort()).toEqual(cles(fr).sort());
  for (const dico of [fr, en]) expect(textes(dico).every((t) => typeof t === 'string' && t.trim())).toBe(true);
});

test('poids et dates lisibles', () => {
  const unites = { ko: 'Ko', mo: 'Mo' };
  expect(poidsLisible(0, unites)).toBe('0 Ko');
  expect(poidsLisible(1500, unites)).toBe('1 Ko');
  expect(poidsLisible(1.5 * 1024 * 1024, unites)).toBe('1,5 Mo');
  expect(poidsLisible(-1, unites)).toBe('');
  expect(jourAffiche('2026-12-02', 'fr')).toMatch(/2.*(décembre|12).*2026/);
  expect(jourAffiche('pas une date', 'fr')).toBe('');
  expect(jourAffiche(null, 'fr')).toBe('');
});
