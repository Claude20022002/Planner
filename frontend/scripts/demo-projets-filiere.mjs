// Ajoute un projet et son PDF neutres sur la base locale de démonstration, de façon rejouable.
import { jsPDF } from 'jspdf';

const TITRE = 'Capteur de température';
const NOM_PDF = 'Consignes-capteur.pdf';
const MOT_DE_PASSE = 'Cuivre-Velours!39';
const NIVEAU = '1ère année';
const CODE = 'DEMO-CAPTEUR';
const API = '/projets-filiere';

const jourALaFraction = (annee, fraction) => {
  const millisecondesParJour = 86_400_000;
  const debut = Date.parse(`${annee.date_debut}T00:00:00Z`);
  const fin = Date.parse(`${annee.date_fin}T00:00:00Z`);
  const jours = Math.floor(((fin - debut) / millisecondesParJour) * fraction);
  return new Date(debut + jours * millisecondesParJour).toISOString().slice(0, 10);
};

const pdfFictif = () => {
  const pdf = new jsPDF();
  pdf.setProperties({ title: 'Consignes · Capteur de température' });
  pdf.setFontSize(18);
  pdf.text(TITRE, 20, 27);
  pdf.setFontSize(12);
  pdf.text(['Consignes pour le groupe de démonstration', '', '1. Choisir un capteur et décrire son principe.',
    '2. Présenter le prototype et son relevé de mesures.', '3. Faire la démonstration et expliquer les écarts.'], 20, 41);
  return Buffer.from(pdf.output('arraybuffer'));
};

const objetDemo = async (appeler, connexion, { requete, parametres, chemin, corps, cle }) => {
  const [[existant]] = await connexion.execute(requete, parametres);
  if (existant) return existant;
  const resultat = await appeler(chemin, { method: 'POST', body: JSON.stringify(corps) });
  return resultat[cle];
};

export async function ajouterProjetFictif(appeler, connexion, annee) {
  const filiere = async (code, nom) => objetDemo(appeler, connexion, {
    requete: 'SELECT id_filiere FROM Filiere WHERE code_filiere = ?', parametres: [code],
    chemin: '/filieres', cle: 'filiere', corps: { code_filiere: code, nom_filiere: nom },
  });
  const { id_filiere } = await filiere(CODE, 'Instrumentation · Filière fictive');
  const { id_filiere: horsFiliere } = await filiere('DEMO-DESSIN', 'Dessin · Filière fictive');
  const groupe = (nom, id) => objetDemo(appeler, connexion, {
    requete: 'SELECT id_groupe FROM Groupes WHERE nom_groupe = ? AND id_annee = ?', parametres: [nom, annee.id_annee],
    chemin: '/groupes', cle: 'groupe', corps: {
      nom_groupe: nom, niveau: NIVEAU, annee_scolaire: annee.libelle, id_filiere: id, type_groupe: 'td',
    },
  });
  const { id_groupe } = await groupe('TD Instrumentation · Démonstration', id_filiere);
  const { id_groupe: horsGroupe } = await groupe('TD Dessin · Démonstration', horsFiliere);
  const { id_cours } = await objetDemo(appeler, connexion, {
    requete: 'SELECT id_cours FROM Cours WHERE code_cours = ?', parametres: [CODE],
    chemin: '/cours', cle: 'cours', corps: { code_cours: CODE, nom_cours: 'Atelier de mesure', niveau: NIVEAU,
      volume_horaire: 12, type_cours: 'TD', semestre: 'S1', id_filiere },
  });
  const comptes = [];
  for (const [identifiant, groupeEtudiant] of [['demo-capteur-cible', id_groupe], ['demo-capteur-hors-filiere', horsGroupe]]) {
    const compte = await objetDemo(appeler, connexion, {
      requete: 'SELECT id_user FROM Users WHERE identifiant = ?', parametres: [identifiant], chemin: '/users', cle: 'user',
      corps: { identifiant, nom: 'Fictif', prenom: 'Compte', role: 'etudiant', password: MOT_DE_PASSE,
        profil: { niveau: NIVEAU, id_groupe: groupeEtudiant, numero_etudiant: identifiant } },
    });
    // La démo conservée peut changer d'année. Le compte fictif suit son groupe de l'année active.
    const [[affectation]] = await connexion.execute('SELECT id_groupe FROM Appartenir WHERE id_user_etudiant = ? AND id_groupe = ?', [compte.id_user, groupeEtudiant]);
    if (!affectation) await appeler(`/etudiants/${compte.id_user}`, { method: 'PUT', body: JSON.stringify({ id_groupe: groupeEtudiant }) });
    comptes.push(identifiant);
  }

  const [[existant]] = await connexion.execute('SELECT id_projet FROM ProjetsFiliere WHERE id_annee = ? AND id_cours = ? AND titre = ? ORDER BY id_projet LIMIT 1', [annee.id_annee, id_cours, TITRE]);
  const jalons = [
    ['Choisir le capteur', 'Expliquer le principe de mesure.', 0.25],
    ['Présenter le prototype', 'Apporter un relevé de mesures.', 0.5],
    ['Faire la démonstration', 'Montrer le montage et commenter les résultats.', 0.75],
  ].map(([titre, description, fraction]) => ({ titre, description, date_jalon: jourALaFraction(annee, fraction) }));
  const projet = existant ? await appeler(`${API}/${existant.id_projet}`) : await appeler(API, {
    method: 'POST', body: JSON.stringify({ id_filiere, id_annee: annee.id_annee, id_cours, titre: TITRE,
      description: 'Réaliser et tester un prototype de mesure en groupe.', groupes: [id_groupe], jalons, garder: true }),
  });
  const chemin = `${API}/${projet.id_projet}`;
  if (!projet.pieces_jointes.some(({ rang }) => rang === 1)) {
    await appeler(`${chemin}/fichiers/1?${new URLSearchParams({ nom: NOM_PDF })}`, {
      method: 'PUT', headers: { 'Content-Type': 'application/pdf' }, body: pdfFictif(),
    });
  }
  if (projet.etat === 'brouillon') await appeler(chemin, { method: 'PATCH', body: JSON.stringify({ etat: 'publie' }) });
  return { id: projet.id_projet, comptes, motDePasse: MOT_DE_PASSE };
}
