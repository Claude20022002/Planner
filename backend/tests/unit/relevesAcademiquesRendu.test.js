// Le relevé privé imprime ses lignes échappées ; sa vérification ne publie que les champs autorisés.
import { champsPublies } from "../../../shared/documents.js";
import { htmlReleveAcademique } from "../../../shared/releveAcademique.js";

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
