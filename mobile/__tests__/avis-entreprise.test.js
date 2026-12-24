// Rôle : une offre de stage montre les retours d'anciens stagiaires de la même entreprise, et seulement ceux-là (démo du 9 déc.).
import fs from 'fs';
import path from 'path';
import { avisDeLEntreprise, normaliserEntreprise } from '../src/stage/avisEntreprise';

const avis = (id, company, rating, published_at = '2026-06-01') => ({ id, company, rating, published_at });

describe('liaison offre et retours d\'expérience', () => {
  test('le nom se compare sans casse, accents, forme juridique ni ponctuation', () => {
    expect(normaliserEntreprise('Société Essai SARL')).toBe(normaliserEntreprise('societe-essai'));
    expect(normaliserEntreprise('  Atelier   Démo, S.A. ')).toBe('atelier demo');
    expect(normaliserEntreprise(null)).toBe('');
  });

  test('seuls les avis de l\'entreprise de l\'offre, les mieux notés d\'abord', () => {
    const liste = [avis(1, 'Essai SARL', 3), avis(2, 'Autre', 5), avis(3, 'essai', 5), avis(4, 'ESSAI', 5, '2026-09-01')];
    expect(avisDeLEntreprise(liste, 'Essai').map((a) => a.id)).toEqual([4, 3, 1]);
  });

  test('sans nom d\'entreprise ou sans avis : rien', () => {
    expect(avisDeLEntreprise([avis(1, '', 4)], '')).toEqual([]);
    expect(avisDeLEntreprise(null, 'Essai')).toEqual([]);
  });

  test('le détail de l\'offre lit les avis et les affiche en cartes sous l\'offre', () => {
    const source = fs.readFileSync(path.join(__dirname, '..', 'src', 'app', 'stage', 'offres', '[id].jsx'), 'utf8');
    expect(source).toMatch(/avisDeLEntreprise\(retours, offre\.entreprise\)/);
    expect(source).toMatch(/<CarteStage/);
  });
});
