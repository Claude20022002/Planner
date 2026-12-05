// Nomme et agrège les compteurs bruts et le coût décalé du profil.
package ma.hestim.solver.noyau;
final class Score {
    static final int ABSENTE = 0, REFERENCE = 1, SALLE = 2, ENSEIGNANT = 3, GROUPE = 4,
            CAPACITE = 5, TYPE = 6, EQUIPEMENT = 7, PRESENTIEL = 8, REGIME = 9, DOUBLE = 10,
            INDISPONIBLE = 11, MINUTES = 12, TRAJET = 13, CAMPUS = 14, JOUR = 15, CM = 16,
            TROUS = 17, EVITER = 18, PREFERE = 19, DISTANCE = 20, TAILLE = 21, CHANGEMENT = 22;
    static final int DECLARE = 23, DECLARE_PONDERE = DECLARE + 12,
            SURPLUS = DECLARE_PONDERE + 1, VOLUME = SURPLUS + 1, NOMBRE = VOLUME + 1;

    private Score() {}

    static long dur(long[] valeurs) {
        long total = 0;
        for (int k = REFERENCE; k < CAMPUS; k++) total += valeurs[k];
        for (int k = DECLARE; k < DECLARE + 4; k++) total += valeurs[k];
        return total;
    }

    static long moyen(long[] valeurs) {
        return valeurs[DECLARE + 4] + valeurs[DECLARE + 5] + valeurs[DECLARE + 6] + valeurs[DECLARE + 7] + valeurs[VOLUME];
    }

    static long cout(Donnees d, long[] valeurs) {
        long total = d.preferences * d.poids[PREFERE - CAMPUS] + valeurs[DECLARE_PONDERE] + valeurs[SURPLUS];
        for (int k = CAMPUS; k < DECLARE; k++) {
            total += valeurs[k] * d.poids[k - CAMPUS] * (k == PREFERE ? -1 : 1);
        }
        return total;
    }

    static int plafond(int total, int limite) {
        return total > limite ? 1 + (total - limite) / 60 : 0;
    }
}
