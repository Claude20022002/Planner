/** Place les leçons des tests de génération sur les premiers créneaux et salles possibles. */
export const placementGeneration = (probleme) => {
    const places = probleme.lecons.filter((l) => l.epinglee).map((l) => ({ ...l, creneauId: l.creneau.id, salleId: l.salle?.id ?? null }));
    const creneau = (id) => probleme.creneaux.find((c) => c.id === id);
    const plage = (l) => ({ jour: creneau(l.creneauId).jour, debut: creneau(l.creneauId).debut, fin: l.longueur === 2 ? creneau(l.creneauId).finAvecSuivant : creneau(l.creneauId).fin });
    const chevauche = (a, b) => a.jour === b.jour && a.debut < b.fin && b.debut < a.fin;
    const indispo = new Set(probleme.voeux.filter((v) => v.type === "INDISPONIBLE").map((v) => `${v.enseignantId}|${v.creneauId}`));
    for (const l of probleme.lecons.filter((x) => !x.epinglee)) {
        for (const c of probleme.creneaux.filter((x) => x.regime === l.regime && (l.longueur === 1 || x.suivantId))) {
            if (l.enseignants.some((e) => indispo.has(`${e}|${c.id}`) || (l.longueur === 2 && indispo.has(`${e}|${c.suivantId}`)))) continue;
            const p = { jour: c.jour, debut: c.debut, fin: l.longueur === 2 ? c.finAvecSuivant : c.fin };
            const occupes = places.filter((x) => chevauche(plage(x), p));
            if (occupes.some((x) => x.enseignants.some((e) => l.enseignants.includes(e)) || x.groupesDirects.some((g) => l.groupes.includes(g)) || l.groupesDirects.some((g) => x.groupes.includes(g)))) continue;
            const salle = l.distanciel ? null : probleme.salles.find((s) => s.capacite >= l.effectif && (!l.typeSalleRequis || s.type === l.typeSalleRequis) && !occupes.some((x) => x.salleId === s.id));
            if (!l.distanciel && !salle) continue;
            places.push({ ...l, creneauId: c.id, salleId: salle?.id ?? null });
            break;
        }
    }
    return places.filter((p) => !p.epinglee).map((p) => ({ id: p.id, creneauId: p.creneauId, salleId: p.salleId }));
};
