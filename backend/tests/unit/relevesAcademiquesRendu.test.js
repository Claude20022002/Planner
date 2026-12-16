// Le relevé privé imprime ses lignes échappées ; sa vérification ne publie que les champs autorisés.
import { jest } from "@jest/globals";
import { champsPublies } from "../../../shared/documents.js";
import { htmlReleveAcademique } from "../../../shared/releveAcademique.js";
import { lignesReleveAcademique } from "../../services/documents/relevesAcademiques.js";
import { htmlArchive } from "../../services/documents/archive.js";
import { sceller, sceauValide } from "../../services/documents/empreinte.js";

const releve = {
    semestre: "S3", annee: "2030-2031",
    lignes_modules: [{ libelle: "<script>Fictif</script>", moyenne: "12.50", credits_acquis: "3.000000" }],
    moyenne_semestre: "12.50", credits_acquis: "3", decision: "valide",
};

test("le papier énumère les modules, moyenne, crédits et décision avec échappement", () => {
    const html = htmlReleveAcademique(releve);
    expect(html).toContain("S3 · 2030-2031");
    expect(html).toContain("&lt;script&gt;Fictif&lt;/script&gt;");
    expect(html).toContain("12,50");
    expect(html).toContain(">3</bdi>");
    expect(html).toContain("Validé");
    expect(html).not.toContain("<script>");
    expect(htmlReleveAcademique(null)).toBe("");
});

test("la vérification académique écarte le texte, les lignes, les notes et la décision même sur demande", () => {
    const contenu = {
        releve_academique: releve, texte: "Moyenne 12.50", annee: releve.annee, semestre: releve.semestre,
        champs: ["annee", "semestre", "texte", "releve_academique", "moyenne_semestre", "decision"],
    };
    expect(champsPublies(contenu, contenu.champs)).toEqual({ annee: releve.annee, semestre: "S3" });
    expect(champsPublies(contenu, [])).toEqual({});
});

test("les modules et matières de l'instantané entrent dans le sceau et l'archive privée", () => {
    const { lignes_modules, ...semestre } = releve;
    const projection = lignesReleveAcademique({
        lignes_unites: [{ id_unite: 1, libelle: "Module fictif", moyenne: "12.50", credits_acquis: "3", matieres: [2] }],
        lignes_modules: [{ ...lignes_modules[0], id_module: 2, epreuves: [{ libelle: "Épreuve secrète", note: 15 }] }],
    });
    expect(projection.lignes_unites[0].matieres).toEqual([{ libelle: lignes_modules[0].libelle, moyenne: "12.50" }]);
    const contenu = {
        annee: releve.annee, semestre: releve.semestre, releve_academique: { ...semestre, ...projection },
        champs: ["annee", "semestre", "releve_academique", "lignes_unites"],
    };
    const archive = htmlArchive({ document: { contenu_fige: contenu }, ecole: {} });
    expect(archive).toContain("Module et matière");
    expect(archive).toContain("Module fictif");
    expect(archive).toContain("&lt;script&gt;Fictif&lt;/script&gt;");
    expect(archive).not.toContain("Épreuve secrète");
    const cle = jest.replaceProperty(process, "env", { ...process.env, DOCUMENTS_CLE_HMAC: `essai:${"a".repeat(64)}` });
    try {
        const empreinte = sceller(contenu);
        expect(sceauValide(contenu, empreinte)).toBe(true);
        const altere = structuredClone(contenu);
        altere.releve_academique.lignes_unites[0].matieres[0].moyenne = "19.50";
        expect(sceauValide(altere, empreinte)).toBe(false);
    } finally {
        cle.restore();
    }
    expect(champsPublies(contenu, ["annee", "semestre", "releve_academique", "lignes_unites"]))
        .toEqual({ annee: releve.annee, semestre: releve.semestre });
});
