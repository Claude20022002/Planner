// Rôle : mise en page (audit MOB-15, lot 9) : listes groupées, une action principale par écran, filtres choisis visibles, actions rares derrière « Plus ».
import fs from 'fs';
import path from 'path';
import React from 'react';
import { Alert } from 'react-native';
import { bouton, doublerEcrans, parEtiquette, texteEcrit } from '../aides-test/ecrans';

const parametres = {};
const routeur = {};
jest.mock('../src/verre/Verre', () => ({ FondFlou: () => null, Verre: () => null, useMargeOnglets: () => 0 }));
jest.mock('../src/ui/BadgeEcole', () => () => null);
const { act, monter } = doublerEcrans(jest, { parametres, routeur });
const ANNONCES = Array.from({ length: 7 }, (_, i) => ({ id: i + 1, titre: `Annonce fictive ${i + 1}`, corps: 'Texte', cible: 'Toute l’école', date: '2026-12-10T09:00:00', lu_le: i ? '2026-12-10T10:00:00' : null }));
const mockDonnees = {
  ANNONCES_MAX: 200,
  chargerAlertes: jest.fn(async () => []),
  marquerAlertesLues: jest.fn(async () => {}),
  marquerAlerteLue: jest.fn(async () => {}),
  chargerAnnonces: jest.fn(async () => ({ annonces: ANNONCES, non_lues: 1 })),
  chargerFilieres: jest.fn(async () => [{ id: 2, nom: 'Filière fictive' }, { id: 3, nom: 'Autre filière' }]),
  listerLiensEcole: jest.fn(async () => ({ data: [] })),
  listerMesDepots: jest.fn(async () => ({ data: [] })),
  listerDocumentsBibliotheque: jest.fn(async () => ({ data: [] })),
  retirerDocumentBibliotheque: jest.fn(),
  chargerIdeesProjet: jest.fn(async () => ({ idees: [], suite: false })),
  retirerIdee: jest.fn(),
};
jest.doMock('../src/api/donnees', () => mockDonnees);
const mockUtilisateur = { id_user: 4 };
jest.doMock('../src/auth/AuthContext', () => ({ useAuth: () => ({ utilisateur: mockUtilisateur }) }));
const mockDemandes = { listerDemandes: jest.fn() };
jest.doMock('../src/documents/demandesApi', () => mockDemandes);
const mockQuestions = { chargerFil: jest.fn(), retirerQuestion: jest.fn(), signalerQuestion: jest.fn() };
jest.doMock('../src/questions/api', () => mockQuestions);

const lire = (...p) => fs.readFileSync(path.join(__dirname, '..', 'src', ...p), 'utf8');
const toucher = (rendu, libelle) => act(async () => { await bouton(rendu, libelle).props.onPress(); });

describe('listes groupées (G3-6)', () => {
  test('un bloc, un filet entre deux lignes ; rien sans ligne', async () => {
    const Groupe = require('../src/ui/Groupe').default;
    const ligne = (n) => React.createElement('Ligne', { key: n });
    const filets = (rendu) => rendu.root.findAll((n) => n.type === 'View' && /\bh-px\b/.test(n.props.className ?? '')).length;
    expect(filets(await monter(Groupe, { children: [ligne(1), ligne(2), ligne(3)] }))).toBe(2);
    expect(filets(await monter(Groupe, { children: [ligne(1), null] }))).toBe(0);
    expect((await monter(Groupe, { children: [] })).toJSON()).toBeNull();
  });

  test('sur l’accueil, seule la vedette est une carte', () => {
    for (const f of [['app', '(onglets)', 'index.jsx'], ['accueil', 'BlocAVenir.jsx'], ['accueil', 'BlocChangements.jsx']]) {
      expect(lire(...f)).toMatch(/<Groupe/);
      expect(lire(...f)).not.toMatch(/rounded-petit bg-cellule/);
    }
    expect(lire('app', '(onglets)', 'index.jsx').match(/<CarteSeance groupee/g)).toHaveLength(2);
  });
});

describe('annonces (G3-12)', () => {
  test('Alertes mêle les annonces au fil, sans plafond de cinq (lot 13o)', async () => {
    const rendu = await monter(require('../src/app/alertes').default);
    expect(texteEcrit(rendu)).toContain('Annonce fictive 1');
    expect(texteEcrit(rendu)).toContain('Annonce fictive 7');
    // « Toutes les annonces » n'apparaît que lorsque le fil a lu autant d'annonces qu'il en demande (alertes-ecran.test.js)
    expect(texteEcrit(rendu)).not.toContain('Toutes les annonces');
  });

  test('la liste complète les montre toutes, dit la non lue, ouvre une annonce', async () => {
    const rendu = await monter(require('../src/app/annonces').default);
    expect(mockDonnees.chargerAnnonces).toHaveBeenLastCalledWith(200);
    expect(texteEcrit(rendu)).toContain('Annonce fictive 7');
    expect(parEtiquette(rendu, /^Non lue\. Annonce fictive 1\./).length).toBeGreaterThan(0);
    await toucher(rendu, 'Annonce fictive 7. Toute l’école');
    expect(routeur.push).toHaveBeenLastCalledWith('/annonce/7');
  });
});

describe('une action principale', () => {
  const actionFixe = (rendu) => rendu.root.findAllByType(require('../src/ui/PiedAction').default);

  test('Mes documents : en tête sans demande, fixe en bas avec des demandes (G7-2)', async () => {
    const Documents = require('../src/app/documents/index').default;
    mockDemandes.listerDemandes.mockResolvedValueOnce({ data: [] });
    const vide = await monter(Documents);
    expect(actionFixe(vide)).toHaveLength(0);
    await toucher(vide, 'Demander un document');
    expect(routeur.push).toHaveBeenLastCalledWith('/documents/demander');
    mockDemandes.listerDemandes.mockResolvedValueOnce({ data: [{ id: 1, etat: 'envoyee', cree_le: '2026-12-01', modele: { titre: 'Attestation fictive' } }] });
    const rendu = await monter(Documents);
    expect(texteEcrit(rendu)).toContain('Attestation fictive');
    expect(actionFixe(rendu)).toHaveLength(1);
  });

  test('Idées : « Proposer une idée » est un bouton plein, fixe en bas (G8-8)', async () => {
    const rendu = await monter(require('../src/app/idees/index').default);
    expect(actionFixe(rendu)).toHaveLength(1);
    await toucher(rendu, 'Proposer une idée');
    expect(routeur.push).toHaveBeenLastCalledWith('/idee');
  });

  test('Compte : « Ajouter à mon calendrier » est une ligne, plus un bouton plein (G10-6)', () => {
    const compte = lire('app', '(onglets)', 'compte.jsx');
    expect(compte).toMatch(/titre=\{t\('app\.compte\.agendaAjouter'\)\}/);
    expect(compte).not.toMatch(/bg-accent/);
  });
});

test('Bibliothèque : chaque filtre choisi a sa puce, qui le retire seul (G8-4)', async () => {
  const PanneauFiltres = require('../src/bibliotheque/PanneauFiltres').default;
  const rendu = await monter(require('../src/app/bibliotheque').default);
  const puces = () => parEtiquette(rendu, /^Retirer le filtre/).length;
  expect(puces()).toBe(0);
  const panneau = () => rendu.root.findByType(PanneauFiltres).props;
  await act(async () => panneau().onType('td'));
  const une = puces();
  expect(une).toBeGreaterThan(0);
  await act(async () => panneau().onFiliere(2));
  expect(puces()).toBe(2 * une);
  await toucher(rendu, 'Retirer le filtre Filière fictive');
  expect(puces()).toBe(une);
  expect(mockDonnees.listerDocumentsBibliotheque).toHaveBeenLastCalledWith({ q: '', type: 'td', idFiliere: null, page: 1 });
});

describe('question de classe : « Plus d’actions » (G5-14)', () => {
  const fil = (moi) => ({ titre: 'Question fictive', texte: 'Texte', etat: 'avec_reponse', auteur: { est_moi: moi }, cree_le: '2026-12-10T09:00:00Z', reponse: { texte: 'Réponse', auteur: { est_moi: false, nom: 'Enseignant fictif' }, cree_le: '2026-12-10T10:00:00Z' } });
  const ouvrir = async (moi) => {
    Object.assign(parametres, { classe: '2-4', fil: '9' });
    mockQuestions.chargerFil.mockResolvedValue(fil(moi));
    return monter(require('../src/app/questions/[classe]/[fil]').default);
  };

  test('rien sous la réponse ; signaler demande un motif, puis confirme, et n’est plus proposé', async () => {
    const rendu = await ouvrir(false);
    expect(texteEcrit(rendu)).not.toMatch(/Signaler|Retirer/);
    await toucher(rendu, 'Plus d’actions');
    expect(bouton(rendu, 'Retirer ma question')).toBeUndefined();
    await toucher(rendu, 'Signaler la question');
    expect(texteEcrit(rendu)).toContain('Choisissez un motif pour envoyer le signalement.');
    await toucher(rendu, 'Comportement');
    const { ErreurApi } = require('../src/api/client');
    mockQuestions.signalerQuestion.mockRejectedValueOnce(new ErreurApi(0, 'brut', 'RESEAU')).mockResolvedValueOnce({ transmis: true });
    await toucher(rendu, 'Envoyer le signalement');
    expect(texteEcrit(rendu)).toContain('le signalement n’est pas parti');
    await toucher(rendu, 'Envoyer le signalement');
    expect(mockQuestions.signalerQuestion.mock.calls.at(-1).at(-1)).toEqual({ cible: 'question', motif: 'comportement' });
    expect(texteEcrit(rendu)).toContain('Signalement transmis.');
    await toucher(rendu, 'Fermer');
    await toucher(rendu, 'Plus d’actions');
    expect(bouton(rendu, 'Signaler la question')).toBeUndefined();
    expect(bouton(rendu, 'Signaler la réponse')).toBeDefined();
  });

  test('retirer sa question : confirmé avant de partir', async () => {
    const alerte = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    const rendu = await ouvrir(true);
    await toucher(rendu, 'Plus d’actions');
    await toucher(rendu, 'Retirer ma question');
    expect(mockQuestions.retirerQuestion).not.toHaveBeenCalled();
    mockQuestions.retirerQuestion.mockResolvedValueOnce(null);
    await act(async () => alerte.mock.calls[0][2][1].onPress());
    expect(mockQuestions.retirerQuestion.mock.calls[0].map(String)).toEqual(['2', '4', '9']);
    expect(routeur.back).toHaveBeenCalled();
    alerte.mockRestore();
  });
});

describe('suivi de stage (G9-8)', () => {
  const presence = (id, date, demi, statut, motif = null) => ({ id, date, demi_journee: demi, statut, motif });
  const presences = [presence(1, '2026-12-01', 'apres_midi', 'present'), presence(2, '2026-12-01', 'matin', 'absent'), presence(3, '2026-12-07', 'matin', 'justifie', 'Rendez-vous fictif')];

  test('par semaine, la plus récente en tête, le matin avant l’après-midi', () => {
    const { semainesDePresence } = require('../src/stage/suivi');
    expect(semainesDePresence(presences).map((s) => [s.lundi, s.presences.map((p) => p.id)])).toEqual([['2026-12-07', [3]], ['2026-11-30', [2, 1]]]);
    expect(semainesDePresence(null)).toEqual([]);
  });

  test('le taux en tête, chaque état en mot et en icône', async () => {
    const jalons = [{ type: 'demarrage', fait_le: '2026-12-01' }, { type: 'bilan', prevu_le: '2026-12-02', en_retard: true }];
    const rendu = await monter(require('../src/stage/SuiviStage').default, { suivi: { taux: { taux: 66.7, declarees: 3 }, jalons, presences } });
    const texte = texteEcrit(rendu);
    expect(texte.indexOf('66,7 % de présence')).toBeGreaterThan(-1);
    expect(texte.indexOf('66,7 % de présence')).toBeLessThan(texte.indexOf('Semaine du 7 décembre'));
    expect(texte).toContain('sur 3 demi-journées déclarées');
    expect(parEtiquette(rendu, 'Mardi 1er, matin, Absent')).toHaveLength(1);
    expect(parEtiquette(rendu, 'Lundi 7, matin, Rendez-vous fictif, Justifié')).toHaveLength(1);
    for (const icone of ['circle-x', 'file-check', 'circle-alert']) expect(rendu.root.findAllByType(`icone-${icone}`)).toHaveLength(1);
    expect(rendu.root.findAllByType('icone-circle-check')).toHaveLength(2);
  });
});

test('une couleur d’état ne décore pas un score ni une progression (leçon L2)', () => {
  expect(lire('app', 'resultats', '[id].jsx')).not.toMatch(/enCours/);
  expect(lire('app', 'terminal.jsx')).not.toMatch(/couleurs\.(enCours|reporte|annule)/);
  expect(lire('jeux', 'GroupeJeux.jsx')).not.toMatch(/en-cours/);
});
