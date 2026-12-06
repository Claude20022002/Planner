// Traduit le problème hebdomadaire validé en N1, au profil complet du produit.
package ma.hestim.solver.moteur;

import static ma.hestim.solver.contraintes.PreferencesEmploiDuTemps.*;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.function.Function;

import ma.hestim.solver.domain.Creneau;
import ma.hestim.solver.domain.EmploiDuTemps;
import ma.hestim.solver.domain.Lecon;
import ma.hestim.solver.domain.Parametres;
import ma.hestim.solver.domain.Salle;
import ma.hestim.solver.domain.Voeu;
import ma.hestim.solver.noyau.Donnees;

public final class Traduction {
    private static final List<String> REGLES_N1 = List.of(UN_SEUL_CAMPUS, JOURS_DIFFERENTS,
            CM_AVANT_TD, TROUS, VOEU_EVITER, VOEU_PREFERE, DISTANCIEL, TAILLE_SALLE, CHANGEMENT_SALLE);
    static final int ABSENT = -1;

    private Traduction() {}

    /** Les listes donnent l'identifiant du produit à chaque numéro dense N1. */
    public record Resultat(String texte, List<String> lecons, List<Long> creneaux, List<Long> salles) {
        public Resultat {
            lecons = List.copyOf(lecons);
            creneaux = List.copyOf(creneaux);
            salles = List.copyOf(salles);
        }

        public Donnees donnees() throws IOException {
            return Donnees.lire(new ByteArrayInputStream(texte.getBytes(StandardCharsets.US_ASCII)));
        }
    }

    /** À appeler après validation, sur les valeurs reçues, avant préparation pour Timefold. */
    public static Resultat traduire(EmploiDuTemps probleme) {
        refuserCalendrier(probleme);
        var horaires = probleme.getCreneaux();
        var locaux = probleme.getSalles();
        var lecons = new LeconsN1(probleme.getLecons());
        var creneaux = indexer(horaires, Creneau::getId);
        var salles = indexer(locaux, Salle::getId);
        var campus = indexer(locaux, Salle::getCampusId);
        numeroter(campus, null);
        Map<String, Integer> regimes = new LinkedHashMap<>();
        Map<String, Integer> types = new LinkedHashMap<>();
        Map<String, Integer> equipements = new LinkedHashMap<>();

        horaires.forEach(c -> numeroterSiPresent(regimes, c.getRegime()));
        locaux.forEach(s -> {
            numeroterSiPresent(types, s.getType());
            s.getEquipements().stream().sorted().forEach(e -> numeroter(equipements, e));
        });
        lecons.ordonnerRegimesEtSalles(regimes, types, equipements);

        var voeux = voeux(probleme.getVoeux(), lecons.enseignants, creneaux);
        Parametres parametres = probleme.getParametres();
        var sortie = new EcritureN1();
        sortie.ligne("N1", lecons.ids.size(), creneaux.size(), salles.size(), lecons.groupes.size(),
                lecons.enseignants.size(), lecons.enseignements.size(), campus.size(), voeux.size());
        sortie.valeurs("POIDS");
        for (String regle : REGLES_N1) {
            sortie.valeurs(probleme.getPoidsDesRegles().getOrDefault(regle, POIDS_PAR_DEFAUT.get(regle)));
        }
        sortie.fin();
        sortie.ligne("LIMITES", parametres.getMaxMinutesJourGroupe(), parametres.getMaxMinutesJourEnseignant());
        sortie.ligne("CRENEAUX");
        for (Creneau c : horaires) {
            Integer finDouble = c.getFinAvecSuivant();
            sortie.ligne(c.getJour() - 1, c.getDebut(), c.getFin(), c.getRang(),
                    regimes.getOrDefault(c.getRegime(), ABSENT), creneaux.getOrDefault(c.getSuivantId(), ABSENT),
                    finDouble == null || finDouble == 0 ? c.getFin() : finDouble);
        }
        sortie.ligne("SALLES");
        for (Salle s : locaux) {
            long marge = s.getMarge();
            long limite = s.getCapacite() + marge;
            if (s.getPlafondDur() != null) limite = Math.min(limite, s.getPlafondDur());
            sortie.valeurs(s.getCapacite(), Math.toIntExact(limite), (marge + 2) / 3, (2 * marge + 2) / 3,
                    types.getOrDefault(s.getType(), ABSENT), campus.get(s.getCampusId()));
            sortie.liste(s.getEquipements().stream().sorted().map(equipements::get).toList());
            sortie.fin();
        }
        sortie.ligne("TRAJETS");
        for (Long depart : campus.keySet()) {
            for (Long arrivee : campus.keySet()) sortie.valeurs(parametres.trajet(depart, arrivee));
            sortie.fin();
        }
        sortie.ligne("VOEUX");
        voeux.forEach((v, total) -> sortie.ligne(v.enseignant(), v.creneau(), v.type(), total));
        lecons.ecrire(sortie, creneaux, salles, regimes, types, equipements);
        DeclareesN1.ecrire(sortie, probleme.getContraintesDeclarees(), lecons.ids, creneaux, salles);
        return new Resultat(sortie.toString(), lecons.lecons.stream().map(Lecon::getId).toList(),
                List.copyOf(creneaux.keySet()), List.copyOf(salles.keySet()));
    }

    private record VoeuN1(int enseignant, int creneau, int type) {}

    private static Map<VoeuN1, Integer> voeux(List<Voeu> voeux, Map<Long, Integer> enseignants,
            Map<Long, Integer> creneaux) {
        Map<VoeuN1, Integer> comptes = new TreeMap<>(Comparator.comparingInt(VoeuN1::enseignant)
                .thenComparingInt(VoeuN1::creneau).thenComparingInt(VoeuN1::type));
        for (Voeu voeu : voeux) {
            Integer enseignant = enseignants.get(voeu.getEnseignantId());
            Integer creneau = creneaux.get(voeu.getCreneauId());
            if (enseignant == null || creneau == null) continue;
            int type = switch (voeu.getType()) {
                case INDISPONIBLE -> 0;
                case EVITER -> 1;
                case PREFERE -> 2;
            };
            comptes.merge(new VoeuN1(enseignant, creneau, type), 1, Integer::sum);
        }
        return comptes;
    }

    static <T, I> Map<I, Integer> indexer(List<T> objets, Function<T, I> identifiant) {
        Map<I, Integer> index = new LinkedHashMap<>();
        objets.forEach(objet -> numeroter(index, identifiant.apply(objet)));
        return index;
    }

    static <T> void numeroter(Map<T, Integer> index, T valeur) {
        index.putIfAbsent(valeur, index.size());
    }

    static <T> void numeroterSiPresent(Map<T, Integer> index, T valeur) {
        if (valeur != null) numeroter(index, valeur);
    }

    private static void refuserCalendrier(EmploiDuTemps probleme) {
        // Le domaine actuel est hebdomadaire. Si son accesseur de calendrier apparaît, refuser les données datées.
        try {
            if (probleme.getClass().getMethod("getCalendrier").invoke(probleme) != null) {
                throw new IllegalArgumentException("La traduction N1 du produit ne prend pas en charge le calendrier daté.");
            }
        } catch (NoSuchMethodException hebdomadaire) {
            return;
        } catch (ReflectiveOperationException erreur) {
            throw new IllegalArgumentException("Impossible de lire le calendrier du problème.", erreur);
        }
    }
}
