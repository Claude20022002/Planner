// Charge les segments N1 et compile les présences et les vœux pour chaque leçon.
import java.io.IOException;
import java.math.BigInteger;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

final class Calendrier {
    private record Voeu(int type, long semaines, long segments, int nombre) {}

    static final class Presence {
        final long semaines, actif;
        final long[] feuilles, jours = new long[6], joursFeuilles;
        final int[] poidsJours = new int[6];

        Presence(Lecture source, Calendrier calendrier) throws IOException {
            int n = source.entier();
            semaines = source.longPositif();
            actif = source.longPositif();
            feuilles = new long[n];
            joursFeuilles = new long[n * 6];
            for (int i = 0; i < n; i++) feuilles[i] = source.longPositif();
            for (int j = 0; j < 6; j++) {
                jours[j] = actif & calendrier.ouverts[j];
                poidsJours[j] = calendrier.poids(jours[j]);
                for (int i = 0; i < n; i++) joursFeuilles[6 * i + j] = feuilles[i] & calendrier.ouverts[j];
            }
        }

        long ressource(int index, int jour) {
            return index < 0 || index >= feuilles.length ? jours[jour] : joursFeuilles[6 * index + jour];
        }

        long masque(int index) {
            return index >= feuilles.length ? actif : feuilles[index];
        }
    }

    final int[] poids;
    private final int uniforme;
    private final int[] poidsMasques;
    final long[] ouverts, volumes;
    final BigInteger volumeFixe;
    final Presence[] presences;
    private final Map<Long, List<Voeu>> voeux = new HashMap<>();

    Calendrier(Lecture source, int n, int enseignements) throws IOException {
        poids = source.liste();
        uniforme = Arrays.stream(poids).allMatch(p -> p == poids[0]) ? poids[0] : 0;
        poidsMasques = uniforme == 0 && poids.length <= 12 ? new int[1 << poids.length] : null;
        if (poidsMasques != null) {
            for (int i = 1; i < poidsMasques.length; i++) {
                poidsMasques[i] = poidsMasques[i & (i - 1)] + poids[Integer.numberOfTrailingZeros(i)];
            }
        }
        ouverts = new long[6];
        for (int j = 0; j < 6; j++) ouverts[j] = source.longPositif();
        presences = new Presence[n];
        for (int l = 0; l < n; l++) presences[l] = new Presence(source, this);
        int nombre = source.entier();
        for (int i = 0; i < nombre; i++) {
            int t = source.entier(), c = source.entier();
            Voeu voeu = new Voeu(source.entier(), source.longPositif(), source.longPositif(), source.entier());
            voeux.computeIfAbsent(cle(t, c), k -> new ArrayList<>()).add(voeu);
        }
        volumeFixe = new BigInteger(source.mot());
        volumes = new long[enseignements];
        int nv = source.entier();
        for (int i = 0; i < nv; i++) volumes[source.entier()] = source.longPositif();
    }

    int poids(long masque) {
        if (uniforme != 0) return uniforme * Long.bitCount(masque);
        if (poidsMasques != null) return poidsMasques[(int)masque];
        int total = 0;
        for (long m = masque; m != 0; m &= m - 1) total += poids[Long.numberOfTrailingZeros(m)];
        return total;
    }

    static long manque(long cible, long minutes) {
        long ecart = Math.max(0, cible - minutes);
        return ecart / 60 + (ecart % 60 == 0 ? 0 : 1);
    }

    void initialiser(long[] score) {
        for (long cible : volumes) score[Score.VOLUME] += manque(cible, 0);
    }

    int compilerVoeux(Donnees.Lecon lecon, int c, Grille.Creneau horaire, int groupes) {
        int borne = 0;
        long rencontres = lecon.presence.jours[horaire.jour()];
        for (int u : lecon.ressources) {
            if (u < groupes) continue;
            borne += ajouterVoeux(lecon, c, rencontres, voeux.get(cle(u - groupes, c)));
            if (lecon.longueur == 1 && horaire.suivant() >= 0) {
                borne += ajouterVoeux(lecon, c, rencontres, voeux.get(cle(u - groupes, horaire.suivant())));
            }
        }
        return borne;
    }

    private int ajouterVoeux(Donnees.Lecon lecon, int c, long rencontres, List<Voeu> souhaits) {
        if (souhaits == null) return 0;
        int borne = 0;
        for (Voeu voeu : souhaits) {
            long communes = rencontres & voeu.segments;
            int n = voeu.type == 0 ? (communes == 0 ? 0 : 1) : poids(communes);
            lecon.voeux[voeu.type][c] += n * voeu.nombre;
            if (voeu.type == 2) borne += Long.bitCount(lecon.presence.semaines & voeu.semaines) * voeu.nombre;
        }
        return borne;
    }

    private static long cle(int enseignant, int creneau) {
        return ((long)enseignant << 32) | creneau;
    }
}
