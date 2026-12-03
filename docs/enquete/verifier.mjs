// Rejoue creer_formulaire.gs avec un faux FormApp, puis suit chaque parcours possible. Usage : node docs/enquete/verifier.mjs
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const script = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "creer_formulaire.gs"), "utf8").replace('const CONTACT = ""', 'const CONTACT = "x@exemple.org"').replace('const RESPONSABLE = ""', 'const RESPONSABLE = "Responsable d\'essai"');
const pages = [{ items: [], apres: null }];
const base = (kind) => {
    const it = { kind, choices: null };
    return Object.assign(it, {
        setTitle: (t) => ((it.titre = t), it), setRequired: (r) => ((it.req = r), it), setHelpText: () => it, setRows: (r) => ((it.rows = r), it), setColumns: (c) => ((it.cols = c), it),
        setValidation: (v) => ((it.validation = v), it), showOtherOption: (o) => ((it.autre = o), it),
        setChoiceValues: (v) => ((it.choices = v.map((x) => ({ t: x }))), it), setChoices: (c) => ((it.choices = c), it),
        createChoice: (t, cible) => ({ t, cible }),
    });
};
const ajoute = (kind) => () => { const it = base(kind); pages.at(-1).items.push(it); return it; };
const builder = () => { const b = {}; for (const m of ["requireSelectAtMost", "setHelpText", "requireLimitOneResponsePerColumn", "requireTextIsEmail"]) b[m] = () => ((b[m + "_"] = true), b); b.build = () => b; return b; };
const form = {};
for (const m of ["setDescription", "setProgressBar", "setCollectEmail", "setAllowResponseEdits", "setConfirmationMessage"]) form[m] = (v) => ((form[m + "_"] = v), form);
Object.assign(form, {
    addMultipleChoiceItem: ajoute("choix"), addCheckboxItem: ajoute("cases"), addGridItem: ajoute("grille"), addParagraphTextItem: ajoute("long"), addTextItem: ajoute("texte"),
    addPageBreakItem: () => { const p = { items: [], apres: null, index: pages.length, setTitle: (t) => ((p.titre = t), p), setGoToPage: (x) => ((pages[p.index - 1].apres = x), p) }; pages.push(p); return p; },
    getEditUrl: () => "e", getPublishedUrl: () => "p",
});
const FormApp = { create: (t, publie) => { if (publie !== false) throw new Error("publié trop tôt"); return form; }, PageNavigationType: { SUBMIT: "SUBMIT" }, createCheckboxValidation: builder, createGridValidation: builder, createTextValidation: builder };
new Function("FormApp", "Logger", script + "\ncreerFormulaire();")(FormApp, { log: () => {} });

const parcours = [];
const suivre = (index, vues, chemin) => {
    const page = pages[index];
    const total = vues + page.items.length;
    const sauts = page.items.filter((i) => i.choices?.some((c) => c.cible));
    if (sauts.length > 1) throw new Error("deux sauts sur une page");
    for (const i of page.items) if (i.choices && i.choices.some((c) => c.cible) && (i.autre || i.choices.some((c) => !c.cible))) throw new Error(`saut mêlé : ${i.titre}`);
    const suite = (cible, nom) => {
        if (cible === "SUBMIT" || (cible === undefined && index === pages.length - 1)) return parcours.push({ vues: total, chemin: [...chemin, nom].filter(Boolean) });
        const prochain = cible === undefined ? (page.apres ? page.apres.index : index + 1) : cible.index;
        if (prochain <= index) throw new Error("retour en arrière");
        suivre(prochain, total, [...chemin, nom].filter(Boolean));
    };
    if (sauts.length) for (const c of sauts[0].choices) suite(c.cible, c.t);
    else suite(undefined, page.titre);
};
suivre(0, 0, []);
const max = Math.max(...parcours.map((p) => p.vues));
if (max > 35) throw new Error(`${max} questions`);
if (!form.setProgressBar_ || form.setCollectEmail_ !== false) throw new Error("réglages");
const complets = parcours.filter((p) => p.vues > 1);
if (!complets.some((p) => p.chemin.some((c) => c.startsWith("Quand un groupe"))) || !complets.some((p) => !p.chemin.some((c) => c.startsWith("Quand un groupe")))) throw new Error("section C2 mal reliée");
for (const p of parcours.filter((x) => x.vues > 1)) if (!p.chemin.includes("Pour finir")) throw new Error("parcours incomplet : " + p.chemin);
console.log(`${parcours.length} parcours, ${Math.min(...parcours.filter((p) => p.vues > 1).map((p) => p.vues))} à ${max} questions.`);

// corrigerFormulaire : sans réponse la question e-mail disparaît, avec réponses elle devient muette et rien n'est effacé
for (const reponses of [0, 2]) {
    const items = ["Acceptez-vous que vos réponses soient utilisées, sans nom, pour cette étude ?", "Accepteriez-vous… ?", "Si oui, à quelle adresse e-mail vous écrire ?", "Autre question"].map((titre) => {
        const it = { titre, getTitle: () => it.titre, setTitle: (t) => ((it.titre = t), it), setHelpText: () => it };
        return it;
    });
    const f = { setDescription: (t) => ((f.texte = t), f), setConfirmationMessage: () => f, setCollectEmail: () => f, getResponses: () => Array(reponses), getItems: () => [...items], deleteItem: (it) => items.splice(items.indexOf(it), 1) };
    new Function("FormApp", "Logger", script + "\ncorrigerFormulaire();")({ ...FormApp, openByUrl: () => f }, { log: () => {} });
    if (f.texte.includes("VALIDER") || !f.texte.includes("Responsable d'essai") || !f.texte.includes("09-08")) throw new Error("introduction");
    if (items.length !== (reponses ? 4 : 3) || items.some((i) => i.titre.startsWith("Si oui") || i.titre.startsWith("Acceptez-vous"))) throw new Error("correction");
}
console.log("corrigerFormulaire : 2 cas, aucune réponse effacée.");
