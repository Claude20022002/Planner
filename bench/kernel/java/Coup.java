// Prépare, essaie et annule une modification de plusieurs leçons.
final class Coup {
    private final Etat etat;
    final int[] lecons, creneaux, salles, anciensC, anciennesS;
    int taille;

    Coup(Etat etat) {
        this.etat = etat;
        int n = etat.d.lecons.length;
        lecons = new int[n];
        creneaux = new int[n];
        salles = new int[n];
        anciensC = new int[n];
        anciennesS = new int[n];
    }

    void ajouter(int l, int c, int s) {
        lecons[taille] = l;
        creneaux[taille] = c;
        salles[taille] = s;
        anciensC[taille] = etat.creneau[l];
        anciennesS[taille++] = etat.salle[l];
    }

    void vider() {
        for (int i = 0; i < taille; i++) etat.retirer(lecons[i]);
    }

    void poser() {
        for (int i = 0; i < taille; i++) etat.poser(lecons[i], creneaux[i], salles[i]);
    }

    void restaurer() {
        for (int i = 0; i < taille; i++) etat.poser(lecons[i], anciensC[i], anciennesS[i]);
    }

    boolean changePlacement() {
        for (int i = 0; i < taille; i++) {
            if (creneaux[i] != anciensC[i] || salles[i] != anciennesS[i]) return true;
        }
        return false;
    }

    // Écarte les collisions certaines, en déduisant les occupations qui vont disparaître.
    boolean collisionAvantPose() {
        Donnees d = etat.d;
        for (int i = 0; i < taille; i++) {
            int l = lecons[i], p = 2 * creneaux[i] + d.lecons[l].longueur, s = salles[i];
            int autre = taille == 1 ? -1 : lecons[1 - i];
            boolean ancien = d.grille.chevauche[p][etat.position[l]];
            boolean ancienAutre = autre >= 0 && d.grille.chevauche[p][etat.position[autre]];
            boolean partage = autre >= 0 && d.conflit(l, autre);
            for (int u : d.lecons[l].ressources) {
                int retires = (ancien ? 1 : 0) + (ancienAutre && partage
                        && java.util.Arrays.binarySearch(d.lecons[autre].ressources, u) >= 0 ? 1 : 0);
                if (etat.collisions(u, p) > retires) return true;
            }
            if (s >= 0) {
                int retires = (ancien && anciennesS[i] == s ? 1 : 0)
                        + (ancienAutre && anciennesS[1 - i] == s ? 1 : 0);
                if (etat.collisions(d.ressources + s, p) > retires) return true;
            }
            if (i == 0 && autre >= 0 && d.grille.chevauche[p][2 * creneaux[1] + d.lecons[autre].longueur]
                    && (partage || s >= 0 && salles[1] == s)) return true;
        }
        return false;
    }
}
