// Compile les domaines et les coûts unitaires du contrat MOT-14.
package ma.hestim.solver.noyau;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Path;
import java.util.Arrays;
import java.util.BitSet;

public final class Donnees {
    /** {@code limite} : effectif admis, marge comprise ; a et b : fins des deux premiers tiers de la marge (contrat, § 3.6). */
    record Salle(int capacite, int limite, int a, int b, int type, int campus, BitSet equipements) {
        long surplus(int effectif) {
            int e = effectif - capacite;
            return e <= 0 || effectif > limite ? 0 : 2L * Math.min(e, a) + 6L * Math.max(0, Math.min(e, b) - a) + 18L * Math.max(0, e - b);
        }
    }

    static final class Lecon {
        final int enseignement, regime, longueur, effectif, typeSalle, fixeC, fixeS, departC, departS;
        final boolean cm, distance, fixe;
        final int[] ressources, ordreCm;
        final BitSet equipements, salles;
        final int[] choixC, choixS;
        /** Les premières valeurs de choixS n'excèdent pas la capacité nominale. */
        final int suffisantes;
        final int[][] voeux;
        final int meilleurSouhait;
        final byte[] defautsSalle;
        final Calendrier.Presence presence;

        Lecon(Lecture source, Donnees d, int[][][] souhaits, int id) throws IOException {
            int[] v = source.entiers(12);
            enseignement = v[0];
            cm = v[1] != 0;
            regime = v[2];
            longueur = v[3];
            effectif = v[4];
            typeSalle = v[5];
            distance = v[6] != 0;
            fixe = v[7] != 0;
            fixeC = v[8];
            fixeS = Math.max(-1, v[9]);
            departC = v[10];
            departS = v[11];
            ressources = source.liste();
            equipements = bits(source.liste());
            ordreCm = source.liste();
            presence = d.calendrier == null ? null : d.calendrier.presences[id];
            int nc = d.grille.creneaux.length;
            if (fixe && (fixeC < 0 || fixeC >= nc || fixeS >= d.salles.length)) {
                throw new IOException("Référence épinglée inconnue.");
            }
            voeux = new int[3][nc];
            int[] possibles = new int[nc];
            int n = 0, maximum = 0;
            for (int c = 0; c < nc; c++) {
                Grille.Creneau horaire = d.grille.creneaux[c];
                int borne = 0;
                if (presence != null) {
                    borne = d.calendrier.compilerVoeux(this, c, horaire, d.groupes);
                } else for (int u : ressources) {
                    if (u < d.groupes) continue;
                    int[][] souhait = souhaits[u - d.groupes];
                    for (int k = 0; k < 3; k++) {
                        voeux[k][c] += souhait[k][c];
                        if (longueur == 1 && horaire.suivant() >= 0) voeux[k][c] += souhait[k][horaire.suivant()];
                    }
                }
                if (horaireValide(horaire)) {
                    maximum = Math.max(maximum, presence == null ? voeux[2][c] : borne);
                    if (voeux[0][c] == 0) possibles[n++] = c;
                }
            }
            meilleurSouhait = maximum;
            choixC = fixe ? new int[]{fixeC} : Arrays.copyOf(possibles, n);
            salles = new BitSet(d.salles.length);
            defautsSalle = new byte[d.salles.length];
            for (int s = 0; s < d.salles.length; s++) {
                Salle salle = d.salles[s];
                int defauts = typeSalle >= 0 && typeSalle != salle.type ? 1 : 0;
                for (int e = equipements.nextSetBit(0); e >= 0; e = equipements.nextSetBit(e + 1)) {
                    if (!salle.equipements.get(e)) {
                        defauts |= 2;
                        break;
                    }
                }
                defautsSalle[s] = (byte)defauts;
                if (defauts == 0 && effectif <= salle.limite && (!fixe || fixeS == s)) salles.set(s);
            }
            if (fixe) {
                choixS = new int[]{fixeS};
                suffisantes = fixeS < 0 || d.salles[fixeS].capacite >= effectif ? 1 : 0;
                return;
            }
            // Salles suffisantes d'abord : la construction n'entame la marge qu'à défaut
            int[] grandes = salles.stream().filter(s -> d.salles[s].capacite >= effectif).toArray();
            int[] rooms = java.util.stream.IntStream.concat(Arrays.stream(grandes),
                    salles.stream().filter(s -> d.salles[s].capacite < effectif)).toArray();
            int sansSalle = distance ? 1 : 0;
            suffisantes = grandes.length + sansSalle;
            if (sansSalle == 1) {
                choixS = new int[rooms.length + 1];
                choixS[0] = -1;
                System.arraycopy(rooms, 0, choixS, 1, rooms.length);
            } else choixS = rooms;
        }

        boolean horaireValide(Grille.Creneau c) {
            return (regime < 0 || regime == c.regime()) && (longueur == 0 || c.suivant() >= 0);
        }
        boolean accepteSalle(int s) {
            return fixe ? s == fixeS : s < 0 ? distance : salles.get(s);
        }
        long tailleDomaine() {
            return (long)choixC.length * choixS.length;
        }
        long presence(int u, int jour) {
            return presence.ressource(Arrays.binarySearch(ressources, u), jour);
        }
    }

    final Grille grille;
    final Salle[] salles;
    final Lecon[] lecons;
    final Declarations declarations;
    final Calendrier calendrier;
    final int groupes, ressources, enseignements, campus, limiteGroupe, limiteEnseignant, mots;
    final int[] poids, degre;
    final int[][] trajets;
    final long[] conflits;
    final long preferences;
    final boolean aDesTrajets;
    final boolean aDesEpinglees;

    static Donnees lire(Path chemin) throws IOException {
        try (Lecture source = new Lecture(chemin)) {
            return new Donnees(source);
        }
    }

    /** Compile les données N1 et ferme le flux fourni. */
    public static Donnees lire(InputStream flux) throws IOException {
        try (Lecture source = new Lecture(flux)) {
            return new Donnees(source);
        }
    }

    private Donnees(Lecture source) throws IOException {
        source.section("N1");
        int[] n = source.entiers(8);
        groupes = n[3];
        ressources = n[3] + n[4];
        enseignements = n[5];
        campus = n[6];
        source.section("POIDS");
        poids = source.entiers(9);
        source.section("LIMITES");
        limiteGroupe = source.entier();
        limiteEnseignant = source.entier();
        source.section("CRENEAUX");
        grille = new Grille(source, n[1]);
        source.section("SALLES");
        salles = new Salle[n[2]];
        for (int s = 0; s < salles.length; s++) {
            salles[s] = new Salle(source.entier(), source.entier(), source.entier(), source.entier(),
                    source.entier(), source.entier(), bits(source.liste()));
        }
        source.section("TRAJETS");
        trajets = new int[campus][];
        boolean deplacement = false;
        for (int i = 0; i < campus; i++) {
            trajets[i] = source.entiers(campus);
            for (int minutes : trajets[i]) deplacement |= minutes > 0;
        }
        aDesTrajets = deplacement;
        String section = source.mot();
        if (section.equals("CALENDRIER_SEMAINES")) {
            calendrier = new Calendrier(source, n[0], enseignements);
            source.section("VOEUX");
        } else {
            calendrier = null;
            if (!section.equals("VOEUX")) throw new IOException("Section attendue : VOEUX.");
        }
        int[][][] souhaits = new int[n[4]][3][n[1]];
        for (int i = 0; i < n[7]; i++) {
            int[] v = source.entiers(4);
            souhaits[v[0]][v[2]][v[1]] = v[3];
        }
        source.section("LECONS");
        lecons = new Lecon[n[0]];
        long maximum = 0;
        for (int l = 0; l < lecons.length; l++) {
            Lecon lecon = new Lecon(source, this, souhaits, l);
            lecons[l] = lecon;
            maximum += lecon.meilleurSouhait;
        }
        preferences = maximum;
        aDesEpinglees = Arrays.stream(lecons).anyMatch(l -> l.fixe);
        if (calendrier != null) calendrier.classes = new ClassesSemaines(this);
        declarations = new Declarations(source, this);
        mots = (lecons.length + 63) >>> 6;
        conflits = new long[lecons.length * mots];
        degre = new int[lecons.length];
        for (int a = 0; a < lecons.length; a++) {
            for (int b = 0; b < a; b++) {
                if (!partagent(lecons[a], lecons[b], -1)) continue;
                conflits[a * mots + (b >>> 6)] |= 1L << b;
                conflits[b * mots + (a >>> 6)] |= 1L << a;
                degre[a]++;
                degre[b]++;
            }
        }
    }

    boolean conflit(int a, int b) {
        return (conflits[a * mots + (b >>> 6)] & (1L << b)) != 0;
    }
    boolean conflit(int a, int b, int jour) {
        return conflit(a, b) && (calendrier == null || partagent(lecons[a], lecons[b], jour));
    }
    boolean memeSalle(int a, int b, int jour) {
        return calendrier == null || (lecons[a].presence.jours[jour] & lecons[b].presence.jours[jour]) != 0;
    }

    private static boolean partagent(Lecon gauche, Lecon droite, int jour) {
        int[] a = gauche.ressources, b = droite.ressources;
        int i = 0, j = 0;
        while (i < a.length && j < b.length) {
            if (a[i] == b[j]) {
                if (gauche.presence == null) return true;
                long commun = jour < 0 ? gauche.presence.masque(i) & droite.presence.masque(j)
                        : gauche.presence.ressource(i, jour) & droite.presence.ressource(j, jour);
                if (commun != 0) return true;
                i++;
                j++;
                continue;
            }
            if (a[i] < b[j]) i++;
            else j++;
        }
        return false;
    }

    private static BitSet bits(int[] valeurs) {
        BitSet resultat = new BitSet();
        for (int valeur : valeurs) resultat.set(valeur);
        return resultat;
    }
}
