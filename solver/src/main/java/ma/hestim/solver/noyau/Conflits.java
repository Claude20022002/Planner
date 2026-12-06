// Retrouve les leçons à expulser dans une affectation partielle sans conflit.
package ma.hestim.solver.noyau;
import java.util.Arrays;

final class Conflits {
    private final Etat etat;
    private final Donnees d;
    private final long[][] places;
    private final int[][] salles;
    private final int[] marques;
    private int marque;

    Conflits(Etat etat) {
        this.etat = etat;
        d = etat.d;
        int n = d.grille.positions.length;
        places = new long[n][d.mots];
        salles = d.calendrier == null ? new int[d.salles.length][n] : null;
        if (salles != null) for (int[] ligne : salles) Arrays.fill(ligne, -1);
        marques = new int[d.lecons.length];
    }

    void noter(int l) {
        int p = etat.position[l], s = etat.salle[l];
        places[p][l >>> 6] |= 1L << l;
        if (s >= 0 && salles != null) salles[s][p] = l;
    }

    void effacer(int l) {
        int p = etat.position[l], s = etat.salle[l];
        places[p][l >>> 6] &= ~(1L << l);
        if (s >= 0 && salles != null) salles[s][p] = -1;
    }

    boolean salleLibre(int l, int s, int p) {
        if (s < 0) return true;
        if (salles == null || d.aDesEpinglees) return etat.collisions(l, d.ressources + s, p) == 0;
        for (int q : d.grille.chevauchements[p]) if (salles[s][q] >= 0) return false;
        return true;
    }

    boolean ressourcesLibres(int l, int p) {
        for (int u : d.lecons[l].ressources) if (etat.collisions(l, u, p) > 0) return false;
        return true;
    }

    int ressources(int l, int p, int[] conflits) {
        marque++;
        int taille = 0;
        for (int q : d.grille.chevauchements[p]) taille = ajouterPosition(l, q, conflits, taille);
        return taille;
    }

    int jour(int l, int p, int s, int[] conflits) {
        int taille = ressources(l, p, conflits);
        int jour = d.grille.positions[p].jour();
        for (int q = 0; q < places.length; q++) {
            if (d.grille.positions[q].jour() == jour) taille = ajouterPosition(l, q, conflits, taille);
        }
        taille = salle(l, s, p, conflits, taille);
        for (int i = 0; i < taille; i++) marques[conflits[i]] = marque;
        for (Declarations.Membre membre : d.declarations.lecons[l]) {
            Declarations.Paquet paquet = d.declarations.paquets[membre.paquet()];
            if (paquet.regle().niveau() != 0) continue;
            taille = ajouterPaquet(paquet.a(), paquet, jour, conflits, taille);
            taille = ajouterPaquet(paquet.b(), paquet, jour, conflits, taille);
        }
        return taille;
    }

    private int ajouterPaquet(int[] ids, Declarations.Paquet paquet, int jour, int[] conflits, int taille) {
        for (int l : ids) {
            int p = etat.position[l];
            if (p < 0 || d.lecons[l].fixe || marques[l] == marque) continue;
            int ecart = Math.abs(d.grille.positions[p].jour() - jour);
            int type = paquet.regle().type();
            if (type == Declarations.SIMULTANE || (type == Declarations.REPARTITION ? ecart < paquet.seuil() : ecart == 0)) {
                marques[l] = marque;
                conflits[taille++] = l;
            }
        }
        return taille;
    }

    int salle(int lecon, int s, int p, int[] conflits, int taille) {
        if (s < 0) return taille;
        if (salles == null || d.aDesEpinglees) return salleOccupee(lecon, s, p, conflits, taille);
        for (int q : d.grille.chevauchements[p]) {
            int l = salles[s][q];
            if (l >= 0 && marques[l] != marque) conflits[taille++] = l;
        }
        return taille;
    }

    private int salleOccupee(int l, int s, int p, int[] conflits, int taille) {
        if (salleLibre(l, s, p)) return taille;
        int jour = d.grille.positions[p].jour();
        for (int q : d.grille.chevauchements[p]) {
            for (int m = 0; m < d.mots; m++) {
                for (long mot = places[q][m]; mot != 0; mot &= mot - 1) {
                    int autre = 64 * m + Long.numberOfTrailingZeros(mot);
                    if (etat.salle[autre] == s && marques[autre] != marque && d.memeSalle(l, autre, jour)) {
                        conflits[taille++] = autre;
                    }
                }
            }
        }
        return taille;
    }

    private int ajouterPosition(int l, int p, int[] conflits, int taille) {
        int debut = l * d.mots;
        int jour = d.grille.positions[p].jour();
        for (int m = 0; m < d.mots; m++) {
            long mot = places[p][m] & d.conflits[debut + m];
            while (mot != 0) {
                int autre = 64 * m + Long.numberOfTrailingZeros(mot);
                if (marques[autre] != marque && (d.calendrier == null || d.conflit(l, autre, jour))) {
                    marques[autre] = marque;
                    conflits[taille++] = autre;
                }
                mot &= mot - 1;
            }
        }
        return taille;
    }
}
