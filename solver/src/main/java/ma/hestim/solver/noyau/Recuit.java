// Améliore une solution durement faisable, par niveau moyen puis coût décalé.
package ma.hestim.solver.noyau;
final class Recuit {
    private final Execution execution;
    private final Etat etat;
    private final Voisinages voisinages;
    private final Couplage couplage;
    private final Strategie strategie;
    private final Fenetre fenetre;
    private TemoinFenetre temoin;
    private Etalonnage etalonnage;
    private double initiale;
    private long longueurCycle;
    private boolean descente;

    Recuit(Execution execution, Strategie strategie) {
        this(execution, strategie, null);
    }

    Recuit(Execution execution, Strategie strategie, Fenetre fenetre) {
        this.execution = execution;
        this.strategie = strategie;
        this.fenetre = fenetre;
        etat = execution.etat;
        voisinages = new Voisinages(etat, execution.hasard, strategie, fenetre);
        couplage = new Couplage(etat, execution.hasard);
        initiale = Math.max(3, Math.min(60, etat.cout() / (double)Math.max(1, etat.d.lecons.length)));
        longueurCycle = Math.max(5000, 250L * etat.d.lecons.length);
        if (strategie == Strategie.ETALONNAGE) etalonnage = new Etalonnage(etat.d.lecons.length);
    }

    void ameliorer() {
        ameliorer(Long.MAX_VALUE, 0);
    }

    /** Au plus {@code limite} coups ; rend la main après {@code cyclesSansGain} cycles de suite sans meilleur
     *  global, juste après la reprise du meilleur (0 : jamais). Sans limite, le chemin d'avant P3. */
    void ameliorer(long limite, int cyclesSansGain) {
        if (fenetre != null) temoin = new TemoinFenetre(etat, fenetre);
        long courant = etat.cout(), moyen = etat.moyen(), age = 0, joues = 0;
        long moyenCycle = execution.moyen, coutCycle = execution.cout;
        int sansGain = 0;
        double refroidissement = Math.pow(0.025, 1.0 / longueurCycle);
        double temperature = initiale;
        while (joues++ < limite && execution.continuer()) {
            if (!descente && strategie == Strategie.DESCENTE && execution.dernieresSecondes(10)) {
                descente = true;
                reprendreMeilleur();
                courant = etat.cout();
                moyen = etat.moyen();
            }
            long seuil = strategie == Strategie.OSCILLE ? seuilMoyen(age) : 0;
            if (strategie == Strategie.OSCILLE && moyen - meilleurMoyen() > seuil) {
                reprendreMeilleur();
                courant = etat.cout();
                moyen = etat.moyen();
            }
            int type = voisinages.proposer();
            if (type > 0) {
                courant = essayer(type, moyen, courant, temperature, seuil);
                moyen = etat.moyen();
            }
            execution.avancer();
            age++;
            temperature *= refroidissement;
            if (etalonnage != null && age == etalonnage.echantillon) {
                initiale = etalonnage.temperature(initiale);
                longueurCycle = etalonnage.cycle(longueurCycle);
                refroidissement = Math.pow(0.025, 1.0 / longueurCycle);
                etalonnage = null;
                age = 0;
                temperature = initiale;
            }
            if (!descente && age == longueurCycle) {
                age = 0;
                reprendreMeilleur();
                courant = etat.cout();
                moyen = etat.moyen();
                temperature = initiale;
                if (cyclesSansGain > 0) {
                    boolean gain = execution.moyen < moyenCycle || execution.moyen == moyenCycle && execution.cout < coutCycle;
                    sansGain = gain ? 0 : sansGain + 1;
                    moyenCycle = execution.moyen;
                    coutCycle = execution.cout;
                    if (sansGain >= cyclesSansGain) return;
                }
            }
        }
    }

    private long seuilMoyen(long age) {
        // Une oscillation triangulaire par cycle de recuit (au moins 5 000 coups, 250 par séance).
        // Le plafond est relatif au meilleur moyen. Quatre unités couvrent la barrière de trois
        // du triangle CX-13 et laissent un palier au sommet, tout en bornant la dérive.
        return Math.min(4, 10 * Math.min(age, longueurCycle - age) / longueurCycle);
    }

    private long essayer(int type, long moyen, long courant, double temperature, long seuil) {
        Coup coup = voisinages.coup;
        if (fenetre != null && voisinages.toucheGelee()) return courant;
        if (type == 1 && strategie.filtre() && coup.collisionAvantPose()) return courant;
        coup.vider();
        if (type >= 2 && !apparier(coup, type)) {
            coup.restaurer();
            return courant;
        }
        coup.poser();
        execution.evaluations++;
        long prochain = etat.cout();
        long niveau = etat.moyen();
        if (etat.dur() == 0) {
            if (etalonnage != null && niveau == moyen) etalonnage.observer(prochain - courant);
            if (niveau < moyen || niveau == moyen && accepter(prochain, courant, temperature)
                    || niveau > moyen && niveau - meilleurMoyen() <= seuil) {
                if (execution.statistiques && coup.changePlacement()) execution.acceptations++;
                execution.conserver();
                if (temoin != null) temoin.conserver();
                return prochain;
            }
        }
        coup.vider();
        coup.restaurer();
        return courant;
    }

    long longueurCycle() {
        return longueurCycle;
    }

    /** Témoin de la dernière fenêtre parcourue (null hors fenêtre). */
    TemoinFenetre temoin() {
        return temoin;
    }

    long refusGeles() {
        return voisinages.refusGeles;
    }

    private long meilleurMoyen() {
        return temoin == null ? execution.moyen : temoin.moyen();
    }

    private boolean accepter(long prochain, long courant, double temperature) {
        if (descente) return prochain < courant;
        return prochain <= courant || execution.hasard.nextDouble() < Math.exp((courant - prochain) / temperature);
    }

    private boolean apparier(Coup coup, int type) {
        if (type == 3 && (strategie == Strategie.KEMPE || etat.calendrier != null)) return couplage.reaffecterChaine(coup);
        int premier = coup.creneaux[0];
        if (!couplage.reaffecter(coup, premier)) return false;
        if (type == 3) {
            for (int i = 1; i < coup.taille; i++) {
                int autre = coup.creneaux[i];
                if (autre != premier) return couplage.reaffecter(coup, autre);
            }
        }
        return true;
    }

    private void reprendreMeilleur() {
        if (temoin != null) {
            temoin.reprendre();
            return;
        }
        for (int l = 0; l < etat.creneau.length; l++) etat.retirer(l);
        for (int l = 0; l < etat.creneau.length; l++) etat.poser(l, execution.meilleursC[l], execution.meilleuresS[l]);
    }
}
