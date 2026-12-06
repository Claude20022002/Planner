// Recompte l'héritage dynamique d'un paquet dur touché par un placement.
package ma.hestim.solver.noyau;
import java.util.Arrays;
import java.util.Comparator;

final class HeritagePaquet {
    private final Declarations.Paquet paquet;
    private final Etat etat;
    private final int[][] fixes, libres;
    private final int[] manquantes;
    long heritees, correction, attente;

    HeritagePaquet(Declarations.Paquet paquet, Etat etat) {
        this.paquet = paquet;
        this.etat = etat;
        boolean simultane = paquet.regle().type() == Declarations.SIMULTANE;
        int instants = etat.d.grille.positions.length;
        fixes = simultane ? new int[2][instants] : null;
        libres = simultane ? new int[2][instants] : null;
        manquantes = simultane ? new int[2] : null;
    }

    void actualiser(int retrait, long brut, long reference) {
        heritees = switch (paquet.regle().type()) {
            case Declarations.SIMULTANE -> simultane(retrait, brut);
            case Declarations.SUITE -> suites(retrait);
            default -> plafonds(retrait);
        };
        correction = heritees - reference;
    }

    private long plafonds(int retrait) {
        int[] totaux = new int[6];
        boolean[] libre = new boolean[6];
        boolean enHeures = paquet.regle().type() == Declarations.HEURES;
        for (int l : paquet.a()) {
            if (l == retrait || etat.position[l] < 0) continue;
            Grille.Position h = horaire(l);
            totaux[h.jour()] += enHeures ? h.duree() : 1;
            libre[h.jour()] |= !etat.d.lecons[l].fixe;
        }
        long total = 0;
        for (int j = 0; j < 6; j++) {
            if (!libre[j]) total += enHeures ? Math.max(0, (totaux[j] - 60L * paquet.seuil() + 59) / 60)
                    : Math.max(0, totaux[j] - paquet.seuil());
        }
        return total;
    }

    private long suites(int retrait) {
        Integer[] ordre = Arrays.stream(paquet.a()).filter(l -> l != retrait && etat.position[l] >= 0)
                .boxed().toArray(Integer[]::new);
        Arrays.sort(ordre, Comparator.comparingInt((Integer l) -> etat.d.grille.ordre[etat.position[l]])
                .thenComparingInt(l -> l));
        int longueur = 0;
        long total = 0;
        boolean libre = false;
        Grille.Position precedent = null;
        for (int l : ordre) {
            Grille.Position h = horaire(l);
            if (precedent != null && (precedent.jour() != h.jour() || h.debut() - precedent.fin() > 30)) {
                if (!libre) total += Math.max(0, longueur - paquet.seuil());
                longueur = 0;
                libre = false;
            }
            longueur++;
            libre |= !etat.d.lecons[l].fixe;
            precedent = h;
        }
        return total + (libre ? 0 : Math.max(0, longueur - paquet.seuil()));
    }

    private Grille.Position horaire(int l) {
        return etat.d.grille.positions[etat.position[l]];
    }

    private long simultane(int retrait, long brut) {
        relever(0, paquet.a(), retrait);
        relever(1, paquet.b(), retrait);
        int herite = 0, excedent = 0;
        for (int cote = 0; cote < 2; cote++) {
            int oppose = 1 - cote;
            boolean servent = true;
            for (int i = 0; i < fixes[cote].length; i++) {
                servent &= libres[oppose][i] <= 1 && (libres[oppose][i] == 0 || fixes[cote][i] > 0);
            }
            int attentes = 0;
            for (int i = 0; i < fixes[cote].length; i++) {
                if (fixes[oppose][i] + libres[oppose][i] != 0) continue;
                if (servent) herite += fixes[cote][i];
                if (libres[cote][i] > 0 || !servent && fixes[cote][i] > 0) attentes++;
            }
            excedent += Math.max(0, attentes - manquantes[oppose]);
        }
        attente = excedent - (brut - herite);
        return herite;
    }

    private void relever(int cote, int[] lecons, int retrait) {
        Arrays.fill(fixes[cote], 0);
        Arrays.fill(libres[cote], 0);
        manquantes[cote] = 0;
        for (int l : lecons) {
            boolean fixe = etat.d.lecons[l].fixe;
            if (l == retrait || etat.position[l] < 0) {
                if (!fixe) manquantes[cote]++;
            } else {
                int instant = etat.d.grille.temps[etat.position[l]];
                (fixe ? fixes : libres)[cote][instant]++;
            }
        }
    }
}
