// Assemble un départ valide puis répare les leçons non placées par IFS.
package ma.hestim.solver.noyau;
import java.util.Arrays;
import java.util.BitSet;
import java.util.Comparator;
import java.util.SplittableRandom;
import java.util.stream.IntStream;

final class Construction {
    private final Execution execution;
    private final Etat etat;
    private final Donnees d;
    private final Conflits index;
    private final MeilleurPartiel partiels;
    private final SplittableRandom hasard;
    private final BitSet manquantes;
    private final int[] ordre, rang, incidents, candidats, cAnciens, sAnciennes;
    private final long[] actualises;
    private final int[] expulsions;
    private int choixC, choixS, nombreExpulsions;
    private double prix;

    Construction(Execution execution) {
        this.execution = execution;
        etat = execution.etat;
        d = etat.d;
        hasard = execution.hasard;
        index = new Conflits(etat);
        partiels = new MeilleurPartiel(d);
        int n = d.lecons.length;
        manquantes = new BitSet(n);
        manquantes.set(0, n);
        rang = new int[n];
        ordre = IntStream.range(0, n).boxed().sorted(Comparator
                .comparingLong((Integer a) -> d.lecons[a].tailleDomaine())
                .thenComparingInt(a -> -d.degre[a])).mapToInt(Integer::intValue).toArray();
        for (int i = 0; i < n; i++) {
            rang[ordre[i]] = i;
            if (d.lecons[ordre[i]].tailleDomaine() == 0) manquantes.clear(i);
        }
        incidents = new int[n];
        actualises = new long[n];
        candidats = new int[n];
        expulsions = new int[n];
        cAnciens = new int[n];
        sAnciennes = new int[n];
    }

    boolean construire() {
        execution.restantes = ordre.length;
        for (int l : ordre) {
            Donnees.Lecon lecon = d.lecons[l];
            if (lecon.fixe) poser(l, lecon.fixeC, lecon.fixeS);
        }
        if (etat.durConstruction() != 0) throw new IllegalStateException("Les seules épinglées ont des fautes nouvelles.");
        boolean suivreLesPoses = partiels.aDesPaquets() || execution.suitProgres();
        if (suivreLesPoses) conserverPartiel();
        if (!execution.arretDemande() && chargerDepartValide()) {
            execution.restantes = 0;
            return true;
        }
        for (int l : ordre) {
            if (execution.arretDemande()) break;
            if (manquantes.get(rang[l]) && essayerDepart(l) && suivreLesPoses) conserverPartiel();
        }
        int meilleur = manquantes.cardinality();
        execution.restantes = meilleur;
        long progres = execution.coups;
        while (!manquantes.isEmpty() && execution.continuer()) {
            int lecon = choisir();
            if (!placerDirect(lecon)) {
                conserverPartiel();
                if (!execution.arretDemande()) expulser(lecon);
            }
            if (suivreLesPoses) conserverPartiel();
            execution.avancer();
            int reste = manquantes.cardinality();
            execution.restantes = Math.min(execution.restantes, reste);
            if (reste < meilleur) {
                meilleur = reste;
                progres = execution.coups;
            }
            if (execution.coups - progres > Math.max(250, 6L * ordre.length)) {
                conserverPartiel();
                redemarrer();
                meilleur = manquantes.cardinality();
                progres = execution.coups;
            }
        }
        if (etat.score[Score.ABSENTE] == 0 && etat.dur() == 0) return true;
        conserverPartiel();
        execution.rendrePartiel(partiels);
        return false;
    }

    private void conserverPartiel() {
        if (partiels.conserver(etat)) execution.noterProgres();
    }

    private boolean chargerDepartValide() {
        for (int l : ordre) {
            Donnees.Lecon lecon = d.lecons[l];
            if (!lecon.fixe && !departAdmissible(lecon)) return false;
        }
        for (int l : ordre) {
            Donnees.Lecon lecon = d.lecons[l];
            if (!lecon.fixe) etat.poser(l, lecon.departC, lecon.departS);
        }
        if (etat.dur() == 0) return true;
        for (int l : ordre) if (!d.lecons[l].fixe) etat.retirer(l);
        return false;
    }

    private boolean departAdmissible(Donnees.Lecon lecon) {
        return lecon.departC >= 0 && lecon.accepteSalle(lecon.departS)
                && lecon.horaireValide(d.grille.creneaux[lecon.departC]) && lecon.voeux[0][lecon.departC] == 0;
    }

    private boolean essayerDepart(int l) {
        Donnees.Lecon lecon = d.lecons[l];
        return departAdmissible(lecon) && poserSiDurNul(l, lecon.departC, lecon.departS);
    }

    private int choisir() {
        int premier = manquantes.nextSetBit(0);
        int l = ordre[premier];
        int choisi = l, saturation = -1;
        for (int i = premier; i >= 0 && i < premier + 12; i = manquantes.nextSetBit(i + 1)) {
            int autre = ordre[i];
            if (d.lecons[l].tailleDomaine() != d.lecons[autre].tailleDomaine() || d.degre[l] != d.degre[autre]) break;
            int n = 0;
            for (int c : d.lecons[autre].choixC) {
                if (!index.ressourcesLibres(autre, 2 * c + d.lecons[autre].longueur)) n++;
            }
            if (n > saturation || n == saturation && hasard.nextInt(4) == 0) {
                choisi = autre;
                saturation = n;
            }
        }
        return choisi;
    }

    /** Dans une salle suffisante d'abord ; la marge de capacité seulement si aucune n'est libre. */
    private boolean placerDirect(int l) {
        Donnees.Lecon lecon = d.lecons[l];
        return placerDirect(l, lecon, 0, lecon.suffisantes) || placerDirect(l, lecon, lecon.suffisantes, lecon.choixS.length);
    }

    private boolean placerDirect(int l, Donnees.Lecon lecon, int premier, int fin) {
        if (premier >= fin) return false;
        int[] cs = lecon.choixC, ss = lecon.choixS;
        int debutC = hasard.nextInt(cs.length), debutS = hasard.nextInt(fin - premier);
        for (int i = 0; i < cs.length; i++) {
            int c = cs[(i + debutC) % cs.length], p = 2 * c + lecon.longueur;
            if (!index.ressourcesLibres(l, p)) continue;
            for (int j = 0; j < fin - premier; j++) {
                int s = ss[premier + (j + debutS) % (fin - premier)];
                if (index.salleLibre(l, s, p) && poserSiDurNul(l, c, s)) return true;
            }
        }
        return false;
    }

    private boolean poserSiDurNul(int l, int c, int s) {
        etat.poser(l, c, s);
        execution.evaluations++;
        if (etat.durConstruction() == 0) {
            index.noter(l);
            manquantes.clear(rang[l]);
            return true;
        }
        etat.retirer(l);
        return false;
    }

    private void expulser(int l) {
        prix = Double.POSITIVE_INFINITY;
        Donnees.Lecon lecon = d.lecons[l];
        int[] ss = lecon.choixS;
        for (int c : lecon.choixC) {
            int p = 2 * c + lecon.longueur;
            int nombre = index.ressources(l, p, candidats);
            double base = prix(nombre);
            if (base >= prix) continue;
            int debut = hasard.nextInt(ss.length);
            for (int j = 0; j < ss.length; j++) {
                int s = ss[(j + debut) % ss.length];
                int total = index.salle(l, s, p, candidats, nombre);
                double note = (total == nombre ? base : prix(total)) + hasard.nextDouble(0.35);
                if (note < prix && total > 0) retenir(c, s, total, note);
                if (total == nombre) break;
            }
        }
        if (prix < Double.POSITIVE_INFINITY && appliquer(l)) return;
        int depart = hasard.nextInt(lecon.choixC.length);
        for (int i = 0; i < lecon.choixC.length && execution.continuer(); i++) {
            int c = lecon.choixC[(i + depart) % lecon.choixC.length];
            int s = ss[hasard.nextInt(ss.length)];
            int total = index.jour(l, 2 * c + lecon.longueur, s, candidats);
            double note = prix(total);
            if (total > 0 && note < Double.POSITIVE_INFINITY) {
                retenir(c, s, total, note);
                if (appliquer(l)) return;
            }
        }
    }

    private double prix(int total) {
        double note = 0;
        for (int i = 0; i < total; i++) {
            int autre = candidats[i];
            if (d.lecons[autre].fixe) return Double.POSITIVE_INFINITY;
            note += 1 + 0.45 * poids(autre);
        }
        return note;
    }

    private int poids(int l) {
        return incidents[l] >>> Math.min(16, (execution.coups - actualises[l]) / Math.max(50, ordre.length));
    }

    private void retenir(int c, int s, int nombre, double note) {
        choixC = c;
        choixS = s;
        nombreExpulsions = nombre;
        prix = note;
        System.arraycopy(candidats, 0, expulsions, 0, nombre);
    }

    private boolean appliquer(int l) {
        for (int i = 0; i < nombreExpulsions; i++) {
            int autre = expulsions[i];
            cAnciens[i] = etat.creneau[autre];
            sAnciennes[i] = etat.salle[autre];
            retirer(autre);
        }
        if (poserSiDurNul(l, choixC, choixS)) {
            for (int i = 0; i < nombreExpulsions; i++) {
                int autre = expulsions[i];
                incidents[autre] = Math.min(24, poids(autre) + 1);
                actualises[autre] = execution.coups;
            }
            return true;
        }
        for (int i = 0; i < nombreExpulsions; i++) poser(expulsions[i], cAnciens[i], sAnciennes[i]);
        return false;
    }

    private void redemarrer() {
        for (int l : ordre) if (!d.lecons[l].fixe && etat.creneau[l] >= 0) retirer(l);
        Arrays.fill(incidents, 0);
    }

    private void poser(int l, int c, int s) {
        etat.poser(l, c, s);
        index.noter(l);
        manquantes.clear(rang[l]);
    }

    private void retirer(int l) {
        index.effacer(l);
        etat.retirer(l);
        manquantes.set(rang[l]);
    }
}
