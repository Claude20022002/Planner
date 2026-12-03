// Maintient l'étendue en rangs, les campus et les voisines d'une ressource.
import java.util.BitSet;

final class Journee {
    private final BitSet rangs;
    private final int[] effectifs;
    private final int[] campus;
    private int distincts, occupation;
    final Agenda agenda;
    int minutes;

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

    void changerGroupe(Grille grille, int p, int lieu, int sens, long[] score) {
        int avant = trous(grille.rangs);
        int premier = grille.premierRang[p], dernier = grille.dernierRang[p];
        rangs.set(premier, (effectifs[premier] += sens) != 0);
        rangs.set(dernier, (effectifs[dernier] += sens) != 0);
        occupation += grille.positions[p].occupation() * sens;
        score[Score.TROUS] += trous(grille.rangs) - avant;
        if (lieu < 0) return;
        int old = Math.max(0, distincts - 1);
        int n = campus[lieu];
        campus[lieu] += sens;
        if (n == 0 || campus[lieu] == 0) distincts += sens;
        score[Score.CAMPUS] += Math.max(0, distincts - 1) - old;
    }
}
