/** MOB-08 : horloge d'une saisie hors ligne, règles du brouillon et du lot scellé, identifiants. */
import { creerHorloge, horlogeValide, instantEstime, mesurerSaisie, TOLERANCE_MS } from '../src/appel/horsLigne/horloge';
import { uuidV4 } from '../src/appel/horsLigne/identifiants';
import {
  bandeauDe,
  choixAnterieurs,
  choixComplet,
  cochesProvisoires,
  decisionApresEnvoi,
  lotDe,
  manquants,
  preparationExpiree,
  resumeChoix,
  statutChoisi,
} from '../src/appel/horsLigne/regles';

// Séance du 8 décembre 2026, 10:00 heure murale du téléphone (même jour dans tout fuseau)
const BASE = new Date(2026, 11, 8, 10, 0, 0).getTime();
const JOUR = '2026-12-08';
const verrou = (extra = {}) => ({
  serveur_le: BASE,
  repere_le: BASE - 60_000,
  session_expire_le: BASE + 4 * 3600_000,
  expire_le: BASE + 7 * 24 * 3600_000,
  ...extra,
});
const attendus = [
  { id_user: 3, prenom: 'Awa', nom: 'Diallo', statut: null },
  { id_user: 1, prenom: 'Bilal', nom: 'Tazi', statut: 'present' },
];
const coche = (declare, ecoule) => ({ declare, ecoule });

describe('horloge de saisie', () => {
  test('une horloge complète est valide et son instant estimé suit le temps écoulé', () => {
    const horloge = creerHorloge(verrou(), BASE, 0);
    expect(horlogeValide(horloge, BASE, 0)).toBe(true);
    expect(instantEstime(horloge, BASE + 5000, 5000)).toBe(BASE + 5000);
  });

  test('la préparation échue ne couvre plus aucune saisie', () => {
    const horloge = creerHorloge(verrou({ expire_le: BASE + 60_000 }), BASE, 0);
    expect(horlogeValide(horloge, BASE + 60_000, 60_000)).toBe(false);
    expect(mesurerSaisie(horloge, JOUR, BASE + 60_000, 60_000)).toBeNull();
  });

  test('la fin de session du serveur borne aussi la saisie', () => {
    const horloge = creerHorloge(verrou({ session_expire_le: BASE + 30_000 }), BASE, 0);
    expect(horlogeValide(horloge, BASE + 30_001, 30_001)).toBe(false);
  });

  test('un verrou incomplet vaut échéance', () => {
    expect(horlogeValide(creerHorloge({}, BASE, 0), BASE, 0)).toBe(false);
    expect(horlogeValide(null, BASE, 0)).toBe(false);
  });

  test('une heure d appareil revenue en arrière invalide l horloge', () => {
    const horloge = creerHorloge(verrou(), BASE, 0);
    expect(horlogeValide(horloge, BASE - 1000, 0)).toBe(false);
  });

  test('la mesure d une coche donne l heure déclarée et le temps écoulé depuis l ancre', () => {
    const horloge = creerHorloge(verrou(), BASE, 0);
    expect(mesurerSaisie(horloge, JOUR, BASE + 5000, 5000)).toEqual({ declare: BASE + 5000, ecoule: 65_000 });
  });

  test('l horloge monotone couvre une heure murale suspecte', () => {
    const horloge = creerHorloge(verrou(), BASE, 0);
    // heure murale en avance de 4 min, mais 5 s seulement se sont écoulés : la mesure reste
    expect(mesurerSaisie(horloge, JOUR, BASE + 240_000, 5000)).toEqual({ declare: BASE + 240_000, ecoule: 65_000 });
  });

  test('après un redémarrage, l écart mural reprend quand la monotone est repartie de zéro', () => {
    const horloge = creerHorloge(verrou(), BASE, 5000);
    // redémarrage : la monotone repart à 100 ms, une heure s'est écoulée côté mur
    expect(mesurerSaisie(horloge, JOUR, BASE + 3600_000, 100)).toEqual({ declare: BASE + 3600_000, ecoule: 3_660_000, provisoire: true });
  });

  test('un repère déjà marqué rompu reste provisoire même si la monotone a dépassé l ancien ancrage', () => {
    const horloge = creerHorloge(verrou(), BASE, 0, true);
    expect(mesurerSaisie(horloge, JOUR, BASE + 5000, 60_000)).toEqual({ declare: BASE + 5000, ecoule: 65_000, provisoire: true });
  });

  test('plus de dix minutes d écart entre déclaré et estimé : refus', () => {
    const horloge = creerHorloge(verrou(), BASE, 0);
    expect(mesurerSaisie(horloge, JOUR, BASE + TOLERANCE_MS + 1000, 0)).toBeNull();
  });

  test('une heure antérieure à l ancre est refusée', () => {
    const horloge = creerHorloge(verrou(), BASE, 0);
    expect(mesurerSaisie(horloge, JOUR, BASE - 120_000, 0)).toBeNull();
  });

  test('un autre jour que celui de la séance est refusé', () => {
    const horloge = creerHorloge(verrou(), BASE, 0);
    expect(mesurerSaisie(horloge, '2026-12-09', BASE + 5000, 5000)).toBeNull();
  });
});

describe('brouillon et lot scellé', () => {
  const choisis = { 3: { statut: 'retard', ...coche(BASE + 5000, 65_000) }, 1: { statut: 'present', ...coche(BASE + 4000, 64_000) } };

  test('un statut hors des trois admis ne compte pas comme un choix', () => {
    expect(statutChoisi(choisis, 3)).toBe('retard');
    expect(statutChoisi({ 3: { statut: 'excuse' } }, 3)).toBeNull();
  });

  test('ce qui manque est listé, et distinct d une absence explicite', () => {
    expect(manquants(attendus, { 1: { statut: 'present' } })).toEqual([attendus[0]]);
    expect(manquants(attendus, { 1: { statut: 'present' }, 3: { statut: 'absent' } })).toEqual([]);
    expect(choixComplet([], {})).toBe(false);
    expect(choixComplet(attendus, choisis)).toBe(true);
  });

  test('le compteur compte les retards comme présents', () => {
    expect(resumeChoix(attendus, choisis)).toEqual({ attendus: 2, choisis: 2, presents: 2, retards: 1 });
    expect(resumeChoix(attendus, {})).toEqual({ attendus: 2, choisis: 0, presents: 0, retards: 0 });
  });

  test('le lot scellé trie les choix par identifiant et ne garde que le contrat', () => {
    const fin = coche(BASE + 6000, 66_000);
    const lot = lotDe(attendus, choisis, '11111111-1111-4111-8111-111111111111', fin);
    expect(lot.lot).toBe('11111111-1111-4111-8111-111111111111');
    expect(lot.fin).toEqual(fin);
    expect(lot.choix.map((c) => c.id)).toEqual([1, 3]);
    expect(lot.choix[0]).toEqual({ id: 1, statut: 'present', declare: BASE + 4000, ecoule: 64_000 });
  });

  test('un lot provisoire garde la marque dans le lot et dans ses choix', () => {
    const fin = coche(BASE + 6000, 66_000);
    const avecProvisoire = { ...choisis, 3: { ...choisis[3], provisoire: true } };
    const lot = lotDe(attendus, avecProvisoire, '11111111-1111-4111-8111-111111111111', fin);
    expect(lot.provisoire).toBe(true);
    expect(lot.choix.find((c) => c.id === 3)).toEqual(expect.objectContaining({ provisoire: true }));
    expect(lot.choix.find((c) => c.id === 1)).not.toHaveProperty('provisoire');
    expect(lotDe(attendus, choisis, '11111111-1111-4111-8111-111111111111', { ...fin, provisoire: true }).provisoire).toBe(true);
    expect(lotDe(attendus, choisis, '11111111-1111-4111-8111-111111111111', fin)).not.toHaveProperty('provisoire');
  });

  test('une préparation est dite provisoire par son repère, ses choix ou son lot', () => {
    expect(cochesProvisoires(null)).toBe(false);
    expect(cochesProvisoires({ repere_rompu: false, choisis: {}, lot: null })).toBe(false);
    expect(cochesProvisoires({ repere_rompu: true })).toBe(true);
    expect(cochesProvisoires({ choisis: { 1: { statut: 'present', provisoire: true } } })).toBe(true);
    expect(cochesProvisoires({ lot: { provisoire: true } })).toBe(true);
  });

  test('un choix postérieur à la fin du lot est refusé', () => {
    const fin = coche(BASE + 3000, 63_000);
    expect(choixAnterieurs(choisis, fin)).toBe(false);
    expect(choixAnterieurs(choisis, coche(BASE + 9000, 69_000))).toBe(true);
  });
});

describe('issue d un envoi', () => {
  test('un droit retiré purge les noms', () => {
    expect(decisionApresEnvoi({ statut: 403, code: 'DROIT_RETIRE' })).toEqual({ etat: 'refuse', code: 'DROIT_RETIRE', purger: true });
    expect(decisionApresEnvoi({ statut: 403 })).toEqual({ etat: 'refuse', code: 'DROIT_RETIRE', purger: true });
  });

  test('une préparation échue ou un délai dépassé purge aussi', () => {
    expect(decisionApresEnvoi({ code: 'REPERE_INDISPONIBLE' })).toEqual({ etat: 'refuse', code: 'REPERE_INDISPONIBLE', purger: true });
    expect(decisionApresEnvoi({ code: 'DELAI_DEPASSE' })).toEqual({ etat: 'refuse', code: 'DELAI_DEPASSE', purger: true });
  });

  test('un conflit garde le brouillon pour la comparaison en ligne', () => {
    for (const code of ['APPEL_MODIFIE', 'HEURE_INCOHERENTE', 'LOT_INCOMPLET', 'LOT_INVALIDE', 'LOT_REUTILISE']) {
      expect(decisionApresEnvoi({ statut: 409, code })).toEqual({ etat: 'refuse', code, purger: false });
    }
  });

  test('une session expirée laisse le lot en attente', () => {
    expect(decisionApresEnvoi({ statut: 401 })).toEqual({ etat: 'attente', code: 'SESSION', purger: false });
  });

  test('une panne réseau ou une erreur inconnue laisse le lot en attente', () => {
    expect(decisionApresEnvoi({ statut: 0, code: 'RESEAU' })).toEqual({ etat: 'attente', code: 'RESEAU', purger: false });
    expect(decisionApresEnvoi(undefined)).toEqual({ etat: 'attente', code: 'RESEAU', purger: false });
  });
});

describe('bandeau d une préparation', () => {
  test('le refus prime, puis l échéance, puis l envoi', () => {
    expect(bandeauDe({ etat: 'refuse', code: 'APPEL_MODIFIE', expireLe: 0 }, BASE)).toBe('APPEL_MODIFIE');
    expect(bandeauDe({ etat: 'envoye', expireLe: BASE - 1 }, BASE)).toBe('EXPIRE');
    expect(bandeauDe({ etat: 'envoye', expireLe: BASE + 1 }, BASE)).toBe('ENVOYE');
    expect(bandeauDe({ etat: 'brouillon', expireLe: BASE + 1 }, BASE)).toBeNull();
  });

  test('une préparation est échue à sa limite, pas avant', () => {
    expect(preparationExpiree(BASE, BASE)).toBe(true);
    expect(preparationExpiree(BASE + 1, BASE)).toBe(false);
  });
});

describe('identifiants', () => {
  test('l appareil et le lot reçoivent un UUID v4 au format du serveur', () => {
    const format = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
    const tirage = uuidV4();
    expect(tirage).toMatch(format);
    expect(uuidV4()).not.toBe(tirage);
  });
});
