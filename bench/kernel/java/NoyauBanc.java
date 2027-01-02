// Point d'entrée du banc pour le calcul et la comparaison des décomptes.
package ma.hestim.solver.noyau;

import java.io.IOException;
import java.nio.file.Path;
import java.util.Arrays;
import java.util.Locale;

public final class NoyauBanc {
    private NoyauBanc() {}

    public static void main(String[] args) throws IOException {
        if (Arrays.stream(args).skip(1).anyMatch(option -> option.equals("--audit") || option.equals("--audit-heritage"))
                && rejouerAudit(args)) return;
        Noyau.main(args);
    }

    private static boolean rejouerAudit(String[] args) throws IOException {
        long maximum = Long.MAX_VALUE, check = 0;
        double secondes = Double.POSITIVE_INFINITY;
        Path audit = null;
        boolean auditHeritage = false;
        for (int i = 1; i < args.length; i++) {
            switch (args[i]) {
                case "--moves" -> maximum = Long.parseLong(args[++i]);
                case "--seconds" -> secondes = Double.parseDouble(args[++i]);
                case "--stop-file" -> Path.of(args[++i]);
                case "--idle-seconds" -> {
                    double sansProgres = Double.parseDouble(args[++i]);
                    if (!(sansProgres > 0) || !Double.isFinite(sansProgres)) {
                        throw new IllegalArgumentException("Délai sans progrès invalide.");
                    }
                }
                case "--seed" -> Long.parseLong(args[++i]);
                case "--check" -> check = Long.parseLong(args[++i]);
                case "--feasibility", "--stats", "--stats-etat" -> {}
                case "--ablation" -> Strategie.valueOf(args[++i].toUpperCase(Locale.ROOT));
                case "--audit" -> audit = Path.of(args[++i]);
                case "--audit-heritage" -> {
                    audit = Path.of(args[++i]);
                    auditHeritage = true;
                }
                default -> throw new IllegalArgumentException("Option inconnue : " + args[i]);
            }
        }
        if (audit == null) return false;
        if (maximum < 0 || check < 0 || !(secondes > 0)) throw new IllegalArgumentException("Budget ou intervalle invalide.");
        Etat etat = new Etat(Donnees.lire(Path.of(args[0])));
        auditer(etat, audit, auditHeritage);
        return true;
    }

    private static void auditer(Etat etat, Path chemin, boolean heritage) throws IOException {
        Controle controle = new Controle(etat.d);
        try (Lecture entree = new Lecture(chemin)) {
            int nombre = entree.entier();
            for (int i = 0; i < nombre; i++) {
                for (int l = 0; l < etat.creneau.length; l++) {
                    int c = entree.entier(), s = entree.entier();
                    if (c == etat.creneau[l] && s == etat.salle[l]) continue;
                    if (etat.creneau[l] >= 0) etat.retirer(l);
                    if (c >= 0) etat.poser(l, c, s);
                }
                controle.verifier(etat, i);
                if (heritage) Noyau.afficherHeritage(etat, true);
                else Noyau.afficherScore(etat);
            }
        }
    }
}
