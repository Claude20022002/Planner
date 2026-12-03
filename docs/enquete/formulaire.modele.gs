/**
 * Crée le questionnaire dans Google Forms. Produit par docs/enquete/generer.py : ne pas modifier à la main.
 *
 * Mode d'emploi, en cinq étapes :
 * 1. Avec le compte Google qui recevra les réponses, ouvrir https://script.google.com puis « Nouveau projet ».
 * 2. Effacer le contenu, coller tout ce fichier, puis écrire votre adresse (CONTACT) et votre nom (RESPONSABLE) entre les guillemets.
 *    Ils ne vont jamais dans le dépôt, qui est public.
 * 3. Choisir la fonction « creerFormulaire », cliquer « Exécuter », puis accorder l'autorisation demandée (Forms, pour votre compte).
 * 4. Ouvrir « Journal d'exécution » : le lien de modification s'y trouve. Le formulaire est NON PUBLIÉ : relire chaque section et tester les deux parcours (groupes décalés ou non).
 * 5. Faire le test pilote (QUESTIONNAIRE.md, § 8), corriger, puis cliquer « Publier » dans Forms et copier le lien de réponse.
 *
 * Méthodes de FormApp vérifiées dans https://developers.google.com/apps-script/reference/forms (3 déc. 2026).
 */
const CONTACT = "";      // exemple : "nom@exemple.org"
const RESPONSABLE = "";  // votre nom : la loi demande de dire qui mène l'enquête
const FORMULAIRE = "";   // seulement pour corrigerFormulaire() : lien de MODIFICATION du formulaire déjà créé

const DONNEES = /*DONNEES*/null;

function introduction() {
  if (!CONTACT || !RESPONSABLE) throw new Error("Écrire d'abord CONTACT et RESPONSABLE, en haut du script.");
  return [
    "Ce questionnaire est mené par " + RESPONSABLE + ", porteur du projet Planner, pour comprendre comment les établissements supérieurs privés construisent leurs emplois du temps. Durée : 12 à 15 minutes ; des ordres de grandeur suffisent.",
    "Répondre est facultatif : vous pouvez vous arrêter à tout moment, sans conséquence. Seules quelques questions sont obligatoires pour que la réponse soit utilisable.",
    "Aucun nom n'est demandé. N'en écrivez aucun : ni le vôtre, ni celui de votre établissement, ni celui d'un enseignant ou d'un étudiant. Les réponses ne sont lues que par l'équipe du projet, servent à cette étude seulement, et sont effacées après 12 mois ; seuls des totaux sont gardés et publiés.",
    "Les réponses sont enregistrées dans un compte Google, hors du Maroc. Conformément à la loi 09-08, si vous nous écrivez, vous pouvez consulter, corriger ou faire supprimer ce qui vous concerne, ou vous y opposer, à l'adresse : " + CONTACT + ".",
    "Pour un entretien, recevoir la synthèse ou partager un emploi du temps sans nom, écrivez à cette adresse. Votre message est effacé 30 jours après.",
  ].join("\n\n");
}

function creerFormulaire() {
  const texte = introduction();
  const f = FormApp.create(DONNEES.titre, false); // non publié
  f.setDescription(texte);
  f.setProgressBar(true);
  f.setCollectEmail(false);
  f.setAllowResponseEdits(true);
  f.setConfirmationMessage("Merci pour votre temps. Pour un entretien ou la synthèse des réponses, écrivez à " + CONTACT + ".");

  // 1. Pages et questions, dans l'ordre. Les sauts viennent après : une page doit exister pour être visée.
  const pages = {}, aRelier = [];
  DONNEES.sections.forEach(function (s, i) {
    if (i > 0) pages[s.id] = f.addPageBreakItem().setTitle(s.titre);
    s.questions.forEach(function (q) { ajouter(f, q, aRelier); });
  });
  // 2. Choix qui envoient à une section
  aRelier.forEach(function (x) {
    x.item.setChoices(x.q.o.map(function (o) {
      return o[1] === "FIN" ? x.item.createChoice(o[0], FormApp.PageNavigationType.SUBMIT) : x.item.createChoice(o[0], pages[o[1]]);
    }));
  });
  Logger.log("Modifier : " + f.getEditUrl());
  Logger.log("Répondre (après publication) : " + f.getPublishedUrl());
}

function ajouter(f, q, aRelier) {
  let item;
  const saute = (q.o || []).some(function (o) { return typeof o !== "string"; });
  if (q.type === "choix") {
    item = f.addMultipleChoiceItem();
    if (saute) aRelier.push({ item: item, q: q });
    else item.setChoiceValues(q.o).showOtherOption(q.autre === true);
  } else if (q.type === "cases") {
    item = f.addCheckboxItem();
    item.setChoiceValues(q.o).showOtherOption(q.autre === true);
    if (q.max) item.setValidation(FormApp.createCheckboxValidation().requireSelectAtMost(q.max).setHelpText(q.max + " choix au plus").build());
  } else if (q.type === "grille" || q.type === "rangs") {
    item = f.addGridItem().setRows(q.lignes).setColumns(q.cols);
    if (q.type === "rangs") item.setValidation(FormApp.createGridValidation().setHelpText("Un seul critère par rang").requireLimitOneResponsePerColumn().build());
  } else if (q.type === "long") {
    item = f.addParagraphTextItem().setHelpText("Facultatif. N'écrivez aucun nom.");
  } else {
    item = f.addTextItem().setHelpText("Sans nom d'établissement.");
  }
  item.setTitle(q.t).setRequired(q.req === true);
}

/**
 * Corrige un formulaire DÉJÀ créé (lien de modification dans FORMULAIRE) : introduction, message final, libellés, question e-mail.
 * Aucune réponse n'est effacée : si des réponses existent déjà, la question e-mail n'est pas supprimée mais rendue muette, et le journal le dit.
 */
function corrigerFormulaire() {
  const texte = introduction();
  const f = FormApp.openByUrl(FORMULAIRE);
  f.setDescription(texte);
  f.setConfirmationMessage("Merci pour votre temps. Pour un entretien ou la synthèse des réponses, écrivez à " + CONTACT + ".");
  f.setCollectEmail(false);
  const nombre = f.getResponses().length;
  const libelles = {};
  DONNEES.sections.forEach(function (s) { s.questions.forEach(function (q) { libelles[q.n] = q.t; }); });
  f.getItems().forEach(function (item) {
    const titre = item.getTitle();
    if (titre.indexOf("Acceptez-vous que vos réponses") === 0) item.setTitle(libelles.I1);
    if (titre.indexOf("Accepteriez-vous…") === 0) item.setTitle(libelles.G2);
    if (titre.indexOf("Si oui, à quelle adresse e-mail") === 0) {
      if (nombre === 0) f.deleteItem(item);
      else item.setTitle("Merci de ne rien écrire ici (question retirée)").setHelpText("Écrivez plutôt à l'adresse de contact.");
    }
  });
  Logger.log("Corrigé. Réponses déjà reçues : " + nombre + (nombre ? " ; la question e-mail est muette, effacez vous-même les adresses déjà données." : " ; la question e-mail est supprimée."));
}
