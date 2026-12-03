// Indexe les occupations par ressource, position et segment.
import java.util.Arrays;

final class OccupationCalendrier {
    private static final class Case {
        private long premier;
        private long[] suivants;
        private int taille;

        // Une occupation par leçon, encodée par les segments dont elle incrémente
        // le compteur. Intersecter ce masque compte la leçon une fois, même si
        // plusieurs compteurs de segment contiennent cette même leçon.
        int collisions(long masque) {
            int total = (premier & masque) == 0 ? 0 : 1;
            for (int i = 1; i < taille; i++) if ((suivants[i - 1] & masque) != 0) total++;
            return total;
        }

        void ajouter(long masque) {
            if (taille == 0) premier = masque;
            else {
                if (suivants == null) suivants = new long[2];
                else if (taille > suivants.length) suivants = Arrays.copyOf(suivants, 2 * suivants.length);
                suivants[taille - 1] = masque;
            }
            taille++;
        }

        void retirer(long masque) {
            taille--;
            if (premier == masque) {
                premier = taille == 0 ? 0 : suivants[taille - 1];
                return;
            }
            int i = 0;
            while (suivants[i] != masque) i++;
            suivants[i] = suivants[taille - 1];
        }
    }

    private final Grille grille;
    private final Case[] cases;
    private final int largeur;

    OccupationCalendrier(Donnees d) {
        grille = d.grille;
        largeur = grille.positions.length;
        cases = new Case[(d.ressources + d.salles.length) * largeur];
    }

    int collisions(int u, int p, long masque) {
        if (masque == 0) return 0;
        int debut = u * largeur;
        int total = 0;
        for (int q : grille.chevauchements[p]) {
            Case caseOccupee = cases[debut + q];
            if (caseOccupee != null) total += caseOccupee.collisions(masque);
        }
        return total;
    }

    void modifier(int u, int p, long masque, int code, int sens, long[] score) {
        if (masque == 0) return;
        int i = u * largeur + p;
        Case caseOccupee = cases[i];
        if (caseOccupee == null) cases[i] = caseOccupee = new Case();
        if (sens < 0) caseOccupee.retirer(masque);
        score[code] += (long)sens * collisions(u, p, masque);
        if (sens > 0) caseOccupee.ajouter(masque);
    }
}
