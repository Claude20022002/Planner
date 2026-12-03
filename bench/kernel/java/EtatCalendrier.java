// Met à jour les journées par segment, les paires uniques et les volumes.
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
    private final int segments;
    final OccupationCalendrier occupation;

    EtatCalendrier(Etat etat) {
        this.etat = etat;
        d = etat.d;
        calendrier = d.calendrier;
        score = etat.score;
        calendrier.initialiser(score);
        segments = calendrier.poids.length;
        minutes = new long[d.enseignements];
        enseignements = new int[d.enseignements * 6 * segments];
        maxima = new int[d.ressources * 6];
        journees = new Journee[maxima.length * segments];
        occupation = new OccupationCalendrier(d);
    }

    void modifier(int l, int p, int s, int sens) {
        Donnees.Lecon lecon = d.lecons[l];
        Grille.Position h = d.grille.positions[p];
        int jour = h.jour();
        long actif = lecon.presence.jours[jour];
        if (actif == 0) return;
        int campus = s < 0 ? -1 : d.salles[s].campus();
        if (s >= 0) occupation.modifier(d.ressources + s, p, actif, Score.SALLE, sens, score);
        int enseignement = lecon.enseignement;
        int index = (6 * enseignement + jour) * segments;
        for (long m = actif; m != 0; m &= m - 1) {
            int segment = Long.numberOfTrailingZeros(m);
            if (sens < 0) enseignements[index + segment]--;
            score[Score.JOUR] += (long)sens * calendrier.poids[segment] * enseignements[index + segment];
            if (sens > 0) enseignements[index + segment]++;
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
                score[Score.CM] += (long)sens * calendrier.poids(
                        actif & d.lecons[autre].presence.jours[d.grille.positions[q].jour()]);
            }
        }
        for (int i = 0; i < lecon.ressources.length; i++) {
            long masque = lecon.presence.ressource(i, jour);
            if (masque != 0) modifierRessource(lecon.ressources[i], l, p, h, campus, sens, masque);
        }
    }

    private void modifierRessource(int u, int l, int p, Grille.Position h, int campus, int sens, long masque) {
        boolean groupe = u < d.groupes;
        occupation.modifier(u, p, masque, groupe ? Score.GROUPE : Score.ENSEIGNANT, sens, score);
        int jour = 6 * u + h.jour(), base = jour * segments;
        int limite = groupe ? d.limiteGroupe : d.limiteEnseignant;
        int ancienMax = maxima[jour], maximum = ancienMax;
        boolean recalculer = false;
        for (long m = masque; m != 0; m &= m - 1) {
            int segment = Long.numberOfTrailingZeros(m);
            int i = base + segment;
            Journee j = journees[i];
            if (j == null) journees[i] = j = new Journee(d, groupe);
            int avant = Score.plafond(j.minutes, limite);
            j.minutes += h.duree() * sens;
            int apres = Score.plafond(j.minutes, limite);
            maximum = Math.max(maximum, apres);
            recalculer |= apres < avant && avant == ancienMax;
            int poids = calendrier.poids[segment];
            if (groupe) j.changerGroupe(d.grille, p, campus, sens, score, poids);
            if (campus >= 0 && j.agenda != null) modifierAgenda(j.agenda, u, l, p, groupe, sens, poids);
        }
        if (recalculer) {
            maximum = 0;
            for (int i = base; i < base + segments; i++) {
                if (journees[i] != null) maximum = Math.max(maximum, Score.plafond(journees[i].minutes, limite));
            }
        }
        maxima[jour] = maximum;
        score[Score.MINUTES] += maximum - ancienMax;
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
            if (avant == 0 || apres == 0) score[Score.TRAJET] += sens;
        }
        if (groupe && pause <= 30 && s != t && d.lecons[a].typeSalle < 0 && d.lecons[b].typeSalle < 0) {
            score[Score.CHANGEMENT] += (long)sens * poids;
        }
    }

    long trous(int l, int u, int jour) {
        int base = (6 * u + jour) * segments;
        long total = 0;
        for (long m = d.lecons[l].presence(u, jour); m != 0; m &= m - 1) {
            int segment = Long.numberOfTrailingZeros(m);
            total += (long)journees[base + segment].trous(d.grille.rangs) * calendrier.poids[segment];
        }
        return total;
    }
}
