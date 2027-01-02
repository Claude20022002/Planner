"""Vérifie les surveillances explicitement déclarées dans le cas réel hebdomadaire."""

from itertools import combinations

from bench.verifier import InputError, verify


def verifier_semaine(instance, solution):
    ombres = instance["meta"]["spec"].get("surveillances", {})
    if not ombres:
        return verify(instance, solution)

    def conflits(faits, rapport):
        for ombre, principale in ombres.items():
            a, b = faits.lessons.get(ombre), faits.lessons.get(principale)
            if (principale in ombres or a is None or b is None
                    or not (a["epinglee"] and b["epinglee"])
                    or a["creneau"]["id"] != b["creneau"]["id"]
                    or a["longueur"] != b["longueur"]
                    or a["enseignementId"] != b["enseignementId"]):
                raise InputError("Déclaration de leçon d’ombre incohérente.")
        for placements in faits.by_teacher.values():
            for a, b in combinations(placements, 2):
                if a.end <= b.start or b.end <= a.start:
                    continue
                meme_surveillance = (ombres.get(a.id, a.id) == ombres.get(b.id, b.id)
                                      and (a.start, a.end) == (b.start, b.end))
                if not meme_surveillance:
                    rapport.add("h02_teacher_clash", 1, (a.id, b.id))

    return verify(instance, solution, conflits_enseignants=conflits)
