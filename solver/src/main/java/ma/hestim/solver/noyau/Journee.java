// Maintient l'étendue en rangs, les campus et les voisines d'une ressource.
package ma.hestim.solver.noyau;
import java.util.BitSet;

final class Journee {
    private final BitSet rangs;
    private final int[] effectifs;
    private final int[] campus;
    private int distincts, occupation;
    final Agenda agenda;
    int minutes, libres;

    Journee(Donnees d, boolean groupe) {
        int n = groupe ? d.grille.rangs.length : 0;
        rangs = new BitSet(n);
        effectifs = new int[n];
        campus = new int[groupe ? d.campus : 0];
        agenda = groupe || d.aDesTrajets ? new Agenda() : null;
    }

    int trous(int[] valeurs) {
        if (occupation == 0) return 0;
        return Math.max(0, valeurs[rangs.length() - 1] - valeurs[rangs.nextSetBit(0)] + 1 - occupation);
    }

    int trousApres(Grille grille, int retirer, int ajouter) {
        int premier = rangs.nextSetBit(0), dernier = rangs.length() - 1, places = occupation;
        if (retirer >= 0) {
            int a = grille.premierRang[retirer], b = grille.dernierRang[retirer];
            int multiplicite = a == b ? 2 : 1;
            if (a == premier && effectifs[a] == multiplicite) premier = rangs.nextSetBit(a + 1);
            if (b == premier && effectifs[b] == multiplicite) premier = rangs.nextSetBit(b + 1);
            if (b == dernier && effectifs[b] == multiplicite) dernier = rangs.previousSetBit(b - 1);
            if (a == dernier && effectifs[a] == multiplicite) dernier = rangs.previousSetBit(a - 1);
            places -= grille.positions[retirer].occupation();
        }
        if (ajouter >= 0) {
            int a = grille.premierRang[ajouter], b = grille.dernierRang[ajouter];
            premier = premier < 0 ? a : Math.min(premier, a);
            dernier = Math.max(dernier, b);
            places += grille.positions[ajouter].occupation();
        }
        return places == 0 ? 0 : Math.max(0, grille.rangs[dernier] - grille.rangs[premier] + 1 - places);
    }

    void changerGroupe(Grille grille, int p, int lieu, int sens, long[] score) {
        changerGroupe(grille, p, lieu, sens, score, 1);
    }

    void changerGroupe(Grille grille, int p, int lieu, int sens, long[] score, int poids) {
        int avant = trous(grille.rangs);
        int premier = grille.premierRang[p], dernier = grille.dernierRang[p];
        rangs.set(premier, (effectifs[premier] += sens) != 0);
        rangs.set(dernier, (effectifs[dernier] += sens) != 0);
        occupation += grille.positions[p].occupation() * sens;
        score[Score.TROUS] += (long)poids * (trous(grille.rangs) - avant);
        if (lieu < 0) return;
        int old = Math.max(0, distincts - 1);
        int n = campus[lieu];
        campus[lieu] += sens;
        if (n == 0 || campus[lieu] == 0) distincts += sens;
        score[Score.CAMPUS] += (long)poids * (Math.max(0, distincts - 1) - old);
    }
}
