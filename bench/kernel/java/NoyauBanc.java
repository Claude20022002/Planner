// Point d'entrée du banc pour le calcul et la comparaison des décomptes.
package ma.hestim.solver.noyau;

import java.io.IOException;
import java.nio.file.Path;
import java.util.Arrays;
import java.util.Locale;

public final class NoyauBanc {
    private NoyauBanc() {}

    public static void main(String[] args) throws IOException {
        if (Arrays.asList(args).subList(Math.min(1, args.length), args.length).contains("--lns")) {
            lancerLns(args);
            return;
        }
        if (Arrays.stream(args).skip(1).anyMatch(option -> option.equals("--audit") || option.equals("--audit-heritage"))
                && rejouerAudit(args)) return;
        Noyau.main(args);
    }

    private static void lancerLns(String[] args) throws IOException {
        long debut = System.nanoTime();
        long maximum = Long.MAX_VALUE, graine = 1, controle = 0;
        double secondes = Double.POSITIVE_INFINITY;
        int taille = Lns.Reglage.DEFAUT.tailleDepart();
        long coups = Lns.Reglage.DEFAUT.coupsMinFenetre();
        String types = "F2,F4";
        for (int i = 1; i < args.length; i++) {
            switch (args[i]) {
                case "--lns" -> {}
                case "--lns-types" -> types = args[++i];
                case "--lns-taille" -> taille = Integer.parseInt(args[++i]);
                case "--lns-coups" -> coups = Long.parseLong(args[++i]);
                case "--moves" -> maximum = Long.parseLong(args[++i]);
                case "--seconds" -> secondes = Double.parseDouble(args[++i]);
                case "--seed" -> graine = Long.parseLong(args[++i]);
                case "--check" -> controle = Long.parseLong(args[++i]);
                default -> throw new IllegalArgumentException("Option inconnue avec --lns : " + args[i]);
            }
        }
        if (!types.equals("F2") && !types.equals("F4") && !types.equals("F2,F4") && !types.equals("F4,F2")) {
            throw new IllegalArgumentException("Types attendus : F2, F4 ou F2,F4.");
        }
        if (maximum < 0 || controle < 0 || !(secondes > 0)
                || maximum == Long.MAX_VALUE && !Double.isFinite(secondes)) {
            throw new IllegalArgumentException("Budget ou intervalle invalide.");
        }
        Lns.Reglage reglage = new Lns.Reglage(types.contains("F2"), types.contains("F4"), taille, coups);
        Etat etat = new Etat(Donnees.lire(Path.of(args[0])));
        Execution execution = new Execution(etat, graine, maximum, controle, secondes, debut,
                false, null, Double.POSITIVE_INFINITY);
        double preparation = (System.nanoTime() - debut) * 1e-9;
        if (new Construction(execution).construire()) {
            execution.conserver();
            if (etat.d.lecons.length > 0) {
                if (etat.calendrier == null) Lns.alterner(execution, reglage);
                else new Recuit(execution, Strategie.FILTRE).ameliorer();
            }
            if (!execution.arretDemande()) new Marge(execution).retirerEvitables();
        }
        imprimer(execution, preparation);
    }

    // Même format et même recomptage que Noyau.imprimer, qui reste privée.
    private static void imprimer(Execution execution, double preparation) {
        int[] c = execution.meilleursC, s = execution.meilleuresS;
        System.out.printf(Locale.ROOT, "RESULT %d %d %.9f %d %.9f %d%n",
                execution.coups, execution.evaluations, execution.temps(), c == null ? -1 : execution.cout,
                preparation, execution.restantes);
        for (Execution.Point p : execution.trajectoire) {
            System.out.printf(Locale.ROOT, "TRACE %.9f %d%n", p.temps(), p.cout());
        }
        if (c == null) return;
        if (execution.partiel) System.out.println("PARTIEL");
        Etat etat = new Etat(execution.etat.d);
        for (int l = 0; l < c.length; l++) {
            if (c[l] >= 0) etat.poser(l, c[l], s[l]);
            System.out.printf(Locale.ROOT, "%d %d %d%n", l, c[l], s[l]);
        }
        new Controle(etat.d).verifier(etat, execution.coups);
        if (etat.dur() != 0 || !execution.partiel && etat.moyen() != execution.moyen || etat.cout() != execution.cout) {
            throw new IllegalStateException("Le meilleur témoin ne correspond pas au score conservé.");
        }
        Noyau.afficherScore(etat);
        Noyau.afficherHeritage(etat, false);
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
