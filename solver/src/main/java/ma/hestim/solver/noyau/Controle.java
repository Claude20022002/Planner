// Recompte intégralement les règles à partir des affectations, sans les compteurs incrémentaux.
package ma.hestim.solver.noyau;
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
    private final long[] heritees = new long[Score.NOMBRE];
    private Controle controleEpinglees;
    private int[] creneau, salle, position;
    private boolean suivreHeritage, jourAvecLibre;
    private final Comparator<Integer> chronologie = this::comparer;
    private final Set<Long> trajets = new HashSet<>();

    Controle(Donnees donnees) {
        d = donnees;
        ressources = listes(d.ressources * 6);
        salles = listes(d.salles.length * 6);
        enseignements = new int[d.enseignements * 6 * (d.calendrier == null ? 1 : Long.bitCount(d.calendrier.semaines))];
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
        Arrays.fill(heritees, 0);
        suivreHeritage = etat.epinglees != null;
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
                int semaines = Long.bitCount(d.calendrier.semaines);
                for (long m = rencontre; m != 0; m &= m - 1) {
                    valeurs[Score.JOUR] += enseignements[base * semaines + Long.numberOfTrailingZeros(m)]++;
                    minutes[l.enseignement] += h.duree();
                }
            }
            for (int u : l.ressources) ressources[6 * u + h.jour()].add(i);
            if (s >= 0) salles[6 * s + h.jour()].add(i);
            if (l.cm) {
                for (int autre : l.ordreCm) {
                    if (position[autre] >= 0 && debutAvant(horaire(autre), h)) {
                        valeurs[Score.CM] += l.presence == null ? 1
                                : Long.bitCount(rencontre & d.lecons[autre].presence.jours[horaire(autre).jour()]);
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
        if (d.declarations.paquets.length > 0 || d.declarations.plages.length > 0) {
            new ControleDeclare(etat).compter(valeurs, suivreHeritage ? heritees : null);
        }
        if (suivreHeritage) ajouterHeritageFixe(etat.epinglees);
        return valeurs;
    }

    private void ajouterHeritageFixe(Etat fixe) {
        if (controleEpinglees == null) controleEpinglees = new Controle(d);
        long[] reference = controleEpinglees.recalculer(fixe);
        System.arraycopy(reference, Score.SALLE, heritees, Score.SALLE, Score.MINUTES - Score.SALLE);
        heritees[Score.DECLARE] = reference[Score.DECLARE];
        heritees[Score.DECLARE + 2] = reference[Score.DECLARE + 2];
    }

    void verifier(Etat etat, long coup) {
        if (!Arrays.equals(recalculer(etat), etat.score)) {
            throw new IllegalStateException("Delta incorrect au coup " + coup + " : "
                    + Arrays.toString(etat.score) + " != " + Arrays.toString(valeurs));
        }
        if (suivreHeritage) {
            for (int k = Score.SALLE; k < Score.CAMPUS; k++) verifierHeritage(etat, coup, k);
            for (int k = Score.DECLARE; k < Score.DECLARE + 4; k++) verifierHeritage(etat, coup, k);
        }
    }

    private void verifierHeritage(Etat etat, long coup, int code) {
        if (etat.herite(code) != heritees[code]) throw new IllegalStateException(
                "Héritage incorrect au coup " + coup + ", compteur " + code + " : "
                        + etat.herite(code) + " != " + heritees[code]);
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
            int compte = compterJournee(liste, groupe, 1);
            valeurs[Score.MINUTES] += compte;
            if (suivreHeritage && !jourAvecLibre) heritees[Score.MINUTES] += compte;
            return;
        }
        int jour = horaire(liste.get(0)).jour(), maximum = 0;
        boolean picHerite = true;
        ArrayList<Integer> presentes = new ArrayList<>(liste.size());
        trajets.clear();
        for (long m = d.calendrier.ouverts[jour]; m != 0; m &= m - 1) {
            presentes.clear();
            long semaine = Long.lowestOneBit(m);
            for (int l : liste) if ((d.lecons[l].presence(u, jour) & semaine) != 0) presentes.add(l);
            if (presentes.isEmpty()) continue;
            int compte = compterJournee(presentes, groupe, 1);
            if (compte > maximum) picHerite = !jourAvecLibre;
            else if (compte == maximum) picHerite &= !jourAvecLibre;
            maximum = Math.max(maximum, compte);
        }
        valeurs[Score.MINUTES] += maximum;
        if (suivreHeritage && picHerite) heritees[Score.MINUTES] += maximum;
        valeurs[Score.TRAJET] += trajets.size();
    }

    private int compterJournee(ArrayList<Integer> liste, boolean groupe, int poids) {
        int minutes = 0, premier = Integer.MAX_VALUE, dernier = 0, occupation = 0;
        int distincts = 0;
        int precedent = -1;
        jourAvecLibre = false;
        for (int i = 0; i < liste.size(); i++) {
            int l = liste.get(i);
            if (suivreHeritage && !d.lecons[l].fixe) jourAvecLibre = true;
            Grille.Position h = horaire(l);
            minutes += h.duree();
            premier = Math.min(premier, h.rang());
            dernier = Math.max(dernier, h.dernier());
            occupation += h.occupation();
            if (salle[l] < 0 || d.lecons[l].distance) continue;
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
            int lecon = liste.get(j), autre = salle[lecon];
            if (autre >= 0 && !d.lecons[lecon].distance && d.salles[autre].campus() == campus) return false;
        }
        return true;
    }

    private void compterLien(int a, int b, boolean groupe, int poids) {
        int pause = horaire(b).debut() - horaire(a).fin();
        if (pause < 0) return;
        if (pause < d.trajets[d.salles[salle[a]].campus()][d.salles[salle[b]].campus()]) {
            boolean premier = d.calendrier == null || trajets.add((long)a * d.lecons.length + b);
            if (d.calendrier == null) valeurs[Score.TRAJET]++;
            if (suivreHeritage && premier && d.lecons[a].fixe && d.lecons[b].fixe) heritees[Score.TRAJET]++;
        }
        if (groupe && pause <= 30 && salle[a] != salle[b] && d.lecons[a].typeSalle < 0 && d.lecons[b].typeSalle < 0) {
            valeurs[Score.CHANGEMENT] += poids;
        }
    }
}
