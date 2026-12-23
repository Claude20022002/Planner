// Lit le format numérique N1 produit par l'exporteur du banc.
package ma.hestim.solver.noyau;
import java.io.BufferedInputStream;
import java.io.Closeable;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;

final class Lecture implements Closeable {
    private final BufferedInputStream entree;

    Lecture(Path chemin) throws IOException {
        this(Files.newInputStream(chemin));
    }

    Lecture(InputStream flux) {
        entree = new BufferedInputStream(flux, 65536);
    }

    private int debut() throws IOException {
        int c;
        do {
            c = entree.read();
        } while (c >= 0 && c <= ' ');
        if (c < 0) throw new IOException("Fin prématurée du fichier N1.");
        return c;
    }

    void section(String attendue) throws IOException {
        if (!mot().equals(attendue)) throw new IOException("Section attendue : " + attendue);
    }

    String mot() throws IOException {
        StringBuilder nom = new StringBuilder();
        for (int c = debut(); c > ' '; c = entree.read()) nom.append((char)c);
        return nom.toString();
    }

    long longPositif() throws IOException {
        try {
            long valeur = Long.parseLong(mot());
            if (valeur >= 0) return valeur;
        } catch (NumberFormatException e) {
            throw new IOException("Entier long hors limites.", e);
        }
        throw new IOException("Entier positif attendu.");
    }

    int entier() throws IOException {
        int c = debut();
        boolean negatif = c == '-';
        if (negatif) c = entree.read();
        if (c < '0' || c > '9') throw new IOException("Entier attendu.");
        long n = 0;
        while (c >= '0' && c <= '9') {
            n = 10 * n + c - '0';
            if (n > 2147483648L) throw new IOException("Entier hors limites.");
            c = entree.read();
        }
        if (c > ' ' || !negatif && n > Integer.MAX_VALUE) throw new IOException("Entier invalide.");
        return (int)(negatif ? -n : n);
    }

    int[] entiers(int nombre) throws IOException {
        int[] valeurs = new int[nombre];
        for (int i = 0; i < nombre; i++) valeurs[i] = entier();
        return valeurs;
    }

    int[] liste() throws IOException {
        return entiers(entier());
    }

    @Override public void close() throws IOException {
        entree.close();
    }
}
