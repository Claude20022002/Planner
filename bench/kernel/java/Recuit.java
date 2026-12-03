// Améliore une solution valide en minimisant le coût décalé.
final class Recuit {
    private final Execution execution;
    private final Etat etat;
    private final Voisinages voisinages;
    private final Couplage couplage;
    private final Strategie strategie;
    private Etalonnage etalonnage;
    private double initiale;
    private long longueurCycle;
    private boolean descente;

    Recuit(Execution execution, Strategie strategie) {
        this.execution = execution;
        this.strategie = strategie;
        etat = execution.etat;
        voisinages = new Voisinages(etat, execution.hasard, strategie == Strategie.GUIDE);
        couplage = new Couplage(etat, execution.hasard);
        initiale = Math.max(3, Math.min(60, etat.cout() / (double)Math.max(1, etat.d.lecons.length)));
        longueurCycle = Math.max(5000, 250L * etat.d.lecons.length);
        if (strategie == Strategie.ETALONNAGE) etalonnage = new Etalonnage(etat.d.lecons.length);
    }

    void ameliorer() {
        long courant = etat.cout(), moyen = etat.moyen(), age = 0;
        double refroidissement = Math.pow(0.025, 1.0 / longueurCycle);
        double temperature = initiale;
        while (execution.continuer()) {
            if (!descente && strategie == Strategie.DESCENTE && execution.dernieresSecondes(10)) {
                descente = true;
                reprendreMeilleur();
                courant = etat.cout();
                moyen = etat.moyen();
            }
            int type = voisinages.proposer();
            if (type > 0) {
                courant = essayer(type, moyen, courant, temperature);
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
            }
        }
    }

    private long essayer(int type, long moyen, long courant, double temperature) {
        Coup coup = voisinages.coup;
        if (type == 1 && strategie == Strategie.FILTRE && coup.collisionAvantPose()) return courant;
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
            if (niveau < moyen || niveau == moyen && accepter(prochain, courant, temperature)) {
                execution.conserver();
                return prochain;
            }
        }
        coup.vider();
        coup.restaurer();
        return courant;
    }

    private boolean accepter(long prochain, long courant, double temperature) {
        if (descente) return prochain < courant;
        return prochain <= courant || execution.hasard.nextDouble() < Math.exp((courant - prochain) / temperature);
    }

    private boolean apparier(Coup coup, int type) {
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
        for (int l = 0; l < etat.creneau.length; l++) etat.retirer(l);
        for (int l = 0; l < etat.creneau.length; l++) etat.poser(l, execution.meilleursC[l], execution.meilleuresS[l]);
    }
}
