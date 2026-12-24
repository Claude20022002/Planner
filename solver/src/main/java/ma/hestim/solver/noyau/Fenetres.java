// Construit les fenêtres F2 (cours) et F4 (classe de salles × demi-journée) de la LNS, tronquées par pénalité.
package ma.hestim.solver.noyau;

import java.util.Arrays;
import java.util.BitSet;
import java.util.HashMap;
import java.util.Map;
import java.util.stream.IntStream;

final class Fenetres {
    static final int F2 = 2, F4 = 4;
    /** Le matin finit à 13 h 00 : la grille N1 compte en minutes depuis minuit. */
    static final int MIDI = 780;

    private final Donnees d;
    /** Pour chaque enseignement : les enseignements du même cours (le sien, et ceux liés par CM/TD). */
    private final BitSet[] cours;
    /** Classe (type, capacité nominale) de chaque salle. */
    private final int[] classes;

    Fenetres(Donnees donnees) {
        d = donnees;
        cours = new BitSet[d.enseignements];
        for (int e = 0; e < cours.length; e++) {
            cours[e] = new BitSet(d.enseignements);
            cours[e].set(e);
        }
        for (Donnees.Lecon lecon : d.lecons) {
            for (int autre : lecon.ordreCm) cours[lecon.enseignement].set(d.lecons[autre].enseignement);
        }
        classes = new int[d.salles.length];
        Map<Long, Integer> numeros = new HashMap<>();
        for (int s = 0; s < classes.length; s++) {
            long cle = (long)d.salles[s].type() << 32 | d.salles[s].capacite() & 0xffffffffL;
            classes[s] = numeros.computeIfAbsent(cle, k -> numeros.size());
        }
    }

    /** Demi-journée d'un créneau : deux par jour, le matin d'abord. */
    static int demiJournee(Grille grille, int c) {
        Grille.Creneau h = grille.creneaux[c];
        return 2 * h.jour() + (h.debut() < MIDI ? 0 : 1);
    }

    int classe(int salle) {
        return classes[salle];
    }

    /** Fenêtre de type {@code type} autour de la leçon {@code depart}, tronquée à {@code taille} leçons. */
    Fenetre construire(int type, Etat etat, int depart, int taille) {
        BitSet selection = new BitSet(d.lecons.length);
        for (int l : tronquer(etat, naturelle(type, etat, depart), taille)) selection.set(l);
        return new Fenetre(d, selection);
    }

    /** Leçons non épinglées de la fenêtre avant troncature, par indice croissant. F4 sans salle devient F2. */
    int[] naturelle(int type, Etat etat, int depart) {
        if (type == F4 && etat.salle[depart] >= 0) {
            int classe = classes[etat.salle[depart]];
            int moitie = demiJournee(d.grille, etat.creneau[depart]);
            return IntStream.range(0, d.lecons.length)
                    .filter(l -> !d.lecons[l].fixe && etat.salle[l] >= 0 && classes[etat.salle[l]] == classe
                            && etat.creneau[l] >= 0 && demiJournee(d.grille, etat.creneau[l]) == moitie)
                    .toArray();
        }
        BitSet lies = cours[d.lecons[depart].enseignement];
        return IntStream.range(0, d.lecons.length)
                .filter(l -> !d.lecons[l].fixe && lies.get(d.lecons[l].enseignement))
                .toArray();
    }

    /** Les {@code taille} leçons à la plus forte pénalité, à égalité par indice croissant ; rendues triées. */
    static int[] tronquer(Etat etat, int[] lecons, int taille) {
        if (lecons.length <= taille) return lecons;
        long[] cles = new long[lecons.length];
        for (int i = 0; i < lecons.length; i++) cles[i] = Voisinages.penalite(etat, lecons[i]);
        Integer[] ordre = IntStream.range(0, lecons.length).boxed().toArray(Integer[]::new);
        Arrays.sort(ordre, (a, b) -> cles[a] != cles[b] ? Long.compare(cles[b], cles[a]) : Integer.compare(lecons[a], lecons[b]));
        int[] gardees = new int[taille];
        for (int i = 0; i < taille; i++) gardees[i] = lecons[ordre[i]];
        Arrays.sort(gardees);
        return gardees;
    }
}
