// Écrit les contraintes déclarées compilées par Planner dans la section N1.
package ma.hestim.solver.moteur;

import java.util.List;
import java.util.Map;
import java.util.Objects;

import ma.hestim.solver.domain.ContrainteDeclaree;
import ma.hestim.solver.domain.ContrainteDeclaree.Famille;

final class DeclareesN1 {
    private DeclareesN1() {}

    static void ecrire(EcritureN1 sortie, List<ContrainteDeclaree> contraintes, Map<String, Integer> lecons,
            Map<Long, Integer> creneaux, Map<Long, Integer> salles) {
        sortie.ligne("DECLAREES", contraintes.size());
        for (ContrainteDeclaree regle : contraintes) {
            int niveau = switch (regle.getNiveau()) {
                case DUR -> 0;
                case MOYEN -> 1;
                case SOUPLE -> 2;
            };
            int poids = niveau == 2 ? regle.getPoids() : 1;
            if (regle.getFamille() == Famille.PLAGE) {
                sortie.valeurs(0, niveau, poids, regle.getSalles().isEmpty() ? 0 : 1);
                sortie.liste(numeros(regle.getCreneaux(), creneaux));
                sortie.liste(numeros(regle.getSalles(), salles));
                sortie.liste(numeros(regle.getLecons(), lecons));
                sortie.fin();
                continue;
            }
            int seuil = switch (regle.getFamille()) {
                case PLAFOND -> regle.getSeuil();
                case REPARTITION -> regle.getEcart();
                default -> 0;
            };
            sortie.ligne(type(regle), niveau, poids, seuil, regle.getPaquets().size());
            for (ContrainteDeclaree.Paquet paquet : regle.getPaquets()) {
                sortie.liste(numeros(paquet.a(), lecons));
                sortie.liste(regle.getFamille() == Famille.ENSEMBLE ? numeros(paquet.b(), lecons) : List.of());
                sortie.fin();
            }
        }
    }

    private static int type(ContrainteDeclaree regle) {
        return switch (regle.getFamille()) {
            case PLAGE -> 0;
            case PLAFOND -> switch (regle.getQuoi()) {
                case SEANCES -> 1;
                case HEURES -> 2;
                case SEANCES_A_LA_SUITE -> 3;
            };
            case REPARTITION -> 4;
            case ENSEMBLE -> switch (regle.getRelation()) {
                case EN_MEME_TEMPS -> 5;
                case JAMAIS_LE_MEME_JOUR -> 6;
                case JAMAIS_A_LA_SUITE -> 7;
            };
        };
    }

    private static <T> List<Integer> numeros(List<T> valeurs, Map<T, Integer> index) {
        return valeurs.stream().map(index::get).filter(Objects::nonNull).distinct().sorted().toList();
    }
}
