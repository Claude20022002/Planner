// Expose les placements d'une séance et leurs deltas dans un noyau qui reste chargé.
package ma.hestim.solver.noyau;
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.nio.file.Path;

public final class Deplacements {
    private final Etat etat;

    private Deplacements(Donnees donnees) {
        etat = new Etat(donnees);
        for (int i = 0; i < donnees.lecons.length; i++) {
            Donnees.Lecon lecon = donnees.lecons[i];
            if (lecon.departC < 0) throw new IllegalArgumentException("Placement initial manquant : " + i);
            etat.poser(i, lecon.departC, lecon.departS);
        }
        if (etat.dur() != 0) throw new IllegalArgumentException("Planning de départ en conflit.");
    }

    public static void main(String[] args) throws IOException {
        Deplacements deplacements = new Deplacements(Donnees.lire(Path.of(args[0])));
        try (BufferedReader entree = new BufferedReader(new InputStreamReader(System.in, StandardCharsets.US_ASCII))) {
            for (String ligne; (ligne = entree.readLine()) != null;) {
                String[] champs = ligne.split(" ");
                int lecon = Integer.parseInt(champs[1]);
                switch (champs[0]) {
                    case "grille" -> System.out.println(deplacements.grille(lecon));
                    case "poser" -> System.out.println(deplacements.deplacer(lecon,
                            Integer.parseInt(champs[2]), Integer.parseInt(champs[3])));
                    default -> throw new IllegalArgumentException("Commande inconnue : " + champs[0]);
                }
            }
        }
    }

    private String grille(int lecon) {
        int ancienCreneau = etat.creneau[lecon], ancienneSalle = etat.salle[lecon];
        long[] avant = etat.score.clone();
        int premiereSalle = etat.d.lecons[lecon].distance ? -1 : 0;
        StringBuilder sortie = new StringBuilder("positions");
        etat.retirer(lecon);
        try {
            for (int c = 0; c < etat.d.grille.creneaux.length; c++) {
                for (int s = premiereSalle; s < etat.d.salles.length; s++) {
                    etat.poser(lecon, c, s);
                    sortie.append(' ').append(reglesAggravees(avant, etat.score));
                    etat.retirer(lecon);
                }
            }
        } finally {
            etat.poser(lecon, ancienCreneau, ancienneSalle);
        }
        return sortie.toString();
    }

    private boolean deplacer(int lecon, int creneau, int salle) {
        int ancienCreneau = etat.creneau[lecon], ancienneSalle = etat.salle[lecon];
        etat.retirer(lecon);
        etat.poser(lecon, creneau, salle);
        if (etat.dur() == 0) return true;
        etat.retirer(lecon);
        etat.poser(lecon, ancienCreneau, ancienneSalle);
        return false;
    }

    private static long reglesAggravees(long[] avant, long[] apres) {
        long regles = 0;
        for (int k = 0; k < Score.NOMBRE; k++) {
            if (k == Score.DECLARE_PONDERE) continue;
            boolean aggravee = k == Score.PREFERE ? apres[k] < avant[k] : apres[k] > avant[k];
            if (aggravee) regles |= 1L << k;
        }
        return regles;
    }
}
