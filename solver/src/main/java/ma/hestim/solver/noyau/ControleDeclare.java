// Recompte les contraintes déclarées à partir des affectations seules.
package ma.hestim.solver.noyau;
import java.util.Arrays;
import java.util.Comparator;

final class ControleDeclare {
    private final Etat etat;
    private final Donnees d;

    ControleDeclare(Etat etat) {
        this.etat = etat;
        d = etat.d;
    }

    void compter(long[] valeurs, long[] heritees) {
        for (Declarations.Plage plage : d.declarations.plages) {
            long nombre = 0;
            for (int l = 0; l < d.lecons.length; l++) {
                int c = etat.creneau[l], s = etat.salle[l];
                if (c < 0) continue;
                boolean concerne = plage.parSalle()
                        ? !d.lecons[l].fixe && Arrays.binarySearch(plage.salles(), s) >= 0
                        : Arrays.binarySearch(plage.lecons(), l) >= 0;
                if (!concerne) continue;
                if (plage.creneaux().get(c)) nombre++;
                int suivant = d.grille.creneaux[c].suivant();
                if (d.lecons[l].longueur == 1 && suivant >= 0 && suivant != c && plage.creneaux().get(suivant)) nombre++;
            }
            plage.regle().ajouter(valeurs, nombre);
        }
        for (Declarations.Paquet paquet : d.declarations.paquets) {
            long nombre = switch (paquet.regle().type()) {
                case Declarations.SEANCES, Declarations.HEURES, Declarations.SUITE -> plafonds(paquet);
                case Declarations.REPARTITION -> repartition(paquet);
                case Declarations.SIMULTANE -> sansPartenaire(paquet.a(), paquet.b()) + sansPartenaire(paquet.b(), paquet.a());
                default -> exclusifs(paquet, false);
            };
            paquet.regle().ajouter(valeurs, nombre);
            if (heritees != null && paquet.regle().niveau() == 0 && nombre > 0) {
                heritees[paquet.regle().compteur()] += compterHeritees(paquet, nombre);
            }
        }
    }

    private long compterHeritees(Declarations.Paquet paquet, long nombre) {
        int type = paquet.regle().type();
        if (type == Declarations.REPARTITION) return 0;  // Repris du décompte des seules épinglées.
        if (type >= Declarations.MEME_JOUR) return exclusifs(paquet, true);
        var heritage = new HeritagePaquet(paquet, etat);
        heritage.actualiser(-1, nombre, 0);
        return heritage.heritees;
    }

    private Grille.Position horaire(int l) {
        int p = etat.position[l];
        return p >= 0 ? d.grille.positions[p] : null;
    }

    private long plafonds(Declarations.Paquet paquet) {
        int[] lecons = new int[6], minutes = new int[6];
        for (int l : paquet.a()) {
            Grille.Position h = horaire(l);
            if (h == null) continue;
            lecons[h.jour()]++;
            minutes[h.jour()] += h.duree();
        }
        if (paquet.regle().type() == Declarations.SUITE) return suites(paquet);
        long nombre = 0;
        for (int j = 0; j < 6; j++) {
            nombre += paquet.regle().type() == Declarations.SEANCES
                    ? Math.max(0, lecons[j] - paquet.seuil())
                    : Math.max(0, (minutes[j] - 60L * paquet.seuil() + 59) / 60);
        }
        return nombre;
    }

    private long suites(Declarations.Paquet paquet) {
        Integer[] poses = Arrays.stream(paquet.a()).filter(l -> etat.creneau[l] >= 0).boxed().toArray(Integer[]::new);
        Arrays.sort(poses, Comparator.comparingInt((Integer l) -> horaire(l).jour())
                .thenComparingInt(l -> horaire(l).debut()).thenComparingInt(l -> horaire(l).fin()).thenComparingInt(l -> l));
        Grille.Position precedent = null;
        int nombre = 0, longueur = 0;
        for (int l : poses) {
            Grille.Position h = horaire(l);
            if (precedent == null || precedent.jour() != h.jour() || h.debut() - precedent.fin() > 30) longueur = 0;
            if (++longueur > paquet.seuil()) nombre++;
            precedent = h;
        }
        return nombre;
    }

    private long repartition(Declarations.Paquet paquet) {
        long nombre = 0;
        int[] ids = paquet.a();
        for (int i = 0; i < ids.length; i++) {
            Grille.Position a = horaire(ids[i]);
            if (a == null) continue;
            for (int j = 0; j < i; j++) {
                Grille.Position b = horaire(ids[j]);
                if (b != null && Math.abs(b.jour() - a.jour()) < paquet.seuil()) nombre++;
            }
        }
        return nombre;
    }

    private long sansPartenaire(int[] a, int[] b) {
        long nombre = 0;
        for (int l : a) {
            Grille.Position h = horaire(l);
            if (h == null) continue;
            boolean trouve = false;
            for (int autre : b) {
                Grille.Position q = horaire(autre);
                if (q != null && h.jour() == q.jour() && h.debut() == q.debut()) {
                    trouve = true;
                    break;
                }
            }
            if (!trouve) nombre++;
        }
        return nombre;
    }

    private long exclusifs(Declarations.Paquet paquet, boolean epinglees) {
        long nombre = 0;
        for (int l : paquet.a()) {
            Grille.Position a = horaire(l);
            if (a == null || epinglees && !d.lecons[l].fixe) continue;
            for (int autre : paquet.b()) {
                if (l == autre || epinglees && !d.lecons[autre].fixe) continue;
                Grille.Position b = horaire(autre);
                if (b == null || a.jour() != b.jour()) continue;
                if (paquet.regle().type() == Declarations.MEME_JOUR
                        || b.debut() >= a.fin() && b.debut() - a.fin() <= 30
                        || a.debut() >= b.fin() && a.debut() - b.fin() <= 30) nombre++;
            }
        }
        return nombre;
    }
}
