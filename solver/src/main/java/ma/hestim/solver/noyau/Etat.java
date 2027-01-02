// Applique et annule un placement en mettant à jour les seuls compteurs touchés.
package ma.hestim.solver.noyau;
import java.util.Arrays;

final class Etat {
    final Donnees d;
    final int[] creneau, salle, position, occupation;
    private final long[] occupants;  // Leçons posées par position, en bits : d.mots mots par position.
    final Journee[] journees;
    final DeltaDeclare declare;
    final EtatCalendrier calendrier;
    final Etat epinglees;  // Miroir des placements fixes pour les occurrences stables.
    final long[] score = new long[Score.NOMBRE];
    long minutesHeritees, trajetsHerites;
    private final int[] enseignements;
    private final int largeur;
    private long[] poidsGuide;

    Etat(Donnees donnees) {
        this(donnees, donnees.aDesEpinglees);
    }

    private Etat(Donnees donnees, boolean suivreEpinglees) {
        d = donnees;
        int n = d.lecons.length;
        creneau = new int[n];
        salle = new int[n];
        position = new int[n];
        Arrays.fill(creneau, -1);
        Arrays.fill(salle, -1);
        Arrays.fill(position, -1);
        score[Score.ABSENTE] = n;
        for (Donnees.Lecon l : d.lecons) if (l.fixe) score[Score.REFERENCE]++;
        largeur = d.grille.positions.length;
        occupants = new long[largeur * d.mots];
        calendrier = d.calendrier == null ? null : new EtatCalendrier(this);
        occupation = calendrier == null ? new int[(d.ressources + d.salles.length) * largeur] : null;
        journees = calendrier == null ? new Journee[d.ressources * 6] : null;
        enseignements = calendrier == null ? new int[d.enseignements * 6] : null;
        epinglees = suivreEpinglees ? new Etat(donnees, false) : null;
        declare = new DeltaDeclare(this);
    }

    void poser(int l, int c, int s) {
        if (creneau[l] >= 0) throw new IllegalStateException("Leçon déjà placée.");
        creneau[l] = c;
        salle[l] = s;
        position[l] = 2 * c + d.lecons[l].longueur;
        occupants[position[l] * d.mots + (l >>> 6)] |= 1L << l;
        if (poidsGuide != null) poidsGuide[l] = prixUnitaire(l, c, s);
        if (epinglees != null && d.lecons[l].fixe) epinglees.poser(l, c, s);
        modifier(l, 1);
    }

    void retirer(int l) {
        if (creneau[l] < 0) throw new IllegalStateException("Leçon déjà retirée.");
        if (epinglees != null && d.lecons[l].fixe) epinglees.retirer(l);
        modifier(l, -1);
        if (poidsGuide != null) poidsGuide[l] = 0;
        occupants[position[l] * d.mots + (l >>> 6)] &= ~(1L << l);
        creneau[l] = salle[l] = position[l] = -1;
    }

    /** Mot {@code w} des leçons posées au créneau {@code c}, en séance simple ou double ; bit {@code l % 64} pour la leçon {@code l}. */
    long auCreneau(int c, int w) {
        int simple = 2 * c * d.mots + w;
        return occupants[simple] | occupants[simple + d.mots];
    }

    Journee journee(int u, int jour) {
        return journees[6 * u + jour];
    }

    private void modifier(int l, int sens) {
        Donnees.Lecon lecon = d.lecons[l];
        int p = position[l], c = creneau[l], s = salle[l];
        Grille.Position h = d.grille.positions[p];
        score[Score.ABSENTE] -= sens;
        if (lecon.fixe && c == lecon.fixeC && s == lecon.fixeS) score[Score.REFERENCE] -= sens;
        modifierUnitaire(lecon, c, s, sens);
        if (calendrier != null) {
            calendrier.modifier(l, p, s, sens);
            return;
        }
        if (s >= 0) modifierOccupation(d.ressources + s, p, Score.SALLE, sens);
        int index = lecon.enseignement * 6 + h.jour();
        int nombre = enseignements[index];
        enseignements[index] += sens;
        score[Score.JOUR] += sens > 0 ? nombre : -enseignements[index];
        for (int autre : lecon.ordreCm) {
            int q = position[autre];
            if (q < 0) continue;
            int ordre = d.grille.temps[p] - d.grille.temps[q];
            if (lecon.cm ? ordre > 0 : ordre < 0) score[Score.CM] += sens;
        }
        int campus = s < 0 || lecon.distance ? -1 : d.salles[s].campus();
        for (int u : lecon.ressources) modifierRessource(l, p, u, campus, sens);
        if (d.declarations.paquets.length > 0 || d.declarations.plages.length > 0) declare.modifier(l, sens);
    }

    private void modifierUnitaire(Donnees.Lecon l, int c, int s, int sens) {
        Grille.Creneau h = d.grille.creneaux[c];
        if (l.regime >= 0 && l.regime != h.regime()) score[Score.REGIME] += sens;
        if (l.longueur == 1 && h.suivant() < 0) score[Score.DOUBLE] += sens;
        score[Score.INDISPONIBLE] += (long)sens * l.voeux[0][c];
        score[Score.EVITER] += (long)sens * l.voeux[1][c];
        score[Score.PREFERE] += (long)sens * l.voeux[2][c];
        if (s < 0) {
            if (!l.distance) score[Score.PRESENTIEL] += sens;
            return;
        }
        int ecart = d.salles[s].capacite() - l.effectif;
        int manque = l.effectif - d.salles[s].limite();
        if (manque > 0) score[Score.CAPACITE] += (long)sens * (1 + manque / 10);
        int poids = l.presence == null ? 1 : l.presence.poidsJours[h.jour()];
        if (ecart < 0) score[Score.SURPLUS] += sens * poids * d.salles[s].surplus(l.effectif);
        score[Score.TYPE] += sens * (l.defautsSalle[s] & 1);
        score[Score.EQUIPEMENT] += sens * (l.defautsSalle[s] >>> 1);
        if (l.distance) score[Score.DISTANCE] += sens * poids;
        score[Score.TAILLE] += (long)sens * poids * Math.max(0, (ecart - 1) / 10);
    }

    void activerGuidage() {
        poidsGuide = new long[d.lecons.length];
        for (int l = 0; l < poidsGuide.length; l++) {
            if (creneau[l] >= 0) poidsGuide[l] = prixUnitaire(l, creneau[l], salle[l]);
        }
    }

    long prixHoraire(int l, int c) {
        Donnees.Lecon lecon = d.lecons[l];
        return (long)lecon.voeux[1][c] * d.poids[4] - (long)lecon.voeux[2][c] * d.poids[5];
    }

    private long prixUnitaire(int l, int c, int s) {
        long prix = prixHoraire(l, c) + (long)d.lecons[l].meilleurSouhait * d.poids[5];
        if (s < 0) return prix;
        if (d.lecons[l].distance) prix += d.poids[6];
        Donnees.Salle piece = d.salles[s];
        return prix + piece.surplus(d.lecons[l].effectif)
                + Math.max(0, (piece.capacite() - d.lecons[l].effectif - 1) / 10) * (long)d.poids[7];
    }

    long poidsGuide(int l) {
        Grille.Position h = d.grille.positions[position[l]];
        return poidsGuide[l] + (seances(l, h.jour()) - 1L) * d.poids[1];
    }

    int seances(int l, int jour) {
        return enseignements[6 * d.lecons[l].enseignement + jour];
    }

    int collisions(int u, int p) {
        int base = u * largeur;
        int total = 0;
        for (int q : d.grille.chevauchements[p]) total += occupation[base + q];
        return total;
    }

    int collisions(int l, int u, int p) {
        if (calendrier == null) return collisions(u, p);
        int jour = d.grille.positions[p].jour();
        long masque = d.lecons[l].presence(u, jour);
        return calendrier.occupation.collisions(u, p, masque);
    }

    private void modifierOccupation(int u, int p, int code, int sens) {
        int i = u * largeur + p;
        if (sens < 0) occupation[i]--;
        score[code] += (long)sens * collisions(u, p);
        if (sens > 0) occupation[i]++;
    }

    private void modifierRessource(int l, int p, int u, int campus, int sens) {
        boolean groupe = u < d.groupes;
        modifierOccupation(u, p, groupe ? Score.GROUPE : Score.ENSEIGNANT, sens);
        Grille.Position h = d.grille.positions[p];
        int index = u * 6 + h.jour();
        Journee j = journees[index];
        if (j == null) journees[index] = j = new Journee(d, groupe);
        int limite = groupe ? d.limiteGroupe : d.limiteEnseignant;
        int ancien = Score.plafond(j.minutes, limite);
        j.minutes += h.duree() * sens;
        int apres = Score.plafond(j.minutes, limite);
        score[Score.MINUTES] += apres - ancien;
        if (epinglees != null) {
            if (j.libres == 0) minutesHeritees -= ancien;
            if (!d.lecons[l].fixe) j.libres += sens;
            if (j.libres == 0) minutesHeritees += apres;
        }
        if (groupe) j.changerGroupe(d.grille, p, campus, sens, score);
        if (campus >= 0 && j.agenda != null) modifierAgenda(j.agenda, l, p, groupe, sens);
    }

    private void modifierAgenda(Agenda agenda, int l, int p, boolean groupe, int sens) {
        int n = d.lecons.length;
        int cle = d.grille.ordre[p] * n + l;
        int index = agenda.chercher(cle);
        if (sens > 0) index = -index - 1;
        int gauche = agenda.avant(index), droite = agenda.apres(index + (sens < 0 ? 1 : 0));
        modifierLien(gauche, droite, groupe, -sens);
        modifierLien(gauche, cle, groupe, sens);
        modifierLien(cle, droite, groupe, sens);
        if (sens > 0) agenda.ajouter(cle, index);
        else agenda.retirer(index);
    }

    private void modifierLien(int gauche, int droite, boolean groupe, int sens) {
        if (gauche < 0 || droite < 0) return;
        int n = d.lecons.length;
        int a = gauche % n, b = droite % n;
        int pause = d.grille.positions[position[b]].debut() - d.grille.positions[position[a]].fin();
        if (pause < 0) return;
        int s = salle[a], t = salle[b];
        if (pause < d.trajets[d.salles[s].campus()][d.salles[t].campus()]) {
            score[Score.TRAJET] += sens;
            if (epinglees != null && d.lecons[a].fixe && d.lecons[b].fixe) trajetsHerites += sens;
        }
        if (groupe && pause <= 30 && s != t && d.lecons[a].typeSalle < 0 && d.lecons[b].typeSalle < 0) {
            score[Score.CHANGEMENT] += sens;
        }
    }

    long dur() {
        long total = Score.dur(score);
        if (epinglees == null) return total;
        long herite = minutesHeritees + trajetsHerites + declare.correctionPlafonds + declare.correctionSimultanes;
        for (int k = Score.SALLE; k < Score.MINUTES; k++) herite += epinglees.score[k];
        for (int k = Score.DECLARE; k < Score.DECLARE + 4; k++) herite += epinglees.score[k];
        return total - herite;
    }

    long herite(int code) {
        if (epinglees == null || code < Score.SALLE) return 0;
        if (code == Score.MINUTES) return minutesHeritees;
        if (code == Score.TRAJET) return trajetsHerites;
        if (code == Score.DECLARE + 1) return epinglees.score[code] + declare.correctionPlafonds;
        if (code == Score.DECLARE + 3) return epinglees.score[code] + declare.correctionSimultanes;
        return epinglees.score[code];
    }

    long durConstruction() {
        return dur() + declare.correctionConstruction;
    }

    long moyen() {
        return Score.moyen(score);
    }

    long cout() {
        return Score.cout(d, score);
    }
}
