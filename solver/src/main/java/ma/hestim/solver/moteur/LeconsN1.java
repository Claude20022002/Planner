// Numérote et écrit les leçons, leurs ressources et leurs relations CM/TD.
package ma.hestim.solver.moteur;

import static ma.hestim.solver.moteur.Traduction.ABSENT;
import static ma.hestim.solver.moteur.Traduction.indexer;
import static ma.hestim.solver.moteur.Traduction.numeroter;
import static ma.hestim.solver.moteur.Traduction.numeroterSiPresent;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import ma.hestim.solver.domain.Lecon;

final class LeconsN1 {
    final List<Lecon> lecons;
    final Map<String, Integer> ids;
    final Map<Long, Integer> groupes = new LinkedHashMap<>();
    final Map<Long, Integer> enseignants = new LinkedHashMap<>();
    final Map<Long, Integer> enseignements;
    private final List<List<Integer>> voisins;

    LeconsN1(List<Lecon> entrees) {
        lecons = entrees.stream().sorted(Comparator.comparing(Lecon::getId)).toList();
        ids = indexer(lecons, Lecon::getId);
        enseignements = indexer(lecons, Lecon::getEnseignementId);
        voisins = new ArrayList<>(lecons.size());
        Map<Long, List<Integer>> parCours = new HashMap<>();
        for (int i = 0; i < lecons.size(); i++) {
            Lecon lecon = lecons.get(i);
            lecon.getFeuillesEffectives().stream().sorted().forEach(g -> numeroter(groupes, g));
            lecon.getEnseignants().stream().sorted().forEach(t -> numeroter(enseignants, t));
            List<Integer> rattachees = parCours.computeIfAbsent(lecon.getCoursId(), k -> new ArrayList<>());
            List<Integer> proches = new ArrayList<>();
            for (int j : rattachees) {
                Lecon autre = lecons.get(j);
                if (estCm(lecon) != estCm(autre) && partagentGroupes(lecon, autre)) {
                    proches.add(j);
                    voisins.get(j).add(i);
                }
            }
            rattachees.add(i);
            voisins.add(proches);
        }
    }

    void ordonnerRegimesEtSalles(Map<String, Integer> regimes, Map<String, Integer> types,
            Map<String, Integer> equipements) {
        for (Lecon lecon : lecons) {
            numeroterSiPresent(regimes, lecon.getRegime());
            numeroterSiPresent(types, lecon.getTypeSalleRequis());
            lecon.getEquipementsRequis().stream().sorted().forEach(e -> numeroter(equipements, e));
        }
    }

    void ecrire(EcritureN1 sortie, Map<Long, Integer> creneaux, Map<Long, Integer> salles,
            Map<String, Integer> regimes, Map<String, Integer> types, Map<String, Integer> equipements) {
        sortie.ligne("LECONS");
        for (int i = 0; i < lecons.size(); i++) {
            Lecon lecon = lecons.get(i);
            boolean fixe = lecon.isEpinglee();
            Long creneau = lecon.getCreneau() == null ? null : lecon.getCreneau().getId();
            Long salle = lecon.getSalle() == null ? null : lecon.getSalle().getId();
            sortie.ligne(enseignements.get(lecon.getEnseignementId()), estCm(lecon) ? 1 : 0,
                    regimes.getOrDefault(lecon.getRegime(), ABSENT), lecon.getLongueur() - 1, lecon.getEffectif(),
                    types.getOrDefault(lecon.getTypeSalleRequis(), ABSENT), lecon.isDistanciel() ? 1 : 0,
                    fixe ? 1 : 0, fixe ? creneaux.getOrDefault(creneau, -2) : ABSENT,
                    fixe ? salles.getOrDefault(salle, ABSENT) : ABSENT, ABSENT, ABSENT);
            List<Integer> ressources = new ArrayList<>();
            lecon.getFeuillesEffectives().stream().map(groupes::get).sorted().forEach(ressources::add);
            lecon.getEnseignants().stream().map(t -> groupes.size() + enseignants.get(t)).sorted()
                    .forEach(ressources::add);
            sortie.liste(ressources);
            sortie.liste(lecon.getEquipementsRequis().stream().sorted().map(equipements::get).toList());
            sortie.liste(voisins.get(i));
            sortie.fin();
        }
    }

    private static boolean estCm(Lecon lecon) {
        return "CM".equals(lecon.getType());
    }

    private static boolean partagentGroupes(Lecon a, Lecon b) {
        return !Collections.disjoint(a.getGroupesDirects(), b.getGroupes())
                || !Collections.disjoint(b.getGroupesDirects(), a.getGroupes());
    }
}
