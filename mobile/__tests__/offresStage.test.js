import {
  carteOffre,
  cheminOffres,
  cleCacheOffres,
  dansLaPeriode,
  dateOffre,
  estNouvelle,
  etiquettesOffre,
  filieresDesOffres,
  filtrerSurLeTelephone,
  lienCandidature,
  nombreFiltresActifs,
  offresDepuisCache,
  offresFiltrees,
  periodeOffre,
  postuler,
  prixOffre,
  selonGratification,
  trierOffres,
} from '../src/stage/offres';

/** Offres de stage (STA-01) : prix, période, filières et filtres de la liste mobile. */

const OFFRE = {
  id: 1,
  titre: 'Stage Data Analyst',
  entreprise: 'Atlas Analytics',
  ville: 'Casablanca',
  id_filiere: 3,
  filiere: 'IIIA',
  niveau: '3A',
  debut: '2026-09-01',
  fin: '2026-12-31',
  gratification: '1500.00',
  devise: 'MAD',
  lien_candidature: 'https://exemple.ma/stage',
};

test('dates du serveur en JJ/MM/AAAA, valeurs vides comprises', () => {
  expect(dateOffre('2026-09-01')).toBe('01/09/2026');
  expect(dateOffre('2026-09-01T00:00:00.000Z')).toBeNull();
  expect(dateOffre(null)).toBeNull();
});

test('période : les deux bornes, le début seul, la fin seule, rien', () => {
  expect(periodeOffre(OFFRE)).toEqual({ type: 'periode', debut: '01/09/2026', fin: '31/12/2026' });
  expect(periodeOffre({ debut: '2026-09-01' })).toEqual({ type: 'debut', debut: '01/09/2026' });
  expect(periodeOffre({ fin: '2026-12-31' })).toEqual({ type: 'fin', fin: '31/12/2026' });
  expect(periodeOffre({})).toEqual({ type: null });
});

test('prix affiché tel que saisi, dans sa devise', () => {
  expect(prixOffre(OFFRE)).toBe('1\u202F500 MAD');
  expect(prixOffre({ gratification: 1500.5, devise: 'EUR' })).toBe('1\u202F500,50 EUR');
  expect(prixOffre({})).toBeNull();
});

test('filières de la liste, sans doublon et triées', () => {
  expect(filieresDesOffres([OFFRE, { ...OFFRE, id: 2 }, { ...OFFRE, id: 3, id_filiere: 5, filiere: 'GEA' }])).toEqual([
    { id: 5, nom: 'GEA' },
    { id: 3, nom: 'IIIA' },
  ]);
  expect(filieresDesOffres([])).toEqual([]);
});

test('filtre : recherche sur le titre, l’entreprise et la ville, puis filière', () => {
  const autre = { ...OFFRE, id: 2, titre: 'Stage Marketing', entreprise: 'Media Plus', ville: 'Rabat', id_filiere: 5, filiere: 'GEA' };
  expect(offresFiltrees([OFFRE, autre]).length).toBe(2);
  expect(offresFiltrees([OFFRE, autre], { recherche: 'casablanca' }).map((o) => o.id)).toEqual([1]);
  expect(offresFiltrees([OFFRE, autre], { idFiliere: 5 }).map((o) => o.id)).toEqual([2]);
  expect(offresFiltrees([OFFRE, autre], { recherche: 'zzz' }).length).toBe(0);
});

test('un lien qui n’est pas en https n’est pas proposé ; Postuler prend le https, sinon le courriel', () => {
  expect(lienCandidature(OFFRE)).toBe('https://exemple.ma/stage');
  expect(lienCandidature({ lien_candidature: 'http://exemple.ma/stage' })).toBeNull();
  expect(lienCandidature({ lien_candidature: 'javascript:alert(1)' })).toBeNull();
  expect(lienCandidature({})).toBeNull();
  expect(postuler({ lien_candidature: 'https://exemple.ma/stage', contact_email: 'stage@exemple.ma' })).toEqual({ type: 'lien', valeur: 'https://exemple.ma/stage' });
  expect(postuler({ lien_candidature: 'http://exemple.ma/stage', contact_email: 'stage@exemple.ma' })).toEqual({ type: 'courriel', valeur: 'stage@exemple.ma' });
  expect(postuler({ lien_candidature: 'http://exemple.ma/stage' })).toBeNull();
});

test('la ville et le tri restent sur le téléphone : le chemin n’ajoute que la filière et le niveau', () => {
  expect(cheminOffres()).toBe('/offres-stage');
  expect(cheminOffres({ idFiliere: 3, niveau: '3A' })).toBe('/offres-stage?id_filiere=3&niveau=3A');
  expect(cheminOffres({ idFiliere: 'abc', niveau: '   ' })).toBe('/offres-stage');
  expect(cleCacheOffres()).toBe('stages.offres');
  const autre = { ...OFFRE, id: 2, entreprise: 'Media Plus', ville: 'Rabat', debut: '2026-12-20', gratification: null, devise: null };
  expect(filtrerSurLeTelephone([OFFRE, autre], { ville: 'Rabat', tri: 'entreprise', quand: '2026-12-09' }).map((o) => o.id)).toEqual([2]);
  expect(cheminOffres()).toBe('/offres-stage');
});

test('tri : l’ordre du serveur, l’entreprise, puis le début le plus proche', () => {
  const loin = { ...OFFRE, id: 1, entreprise: 'Zebra', debut: '2026-01-01' };
  const proche = { ...OFFRE, id: 2, entreprise: 'Atlas', debut: '2026-12-15' };
  const sansDate = { ...OFFRE, id: 3, entreprise: 'Media', debut: null };
  expect(trierOffres([proche, loin, sansDate], 'recente').map((o) => o.id)).toEqual([2, 1, 3]);
  expect(trierOffres([proche, loin, sansDate], 'entreprise').map((o) => o.id)).toEqual([2, 3, 1]);
  expect(trierOffres([loin, sansDate, proche], 'debut', '2026-12-09').map((o) => o.id)).toEqual([2, 1, 3]);
});

test('période et gratification se décident sur le téléphone, sans seuil de prix', () => {
  const quand = '2026-12-09';
  expect(dansLaPeriode(OFFRE, 'enCours', quand)).toBe(true);
  expect(dansLaPeriode({ debut: '2027-01-01' }, 'aVenir', quand)).toBe(true);
  expect(dansLaPeriode({ fin: '2026-01-01' }, 'passees', quand)).toBe(true);
  expect(dansLaPeriode({}, 'enCours', quand)).toBe(false);
  expect(selonGratification(OFFRE, 'avec')).toBe(true);
  expect(selonGratification({ gratification: null }, 'sans')).toBe(true);
  expect(selonGratification(OFFRE, 'toutes')).toBe(true);
});

test('la carte ne contient ni l’auteur, ni le jeton, ni le statut', () => {
  const secret = 'jeton-interdit-9f3a';
  const carte = carteOffre({ ...OFFRE, id_user_auteur: 42, jeton_partage: secret, statut: 'publiee', auteur: 'Auteur Interdit' });
  expect(Object.keys(carte).sort()).toEqual(['dates', 'entreprise', 'prix', 'titre', 'ville']);
  const texte = JSON.stringify(carte);
  expect(texte).not.toContain(secret);
  expect(texte).not.toContain('Auteur Interdit');
  expect(texte).not.toContain('id_user_auteur');
  expect(texte).not.toContain('publiee');
});

test('hors connexion, la liste en cache est relue, et la liste complète sert si le filtre n’a pas encore été lu', () => {
  const autre = { ...OFFRE, id: 2, id_filiere: 5, niveau: '2A' };
  const complet = { donnees: [OFFRE, autre], le: '2026-12-09T18:00:00.000Z' };
  expect(offresDepuisCache({ donnees: [OFFRE], le: '2026-12-09T19:00:00.000Z' }, complet, { idFiliere: 3 })).toEqual({
    offres: [OFFRE],
    le: '2026-12-09T19:00:00.000Z',
  });
  expect(offresDepuisCache(null, complet, { idFiliere: 5, niveau: '2A' })).toEqual({
    offres: [autre],
    le: '2026-12-09T18:00:00.000Z',
  });
  expect(offresDepuisCache(null, null, {})).toBeNull();
});

test('filtres combinés, et leur nombre (le tri n’en fait pas partie)', () => {
  const autre = { ...OFFRE, id: 2, titre: 'Stage Marketing', entreprise: 'Media Plus', ville: 'Rabat', niveau: '2A', debut: '2027-02-01', fin: '2027-06-30', gratification: null };
  const quand = '2026-12-09';
  const vus = filtrerSurLeTelephone([OFFRE, autre], { ville: 'Casablanca', periode: 'enCours', gratification: 'avec', tri: 'entreprise', quand });
  expect(vus.map((o) => o.id)).toEqual([1]);
  expect(nombreFiltresActifs({ ville: 'Casablanca', niveau: '3A', periode: 'enCours', gratification: 'avec', gardees: true })).toBe(5);
  expect(nombreFiltresActifs({ periode: 'toutes', gratification: 'toutes' })).toBe(0);
  expect(nombreFiltresActifs({ ville: 'Rabat', periode: 'aVenir' })).toBe(2);
});

test('étiquette « nouvelle » : moins de 7 jours, pas 7', () => {
  const quand = '2026-12-10';
  expect(estNouvelle({ publiee_le: '2026-12-10T08:00:00.000Z' }, quand)).toBe(true);
  expect(estNouvelle({ publiee_le: '2026-12-04' }, quand)).toBe(true);
  expect(estNouvelle({ publiee_le: '2026-12-03' }, quand)).toBe(false);
  expect(estNouvelle({ publiee_le: '2026-12-11' }, quand)).toBe(false);
  expect(estNouvelle({}, quand)).toBe(false);
  expect(etiquettesOffre({ ...OFFRE, publiee_le: '2026-12-09' }, quand).map((e) => e.cle)).toEqual(['gratification', 'niveau', 'nouvelle']);
  expect(etiquettesOffre({ titre: 'Sans', publiee_le: '2026-12-01' }, quand)).toEqual([]);
});
