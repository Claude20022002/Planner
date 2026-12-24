// Rôle : actions d'une séance pour l'enseignant (MOB-16, lot 1b) : bouton « Actions de la séance » sur la carte, feuille d'actions, appel (MOB-02), absence à la journée, demande de report avec créneaux libres ; conditions propres à chaque action, brouillon conservé, réponses périmées ignorées, textes français et anglais.
import fs from 'fs';
import path from 'path';
import React from 'react';
import { AccessibilityInfo } from 'react-native';
import { aujourdhui, dansJours } from '../../shared/dates.js';
import { formatDayLabel, toLocalISODate } from '../../shared/session.js';
import { doublerEcrans, parEtiquette, parRole, texteEcrit } from '../aides-test/ecrans';

let session = null;
const routeur = {};
const parametres = {};
jest.mock('../src/verre/Feuille', () => require('../aides-test/feuille'));
jest.doMock('../src/auth/AuthContext', () => ({ useAuth: () => session }));
jest.doMock('../src/api/client', () => ({ planner: jest.fn() }));
// Heure figée à 7 h du jour : sans elle, entre 9 h et 10 h, la séance du jour est « en cours » et l'étiquette de la carte
// prend « En cours » (CI rouge le 24 déc. à 9 h 38). Lue au rendu, après la définition de parJour.
jest.doMock('../src/hooks/useMaintenant', () => ({ __esModule: true, default: () => parJour(aujourdhui(), 7, 0) }));
const { act, monter } = doublerEcrans(jest, { routeur, parametres });

const i18n = require('../src/i18n').default;
const client = require('../src/api/client');
const CarteSeance = require('../src/semaine/CarteSeance').default;
const { dateEcrite } = require('../src/formulaire/ChampDate');
const { deA } = require('../src/quand');
const { demandeDeLaSeance, STATUTS_REPORT_EN_COURS } = require('../src/enseignant/seance/api');
const { rappelSeance, textesSeance, titreSeance } = require('../src/enseignant/seance/textes');
const { textesEnseignant } = require('../src/enseignant/textes');

const TX = textesSeance('fr');
const TX_EN = textesSeance('en');
const APPEL_FR = textesEnseignant('fr').appel.faire;
const APPEL_EN = textesEnseignant('en').appel.faire;
const ENSEIGNANT = { utilisateur: { id_user: 7 }, role: 'enseignant' };
const CO_ENSEIGNANT = { utilisateur: { id_user: 8 }, role: 'enseignant' };
const ETUDIANT = { utilisateur: { id_user: 9 }, role: 'etudiant' };

/** Date locale d'un jour « AAAA-MM-JJ » à l'heure dite */
const parJour = (iso, h, m) => {
  const [y, mo, d] = iso.split('-').map(Number);
  return new Date(y, mo - 1, d, h, m, 0, 0);
};
const seanceDuJour = (extra = {}) => {
  const date = aujourdhui();
  return {
    id: 12, course: 'Cours fictif', courseCode: 'MOD-A', courseType: 'CM', group: 'Groupe TD1',
    date, start: parJour(date, 9, 0), end: parJour(date, 10, 0), startLabel: '09:00', endLabel: '10:00',
    room: 'B12', teacher: 'M. Essai', teacherId: 7, status: 'planifie', peutAppeler: true, ...extra,
  };
};
const seanceFuture = (extra = {}) => {
  const date = dansJours(10);
  return seanceDuJour({ date, start: parJour(date, 9, 0), end: parJour(date, 10, 0), peutAppeler: false, ...extra });
};
const etiquetteCarte = (s) => `${deA(s.startLabel, s.endLabel, 'fr', { majuscule: true })}, ${s.course}, ${s.courseType}, ${s.room}, ${s.teacher}`;
/** Nom du bouton des actions d'une carte : il nomme sa séance (revue d'accessibilité, M2) */
const nomActions = (s, tx = TX) => `${tx.actions}, ${titreSeance(s)}`;
/** Appui qui porte exactement cette étiquette, le plus profond : jamais la carte qui l'englobe */
const bouton = (rendu, libelle) => {
  const trouves = rendu.root.findAll((n) => typeof n.props.onPress === 'function' && n.props.accessibilityLabel === libelle);
  return trouves[trouves.length - 1];
};
const champ = (rendu, libelle) => rendu.root.findAll((n) => typeof n.props.onChangeText === 'function' && n.props.accessibilityLabel === libelle)[0];
const differe = () => {
  let resoudre;
  let rejeter;
  const promesse = new Promise((res, rej) => { resoudre = res; rejeter = rej; });
  return { promesse, resoudre, rejeter };
};
const creneau = (date, idCreneau, debut, fin, salle) => ({ date, id_creneau: idCreneau, heure_debut: debut, heure_fin: fin, nom_salle: salle });

/** Serveur par défaut : aucune demande, aucun créneau libre, envois acceptés */
const serveur = () => {
  client.planner.mockImplementation((chemin, options = {}) => {
    if (chemin.startsWith('/demandes-report/enseignant/')) return Promise.resolve([]);
    if (chemin === '/demandes-report/propositions') return Promise.resolve({ date: options.body?.date, propositions: [] });
    if (chemin === '/demandes-report') return Promise.resolve({ id_demande: 31, id_affectation: options.body?.id_affectation, statut_demande: 'en_attente' });
    if (chemin === '/imprevus/absences') {
      return Promise.resolve({ absence: { id_user: 7, date_debut: options.body.date_debut, date_fin: options.body.date_fin, motif: options.body.motif }, seances: [] });
    }
    return Promise.resolve([]);
  });
};
const monterCarte = (seance, props = {}) => monter(CarteSeance, { seance, onPress: jest.fn(), ...props });
const ouvrir = async (seance, props) => {
  const rendu = await monterCarte(seance, props);
  await act(async () => bouton(rendu, nomActions(seance)).props.onPress());
  await act(async () => {});
  return rendu;
};
const ouvrirFormulaire = async (rendu, libelle) => {
  await act(async () => bouton(rendu, libelle).props.onPress());
  await act(async () => {});
};
/** Champ Date : ouvre le mois de `base`, avance d'un mois et touche le 15 du mois suivant */
const prendreLe15Suivant = async (rendu, etiquetteDate, base) => {
  await act(async () => bouton(rendu, etiquetteDate).props.onPress());
  await act(async () => bouton(rendu, 'Mois suivant').props.onPress());
  const [y, m] = base.split('-').map(Number);
  const cible = new Date(y, m, 15, 12, 0, 0);
  const etiquetteJour = cible.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  await act(async () => bouton(rendu, etiquetteJour).props.onPress());
  return toLocalISODate(cible);
};

beforeEach(() => {
  jest.clearAllMocks();
  session = ENSEIGNANT;
  i18n.changeLanguage('fr');
  client.planner.mockReset();
  serveur();
  jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => {});
});
afterEach(() => {
  jest.restoreAllMocks();
});

describe('carte de séance', () => {
  test('enseignant : la carte garde son ouverture et ajoute un bouton nommé qui ouvre les actions', async () => {
    const seance = seanceDuJour();
    const onPress = jest.fn();
    const rendu = await monterCarte(seance, { onPress });
    expect(parEtiquette(rendu, nomActions(seance))).toHaveLength(1);
    await act(async () => bouton(rendu, etiquetteCarte(seance)).props.onPress());
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(texteEcrit(rendu)).not.toContain(TX.declarerAbsence);
    expect(client.planner).not.toHaveBeenCalled();
    await act(async () => bouton(rendu, nomActions(seance)).props.onPress());
    await act(async () => {});
    expect(texteEcrit(rendu)).toContain(titreSeance(seance));
    expect(texteEcrit(rendu)).toContain(rappelSeance(seance, 'fr'));
    expect(bouton(rendu, APPEL_FR)).toBeDefined();
    expect(bouton(rendu, TX.demanderReport)).toBeDefined();
    expect(bouton(rendu, TX.declarerAbsence)).toBeDefined();
    expect(client.planner).toHaveBeenCalledWith('/demandes-report/enseignant/7');
  });

  test('étudiant : aucun bouton d’actions, aucun appel au serveur, la carte inchangée', async () => {
    session = ETUDIANT;
    const onPress = jest.fn();
    const seance = seanceDuJour({ peutAppeler: false, teacherId: null });
    const rendu = await monterCarte(seance, { onPress });
    expect(bouton(rendu, nomActions(seance))).toBeUndefined();
    expect(texteEcrit(rendu)).not.toContain(TX.actions);
    await act(async () => bouton(rendu, etiquetteCarte(seance)).props.onPress());
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(client.planner).not.toHaveBeenCalled();
  });

  test('sans session connue : pas de bouton d’actions', async () => {
    session = null;
    const seance = seanceDuJour();
    const rendu = await monterCarte(seance);
    expect(bouton(rendu, nomActions(seance))).toBeUndefined();
  });

  test('co-enseignant : l’appel et l’absence, jamais le report ni la lecture de ses demandes', async () => {
    session = CO_ENSEIGNANT;
    const rendu = await ouvrir(seanceDuJour());
    expect(bouton(rendu, APPEL_FR)).toBeDefined();
    expect(bouton(rendu, TX.declarerAbsence)).toBeDefined();
    expect(bouton(rendu, TX.demanderReport)).toBeUndefined();
    expect(client.planner).not.toHaveBeenCalled();
  });

  test('séance à venir : ni appel, report et absence proposés ; annulée : l’absence seule', async () => {
    const future = await ouvrir(seanceFuture());
    expect(bouton(future, APPEL_FR)).toBeUndefined();
    expect(bouton(future, TX.demanderReport)).toBeDefined();
    expect(bouton(future, TX.declarerAbsence)).toBeDefined();
    const annulee = await ouvrir(seanceDuJour({ status: 'annule', peutAppeler: true }));
    expect(bouton(annulee, APPEL_FR)).toBeUndefined();
    expect(bouton(annulee, TX.demanderReport)).toBeUndefined();
    expect(bouton(annulee, TX.declarerAbsence)).toBeDefined();
  });

  test('Faire l’appel ferme la feuille et ouvre l’appel de la séance (MOB-02)', async () => {
    const seance = seanceDuJour();
    const rendu = await ouvrir(seance);
    await act(async () => bouton(rendu, APPEL_FR).props.onPress());
    expect(routeur.push).toHaveBeenLastCalledWith('/appel/12');
    expect(bouton(rendu, TX.declarerAbsence)).toBeUndefined();
    expect(texteEcrit(rendu)).not.toContain(titreSeance(seance));
  });

  test('deux cartes : la feuille ouverte est celle de la carte touchée', async () => {
    const premiere = seanceDuJour({ id: 12, course: 'Cours A', group: 'Groupe TD1' });
    const seconde = seanceFuture({ id: 13, course: 'Cours B', group: 'Groupe TD2' });
    const DeuxCartes = () => (
      <>
        <CarteSeance seance={premiere} onPress={() => {}} />
        <CarteSeance seance={seconde} onPress={() => {}} />
      </>
    );
    const rendu = await monter(DeuxCartes);
    const cartes = rendu.root.findAllByType(CarteSeance);
    const actions = cartes[1].findAll((n) => typeof n.type !== 'string' && typeof n.props.onPress === 'function' && n.props.accessibilityLabel === nomActions(seconde))[0];
    await act(async () => actions.props.onPress());
    await act(async () => {});
    expect(client.planner).toHaveBeenCalledWith('/demandes-report/enseignant/7');
    expect(texteEcrit(rendu)).toContain('Cours B, Groupe TD2');
    expect(texteEcrit(rendu)).not.toContain('Cours A, Groupe TD1');
    expect(bouton(rendu, APPEL_FR)).toBeUndefined();
    expect(bouton(rendu, TX.demanderReport)).toBeDefined();
  });

  test('report déjà demandé : l’état lu, sans nouveau report ; un refus laisse redemander', async () => {
    const seance = seanceFuture();
    client.planner.mockImplementation((chemin) => (
      chemin.startsWith('/demandes-report/enseignant/')
        ? Promise.resolve([{ id_demande: 20, id_affectation: String(seance.id), statut_demande: 'en_attente' }])
        : Promise.resolve([])
    ));
    const enCours = await ouvrir(seance);
    expect(texteEcrit(enCours)).toContain(TX.etats.en_attente);
    expect(bouton(enCours, TX.demanderReport)).toBeUndefined();
    client.planner.mockImplementation((chemin) => (
      chemin.startsWith('/demandes-report/enseignant/')
        ? Promise.resolve([{ id_demande: 21, id_affectation: seance.id, statut_demande: 'refuse' }])
        : Promise.resolve([])
    ));
    const refuse = await ouvrir(seance);
    expect(texteEcrit(refuse)).toContain(TX.etats.refuse);
    expect(bouton(refuse, TX.demanderReport)).toBeDefined();
  });
});

describe('déclarer une absence', () => {
  test('date préremplie et modifiable, portée dite avant l’envoi, motif exigé sans appel, reçu daté', async () => {
    const seance = seanceDuJour();
    const rendu = await ouvrir(seance);
    await ouvrirFormulaire(rendu, TX.declarerAbsence);
    expect(parEtiquette(rendu, `${TX.date}, ${dateEcrite(seance.date, 'fr')}`)).toHaveLength(1);
    expect(texteEcrit(rendu)).toContain(TX.confirmationAbsence(formatDayLabel(seance.date, 'fr')));
    await act(async () => bouton(rendu, TX.declarerAbsence).props.onPress());
    expect(texteEcrit(rendu)).toContain(TX.motifRequis);
    expect(AccessibilityInfo.announceForAccessibility).toHaveBeenCalledWith(TX.motifRequis);
    expect(client.planner.mock.calls.some(([chemin]) => chemin === '/imprevus/absences')).toBe(false);
    const choisi = await prendreLe15Suivant(rendu, `${TX.date}, ${dateEcrite(seance.date, 'fr')}`, seance.date);
    expect(parEtiquette(rendu, `${TX.date}, ${dateEcrite(choisi, 'fr')}`)).toHaveLength(1);
    expect(texteEcrit(rendu)).toContain(TX.confirmationAbsence(formatDayLabel(choisi, 'fr')));
    await act(async () => champ(rendu, TX.motif).props.onChangeText('  Motif fictif  '));
    await act(async () => bouton(rendu, TX.declarerAbsence).props.onPress());
    await act(async () => {});
    expect(client.planner).toHaveBeenCalledWith('/imprevus/absences', { method: 'POST', body: { date_debut: choisi, date_fin: choisi, motif: 'Motif fictif' } });
    expect(texteEcrit(rendu)).toContain(TX.absenceEnvoyee(formatDayLabel(choisi, 'fr')));
    expect(bouton(rendu, TX.retour)).toBeDefined();
  });

  test('un échec garde la date et le motif saisis, puis la relance aboutit', async () => {
    const seance = seanceDuJour();
    let envois = 0;
    client.planner.mockImplementation((chemin, options = {}) => {
      if (chemin.startsWith('/demandes-report/enseignant/')) return Promise.resolve([]);
      if (chemin === '/imprevus/absences') {
        envois += 1;
        return envois === 1
          ? Promise.reject({ statut: 500 })
          : Promise.resolve({ absence: { id_user: 7, date_debut: options.body.date_debut, date_fin: options.body.date_fin, motif: options.body.motif }, seances: [] });
      }
      return Promise.resolve([]);
    });
    const rendu = await ouvrir(seance);
    await ouvrirFormulaire(rendu, TX.declarerAbsence);
    await act(async () => champ(rendu, TX.motif).props.onChangeText('Motif fictif'));
    await act(async () => bouton(rendu, TX.declarerAbsence).props.onPress());
    await act(async () => {});
    expect(texteEcrit(rendu)).toContain(TX.erreurAbsence);
    expect(champ(rendu, TX.motif).props.value).toBe('Motif fictif');
    expect(parEtiquette(rendu, `${TX.date}, ${dateEcrite(seance.date, 'fr')}`)).toHaveLength(1);
    await act(async () => bouton(rendu, TX.declarerAbsence).props.onPress());
    await act(async () => {});
    expect(envois).toBe(2);
    expect(texteEcrit(rendu)).toContain(TX.absenceEnvoyee(formatDayLabel(seance.date, 'fr')));
  });
});

describe('demander un report', () => {
  test('créneaux libres lus pour demain, premier présélectionné, envoi du créneau choisi puis état en cours', async () => {
    const seance = seanceFuture();
    const demain = dansJours(1);
    const propositions = [creneau(demain, 501, '08:30', '10:00', 'Salle A'), creneau(demain, 502, '14:00', '15:30', 'Salle B')];
    const envoi = jest.fn(() => Promise.resolve({ id_demande: 40, id_affectation: seance.id, statut_demande: 'en_attente' }));
    client.planner.mockImplementation((chemin, options = {}) => {
      if (chemin.startsWith('/demandes-report/enseignant/')) return Promise.resolve([]);
      if (chemin === '/demandes-report/propositions') return Promise.resolve({ date: options.body.date, propositions });
      if (chemin === '/demandes-report') return envoi(options.body);
      return Promise.resolve([]);
    });
    const rendu = await ouvrir(seance);
    await ouvrirFormulaire(rendu, TX.demanderReport);
    expect(client.planner).toHaveBeenCalledWith('/demandes-report/propositions', { method: 'POST', body: { id_affectation: seance.id, date: demain } });
    expect(texteEcrit(rendu)).toContain(TX.nouveauCreneau);
    expect(texteEcrit(rendu)).toContain(TX.confirmationReport);
    const un = `${formatDayLabel(demain, 'fr')}, ${deA('08:30', '10:00', 'fr')}, Salle A`;
    const deux = `${formatDayLabel(demain, 'fr')}, ${deA('14:00', '15:30', 'fr')}, Salle B`;
    expect(parRole(rendu, 'radio').map((r) => [r.props.accessibilityLabel, r.props.accessibilityState.checked])).toEqual([[un, true], [deux, false]]);
    // Le groupe des créneaux est nommé pour le lecteur d'écran (revue d'accessibilité, M3)
    expect(parRole(rendu, 'radiogroup').map((g) => g.props.accessibilityLabel)).toEqual([TX.nouveauCreneau]);
    await act(async () => bouton(rendu, deux).props.onPress());
    expect(parRole(rendu, 'radio').map((r) => r.props.accessibilityState.checked)).toEqual([false, true]);
    await act(async () => bouton(rendu, TX.envoyerDemande).props.onPress());
    expect(texteEcrit(rendu)).toContain(TX.motifRequis);
    expect(envoi).not.toHaveBeenCalled();
    await act(async () => champ(rendu, TX.motif).props.onChangeText('Motif fictif'));
    await act(async () => bouton(rendu, TX.envoyerDemande).props.onPress());
    await act(async () => {});
    expect(envoi).toHaveBeenCalledWith({ id_affectation: seance.id, nouvelle_date: demain, id_creneau_nouveau: 502, motif: 'Motif fictif' });
    expect(texteEcrit(rendu)).toContain(TX.reportEnvoyee);
    await act(async () => bouton(rendu, TX.retour).props.onPress());
    expect(texteEcrit(rendu)).toContain(TX.etats.en_attente);
    expect(bouton(rendu, TX.demanderReport)).toBeUndefined();
  });

  test('changer de date relit les créneaux et ignore la réponse de l’ancienne date', async () => {
    const seance = seanceFuture();
    const demain = dansJours(1);
    const d1 = differe();
    const d2 = differe();
    const lues = [];
    client.planner.mockImplementation((chemin, options = {}) => {
      if (chemin.startsWith('/demandes-report/enseignant/')) return Promise.resolve([]);
      if (chemin === '/demandes-report/propositions') {
        lues.push(options.body.date);
        return lues.length === 1 ? d1.promesse : d2.promesse;
      }
      return Promise.resolve([]);
    });
    const rendu = await ouvrir(seance);
    await act(async () => bouton(rendu, TX.demanderReport).props.onPress());
    expect(lues).toEqual([demain]);
    const cible = await prendreLe15Suivant(rendu, `${TX.date}, ${dateEcrite(demain, 'fr')}`, demain);
    expect(lues).toEqual([demain, cible]);
    await act(async () => { d2.resoudre({ date: cible, propositions: [creneau(cible, 601, '09:00', '10:30', 'Salle C')] }); await Promise.resolve(); });
    const attendu = [`${formatDayLabel(cible, 'fr')}, ${deA('09:00', '10:30', 'fr')}, Salle C`];
    expect(parRole(rendu, 'radio').map((r) => r.props.accessibilityLabel)).toEqual(attendu);
    await act(async () => { d1.resoudre({ date: demain, propositions: [creneau(demain, 500, '08:00', '09:00', 'Salle A')] }); await Promise.resolve(); });
    expect(parRole(rendu, 'radio').map((r) => r.props.accessibilityLabel)).toEqual(attendu);
  });

  test('aucun créneau libre : la phrase, et l’envoi grisé avec sa raison écrite', async () => {
    const rendu = await ouvrir(seanceFuture());
    await ouvrirFormulaire(rendu, TX.demanderReport);
    expect(texteEcrit(rendu)).toContain(TX.aucunCreneau);
    expect(parRole(rendu, 'radio')).toHaveLength(0);
    const envoi = parEtiquette(rendu, TX.envoyerDemande)[0];
    expect(envoi.props.accessibilityState).toEqual({ busy: false, disabled: true });
    expect(envoi.props.accessibilityHint).toBe(TX.aucunCreneau);
  });

  test('une lecture qui échoue dit hors ligne puis Réessayer relit les créneaux', async () => {
    const seance = seanceFuture();
    const demain = dansJours(1);
    let lectures = 0;
    client.planner.mockImplementation((chemin, options = {}) => {
      if (chemin.startsWith('/demandes-report/enseignant/')) return Promise.resolve([]);
      if (chemin === '/demandes-report/propositions') {
        lectures += 1;
        return lectures === 1
          ? Promise.reject({ code: 'RESEAU' })
          : Promise.resolve({ date: options.body.date, propositions: [creneau(demain, 501, '08:30', '10:00', 'Salle A')] });
      }
      return Promise.resolve([]);
    });
    const rendu = await ouvrir(seance);
    await ouvrirFormulaire(rendu, TX.demanderReport);
    expect(texteEcrit(rendu)).toContain(TX.horsLigne);
    expect(bouton(rendu, TX.reessayer)).toBeDefined();
    await act(async () => bouton(rendu, TX.reessayer).props.onPress());
    await act(async () => {});
    expect(lectures).toBe(2);
    expect(parRole(rendu, 'radio').map((r) => r.props.accessibilityLabel)).toEqual([`${formatDayLabel(demain, 'fr')}, ${deA('08:30', '10:00', 'fr')}, Salle A`]);
    expect(texteEcrit(rendu)).not.toContain(TX.horsLigne);
  });

  test('un 409 montre la demande déjà en cours, sans reçu d’envoi', async () => {
    const seance = seanceFuture();
    const demain = dansJours(1);
    client.planner.mockImplementation((chemin, options = {}) => {
      if (chemin.startsWith('/demandes-report/enseignant/')) return Promise.resolve([]);
      if (chemin === '/demandes-report/propositions') return Promise.resolve({ date: options.body.date, propositions: [creneau(demain, 501, '08:30', '10:00', 'Salle A')] });
      if (chemin === '/demandes-report') return Promise.reject({ statut: 409 });
      return Promise.resolve([]);
    });
    const rendu = await ouvrir(seance);
    await ouvrirFormulaire(rendu, TX.demanderReport);
    await act(async () => champ(rendu, TX.motif).props.onChangeText('Motif fictif'));
    await act(async () => bouton(rendu, TX.envoyerDemande).props.onPress());
    await act(async () => {});
    expect(texteEcrit(rendu)).toContain(TX.etats.en_attente);
    expect(texteEcrit(rendu)).not.toContain(TX.reportEnvoyee);
    await act(async () => bouton(rendu, TX.retour).props.onPress());
    expect(texteEcrit(rendu)).toContain(TX.etats.en_attente);
    expect(bouton(rendu, TX.demanderReport)).toBeUndefined();
  });

  test('un 422 relit les créneaux et garde le motif saisi', async () => {
    const seance = seanceFuture();
    const demain = dansJours(1);
    let lectures = 0;
    client.planner.mockImplementation((chemin, options = {}) => {
      if (chemin.startsWith('/demandes-report/enseignant/')) return Promise.resolve([]);
      if (chemin === '/demandes-report/propositions') {
        lectures += 1;
        const liste = lectures === 1 ? [creneau(demain, 501, '08:30', '10:00', 'Salle A')] : [creneau(demain, 502, '14:00', '15:30', 'Salle B')];
        return Promise.resolve({ date: options.body.date, propositions: liste });
      }
      if (chemin === '/demandes-report') return Promise.reject({ statut: 422, code: 'AUCUN_CRENEAU_LIBRE' });
      return Promise.resolve([]);
    });
    const rendu = await ouvrir(seance);
    await ouvrirFormulaire(rendu, TX.demanderReport);
    await act(async () => champ(rendu, TX.motif).props.onChangeText('Motif fictif'));
    await act(async () => bouton(rendu, TX.envoyerDemande).props.onPress());
    await act(async () => {});
    expect(lectures).toBe(2);
    expect(texteEcrit(rendu)).toContain(TX.erreurReport);
    expect(parRole(rendu, 'radio').map((r) => r.props.accessibilityLabel)).toEqual([`${formatDayLabel(demain, 'fr')}, ${deA('14:00', '15:30', 'fr')}, Salle B`]);
    expect(champ(rendu, TX.motif).props.value).toBe('Motif fictif');
  });

  test('un 500 garde la date, le créneau et le motif saisis, avec le message', async () => {
    const seance = seanceFuture();
    const demain = dansJours(1);
    client.planner.mockImplementation((chemin, options = {}) => {
      if (chemin.startsWith('/demandes-report/enseignant/')) return Promise.resolve([]);
      if (chemin === '/demandes-report/propositions') return Promise.resolve({ date: options.body.date, propositions: [creneau(demain, 501, '08:30', '10:00', 'Salle A')] });
      if (chemin === '/demandes-report') return Promise.reject({ statut: 500 });
      return Promise.resolve([]);
    });
    const rendu = await ouvrir(seance);
    await ouvrirFormulaire(rendu, TX.demanderReport);
    await act(async () => champ(rendu, TX.motif).props.onChangeText('Motif fictif'));
    await act(async () => bouton(rendu, TX.envoyerDemande).props.onPress());
    await act(async () => {});
    expect(texteEcrit(rendu)).toContain(TX.erreurReport);
    expect(champ(rendu, TX.motif).props.value).toBe('Motif fictif');
    expect(parEtiquette(rendu, `${TX.date}, ${dateEcrite(demain, 'fr')}`)).toHaveLength(1);
    expect(parRole(rendu, 'radio').map((r) => r.props.accessibilityState.checked)).toEqual([true]);
  });
});

describe('en anglais', () => {
  test('les mêmes actions et formulaires, avec les libellés anglais', async () => {
    i18n.changeLanguage('en');
    const seance = seanceFuture();
    const demain = dansJours(1);
    client.planner.mockImplementation((chemin, options = {}) => {
      if (chemin.startsWith('/demandes-report/enseignant/')) return Promise.resolve([]);
      if (chemin === '/demandes-report/propositions') return Promise.resolve({ date: options.body.date, propositions: [creneau(demain, 501, '08:30', '10:00', 'Room A')] });
      return Promise.resolve([]);
    });
    const rendu = await monterCarte(seance);
    await act(async () => bouton(rendu, nomActions(seance, TX_EN)).props.onPress());
    await act(async () => {});
    expect(bouton(rendu, APPEL_EN)).toBeUndefined();
    expect(bouton(rendu, TX_EN.demanderReport)).toBeDefined();
    expect(bouton(rendu, TX_EN.declarerAbsence)).toBeDefined();
    await ouvrirFormulaire(rendu, TX_EN.demanderReport);
    expect(texteEcrit(rendu)).toContain(TX_EN.nouveauCreneau);
    expect(texteEcrit(rendu)).toContain(TX_EN.confirmationReport);
    expect(parRole(rendu, 'radio')[0].props.accessibilityLabel).toBe(`${formatDayLabel(demain, 'en')}, ${deA('08:30', '10:00', 'en')}, Room A`);
    await act(async () => bouton(rendu, TX_EN.retour).props.onPress());
    await ouvrirFormulaire(rendu, TX_EN.declarerAbsence);
    expect(parEtiquette(rendu, `${TX_EN.date}, ${dateEcrite(seance.date, 'en')}`)).toHaveLength(1);
    expect(texteEcrit(rendu)).toContain(TX_EN.confirmationAbsence(formatDayLabel(seance.date, 'en')));
    expect(bouton(rendu, TX_EN.declarerAbsence)).toBeDefined();
  });
});

describe('textes, api et branchement', () => {
  test('libellés français et anglais du lot, les cinq états, titre et rappel de la séance', () => {
    expect(textesSeance('fr')).toBe(TX);
    expect(textesSeance('fr-CA')).toBe(TX);
    expect(textesSeance('en-GB')).toBe(TX_EN);
    expect(Object.keys(TX.etats)).toEqual(['en_attente', 'approuve', 'refuse', 'a_confirmer', 'a_reprogrammer']);
    expect(Object.keys(TX_EN.etats)).toEqual(Object.keys(TX.etats));
    expect([TX.actions, TX.declarerAbsence, TX.titreAbsence, TX.demanderReport, TX.envoyerDemande, TX.reessayer, TX.retour]).toEqual([
      'Actions de la séance', 'Déclarer une absence', 'Déclarer une absence pour cette journée', 'Demander un report', 'Envoyer la demande', 'Réessayer', 'Retour',
    ]);
    expect([TX_EN.actions, TX_EN.declarerAbsence, TX_EN.titreAbsence, TX_EN.demanderReport, TX_EN.envoyerDemande, TX_EN.reessayer, TX_EN.retour]).toEqual([
      'Class session actions', 'Report an absence', 'Report an absence for this day', 'Request rescheduling', 'Send request', 'Try again', 'Back',
    ]);
    const seance = seanceDuJour();
    expect(titreSeance(seance)).toBe('Cours fictif, Groupe TD1');
    expect(titreSeance({ course: 'Cours fictif' })).toBe('Cours fictif');
    expect(rappelSeance(seance, 'fr')).toBe(`${formatDayLabel(seance.date, 'fr')}, ${deA('09:00', '10:00', 'fr')}`);
    expect(rappelSeance({ startLabel: '09:00', endLabel: '10:00' }, 'en')).toBe(deA('09:00', '10:00', 'en'));
  });

  test('demande de la séance et états qui bloquent une nouvelle demande', () => {
    expect(STATUTS_REPORT_EN_COURS).toEqual(['en_attente', 'a_confirmer', 'a_reprogrammer']);
    const demandes = [
      { id_demande: 2, id_affectation: '12', statut_demande: 'refuse' },
      { id_demande: 1, id_affectation: 12, statut_demande: 'approuve' },
    ];
    expect(demandeDeLaSeance(demandes, 12)).toEqual(demandes[0]);
    expect(demandeDeLaSeance(demandes, 13)).toBeNull();
    expect(demandeDeLaSeance(null, 12)).toBeNull();
  });

  test('fichiers du lot et carte commune branchée dans Aujourd’hui, Planning et le jour', () => {
    const dossier = path.join(__dirname, '..', 'src', 'enseignant', 'seance');
    for (const f of ['ActionsSeance.jsx', 'DeclarerAbsence.jsx', 'DemanderReport.jsx', 'api.js', 'textes.js']) {
      expect(fs.existsSync(path.join(dossier, f))).toBe(true);
    }
    const lire = (...morceaux) => fs.readFileSync(path.join(__dirname, '..', 'src', ...morceaux), 'utf8');
    expect(lire('app', '(onglets)', 'index.jsx')).toContain('<CarteSeance groupee seance={s} onPress={() => ouvrir(s)} />');
    expect(lire('app', '(onglets)', 'semaine.jsx')).toContain('<CarteSeance seance={item} onPress={() => ouvrir(item)} />');
    expect(lire('semaine', 'DetailJour.jsx')).toContain('<CarteSeance key={s.id} seance={s} onPress={() => onSeance(s)} />');
    const carte = lire('semaine', 'CarteSeance.jsx');
    expect(carte).toContain("const enseignant = role === 'enseignant';");
    // le parcours étudiant n'ouvre rien de plus : bouton et feuille sont réservés à l'enseignant
    expect(carte.match(/\{enseignant/g)).toHaveLength(2);
    expect(carte).toContain('{enseignant && actions ? <ActionsSeance seance={s} fermer={() => setActions(false)} /> : null}');
  });
});
