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
}
