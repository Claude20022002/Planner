// Rôle : fiche complète d'un enseignant (MOB-22, MOB-24) : champs vides cachés, actions, fiche vide, CV hors ligne ; prochaine séance du cours.
import React from 'react';
import { act, create } from 'react-test-renderer';
import { Linking, Text, View } from 'react-native';
import { aUneFiche, ficheRemplie, lienCourriel, lienHttps, nomDe, prochaineDuCours, troisProchaines } from '../src/cours/ficheCours';
import { cleErreurFiche, depuisServeur, ficheVide } from '../src/compte/ficheEnseignant';
import { textesCours } from '../src/cours/textes';

jest.mock('../src/theme', () => ({ useTheme: () => ({ couleurs: { accent: 'a', lettre: 'l', lettreAttenuee: 'la', filet: 'f' } }) }));
jest.mock('../src/api/ficheCours', () => ({ telechargerCvCours: jest.fn() }));
jest.mock('../src/ui/Appui', () => {
  const { View: Vue } = require('react-native');
  return ({ children, className, exterieur, haptique, ...props }) => <Vue {...props}>{children}</Vue>;
});
jest.mock('../src/ui/Icone', () => () => null);
jest.mock('../src/compte/photo', () => ({ initialesDe: (prenom, nom) => `${(prenom || '')[0] || ''}${(nom || '')[0] || ''}`.toUpperCase() }));
for (const icone of ['chevron-right', 'file-text', 'globe', 'link', 'mail']) jest.mock(`lucide-react-native/icons/${icone}`, () => () => null);
global.IS_REACT_ACT_ENVIRONMENT = true;

const CarteEnseignant = require('../src/cours/CarteEnseignant').default;
const { telechargerCvCours } = require('../src/api/ficheCours');
const tx = textesCours('fr').aPropos;
const monter = (enseignant, extra = {}) => {
  let rendu;
  act(() => {
    rendu = create(<CarteEnseignant enseignant={enseignant} tx={tx} idCours={2} {...extra} />);
  });
  renduCourant = rendu;
  return rendu;
};
const textes = (rendu) => rendu.root.findAllByType(Text).map((n) => [].concat(n.props.children).join(''));
const boutons = (rendu) => rendu.root.findAll((n) => n.type === View && n.props.accessibilityRole === 'button');

let renduCourant;
beforeEach(() => {
  jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
});
afterEach(() => {
  if (renduCourant) act(() => renduCourant.unmount());
  renduCourant = null;
  jest.restoreAllMocks();
});

test('les champs vides restent cachés : une fiche sans texte n\'est pas remplie', () => {
  expect(ficheRemplie({ nom: 'Martin', prenom: 'Ada' })).toBe(false);
  expect(ficheRemplie({ presentation: 'Algèbre' })).toBe(true);
  expect(nomDe({ prenom: 'Ada', nom: 'Martin' })).toBe('Ada Martin');
  const rendu = monter({ id_user: 8, prenom: 'Ada', nom: 'Martin', presentation: 'Algèbre' });
  const vus = textes(rendu).join(' ');
  expect(vus).toMatch(/Ada Martin/);
  expect(vus).toMatch(/Algèbre/);
  expect(vus).not.toMatch(/Bureau|Heures de réception|Écrire|LinkedIn|Site/);
});

test('les actions n\'ouvrent que mailto et https', () => {
  expect(lienCourriel('ada@example.test')).toBe('mailto:ada@example.test');
  expect(lienCourriel('pas-un-mail')).toBeNull();
  expect(lienHttps('https://linkedin.com/in/ada')).toBe(true);
  expect(lienHttps('http://example.test')).toBe(false);
  const rendu = monter({
    id_user: 8, prenom: 'Ada', nom: 'Martin',
    email_contact: 'ada@example.test',
    lien_linkedin: 'https://linkedin.com/in/ada',
    lien_site: 'http://example.test',
  });
  const actions = boutons(rendu).map((b) => b.props.accessibilityLabel);
  expect(actions).toEqual(['Écrire', 'LinkedIn']);
  expect(boutons(rendu).find((b) => b.props.accessibilityLabel === 'Écrire')).toBeTruthy();
});

test('une adresse piégée ne donne pas de mailto et reste lisible, sans bouton Écrire', () => {
  const piege = 'ada@example.test?cc=autre&body=piege';
  expect(lienCourriel(piege)).toBeNull();
  expect(lienCourriel('a@b.fr?cc=x@y.fr&body=bonjour')).toBeNull();
  const rendu = monter({ id_user: 8, prenom: 'Ada', nom: 'Martin', email_contact: piege });
  const actions = boutons(rendu).map((b) => b.props.accessibilityLabel);
  expect(actions).not.toContain('Écrire');
  const adresse = rendu.root.findAllByType(Text).find((n) => [].concat(n.props.children).join('') === piege);
  expect(adresse).toBeTruthy();
  expect(adresse.props.selectable).toBe(true);
});

test('la carte sans fiche garde le nom et le message prévu', () => {
  expect(tx.sansFiche.replace('{{nom}}', 'Ada Martin')).toBe('Ada Martin n’a pas encore rempli sa fiche.');
  const rendu = monter({ id_user: 8, prenom: 'Ada', nom: 'Martin' });
  expect(textes(rendu).join(' ')).toMatch(/Ada Martin n’a pas encore rempli sa fiche/);
});

test('trois prochaines séances du cours, sans celles qui n\'auront pas lieu à leur date', () => {
  const maintenant = new Date('2026-12-23T08:00:00');
  const seances = [
    { id: 1, date: '2026-12-23', startLabel: '10:00', courseCode: 'MOD-B', status: 'planifie', start: new Date('2026-12-23T10:00:00'), raw: { cours: { id_cours: 2 } } },
    { id: 2, date: '2026-12-24', startLabel: '08:00', courseCode: 'MOD-B', status: 'planifie', start: new Date('2026-12-24T08:00:00'), raw: { cours: { id_cours: 2 } } },
    { id: 3, date: '2026-12-25', startLabel: '08:00', courseCode: 'MOD-A', status: 'planifie', start: new Date('2026-12-25T08:00:00'), raw: { cours: { id_cours: 1 } } },
    { id: 4, date: '2026-12-26', startLabel: '08:00', courseCode: 'MOD-B', status: 'planifie', start: new Date('2026-12-26T08:00:00'), raw: { cours: { id_cours: 2 } } },
    { id: 5, date: '2026-12-27', startLabel: '08:00', courseCode: 'MOD-B', status: 'planifie', start: new Date('2026-12-27T08:00:00'), raw: { cours: { id_cours: 2 } } },
  ];
  expect(troisProchaines(seances, 2, 'MOD-B', maintenant).map((s) => s.id)).toEqual([1, 2, 4]);
  const horsCours = seances.map((s, i) => ({ ...s, status: i === 0 ? 'annule' : i === 1 ? 'a_reprogrammer' : 'planifie' }));
  expect(troisProchaines(horsCours, 2, 'MOD-B', maintenant).map((s) => s.id)).toEqual([4, 5]);
});

test('l\'action CV n\'apparaît que si cv: true', () => {
  const sans = monter({ id_user: 8, prenom: 'Ada', nom: 'Martin' });
  expect(boutons(sans).map((b) => b.props.accessibilityLabel)).not.toContain('CV');
  act(() => sans.unmount());
  const avec = monter({ id_user: 8, prenom: 'Ada', nom: 'Martin', cv: true });
  expect(boutons(avec).map((b) => b.props.accessibilityLabel)).toContain('CV');
});

test('hors ligne, l\'action CV est grisée et dit pourquoi', () => {
  const rendu = monter({ id_user: 8, prenom: 'Ada', nom: 'Martin', cv: true }, { horsLigne: true });
  const cv = boutons(rendu).find((b) => b.props.accessibilityLabel === 'CV');
  expect(cv.props.accessibilityState.disabled).toBe(true);
  expect(textes(rendu).join(' ')).toMatch(/hors ligne/);
  expect(cv.props.accessibilityHint).toBe(tx.cvHorsLigne);
});

test('un 404 du CV dit que le CV n\'est plus disponible', async () => {
  telechargerCvCours.mockRejectedValue({ statut: 404 });
  const rendu = monter({ id_user: 8, prenom: 'Ada', nom: 'Martin', cv: true });
  const cv = boutons(rendu).find((b) => b.props.accessibilityLabel === 'CV');
  await act(async () => { await cv.props.onPress(); });
  expect(telechargerCvCours).toHaveBeenCalledWith(2, 8);
  expect(textes(rendu).join(' ')).toMatch(/Ce CV n’est plus disponible/);
});

test('la fiche du compte part vide, case photo décochée', () => {
  expect(depuisServeur(null)).toEqual(ficheVide());
  expect(cleErreurFiche({ code: 'FICHE_ENSEIGNANT_INVALIDE', statut: 400, message: 'Saisissez une adresse e-mail valide.' })).toBe('email');
  expect(cleErreurFiche({ code: 'FICHE_ENSEIGNANT_INVALIDE', statut: 400, message: 'Saisissez une adresse LinkedIn.' })).toBe('linkedin');
});

test('la prochaine séance : celle de l\'emploi du temps, sinon celle de la liste ; jamais une date passée', () => {
  const cours = { prochaine_seance: { date: '2026-12-29', heure_debut: '10:15', salle: 'Amphi 2' } };
  const seance = { id: 5, date: '2026-12-28', startLabel: '08:30', room: 'B12' };
  expect(prochaineDuCours(cours, [seance], '2026-12-26')).toEqual({ date: '2026-12-28', heure: '08:30', salle: 'B12', seance });
  expect(prochaineDuCours(cours, [seance], '2026-12-29')).toEqual({ date: '2026-12-29', heure: '10:15', salle: 'Amphi 2', seance: null });
  expect(prochaineDuCours(cours, [], '2026-12-30')).toBeNull();
  expect(prochaineDuCours(null, undefined, '2026-12-30')).toBeNull();
});

test('le titre choisi précède le nom, et ne se devine pas ; un CV seul suffit à ouvrir la fiche', () => {
  expect(nomDe({ titre: 'Dr', prenom: 'Ada', nom: 'Martin' })).toBe('Dr Ada Martin');
  expect(nomDe({ prenom: 'Ada', nom: 'Martin' })).toBe('Ada Martin');
  expect([{ cv: true }, { bureau: 'B214' }, { avatar_url: 'x' }, {}].map(aUneFiche)).toEqual([true, true, false, false]);
});
