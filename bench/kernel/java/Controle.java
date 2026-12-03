// Recompte intégralement les règles à partir des affectations, sans les compteurs incrémentaux.
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.HashSet;
import java.util.Set;

final class Controle {
    private final Donnees d;
    private final ArrayList<Integer>[] ressources, salles;
    private final int[] enseignements;
    private final long[] valeurs = new long[Score.NOMBRE];
    private int[] creneau, salle, position;
    private final Comparator<Integer> chronologie = this::comparer;
    private final Set<Long> trajets = new HashSet<>();

    Controle(Donnees donnees) {
        d = donnees;
        ressources = listes(d.ressources * 6);
        salles = listes(d.salles.length * 6);
        enseignements = new int[d.enseignements * 6 * (d.calendrier == null ? 1 : d.calendrier.poids.length)];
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
        long[] minutes = d.calendrier == null ? null : new long[d.enseignements];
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
            long rencontre = l.presence == null ? 1 : l.presence.jours[h.jour()];
            int base = 6 * l.enseignement + h.jour();
            if (d.calendrier == null) valeurs[Score.JOUR] += enseignements[base]++;
            else {
                int[] poids = d.calendrier.poids;
                for (int k = 0; k < poids.length; k++) {
                    if ((rencontre & (1L << k)) == 0) continue;
                    valeurs[Score.JOUR] += (long)poids[k] * enseignements[base * poids.length + k]++;
                    minutes[l.enseignement] += (long)poids[k] * h.duree();
                }
            }
            for (int u : l.ressources) ressources[6 * u + h.jour()].add(i);
            if (s >= 0) salles[6 * s + h.jour()].add(i);
            if (l.cm) {
                for (int autre : l.ordreCm) {
                    if (position[autre] >= 0 && debutAvant(horaire(autre), h)) {
                        valeurs[Score.CM] += l.presence == null ? 1
                                : d.calendrier.poids(rencontre & d.lecons[autre].presence.jours[horaire(autre).jour()]);
                    }
                }
            }
        }
        for (ArrayList<Integer> liste : salles) valeurs[Score.SALLE] += conflits(liste, -1);
        for (int i = 0; i < ressources.length; i++) {
            ArrayList<Integer> liste = ressources[i];
            if (!liste.isEmpty()) pourRessource(liste, i / 6);
        }
        if (minutes != null) {
            for (int e = 0; e < minutes.length; e++) {
                long ecart = Math.max(0, d.calendrier.volumes[e] - minutes[e]);
                valeurs[Score.VOLUME] += ecart / 60 + (ecart % 60 == 0 ? 0 : 1);
            }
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
        int poids = l.presence == null ? 1 : l.presence.poidsJours[h.jour()];
        if (l.effectif > piece.limite()) valeurs[Score.CAPACITE] += 1 + (l.effectif - piece.limite()) / 10;
        for (int place = 1; place <= manque && l.effectif <= piece.limite(); place++) {
            valeurs[Score.SURPLUS] += poids * (place <= piece.a() ? 2 : place <= piece.b() ? 6 : 18);
        }
        if (l.typeSalle >= 0 && l.typeSalle != piece.type()) valeurs[Score.TYPE]++;
        for (int e = l.equipements.nextSetBit(0); e >= 0; e = l.equipements.nextSetBit(e + 1)) {
            if (!piece.equipements().get(e)) {
                valeurs[Score.EQUIPEMENT]++;
                break;
            }
        }
        if (l.distance) valeurs[Score.DISTANCE] += poids;
        if (manque < 0) valeurs[Score.TAILLE] += (long)poids * ((-manque - 1) / 10);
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

    private int conflits(ArrayList<Integer> liste, int u) {
        int n = 0;
        for (int i = 0; i < liste.size(); i++) {
            int lecon = liste.get(i);
            Grille.Position a = horaire(lecon);
            for (int j = 0; j < i; j++) {
                int autre = liste.get(j);
                if (a.chevauche(horaire(autre)) && (d.calendrier == null
                        || (d.lecons[lecon].presence(u, a.jour()) & d.lecons[autre].presence(u, a.jour())) != 0)) n++;
            }
        }
        return n;
    }

    private void pourRessource(ArrayList<Integer> liste, int u) {
        boolean groupe = u < d.groupes;
        valeurs[groupe ? Score.GROUPE : Score.ENSEIGNANT] += conflits(liste, u);
        liste.sort(chronologie);
        if (d.calendrier == null) {
            valeurs[Score.MINUTES] += compterJournee(liste, groupe, 1);
            return;
        }
        int jour = horaire(liste.get(0)).jour(), maximum = 0;
        int[] poids = d.calendrier.poids;
        ArrayList<Integer> presentes = new ArrayList<>(liste.size());
        trajets.clear();
        for (int k = 0; k < poids.length; k++) {
            presentes.clear();
            for (int l : liste) if ((d.lecons[l].presence(u, jour) & (1L << k)) != 0) presentes.add(l);
            if (!presentes.isEmpty()) maximum = Math.max(maximum, compterJournee(presentes, groupe, poids[k]));
        }
        valeurs[Score.MINUTES] += maximum;
        valeurs[Score.TRAJET] += trajets.size();
    }

    private int compterJournee(ArrayList<Integer> liste, boolean groupe, int poids) {
        int minutes = 0, premier = Integer.MAX_VALUE, dernier = 0, occupation = 0;
        int distincts = 0;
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
            if (precedent >= 0) compterLien(precedent, l, groupe, poids);
            precedent = l;
        }
        int exces = minutes - (groupe ? d.limiteGroupe : d.limiteEnseignant);
        if (groupe) {
            valeurs[Score.CAMPUS] += (long)poids * Math.max(0, distincts - 1);
            valeurs[Score.TROUS] += (long)poids * Math.max(0, dernier - premier + 1 - occupation);
        }
        return exces > 0 ? 1 + exces / 60 : 0;
    }

    private boolean nouveauCampus(ArrayList<Integer> liste, int i, int campus) {
        for (int j = 0; j < i; j++) {
            int autre = salle[liste.get(j)];
            if (autre >= 0 && d.salles[autre].campus() == campus) return false;
        }
        return true;
    }

    private void compterLien(int a, int b, boolean groupe, int poids) {
        int pause = horaire(b).debut() - horaire(a).fin();
        if (pause < 0) return;
        if (pause < d.trajets[d.salles[salle[a]].campus()][d.salles[salle[b]].campus()]) {
            if (d.calendrier == null) valeurs[Score.TRAJET]++;
            else trajets.add((long)a * d.lecons.length + b);
        }
        if (groupe && pause <= 30 && salle[a] != salle[b] && d.lecons[a].typeSalle < 0 && d.lecons[b].typeSalle < 0) {
            valeurs[Score.CHANGEMENT] += poids;
        }
    }
}
