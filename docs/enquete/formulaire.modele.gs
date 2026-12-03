/**
 * Crée le questionnaire dans Google Forms. Produit par docs/enquete/generer.py : ne pas modifier à la main.
 *
 * Mode d'emploi, en cinq étapes :
 * 1. Avec le compte Google qui recevra les réponses, ouvrir https://script.google.com puis « Nouveau projet ».
 * 2. Effacer le contenu, coller tout ce fichier, puis écrire votre adresse de contact entre les guillemets de CONTACT.
 *    Cette adresse ne va jamais dans le dépôt, qui est public.
 * 3. Choisir la fonction « creerFormulaire », cliquer « Exécuter », puis accorder l'autorisation demandée (Forms, pour votre compte).
 * 4. Ouvrir « Journal d'exécution » : le lien de modification s'y trouve. Le formulaire est NON PUBLIÉ : relire chaque section et tester les cinq branches.
 * 5. Faire le test pilote (QUESTIONNAIRE.md, § 8), corriger, puis cliquer « Publier » dans Forms et copier le lien de réponse.
 *
 * Méthodes de FormApp vérifiées dans https://developers.google.com/apps-script/reference/forms (3 déc. 2026).
 */
const CONTACT = ""; // exemple : "nom@exemple.org"

const DONNEES = /*DONNEES*/null;

const INTRODUCTION = [
  "Nous cherchons à comprendre comment les établissements construisent leurs emplois du temps, pour concevoir un outil qui respecte leurs vraies règles.",
  "Durée : 12 à 15 minutes. Répondre est facultatif, et vous pouvez vous arrêter à tout moment. Des ordres de grandeur suffisent.",
  "Aucun nom n'est demandé : ni le vôtre, ni celui de votre établissement, ni celui d'un enseignant ou d'un étudiant. Merci de n'en écrire aucun.",
  "Vos réponses servent à cette étude seulement et sont conservées 12 mois au plus. [FORMULATION À VALIDER] Conformément à la loi marocaine 09-08 relative à la protection des personnes physiques à l'égard du traitement des données à caractère personnel, si vous laissez une adresse e-mail, vous pouvez demander à la consulter, la corriger ou la supprimer, et vous opposer à son usage, en écrivant au contact ci-dessous.",
].join("\n\n");

function creerFormulaire() {
  if (!CONTACT) throw new Error("Écrire d'abord l'adresse de contact dans CONTACT.");
  const f = FormApp.create(DONNEES.titre, false); // non publié
  f.setDescription(INTRODUCTION + "\n\nContact : " + CONTACT + "\nPour partager un document (emploi du temps sans nom), écrivez à cette adresse.");
  f.setProgressBar(true);
  f.setCollectEmail(false);
  f.setAllowResponseEdits(true);
  f.setConfirmationMessage("Merci pour votre temps. Si vous l'avez demandé, vous recevrez la synthèse des réponses.");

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
  // 3. Après un module, aller au tronc commun : setGoToPage d'une page règle la suite de la page qui la PRÉCÈDE.
  DONNEES.sections.forEach(function (s, i) {
    const suivante = DONNEES.sections[i + 1];
    if (s.apres && suivante && suivante.id !== s.apres) pages[suivante.id].setGoToPage(pages[s.apres]);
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
  } else if (q.type === "email") {
    item = f.addTextItem().setHelpText("Facultatif. Cette adresse est séparée de vos réponses avant l'analyse.");
    item.setValidation(FormApp.createTextValidation().setHelpText("Une adresse e-mail valide").requireTextIsEmail().build());
  } else {
    item = f.addTextItem().setHelpText("Sans nom d'établissement.");
  }
  item.setTitle(q.t).setRequired(q.req === true);
}
