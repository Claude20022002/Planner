/** MOB-11 / MOB-02 : qui entre dans l'application, décision après la connexion, et lecture du lien collé. */
import { etatApresConnexion, lireLienReinitialisation, roleDe } from '../src/auth/regles';

const JETON = 'a'.repeat(32) + '0123456789abcdef'.repeat(2);

describe('roleDe', () => {
  test('les deux rôles servis par l’application', () => {
    expect(roleDe({ role: 'etudiant' })).toBe('etudiant');
    expect(roleDe({ role: 'enseignant' })).toBe('enseignant');
  });
  test('admin, personnel et compte absent : refusés (question 2 du plan MOB-02)', () => {
    expect(roleDe({ role: 'admin' })).toBeNull();
    expect(roleDe({ role: 'personnel' })).toBeNull();
    expect(roleDe(null)).toBeNull();
  });
});

describe('etatApresConnexion', () => {
  test('un étudiant avec mot de passe provisoire doit le changer', () => {
    expect(etatApresConnexion({ role: 'etudiant', must_change_password: true })).toBe('motDePasseAChanger');
  });
  test('un étudiant sans mot de passe provisoire entre', () => {
    expect(etatApresConnexion({ role: 'etudiant', must_change_password: false })).toBe('connecte');
  });
  test('un enseignant entre (MOB-02), et change d’abord un mot de passe provisoire', () => {
    expect(etatApresConnexion({ role: 'enseignant', must_change_password: false })).toBe('connecte');
    expect(etatApresConnexion({ role: 'enseignant', must_change_password: true })).toBe('motDePasseAChanger');
  });
  test('un autre rôle est refusé, même avec un mot de passe provisoire', () => {
    expect(etatApresConnexion({ role: 'admin', must_change_password: true })).toBe('role');
    expect(etatApresConnexion({ role: 'personnel', must_change_password: false })).toBe('role');
    expect(etatApresConnexion(null)).toBe('role');
  });
});

describe('lireLienReinitialisation', () => {
  test('lien du courriel, tel quel', () => {
    expect(lireLienReinitialisation(`https://ecole.exemple/reinitialiser-mot-de-passe?token=${JETON}&id=42`)).toEqual({ token: JETON, id: '42' });
  });
  test('ordre inversé, texte autour, espaces et &amp; du courriel HTML', () => {
    expect(lireLienReinitialisation(`  Voici : https://ecole.exemple/r?id=7&amp;token=${JETON} merci `)).toEqual({ token: JETON, id: '7' });
  });
  test('lien tronqué ou incomplet : refusé', () => {
    expect(lireLienReinitialisation(`https://ecole.exemple/r?token=${JETON.slice(0, 40)}&id=42`)).toBeNull();
    expect(lireLienReinitialisation(`https://ecole.exemple/r?token=${JETON}`)).toBeNull();
    expect(lireLienReinitialisation('https://ecole.exemple/r?id=42')).toBeNull();
  });
  test('jeton trop long ou texte vide : refusé', () => {
    expect(lireLienReinitialisation(`?token=${JETON}ff&id=1`)).toBeNull();
    expect(lireLienReinitialisation('')).toBeNull();
    expect(lireLienReinitialisation(undefined)).toBeNull();
  });
});
