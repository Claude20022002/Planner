import { avecTirage, montrerQuestion, montrerReponse, traduireReponse } from "../../../shared/quiz/studio/tirageDirect.js";
import { bonneReponse, corriger } from "../../../shared/quiz/studio/correction.js";
import { vueEtudiant } from "../../../shared/quiz/studio/vueEtudiant.js";
import { QUESTION, REPONDRE_JUSTE, SIX_TYPES, TROIS_TYPES } from "../helpers/questionsDirect.js";

/** Rôle : tirage d'une question du quiz en direct (QJE-19, lot 2) : ordre, repères de la partie, traduction. */

const TOUS = [...SIX_TYPES, ...TROIS_TYPES];
const TIRES = ["ordre", "association", "texte_trous"];
const FOIS = 200;

describe("Tirage", () => {
    test("seuls les types à placer ou à liste ont un tirage ; la question d'origine ne change pas", () => {
        for (const type of TOUS) {
            const avant = JSON.stringify(QUESTION[type]);
            expect("tirage" in avecTirage(QUESTION[type])).toBe(TIRES.includes(type));
            expect(JSON.stringify(QUESTION[type])).toBe(avant);
        }
    });

    test("à partir de trois éléments, jamais l'ordre d'origine", () => {
        for (let i = 0; i < FOIS; i += 1) {
            expect(avecTirage(QUESTION.ordre).tirage.elements).not.toEqual(["e1", "e2", "e3", "e4"]);
            expect(avecTirage(QUESTION.association).tirage.droites).not.toEqual(["p1", "p2", "p3", "d1"]);
            expect(avecTirage(QUESTION.texte_trous).tirage.trous["2"]).not.toEqual(["DHCP", "ARP", "ICMP"]);
        }
        // Un hasard qui rend toujours le même ordre ne bloque pas le tirage
        expect(avecTirage(QUESTION.ordre, () => 0.9999).tirage.elements).toEqual(["e2", "e3", "e4", "e1"]);
    });

    test("à deux éléments, les deux ordres sortent", () => {
        const deux = { ...QUESTION.ordre, donnees: { elements: QUESTION.ordre.donnees.elements.slice(0, 2) } };
        expect(avecTirage(deux, () => 0.9999).tirage.elements).toEqual(["e1", "e2"]);
        expect(avecTirage(deux, () => 0).tirage.elements).toEqual(["e2", "e1"]);
    });

    test("tout y est, une seule fois", () => {
        const { droites } = montrerQuestion(avecTirage(QUESTION.association));
        expect(droites.map((d) => d.texte).sort()).toEqual(["22", "443", "53", "80"]);
        expect(droites.map((d) => d.id)).toEqual(["r1", "r2", "r3", "r4"]);
        const { elements } = montrerQuestion(avecTirage(QUESTION.ordre));
        expect(elements.map((e) => e.id)).toEqual(["r1", "r2", "r3", "r4"]);
        expect(elements.map((e) => e.texte).sort()).toEqual(["Liaison", "Physique", "Réseau", "Transport"]);
    });
});

describe("Question montrée", () => {
    // Mêmes textes, autre bonne réponse, et un tirage qui donne le même affichage
    const VARIANTES = {
        choix_unique: [QUESTION.choix_unique, { ...QUESTION.choix_unique, donnees: { ...QUESTION.choix_unique.donnees, bonne: "o3" } }],
        choix_multiple: [QUESTION.choix_multiple, { ...QUESTION.choix_multiple, donnees: { ...QUESTION.choix_multiple.donnees, bonnes: ["o2", "o3"] } }],
        vrai_faux: [QUESTION.vrai_faux, { ...QUESTION.vrai_faux, donnees: { reponse: false } }],
        numerique: [QUESTION.numerique, { ...QUESTION.numerique, donnees: { ...QUESTION.numerique.donnees, valeur: 16 } }],
        reponse_courte: [QUESTION.reponse_courte, { ...QUESTION.reponse_courte, donnees: { ...QUESTION.reponse_courte.donnees, acceptees: ["ARP"] } }],
        ordre: [
            { ...QUESTION.ordre, tirage: { elements: ["e3", "e1", "e4", "e2"] } },
            { ...QUESTION.ordre, donnees: { elements: ["Transport", "Réseau", "Liaison", "Physique"].map((texte, i) => ({ id: `e${i + 1}`, texte })) }, tirage: { elements: ["e2", "e4", "e1", "e3"] } },
        ],
        association: [
            { ...QUESTION.association, tirage: { droites: ["p3", "d1", "p1", "p2"] } },
            {
                ...QUESTION.association,
                donnees: { paires: [{ id: "p1", gauche: "HTTP", droite: "53" }, { id: "p2", gauche: "SSH", droite: "443" }, { id: "p3", gauche: "DNS", droite: "22" }], distracteurs: ["80"] },
                tirage: { droites: ["p1", "p2", "d1", "p3"] },
            },
        ],
        texte_trous: [
            { ...QUESTION.texte_trous, tirage: { trous: { 2: ["ARP", "ICMP", "DHCP"] } } },
            { ...QUESTION.texte_trous, donnees: { ...QUESTION.texte_trous.donnees, trous: [{ id: "1", acceptees: ["mDNS"] }, { id: "2", acceptees: ["ARP"], options: ["ARP", "DHCP", "ICMP"] }] }, tirage: { trous: { 2: ["ARP", "ICMP", "DHCP"] } } },
        ],
        zone_image: [QUESTION.zone_image, { ...QUESTION.zone_image, donnees: { zones: [{ x: 60, y: 60, l: 5, h: 5 }] } }],
    };

    test.each(TOUS)("%s : elle ne dépend que des textes et de l'ordre affiché", (type) => {
        const [une, autre] = VARIANTES[type];
        expect(bonneReponse(une)).toBeDefined();
        expect(montrerQuestion(une)).toEqual(montrerQuestion(autre));
        expect(montrerQuestion(une)).not.toHaveProperty("tirage");
        expect(montrerQuestion(une)).not.toHaveProperty("donnees");
    });

    test("à la correction, une remise en ordre s'affiche dans l'ordre attendu, avec les mêmes repères", () => {
        const question = avecTirage(QUESTION.ordre);
        const ouverte = new Map(montrerQuestion(question).elements.map((e) => [e.id, e.texte]));
        const { elements } = montrerQuestion(question, { corrigee: true });
        expect(elements.map((e) => e.texte)).toEqual(["Physique", "Liaison", "Réseau", "Transport"]);
        for (const e of elements) expect(ouverte.get(e.id)).toBe(e.texte);
        expect(montrerReponse(question, bonneReponse(question))).toEqual(elements.map((e) => e.id));
    });

    test("à la correction, les colonnes d'une association ne bougent pas", () => {
        const question = avecTirage(QUESTION.association);
        expect(montrerQuestion(question, { corrigee: true })).toEqual(montrerQuestion(question));
    });
});

describe("Traduction des réponses", () => {
    test.each(TOUS)("%s : traduire puis montrer rend la même réponse, et la bonne est jugée juste", (type) => {
        for (let i = 0; i < 20; i += 1) {
            const question = avecTirage(QUESTION[type]);
            const envoyee = REPONDRE_JUSTE[type](montrerQuestion(question));
            const gardee = traduireReponse(question, envoyee);
            expect(montrerReponse(question, gardee)).toEqual(envoyee);
            expect(corriger(question, gardee).statut).toBe("juste");
        }
    });

    test("la réponse gardée a les identifiants de la question", () => {
        const association = avecTirage(QUESTION.association);
        expect(traduireReponse(association, REPONDRE_JUSTE.association(montrerQuestion(association)))).toEqual({ p1: "p1", p2: "p2", p3: "p3" });
        const ordre = avecTirage(QUESTION.ordre);
        expect(traduireReponse(ordre, REPONDRE_JUSTE.ordre(montrerQuestion(ordre)))).toEqual(["e1", "e2", "e3", "e4"]);
    });

    test("sans tirage, tout passe tel quel", () => {
        for (const type of TOUS) {
            expect(montrerQuestion(QUESTION[type])).toEqual(vueEtudiant(QUESTION[type]));
            expect(montrerQuestion(QUESTION[type], { corrigee: true })).toEqual(vueEtudiant(QUESTION[type]));
        }
        expect(traduireReponse(QUESTION.ordre, ["e2", "e1", "e4", "e3"])).toEqual(["e2", "e1", "e4", "e3"]);
        expect(montrerReponse(QUESTION.association, { p1: "d1" })).toEqual({ p1: "d1" });
    });

    test("une réponse absente reste absente", () => {
        expect(montrerReponse(avecTirage(QUESTION.ordre), null)).toBeNull();
    });
});
