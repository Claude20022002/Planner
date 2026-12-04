// Point d'entrée du noyau autonome et du contrôle des décomptes.
import java.io.IOException;
import java.math.BigInteger;
import java.nio.file.Path;
import java.util.Locale;

public final class Noyau {
    private Noyau() {}

    public static void main(String[] args) throws IOException {
        long debut = System.nanoTime();
        if (args.length < 1) throw new IllegalArgumentException(
                "Usage : Noyau instance.n1 [--moves N] [--seconds S] [--check N] [--ablation STRATEGIE] [--stats] [--stats-etat]"
                + " [--stop-file CHEMIN] [--idle-seconds S]");
        long maximum = Long.MAX_VALUE, graine = 1, check = 0;
        double secondes = Double.POSITIVE_INFINITY, sansProgres = Double.POSITIVE_INFINITY;
        Path fichierArret = null;
        boolean faisabilite = false;
        boolean statistiques = false;
        boolean statistiquesEtat = false;
        Strategie strategie = Strategie.FILTRE;
        Path audit = null;
        boolean auditHeritage = false;
        for (int i = 1; i < args.length; i++) {
            switch (args[i]) {
                case "--moves" -> maximum = Long.parseLong(args[++i]);
                case "--seconds" -> secondes = Double.parseDouble(args[++i]);
                case "--stop-file" -> fichierArret = Path.of(args[++i]);
                case "--idle-seconds" -> {
                    sansProgres = Double.parseDouble(args[++i]);
                    if (!(sansProgres > 0) || !Double.isFinite(sansProgres)) {
                        throw new IllegalArgumentException("Délai sans progrès invalide.");
                    }
                }
                case "--seed" -> graine = Long.parseLong(args[++i]);
                case "--check" -> check = Long.parseLong(args[++i]);
                case "--feasibility" -> faisabilite = true;
                case "--stats" -> statistiques = true;
                case "--stats-etat" -> statistiquesEtat = true;
                case "--ablation" -> strategie = Strategie.valueOf(args[++i].toUpperCase(Locale.ROOT));
                case "--audit" -> audit = Path.of(args[++i]);
                case "--audit-heritage" -> {
                    audit = Path.of(args[++i]);
                    auditHeritage = true;
                }
                default -> throw new IllegalArgumentException("Option inconnue : " + args[i]);
            }
        }
        if (maximum < 0 || check < 0 || !(secondes > 0)) throw new IllegalArgumentException("Budget ou intervalle invalide.");
        if (audit == null && maximum == Long.MAX_VALUE && !Double.isFinite(secondes)) {
            throw new IllegalArgumentException("Indiquer un budget de coups ou de secondes.");
        }
        Etat etat = new Etat(Donnees.lire(Path.of(args[0])));
        if (audit != null) {
            auditer(etat, audit, auditHeritage);
            return;
        }
        Execution execution = new Execution(etat, graine, maximum, check, secondes, debut,
                statistiques, fichierArret, sansProgres);
        double preparation = (System.nanoTime() - debut) * 1e-9;
        long ecartMoyen = -1;
        if (new Construction(execution).construire()) {
            execution.conserver();
            if (!faisabilite && etat.d.lecons.length > 0) {
                long debutRecuit = execution.coups;
                new Recuit(execution, strategie).ameliorer();
                execution.coupsRecuit = execution.coups - debutRecuit;
            }
            if (statistiquesEtat) ecartMoyen = etat.moyen() - execution.moyen;
            if (!execution.arretDemande()) new Marge(execution).retirerEvitables();
        }
        imprimer(execution, preparation);
        if (statistiquesEtat) System.out.printf(Locale.ROOT, "ECART_MOYEN %d%n", ecartMoyen);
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
                if (heritage) afficherHeritage(etat, true);
                else afficherScore(etat);
            }
        }
    }

    private static void afficherScore(Etat etat) {
        StringBuilder ligne = new StringBuilder("SCORE ").append(etat.cout()).append(' ').append(etat.d.preferences);
        for (int i = 0; i < Score.VOLUME; i++) ligne.append(' ').append(etat.score[i]);
        if (etat.calendrier != null) {
            ligne.append(' ').append(etat.d.calendrier.volumeFixe.add(BigInteger.valueOf(etat.score[Score.VOLUME])));
        }
        System.out.println(ligne);
    }

    private static void afficherHeritage(Etat etat, boolean audit) {
        if (!audit && etat.epinglees == null) return;
        StringBuilder ligne = new StringBuilder("HERITEES");
        long total = 0;
        for (int k = Score.SALLE; k < Score.CAMPUS; k++) {
            long compte = etat.herite(k);
            total += compte;
            ligne.append(' ').append(compte);
        }
        for (int k = Score.DECLARE; k < Score.DECLARE + 4; k++) {
            long compte = etat.herite(k);
            total += compte;
            ligne.append(' ').append(compte);
        }
        if (audit || total > 0) System.out.println(ligne);
    }

    private static void imprimer(Execution execution, double preparation) {
        double temps = execution.temps();
        int[] c = execution.meilleursC, s = execution.meilleuresS;
        System.out.printf(Locale.ROOT, "RESULT %d %d %.9f %d %.9f %d%n",
                execution.coups, execution.evaluations, temps, c == null ? -1 : execution.cout, preparation, execution.restantes);
        if (execution.statistiques) System.out.printf(Locale.ROOT, "ACCEPTES %d %d%n", execution.acceptations, execution.coupsRecuit);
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
        afficherScore(etat);
        afficherHeritage(etat, false);
    }
}
