/**
 * Règles du justificatif : cases, plafond, motif, hors connexion, fonction éteinte.
 */
import { fr, textesJustificatifs } from '../src/justificatifs/textes.fr';
import {
  PLAFOND,
  TAILLE_MAX,
  ajouterSelection,
  cleErreur,
  cochable,
  envoiBloque,
  fonctionEteinte,
  idsDe,
  motifAffiche,
  peutReessayer,
  poidsDe,
} from '../src/justificatifs/regles';
import { rubriquesEtudesVisibles, RUBRIQUES_ETUDES } from '../src/navigation/rubriques';

const deposable = { peut_deposer: true };

test('une absence sans peut_deposer n’est pas cochable', () => {
  expect(cochable({ peut_deposer: false })).toBe(false);
  expect(cochable({ etat: 'a_justifier' })).toBe(false);
  const ids = ajouterSelection([2], 3, { peut_deposer: false });
  expect(ids).toEqual([2]);
});

test('31 absences ne partent pas', () => {
  let ids = [];
  for (let id = 1; id <= PLAFOND + 1; id += 1) ids = ajouterSelection(ids, id, deposable);
  expect(ids).toHaveLength(PLAFOND);
  expect(ids).not.toContain(31);
  expect(envoiBloque({
    ids: Array.from({ length: 31 }, (_, i) => i + 1),
    fichier: { uri: 'cache://a.jpg', octets: 10 },
    coupe: false,
  })).toBe('plafond');
});

test('le motif n’est rendu que pour une absence refusée', () => {
  expect(motifAffiche({ etat: 'refusee', motif_refus: 'Pièce incomplète' })).toBe('Pièce incomplète');
  expect(motifAffiche({ etat: 'en_attente', motif_refus: 'secret' })).toBe('');
  expect(motifAffiche({ etat: 'justifiee', motif_refus: 'secret' })).toBe('');
  expect(motifAffiche({ etat: 'refusee' })).toBe('');
});

test('hors connexion, Envoyer est désactivé', () => {
  expect(envoiBloque({
    ids: [12],
    fichier: { uri: 'cache://a.jpg', octets: 10 },
    coupe: true,
  })).toBe('horsLigne');
  expect(envoiBloque({
    ids: [12],
    fichier: { uri: 'cache://a.jpg', octets: TAILLE_MAX + 1 },
    coupe: false,
  })).toBe('taille');
  expect(envoiBloque({ ids: [12], fichier: { uri: 'cache://a.jpg', octets: 10 }, coupe: false })).toBeNull();
});

test('un 404 sans code éteint la fonction et ne se réessaie pas', () => {
  expect(fonctionEteinte({ statut: 404 })).toBe(true);
  expect(fonctionEteinte({ statut: 404, code: 'ABSENCE_INTROUVABLE' })).toBe(false);
  expect(peutReessayer(true)).toBe(false);
  expect(peutReessayer(false)).toBe(true);
  expect(cleErreur({ statut: 404 })).toBe('eteinte');
  expect(textesJustificatifs('fr').eteinte).toBe("Cette fonction n'est pas encore ouverte dans votre école");
  expect(fr.justificatifs.envoye).toBe('Envoyé');
  expect(textesJustificatifs('en').envoye).toBe('Sent');
});

test('les refus connus reprennent le texte français du serveur', () => {
  const tx = textesJustificatifs('fr');
  expect(tx[cleErreur({ statut: 400, code: 'PDF_ACTIF' })]).toBe(tx.pdfActif);
  expect(tx[cleErreur({ statut: 400, message: 'Fichier vide' })]).toBe('Fichier vide');
  expect(tx[cleErreur({ statut: 413 })]).toBe('Fichier trop volumineux : 5 Mo au plus');
  expect(tx[cleErreur({ statut: 429 })]).toBe('Vous avez déjà déposé 10 justificatifs cette heure : réessayez plus tard.');
  expect(poidsDe(1536, 'fr')).toBe('2 Ko');
  expect(idsDe('12,13,12,0')).toEqual([12, 13]);
});

test('la tuile Absences seule disparaît', () => {
  expect(RUBRIQUES_ETUDES.map((r) => r.cle)).toEqual(['cours', 'absences', 'examens', 'calendrier']);
  expect(rubriquesEtudesVisibles(false).map((r) => r.cle)).toEqual(['cours', 'examens', 'calendrier']);
  expect(rubriquesEtudesVisibles(true).map((r) => r.cle)).toEqual(['cours', 'absences', 'examens', 'calendrier']);
});
