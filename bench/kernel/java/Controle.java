// Recompte intégralement les règles à partir des affectations, sans les compteurs incrémentaux.
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;

final class Controle {
    private final Donnees d;
    private final ArrayList<Integer>[] ressources, salles;
    private final int[] enseignements;
    private final long[] valeurs = new long[Score.NOMBRE];
    private int[] creneau, salle, position;
    private final Comparator<Integer> chronologie = this::comparer;

    Controle(Donnees donnees) {
        d = donnees;
        ressources = listes(d.ressources * 6);
        salles = listes(d.salles.length * 6);
        enseignements = new int[d.enseignements * 6];
    }

    @SuppressWarnings("unchecked")
    private static ArrayList<Integer>[] listes(int n) {
        ArrayList<Integer>[] index = (ArrayList<Integer>[])new ArrayList<?>[n];
        Arrays.setAll(index, i -> new ArrayList<>());
        return index;
    }

    long[] recalculer(Etat etat) {
        creneau = etat.creneau;
        salle = etat.salle;
        position = etat.position;
        Arrays.fill(valeurs, 0);
        Arrays.fill(enseignements, 0);
        for (ArrayList<Integer> groupe : ressources) groupe.clear();
        for (ArrayList<Integer> salleJour : salles) salleJour.clear();
        for (int i = 0; i < d.lecons.length; i++) {
            Donnees.Lecon l = d.lecons[i];
            int c = creneau[i], s = salle[i];
            if (l.fixe && (c != l.fixeC || s != l.fixeS)) valeurs[Score.REFERENCE]++;
            if (c < 0) {
                valeurs[Score.ABSENTE]++;
                continue;
            }
            Grille.Position h = horaire(i);
            pourLecon(l, c, s);
            valeurs[Score.JOUR] += enseignements[6 * l.enseignement + h.jour()]++;
            for (int u : l.ressources) ressources[6 * u + h.jour()].add(i);
            if (s >= 0) salles[6 * s + h.jour()].add(i);
            if (l.cm) {
                for (int autre : l.ordreCm) {
                    if (position[autre] >= 0 && debutAvant(horaire(autre), h)) valeurs[Score.CM]++;
                }
            }
        }
        for (ArrayList<Integer> liste : salles) valeurs[Score.SALLE] += conflits(liste);
        for (int i = 0; i < ressources.length; i++) {
            ArrayList<Integer> liste = ressources[i];
            if (!liste.isEmpty()) pourRessource(liste, i / 6 < d.groupes);
        }
        if (d.declarations.paquets.length > 0 || d.declarations.plages.length > 0) new ControleDeclare(etat).compter(valeurs);
        return valeurs;
    }

    void verifier(Etat etat, long coup) {
        if (!Arrays.equals(recalculer(etat), etat.score)) {
            throw new IllegalStateException("Delta incorrect au coup " + coup + " : "
                    + Arrays.toString(etat.score) + " != " + Arrays.toString(valeurs));
        }
    }

    private void pourLecon(Donnees.Lecon l, int c, int s) {
        Grille.Creneau h = d.grille.creneaux[c];
        if (l.regime >= 0 && l.regime != h.regime()) valeurs[Score.REGIME]++;
        if (l.longueur == 1 && h.suivant() < 0) valeurs[Score.DOUBLE]++;
        valeurs[Score.INDISPONIBLE] += l.voeux[0][c];
        valeurs[Score.EVITER] += l.voeux[1][c];
        valeurs[Score.PREFERE] += l.voeux[2][c];
        if (s < 0) {
            if (!l.distance) valeurs[Score.PRESENTIEL]++;
            return;
        }
        Donnees.Salle piece = d.salles[s];
        int manque = l.effectif - piece.capacite();
        if (l.effectif > piece.limite()) valeurs[Score.CAPACITE] += 1 + (l.effectif - piece.limite()) / 10;
        for (int place = 1; place <= manque && l.effectif <= piece.limite(); place++) {
            valeurs[Score.SURPLUS] += place <= piece.a() ? 2 : place <= piece.b() ? 6 : 18;
        }
        if (l.typeSalle >= 0 && l.typeSalle != piece.type()) valeurs[Score.TYPE]++;
        for (int e = l.equipements.nextSetBit(0); e >= 0; e = l.equipements.nextSetBit(e + 1)) {
            if (!piece.equipements().get(e)) {
                valeurs[Score.EQUIPEMENT]++;
                break;
            }
        }
        if (l.distance) valeurs[Score.DISTANCE]++;
        if (manque < 0) valeurs[Score.TAILLE] += (-manque - 1) / 10;
    }

    private Grille.Position horaire(int a) {
        return d.grille.positions[position[a]];
    }

    private int comparer(int a, int b) {
        Grille.Position p = horaire(a), q = horaire(b);
        int cmp = Integer.compare(p.debut(), q.debut());
        if (cmp == 0) cmp = Integer.compare(p.fin(), q.fin());
        return cmp == 0 ? Integer.compare(a, b) : cmp;
    }

    private static boolean debutAvant(Grille.Position a, Grille.Position b) {
        return a.jour() < b.jour() || a.jour() == b.jour() && a.debut() < b.debut();
    }

    private int conflits(ArrayList<Integer> liste) {
        int n = 0;
        for (int i = 0; i < liste.size(); i++) {
            Grille.Position a = horaire(liste.get(i));
            for (int j = 0; j < i; j++) {
                if (a.chevauche(horaire(liste.get(j)))) n++;
            }
        }
        return n;
    }

    private void pourRessource(ArrayList<Integer> liste, boolean groupe) {
        valeurs[groupe ? Score.GROUPE : Score.ENSEIGNANT] += conflits(liste);
        int minutes = 0, premier = Integer.MAX_VALUE, dernier = 0, occupation = 0;
        int distincts = 0;
        liste.sort(chronologie);
        int precedent = -1;
        for (int i = 0; i < liste.size(); i++) {
            int l = liste.get(i);
            Grille.Position h = horaire(l);
            minutes += h.duree();
            premier = Math.min(premier, h.rang());
            dernier = Math.max(dernier, h.dernier());
            occupation += h.occupation();
            if (salle[l] < 0) continue;
            int campus = d.salles[salle[l]].campus();
            if (groupe && nouveauCampus(liste, i, campus)) distincts++;
            if (precedent >= 0) compterLien(precedent, l, groupe);
            precedent = l;
        }
        int exces = minutes - (groupe ? d.limiteGroupe : d.limiteEnseignant);
        if (exces > 0) valeurs[Score.MINUTES] += 1 + exces / 60;
        if (!groupe) return;
        valeurs[Score.CAMPUS] += Math.max(0, distincts - 1);
        valeurs[Score.TROUS] += Math.max(0, dernier - premier + 1 - occupation);
    }

    private boolean nouveauCampus(ArrayList<Integer> liste, int i, int campus) {
        for (int j = 0; j < i; j++) {
            int autre = salle[liste.get(j)];
            if (autre >= 0 && d.salles[autre].campus() == campus) return false;
        }
        return true;
    }

    private void compterLien(int a, int b, boolean groupe) {
        int pause = horaire(b).debut() - horaire(a).fin();
        if (pause < 0) return;
        if (pause < d.trajets[d.salles[salle[a]].campus()][d.salles[salle[b]].campus()]) valeurs[Score.TRAJET]++;
        if (groupe && pause <= 30 && salle[a] != salle[b] && d.lecons[a].typeSalle < 0 && d.lecons[b].typeSalle < 0) {
            valeurs[Score.CHANGEMENT]++;
        }
    }
}
