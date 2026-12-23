// Ajoute les projets fictifs individuel et d'équipe sur la base locale de démonstration.
import { jsPDF } from 'jspdf';
import { aujourdhui, configurerHorloge, dansJours } from '../../shared/dates.js';

const TITRE = 'Capteur de température';
const NOM_PDF = 'Consignes-capteur.pdf';
const MOT_DE_PASSE = 'Cuivre-Velours!39';
const NIVEAU = '1ère année';
const CODE = 'DEMO-CAPTEUR';
const API = '/projets-filiere';
const TITRE_EQUIPE = 'Cartographie des sons · Projet fictif';
const MOT_DE_PASSE_EQUIPE = 'Silex-Mousson!74';
const RESPONSABLE = 'demo-sons-responsable';
const COEQUIPIER = 'demo-sons-membre';
const ENCADRANT = 'demo-sons-encadrant';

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

const compteFictif = (appeler, connexion, identifiant, { nom, prenom, role, profil }) => objetDemo(appeler, connexion, {
  requete: 'SELECT id_user, must_change_password FROM Users WHERE identifiant = ?', parametres: [identifiant], chemin: '/users', cle: 'user',
  corps: { identifiant, nom, prenom, role, password: MOT_DE_PASSE, ...(profil && { profil }) },
});

const connecter = async (appeler, identifiant, compte) => {
  const password = compte.must_change_password ? MOT_DE_PASSE : MOT_DE_PASSE_EQUIPE;
  const { access_token } = await appeler('/auth/login', { method: 'POST', body: JSON.stringify({ identifiant, password }) });
  const session = (chemin, options = {}) => appeler(chemin, { ...options, headers: { ...options.headers, Authorization: `Bearer ${access_token}` } });
  if (compte.must_change_password) await session('/auth/change-password', {
    method: 'POST', body: JSON.stringify({ current_password: MOT_DE_PASSE, password: MOT_DE_PASSE_EQUIPE }),
  });
  return session;
};

async function ajouterEquipeFictive(appeler, connexion, annee, id_filiere, id_groupe) {
  const { horloge } = await appeler('/etablissement');
  configurerHorloge(horloge);
  const encadrant = await compteFictif(appeler, connexion, ENCADRANT, { nom: 'Rivage', prenom: 'Nora', role: 'enseignant' });
  const enTantQuEncadrant = await connecter(appeler, ENCADRANT, encadrant);
  const membres = [];
  let enTantQueResponsable;
  for (const [identifiant, prenom, nom] of [[RESPONSABLE, 'Mina', 'Verneuil'], [COEQUIPIER, 'Sami', 'Bellelande']]) {
    const compte = await compteFictif(appeler, connexion, identifiant, {
      nom, prenom, role: 'etudiant', profil: { niveau: NIVEAU, id_groupe, numero_etudiant: identifiant },
    });
    const [[affectation]] = await connexion.execute('SELECT id_groupe FROM Appartenir WHERE id_user_etudiant = ? AND id_groupe = ?', [compte.id_user, id_groupe]);
    if (!affectation) await appeler(`/etudiants/${compte.id_user}`, { method: 'PUT', body: JSON.stringify({ id_groupe }) });
    const session = await connecter(appeler, identifiant, compte);
    if (identifiant === RESPONSABLE) enTantQueResponsable = session;
    membres.push(compte.id_user);
  }
  const [[existant]] = await connexion.execute('SELECT id_projet FROM ProjetsFiliere WHERE id_annee = ? AND id_filiere = ? AND titre = ? ORDER BY id_projet LIMIT 1', [annee.id_annee, id_filiere, TITRE_EQUIPE]);
  const echeance = [annee.date_fin, dansJours(14)].sort()[0];
  const dateJalon = [annee.date_debut, echeance].sort().at(-1);
  const projet = existant ? await appeler(`${API}/${existant.id_projet}`) : await appeler(API, {
    method: 'POST', body: JSON.stringify({
      id_filiere, id_annee: annee.id_annee, id_encadrant_principal: encadrant.id_user, titre: TITRE_EQUIPE,
      nom_projet_annuel: 'Atelier son · Démonstration', groupes: [id_groupe], garder: true,
      jalons: [{ titre: 'Carte sonore', date_jalon: dateJalon, description: 'Présenter la carte sonore en PDF ou PPTX.' },
        { titre: 'Carnet de repérage', date_jalon: dateJalon, description: 'Indiquer le lien de votre carnet fictif.' }],
    }),
  });
  const chemin = `${API}/${projet.id_projet}`;
  if (!projet.livrables) await appeler(`${chemin}/configuration-livrables`, {
    method: 'PATCH', body: JSON.stringify({ mode_livrable: 'groupe', jalons: projet.jalons.map(({ id_jalon, titre }) => ({
      id_jalon, type_livrable: titre === 'Carte sonore' ? 'presentation' : 'lien',
    })) }),
  });
  if (projet.etat === 'brouillon') await appeler(chemin, { method: 'PATCH', body: JSON.stringify({ etat: 'publie' }) });
  const { equipe } = await enTantQueResponsable(`${chemin}/mon-equipe`);
  if (!equipe) {
    const premierJalon = projet.jalons[0].date_jalon;
    if (premierJalon < aujourdhui() || (projet.livrables?.date_limite_equipes && projet.livrables.date_limite_equipes < aujourdhui())) {
      throw new Error('La formation de l’équipe fictive est échue. Relancez la démonstration sur une année active.');
    }
    if (!projet.livrables?.date_limite_equipes) {
      await enTantQuEncadrant(`${chemin}/configuration-livrables`, {
        method: 'PATCH', body: JSON.stringify({ taille_equipe: membres.length, date_limite_equipes: premierJalon }),
      });
    }
    await enTantQueResponsable(`${chemin}/mon-equipe`, { method: 'PUT', body: JSON.stringify({ membres }) });
  }
  const carte = projet.jalons.find(({ titre }) => titre === 'Carte sonore');
  const cheminRendu = `${chemin}/jalons/${carte.id_jalon}/mon-rendu`;
  const { rendu } = await enTantQueResponsable(cheminRendu);
  if (!rendu) {
    const pdf = new jsPDF();
    pdf.text('Carte sonore fictive : atelier, cour et bibliothèque', 20, 27);
    await enTantQueResponsable(cheminRendu, {
      method: 'PUT', headers: { 'Content-Type': 'application/pdf', 'X-Nom-Fichier': 'Carte-sonore.pdf', 'If-None-Match': '*' },
      body: Buffer.from(pdf.output('arraybuffer')),
    });
  }
  return { id: projet.id_projet, comptes: [RESPONSABLE, COEQUIPIER, ENCADRANT], motDePasse: MOT_DE_PASSE_EQUIPE };
}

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
  if (!projet.livrables) await appeler(`${chemin}/configuration-livrables`, {
    method: 'PATCH', body: JSON.stringify({ mode_livrable: 'individuel', jalons: [{ id_jalon: projet.jalons.at(-1).id_jalon, type_livrable: 'fichier' }] }),
  });
  if (projet.etat === 'brouillon') await appeler(chemin, { method: 'PATCH', body: JSON.stringify({ etat: 'publie' }) });
  const projetEquipe = await ajouterEquipeFictive(appeler, connexion, annee, id_filiere, id_groupe);
  return { id: projet.id_projet, comptes, motDePasse: MOT_DE_PASSE, projetEquipe };
}
