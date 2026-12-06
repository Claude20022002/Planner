// Met à jour les journées par classe locale, les paires uniques et les volumes.
package ma.hestim.solver.noyau;
import java.util.HashMap;
import java.util.Map;

final class EtatCalendrier {
    private final Etat etat;
    private final Donnees d;
    private final Calendrier calendrier;
    private final long[] score, minutes;
    private final int[] enseignements, maxima;
    private final Journee[] journees;
    private final Map<Long, Integer> trajets = new HashMap<>();
    private final ClassesSemaines classes;
    final OccupationCalendrier occupation;

    EtatCalendrier(Etat etat) {
        this.etat = etat;
        d = etat.d;
        calendrier = d.calendrier;
        score = etat.score;
        calendrier.initialiser(score);
        classes = calendrier.classes;
        minutes = new long[d.enseignements];
        maxima = new int[d.ressources * 6];
        journees = new Journee[classes.debuts[maxima.length]];
        enseignements = new int[classes.poids.length - journees.length];
        occupation = new OccupationCalendrier(d);
    }

    void modifier(int l, int p, int s, int sens) {
        Donnees.Lecon lecon = d.lecons[l];
        Grille.Position h = d.grille.positions[p];
        int jour = h.jour();
        long actif = lecon.presence.jours[jour];
        if (actif == 0) return;
        int campus = s < 0 || lecon.distance ? -1 : d.salles[s].campus();
        if (s >= 0) occupation.modifier(d.ressources + s, p, actif, Score.SALLE, sens, score);
        int enseignement = lecon.enseignement;
        int jourEnseignement = 6 * (d.ressources + enseignement) + jour;
        int debut = classes.debuts[jourEnseignement];
        for (long m = lecon.presence.classesEnseignement & classes.ouvertes[jourEnseignement]; m != 0; m &= m - 1) {
            int k = debut + Long.numberOfTrailingZeros(m);
            int index = k - journees.length;
            if (sens < 0) enseignements[index]--;
            score[Score.JOUR] += (long)sens * classes.poids[k] * enseignements[index];
            if (sens > 0) enseignements[index]++;
        }
        long cible = calendrier.volumes[enseignement];
        if (cible > 0) {
            long avant = minutes[enseignement];
            long apres = avant + (long)sens * h.duree() * lecon.presence.poidsJours[jour];
            minutes[enseignement] = apres;
            score[Score.VOLUME] += Calendrier.manque(cible, apres) - Calendrier.manque(cible, avant);
        }
        for (int autre : lecon.ordreCm) {
            int q = etat.position[autre];
            if (q < 0) continue;
            int ordre = d.grille.temps[p] - d.grille.temps[q];
            if (lecon.cm ? ordre > 0 : ordre < 0) {
                score[Score.CM] += (long)sens * Long.bitCount(
                        actif & d.lecons[autre].presence.jours[d.grille.positions[q].jour()]);
            }
        }
        for (int i = 0; i < lecon.ressources.length; i++) {
            long masque = lecon.presence.ressource(i, jour);
            if (masque != 0) modifierRessource(lecon.ressources[i], l, p, h, campus, sens,
                    masque, lecon.presence.classesRessources[i]);
        }
    }

    private void modifierRessource(int u, int l, int p, Grille.Position h, int campus, int sens, long masque, long actives) {
        boolean groupe = u < d.groupes;
        occupation.modifier(u, p, masque, groupe ? Score.GROUPE : Score.ENSEIGNANT, sens, score);
        int jour = 6 * u + h.jour(), base = classes.debuts[jour];
        int limite = groupe ? d.limiteGroupe : d.limiteEnseignant;
        int ancienMax = maxima[jour], maximum = ancienMax;
        boolean recalculer = false;
        for (long m = actives & classes.ouvertes[jour]; m != 0; m &= m - 1) {
            int i = base + Long.numberOfTrailingZeros(m);
            Journee j = journees[i];
            if (j == null) journees[i] = j = new Journee(d, groupe);
            int avant = Score.plafond(j.minutes, limite);
            j.minutes += h.duree() * sens;
            if (etat.epinglees != null && !d.lecons[l].fixe) j.libres += sens;
            int apres = Score.plafond(j.minutes, limite);
            maximum = Math.max(maximum, apres);
            recalculer |= apres < avant && avant == ancienMax;
            int poids = classes.poids[i];
            if (groupe) j.changerGroupe(d.grille, p, campus, sens, score, poids);
            if (campus >= 0 && j.agenda != null) modifierAgenda(j.agenda, u, l, p, groupe, sens, poids);
        }
        if (recalculer) {
            maximum = 0;
            for (int i = base; i < classes.debuts[jour + 1]; i++) {
                if (journees[i] != null) maximum = Math.max(maximum, Score.plafond(journees[i].minutes, limite));
            }
        }
        maxima[jour] = maximum;
        score[Score.MINUTES] += maximum - ancienMax;
        if (etat.epinglees != null && (ancienMax > 0 || maximum > 0)) actualiserHeritage(jour, limite, maximum);
    }

    private final Map<Integer, Integer> picsHerites = new HashMap<>();

    private void actualiserHeritage(int jour, int limite, int maximum) {
        int ancien = picsHerites.getOrDefault(jour, 0);
        int herite = maximum;
        for (int i = classes.debuts[jour]; i < classes.debuts[jour + 1] && herite > 0; i++) {
            Journee journee = journees[i];
            if (journee != null && journee.libres > 0 && Score.plafond(journee.minutes, limite) == maximum) herite = 0;
        }
        if (herite == 0) picsHerites.remove(jour);
        else picsHerites.put(jour, herite);
        etat.minutesHeritees += herite - ancien;
    }

    private void modifierAgenda(Agenda agenda, int u, int l, int p, boolean groupe, int sens, int poids) {
        int n = d.lecons.length;
        int cle = d.grille.ordre[p] * n + l;
        int index = agenda.chercher(cle);
        if (sens > 0) index = -index - 1;
        int gauche = agenda.avant(index), droite = agenda.apres(index + (sens < 0 ? 1 : 0));
        modifierLien(u, gauche, droite, groupe, -sens, poids);
        modifierLien(u, gauche, cle, groupe, sens, poids);
        modifierLien(u, cle, droite, groupe, sens, poids);
        if (sens > 0) agenda.ajouter(cle, index);
        else agenda.retirer(index);
    }

    private void modifierLien(int u, int gauche, int droite, boolean groupe, int sens, int poids) {
        if (gauche < 0 || droite < 0) return;
        int n = d.lecons.length;
        int a = gauche % n, b = droite % n;
        int pause = d.grille.positions[etat.position[b]].debut() - d.grille.positions[etat.position[a]].fin();
        if (pause < 0) return;
        int s = etat.salle[a], t = etat.salle[b];
        if (pause < d.trajets[d.salles[s].campus()][d.salles[t].campus()]) {
            long cle = ((long)u * n + a) * n + b;
            int avant = trajets.getOrDefault(cle, 0), apres = avant + sens;
            if (apres == 0) trajets.remove(cle);
            else trajets.put(cle, apres);
            if (avant == 0 || apres == 0) {
                score[Score.TRAJET] += sens;
                if (etat.epinglees != null && d.lecons[a].fixe && d.lecons[b].fixe) etat.trajetsHerites += sens;
            }
        }
        if (groupe && pause <= 30 && s != t && d.lecons[a].typeSalle < 0 && d.lecons[b].typeSalle < 0) {
            score[Score.CHANGEMENT] += (long)sens * poids;
        }
    }

    long trous(int l, int u, int jour) {
        Donnees.Lecon lecon = d.lecons[l];
        int ressource = java.util.Arrays.binarySearch(lecon.ressources, u);
        int jourRessource = 6 * u + jour, base = classes.debuts[jourRessource];
        long total = 0;
        for (long m = lecon.presence.classesRessources[ressource] & classes.ouvertes[jourRessource]; m != 0; m &= m - 1) {
            int i = base + Long.numberOfTrailingZeros(m);
            total += (long)journees[i].trous(d.grille.rangs) * classes.poids[i];
        }
        return total;
    }
}
