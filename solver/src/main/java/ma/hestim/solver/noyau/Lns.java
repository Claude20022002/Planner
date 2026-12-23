// Alterne le recuit global et la LNS par fenêtres F2 et F4 : tirage, taille adaptative, recuit restreint, acceptation.
package ma.hestim.solver.noyau;

import java.util.stream.IntStream;

final class Lns {
    static final int TAILLE_DEPART = 16, TAILLE_MIN = 8, TAILLE_MAX = 64, ECHECS_AVANT_HAUSSE = 10;
    /** Cycles du recuit global sans meilleur global avant une phase de LNS. */
    static final int CYCLES_SANS_GAIN = 2;
    /** Budget minimal d'une fenêtre : 5 000 coups, retenu par le calibrage de CX-36 (23 déc., graines 1 à 7). */
    static final long COUPS_PAR_LECON = 50, COUPS_MIN_FENETRE = 5_000;

    /** Types permis, taille de départ et budget minimal d'une fenêtre : le produit n'a que le défaut ; le banc
     *  s'en sert pour le calibrage et les ablations (§ 9.4). */
    record Reglage(boolean f2, boolean f4, int tailleDepart, long coupsMinFenetre) {
        static final Reglage DEFAUT = new Reglage(true, true, TAILLE_DEPART, COUPS_MIN_FENETRE);

        Reglage {
            if (!f2 && !f4) throw new IllegalArgumentException("La LNS demande au moins un type de fenêtre.");
            if (tailleDepart < TAILLE_MIN || tailleDepart > TAILLE_MAX || coupsMinFenetre < 1) {
                throw new IllegalArgumentException("Réglage de la LNS hors bornes.");
            }
        }
    }

    private final Execution execution;
    private final Etat etat;
    private final Fenetres fenetres;
    private final int[] mobiles;
    private final Reglage reglage;
    private int taille, echecs;
    long fenetresEssayees, gains;

    Lns(Execution execution) {
        this(execution, Reglage.DEFAUT);
    }

    Lns(Execution execution, Reglage reglage) {
        this.execution = execution;
        this.reglage = reglage;
        taille = reglage.tailleDepart();
        etat = execution.etat;
        fenetres = new Fenetres(etat.d);
        mobiles = IntStream.range(0, etat.d.lecons.length).filter(l -> !etat.d.lecons[l].fixe).toArray();
    }

    /** Recuit global, puis une phase de LNS d'un cycle de coups après chaque série de cycles sans gain. */
    static Lns alterner(Execution execution) {
        return alterner(execution, Reglage.DEFAUT);
    }

    static Lns alterner(Execution execution, Reglage reglage) {
        Recuit global = new Recuit(execution, Strategie.FILTRE);
        Lns lns = new Lns(execution, reglage);
        while (true) {
            global.ameliorer(Long.MAX_VALUE, CYCLES_SANS_GAIN);
            if (!execution.continuer()) return lns;
            lns.phase(global.longueurCycle());
        }
    }

    /** Fenêtres entières jusqu'à {@code coups} coups ; la dernière est tronquée à ce qui reste. */
    void phase(long coups) {
        if (mobiles.length == 0) return;
        long fin = execution.coups + coups;
        while (execution.coups < fin && execution.continuer()) {
            fenetre(Math.min(fin - execution.coups, budget(taille, reglage.coupsMinFenetre())));
        }
    }

    /** Une fenêtre : tirage, recuit restreint, état final gardé ou témoin repris, puis taille ajustée. */
    Fenetre fenetre(long coups) {
        Fenetre fenetre = fenetres.construire(tirerType(), etat, tirerDepart(), taille);
        long moyen = etat.moyen(), cout = etat.cout();
        Recuit recuit = new Recuit(execution, Strategie.FILTRE, fenetre);
        recuit.ameliorer(coups, 0);
        TemoinFenetre temoin = recuit.temoin();
        if (!garderFinal(temoin.moyen(), temoin.cout(), etat.moyen(), etat.cout())) temoin.reprendre();
        fenetresEssayees++;
        if (meilleur(etat.moyen(), etat.cout(), moyen, cout)) {
            gains++;
            echecs = 0;
            taille = apresGain(taille);
        } else if (++echecs >= ECHECS_AVANT_HAUSSE) {
            echecs = 0;
            taille = apresEchecs(taille);
        }
        return fenetre;
    }

    int taille() {
        return taille;
    }

    /** F2 ou F4, au prorata de leurs termes dans le coût courant ; à pile ou face si les deux sont nuls. */
    int tirerType() {
        if (!reglage.f4()) return Fenetres.F2;
        if (!reglage.f2()) return Fenetres.F4;
        int[] poids = etat.d.poids;
        long cours = etat.score[Score.JOUR] * poids[Score.JOUR - Score.CAMPUS]
                + etat.score[Score.CM] * poids[Score.CM - Score.CAMPUS];
        long salles = etat.score[Score.TAILLE] * poids[Score.TAILLE - Score.CAMPUS] + etat.score[Score.SURPLUS];
        cours = Math.max(0, cours);
        salles = Math.max(0, salles);
        if (cours + salles == 0) return execution.hasard.nextBoolean() ? Fenetres.F2 : Fenetres.F4;
        return execution.hasard.nextLong(cours + salles) < cours ? Fenetres.F2 : Fenetres.F4;
    }

    /** La plus pénalisée de trois leçons mobiles tirées au hasard (la première à égalité). */
    int tirerDepart() {
        int depart = mobiles[execution.hasard.nextInt(mobiles.length)];
        long prix = Voisinages.penalite(etat, depart);
        for (int i = 0; i < 2; i++) {
            int candidat = mobiles[execution.hasard.nextInt(mobiles.length)];
            long autre = Voisinages.penalite(etat, candidat);
            if (autre > prix) {
                depart = candidat;
                prix = autre;
            }
        }
        return depart;
    }

    /** L'état final vaut au moins le témoin de fenêtre : niveau moyen plus bas, ou égal à coût inférieur ou égal. */
    static boolean garderFinal(long moyenTemoin, long coutTemoin, long moyen, long cout) {
        return moyen < moyenTemoin || moyen == moyenTemoin && cout <= coutTemoin;
    }

    /** Strictement meilleur : niveau moyen, puis coût. */
    static boolean meilleur(long moyen, long cout, long moyenAvant, long coutAvant) {
        return moyen < moyenAvant || moyen == moyenAvant && cout < coutAvant;
    }

    static int apresEchecs(int taille) {
        return Math.min(taille * 3 / 2, TAILLE_MAX);
    }

    static int apresGain(int taille) {
        return Math.max(taille * 2 / 3, TAILLE_MIN);
    }

    static long budget(int taille, long minimum) {
        return Math.max(COUPS_PAR_LECON * taille, minimum);
    }
}
