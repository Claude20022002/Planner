// Rend les lignes académiques figées sous forme de tableau, pour l'impression et l'archive.
const echappements = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const html = (valeur) => String(valeur ?? "").replace(/[&<>"']/g, (caractere) => echappements[caractere]);

const libellesFrancais = {
    semestre: "Semestre",
    module: "Module",
    moduleMatiere: "Module et matière",
    moyenne: "Moyenne",
    credits: "Crédits acquis",
    total: "Total du semestre",
    decision: "Décision du jury",
    valide: "Validé",
    non_valide: "Non validé",
    ajourne: "Ajourné",
};

export function htmlReleveAcademique(releve, { libelles = {}, langue = "fr" } = {}) {
    if (!releve) return "";
    const t = { ...libellesFrancais, ...libelles };
    const moyenne = new Intl.NumberFormat(langue, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const credits = new Intl.NumberFormat(langue, { maximumFractionDigits: 6 });
    const celluleNombre = (valeur, format) => `<td style="padding:5px;border-block-end:1px solid #ccc;text-align:end;"><bdi>${
        valeur == null ? "—" : html(format.format(valeur))
    }</bdi></td>`;
    const ligne = ({ libelle, moyenne: note, credits_acquis }, matiere = false) =>
        `<tr><th scope="row" style="padding:5px;${matiere ? "padding-inline-start:1.5em;font-weight:normal;" : ""}border-block-end:1px solid #ccc;text-align:start;overflow-wrap:anywhere;"><bdi>${html(libelle)}</bdi></th>` +
        celluleNombre(note, moyenne) + celluleNombre(credits_acquis, credits) + "</tr>";
    const unites = releve.version === 2;
    const lignes = unites
        ? releve.lignes_unites.map((unite) => ligne(unite) + unite.matieres.map((matiere) => ligne(matiere, true)).join(""))
        : releve.lignes_modules.map((module) => ligne(module));
    const entete = (libelle) => `<th scope="col" style="padding:5px;border-block-end:2px solid #444;">${html(libelle)}</th>`;
    return `<table style="width:100%;border-collapse:collapse;margin:8mm 0;">
<caption style="text-align:start;padding-block-end:6px;"><bdi>${html(t.semestre)} ${html(releve.semestre)} · ${html(releve.annee)}</bdi></caption>
<thead><tr>${[unites ? t.moduleMatiere : t.module, t.moyenne, t.credits].map(entete).join("")}</tr></thead>
<tbody>${lignes.join("")}</tbody>
<tfoot>${ligne({ libelle: t.total, moyenne: releve.moyenne_semestre, credits_acquis: releve.credits_acquis })}</tfoot>
</table>
<p>${html(t.decision)} : <bdi>${html(t[releve.decision] ?? releve.decision)}</bdi></p>`;
}
