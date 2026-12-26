// Point d'entrée de test des fenêtres, indépendant de la commande Noyau.
package ma.hestim.solver.noyau;
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.nio.file.Path;
import java.util.BitSet;

public final class EssaiFenetre {
    private EssaiFenetre() {}

    public static void main(String[] args) throws IOException {
        if (args[0].equals("serie")) {
            var entree = new BufferedReader(new InputStreamReader(System.in, StandardCharsets.UTF_8));
            for (String ligne; (ligne = entree.readLine()) != null;) {
                String[] champs = ligne.split("\t", -1);
                recuire(charger(champs[0]), Long.parseLong(champs[1]), Long.parseLong(champs[2]),
                        Long.parseLong(champs[3]), Strategie.valueOf(champs[4]), selection(champs[5]));
            }
            return;
        }
        Etat etat = charger(args[1]);
        switch (args[0]) {
            case "propositions" -> propositions(etat, Strategie.valueOf(args[2]), selection(args[3]));
            case "reprise" -> reprise(etat, Strategie.valueOf(args[2]), Integer.parseInt(args[3]),
                    Integer.parseInt(args[4]));
            case "temoins" -> temoins(etat, args);
            case "pose" -> poser(etat, selection(args[2]), Integer.parseInt(args[3]),
                    Integer.parseInt(args[4]), Integer.parseInt(args[5]));
            default -> throw new IllegalArgumentException("Épreuve inconnue : " + args[0]);
        }
    }

    private static Etat charger(String chemin) throws IOException {
        Etat etat = new Etat(Donnees.lire(Path.of(chemin)));
        for (int l = 0; l < etat.d.lecons.length; l++) {
            Donnees.Lecon lecon = etat.d.lecons[l];
            if (lecon.departC < 0) throw new IllegalArgumentException("Placement initial manquant : " + l);
            etat.poser(l, lecon.departC, lecon.departS);
        }
        return etat;
    }

    private static BitSet selection(String texte) {
        BitSet selection = new BitSet();
        if (!texte.isEmpty()) {
            for (String rang : texte.split(",")) selection.set(Integer.parseInt(rang));
        }
        return selection;
    }

    private static void recuire(Etat etat, long graine, long budget, long intervalle,
            Strategie strategie, BitSet selection) {
        Fenetre fenetre = new Fenetre(etat.d, selection);
        Execution execution = new Execution(etat, graine, budget, intervalle, Double.POSITIVE_INFINITY, 0, true);
        execution.conserver();
        Recuit recuit = new Recuit(execution, strategie, fenetre);
        recuit.ameliorer();
        new Controle(etat.d).verifier(etat, execution.coups);
        StringBuilder sortie = new StringBuilder().append(execution.coups).append(' ')
                .append(execution.evaluations).append(' ').append(recuit.refusGeles()).append(' ')
                .append(execution.acceptations);
        for (int l = 0; l < etat.creneau.length; l++) {
            sortie.append(' ').append(etat.creneau[l]).append(' ').append(etat.salle[l]);
        }
        System.out.println(sortie);
    }

    private static void propositions(Etat etat, Strategie strategie, BitSet selection) {
        Fenetre fenetre = new Fenetre(etat.d, selection);
        new Controle(etat.d).verifier(etat, 0);
        Voisinages voisinages = new Voisinages(etat, new java.util.SplittableRandom(1), strategie, fenetre);
        int[] types = new int[4];
        for (int i = 0; i < 1500; i++) {
            types[voisinages.proposer()]++;
            for (int j = 0; j < voisinages.coup.taille; j++) {
                if (!fenetre.libre(voisinages.coup.lecons[j])) {
                    throw new IllegalStateException("Gelee proposee.");
                }
            }
        }
        System.out.printf("%d %d %d %d %d%n", types[0], types[1], types[2], types[3], voisinages.refusGeles);
    }

    private static void reprise(Etat etat, Strategie strategie, int lecon, int creneau) {
        long lancement = System.nanoTime();
        double secondes = strategie == Strategie.DESCENTE ? 8 : Double.POSITIVE_INFINITY;
        Execution execution = new Execution(etat, 1, 5100, 1, secondes, lancement, true);
        execution.conserver();
        int ancien = etat.creneau[lecon], salle = etat.salle[lecon];
        etat.retirer(lecon);
        etat.poser(lecon, creneau, salle);
        Recuit recuit = new Recuit(execution, strategie, new Fenetre(etat.d, new BitSet()));
        recuit.ameliorer();
        if (etat.creneau[lecon] != creneau || etat.salle[lecon] != salle) {
            throw new IllegalStateException("Gelee reprise depuis le temoin global.");
        }
        if (execution.meilleursC[lecon] != ancien || execution.meilleuresS[lecon] != salle) {
            throw new IllegalStateException("Temoin global remplace.");
        }
        System.out.printf("%d %d %d%n", execution.coups, execution.evaluations, recuit.refusGeles());
    }

    private static void temoins(Etat etat, String[] args) {
        Strategie strategie = Strategie.valueOf(args[2]);
        Fenetre fenetre = new Fenetre(etat.d, selection(args[3]));
        long graine = Long.parseLong(args[4]), budget = Long.parseLong(args[5]);
        Execution execution = new Execution(etat, graine, budget, 97, Double.POSITIVE_INFINITY, 0, true);
        execution.conserver();
        if (args.length == 8) {
            // Le point de départ de la fenêtre peut différer du meilleur témoin global.
            int gelee = Integer.parseInt(args[6]), salle = etat.salle[gelee];
            etat.retirer(gelee);
            etat.poser(gelee, Integer.parseInt(args[7]), salle);
        }
        new Recuit(execution, strategie, fenetre).ameliorer();
        if (execution.coups != budget) throw new IllegalStateException("Budget non atteint.");
        new Controle(etat.d).verifier(etat, execution.coups);
        StringBuilder libres = new StringBuilder();
        for (int l = 0; l < etat.creneau.length; l++) libres.append(fenetre.libre(l) ? "1 " : "0 ");
        System.out.println(libres);
        afficherTemoin(etat.moyen(), etat.cout(), etat.creneau, etat.salle);
        afficherTemoin(execution.moyen, execution.cout, execution.meilleursC, execution.meilleuresS);
    }

    private static void afficherTemoin(long moyen, long cout, int[] creneaux, int[] salles) {
        StringBuilder ligne = new StringBuilder().append(moyen).append(' ').append(cout);
        for (int l = 0; l < creneaux.length; l++) ligne.append(' ').append(creneaux[l]).append(' ').append(salles[l]);
        System.out.println(ligne);
    }

    private static void poser(Etat etat, BitSet selection, int lecon, int creneau, int salle) {
        if (!new Fenetre(etat.d, selection).libre(lecon)) throw new IllegalArgumentException("Leçon gelée.");
        Controle controle = new Controle(etat.d);
        Coup coup = new Coup(etat);
        coup.ajouter(lecon, creneau, salle);
        afficherScore(controle, etat, 0);
        coup.vider();
        coup.poser();
        afficherScore(controle, etat, 1);
        coup.vider();
        coup.restaurer();
        afficherScore(controle, etat, 2);
    }

    private static void afficherScore(Controle controle, Etat etat, int etape) {
        controle.verifier(etat, etape);
        StringBuilder ligne = new StringBuilder();
        for (long valeur : etat.score) ligne.append(valeur).append(' ');
        System.out.println(ligne);
    }
}
