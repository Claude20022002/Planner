// Rejoue un dossier de paires Jackson/export.py et compare les empreintes du noyau.
package ma.hestim.solver.moteur;

import java.io.ByteArrayOutputStream;
import java.io.PrintStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.MessageDigest;
import java.util.ArrayList;
import java.util.HexFormat;
import java.util.List;
import java.util.stream.Collectors;

import ma.hestim.solver.noyau.Noyau;

public final class EpreuveN1 {
    private static final String[] STRATEGIES = {
        "BASE", "GUIDE", "FILTRE", "ETALONNAGE", "DESCENTE", "OSCILLE", "KEMPE"
    };
    private static final int[] GRAINES = {1, 31, 99};

    private EpreuveN1() {}

    private record Cas(String nom, Path python, Path java) {}

    public static void main(String[] args) throws Exception {
        Path entree = Path.of(args[0]);
        Path sortie = Files.createDirectories(Path.of(args[1]));
        List<Path> problemes;
        try (var fichiers = Files.list(entree)) {
            problemes = fichiers.filter(p -> p.toString().endsWith(".json")).sorted().toList();
        }
        List<Cas> comparaisons = new ArrayList<>();
        for (Path probleme : problemes) {
            String nom = probleme.getFileName().toString().replaceFirst("\\.json$", "");
            Path reference = entree.resolve(nom + ".n1");
            Path canonique = entree.resolve(nom + ".canonique.n1");
            var traduction = traduire(probleme);
            String texte = traduction.texte();
            String python = Files.readString(reference, StandardCharsets.US_ASCII);
            String mode = "exact";
            if (!texte.equals(python)) {
                if (!Files.exists(canonique)) throw difference(nom, python, texte);
                String attendu = Files.readString(canonique, StandardCharsets.US_ASCII);
                if (!texte.equals(attendu)) throw difference(nom, attendu, texte);
                mode = "canonique";
            }
            String index = ids(traduction.lecons()) + ids(traduction.creneaux()) + ids(traduction.salles());
            String pythonIndex = Files.readString(entree.resolve(nom + ".index"), StandardCharsets.UTF_8);
            if (!index.equals(pythonIndex)) throw difference(nom + " index", pythonIndex, index);
            traduction.donnees();
            Path produit = sortie.resolve(nom + ".n1");
            Files.writeString(produit, texte, StandardCharsets.US_ASCII);
            comparaisons.add(new Cas(nom, reference, produit));
            System.out.printf("N1\t%s\t%s\t%d%n", nom, mode, texte.length());
        }
        if (args.length > 2 && "sans-empreintes".equals(args[2])) return;
        for (Cas cas : comparaisons) comparerCalculs(cas);
    }

    private static Traduction.Resultat traduire(Path probleme) throws Exception {
        try (var flux = Files.newInputStream(probleme)) {
            return Traduction.traduire(ProblemesN1.lire(flux));
        }
    }

    private static String ids(List<?> ids) {
        return ids.stream().map(Object::toString).collect(Collectors.joining(",")) + "\n";
    }

    private static AssertionError difference(String cas, String attendu, String lu) {
        String[] a = attendu.split("\n", -1);
        String[] b = lu.split("\n", -1);
        for (int i = 0; i < Math.min(a.length, b.length); i++) {
            if (!a[i].equals(b[i])) return new AssertionError(cas + ", ligne " + (i + 1)
                    + "\nPython : " + a[i] + "\nJava :   " + b[i]);
        }
        return new AssertionError(cas + " : " + a.length + " lignes Python, " + b.length + " lignes Java");
    }

    private static void comparerCalculs(Cas cas) throws Exception {
        var resume = MessageDigest.getInstance("SHA-256");
        for (String strategie : STRATEGIES) {
            for (int graine : GRAINES) {
                String python = calcul(cas.python, strategie, graine);
                String java = calcul(cas.java, strategie, graine);
                if (!python.equals(java)) throw difference(cas.nom + " " + strategie + " " + graine, python, java);
                resume.update(python.getBytes(StandardCharsets.UTF_8));
            }
        }
        System.out.printf("EMPREINTES\t%s\t21\t%s%n", cas.nom, HexFormat.of().formatHex(resume.digest()));
    }

    private static String calcul(Path chemin, String strategie, int graine) throws Exception {
        var flux = new ByteArrayOutputStream();
        PrintStream console = System.out;
        try (var enregistrement = new PrintStream(flux, true, StandardCharsets.UTF_8)) {
            System.setOut(enregistrement);
            Noyau.main(new String[]{chemin.toString(), "--moves", "160", "--seed", Integer.toString(graine),
                "--ablation", strategie, "--stats", "--stats-etat"});
        } finally {
            System.setOut(console);
        }
        return flux.toString(StandardCharsets.UTF_8).lines().map(EpreuveN1::retirerTemps)
                .collect(Collectors.joining("\n", "", "\n"));
    }

    private static String retirerTemps(String ligne) {
        if (ligne.startsWith("RESULT ")) {
            String[] champs = ligne.split(" ");
            champs[3] = champs[5] = "-";
            return String.join(" ", champs);
        }
        return ligne.startsWith("TRACE ") ? ligne.replaceFirst("^TRACE [^ ]+ ", "TRACE ") : ligne;
    }
}
