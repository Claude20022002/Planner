// Construit les déplacements, échanges, chaînes de Kempe et couplages.
package ma.hestim.solver.noyau;
import java.util.Arrays;
import java.util.SplittableRandom;

final class Voisinages {
    private final Etat etat;
    private final Donnees d;
    private final SplittableRandom hasard;
    private final int[] mobiles, marques;
    private final long[] masqueMobiles;
    private final Fenetre fenetre;
    private final Guide guide;
    private final boolean fermerKempe;
    private int estampille, c1, c2;
    long refusGeles;
    final Coup coup;

    Voisinages(Etat etat, SplittableRandom hasard, Strategie strategie, Fenetre fenetre) {
        this.etat = etat;
        d = etat.d;
        this.hasard = hasard;
        coup = new Coup(etat);
        this.fenetre = fenetre;
        mobiles = (fenetre == null ? new Fenetre(d, null) : fenetre).mobiles;
        marques = new int[d.lecons.length];
        masqueMobiles = new long[d.mots];
        for (int l : mobiles) masqueMobiles[l >>> 6] |= 1L << l;
        guide = strategie == Strategie.GUIDE ? new Guide(etat) : null;
        fermerKempe = strategie == Strategie.KEMPE;
    }

    int proposer() {
        coup.taille = 0;
        if (mobiles.length == 0) return 0;
        int l = choisir();
        int type = hasard.nextInt(100);
        if (type < 45) deplacer(l, false);
        else if (type < 72) deplacer(l, true);
        else if (type < 94) echanger(l);
        else if (type < 98) kempe(l);
        else reaffecter(l);
        return coup.taille == 0 ? 0 : type < 94 ? 1 : type < 98 ? 3 : 2;
    }

    boolean toucheGelee() {
        for (int i = 0; i < coup.taille; i++) {
            if (refuserGelee(coup.lecons[i])) return true;
        }
        return false;
    }

    private boolean refuserGelee(int lecon) {
        if (fenetre == null || fenetre.libre(lecon)) return false;
        refusGeles++;
        return true;
    }

    private int choisir() {
        int a = mobile();
        if (guide != null) {
            if (hasard.nextBoolean()) return a;
            long poids = guide.lecon(a);
            for (int i = 0; i < 3; i++) {
                int b = mobile();
                long candidat = guide.lecon(b);
                if (candidat > poids) {
                    a = b;
                    poids = candidat;
                }
            }
            return a;
        }
        if (hasard.nextInt(4) != 0) return a;
        int b = mobile(), c = mobile();
        if (penalite(b) > penalite(a)) a = b;
        return penalite(c) > penalite(a) ? c : a;
    }

    private long penalite(int l) {
        Donnees.Lecon lecon = d.lecons[l];
        int c = etat.creneau[l], s = etat.salle[l];
        long prix = (long)lecon.voeux[1][c] * d.poids[4] - (long)lecon.voeux[2][c] * d.poids[5];
        int jour = d.grille.creneaux[c].jour();
        for (int g : lecon.ressources) {
            if (g >= d.groupes) break;
            long trous = etat.calendrier == null ? etat.journee(g, jour).trous(d.grille.rangs)
                    : etat.calendrier.trous(l, g, jour);
            prix += trous * d.poids[3];
        }
        if (s < 0) return prix;
        Donnees.Salle piece = d.salles[s];
        return prix + piece.surplus(lecon.effectif) + Math.max(0, piece.capacite() - lecon.effectif) / 10L * d.poids[7];
    }

    private int mobile() {
        return mobiles[hasard.nextInt(mobiles.length)];
    }

    private void deplacer(int l, boolean memeCreneau) {
        Donnees.Lecon lecon = d.lecons[l];
        int c = memeCreneau ? etat.creneau[l] : choisirC(l);
        int s = !memeCreneau && hasard.nextBoolean() ? etat.salle[l] : choisirS(lecon);
        if (etat.creneau[l] != c || etat.salle[l] != s) coup.ajouter(l, c, s);
    }

    private int choisirC(int l) {
        int[] choix = d.lecons[l].choixC;
        int c = choix[hasard.nextInt(choix.length)];
        if (guide == null || hasard.nextBoolean()) return c;
        long prix = guide.creneau(l, c);
        for (int i = 0; i < 2; i++) {
            int b = choix[hasard.nextInt(choix.length)];
            long candidat = guide.creneau(l, b);
            if (candidat < prix) {
                c = b;
                prix = candidat;
            }
        }
        return c;
    }

    private int choisirS(Donnees.Lecon l) {
        return l.choixS[hasard.nextInt(l.choixS.length)];
    }

    private void echanger(int a) {
        int b = mobile();
        if (a == b) return;
        int ca = etat.creneau[a], cb = etat.creneau[b];
        if (!accepte(a, cb) || !accepte(b, ca)) return;
        int sa = etat.salle[a], sb = etat.salle[b];
        if (ca == cb && sa == sb) return;
        if (d.lecons[a].accepteSalle(sb) && d.lecons[b].accepteSalle(sa) && hasard.nextBoolean()) {
            coup.ajouter(a, cb, sb);
            coup.ajouter(b, ca, sa);
        } else if (ca != cb) {
            coup.ajouter(a, cb, sa);
            coup.ajouter(b, ca, sb);
        }
    }

    private boolean accepte(int l, int c) {
        return Arrays.binarySearch(d.lecons[l].choixC, c) >= 0;
    }

    private void kempe(int l) {
        c1 = etat.creneau[l];
        c2 = choisirC(l);
        if (c1 == c2) return;
        estampille++;
        ajouterKempe(l, c2);
        if (fermerKempe) {
            suivreChevauchements();
            return;
        }
        for (int i = 0; i < coup.taille; i++) {
            if (!enchainer(coup.lecons[i], coup.creneaux[i])) {
                coup.taille = 0;
                return;
            }
        }
    }

    /** Ajoute les leçons posées au créneau c en conflit avec a, par indices croissants ; faux si l'une ne peut pas bouger. */
    private boolean enchainer(int a, int c) {
        int jour = d.grille.creneaux[c].jour(), autre = c == c2 ? c1 : c2, ligne = a * d.mots;
        for (int w = 0; w < d.mots; w++) {
            for (long bits = etat.auCreneau(c, w) & d.conflits[ligne + w]; bits != 0; bits &= bits - 1) {
                int b = w << 6 | Long.numberOfTrailingZeros(bits);
                if (marques[b] == estampille || d.calendrier != null && !d.conflit(a, b, jour)) continue;
                if (d.lecons[b].fixe || refuserGelee(b) || !accepte(b, autre)) return false;
                ajouterKempe(b, autre);
            }
        }
        return true;
    }

    private void suivreChevauchements() {
        for (int i = 0; i < coup.taille; i++) {
            int a = coup.lecons[i], cible = coup.creneaux[i];
            int position = 2 * cible + d.lecons[a].longueur;
            for (int b = 0; b < d.lecons.length; b++) {
                if (marques[b] == estampille || !d.conflit(a, b, d.grille.creneaux[cible].jour())
                        || !d.grille.chevauche[position][etat.position[b]]) continue;
                int autre = d.lecons[b].fixe || refuserGelee(b) ? -1 : transposer(b, cible, etat.creneau[a]);
                if (autre < 0) {
                    coup.taille = 0;
                    return;
                }
                ajouterKempe(b, autre);
            }
        }
    }

    private int transposer(int l, int source, int destination) {
        int c = etat.creneau[l];
        if (c == source && accepte(l, destination)) return destination;
        Grille.Creneau actuel = d.grille.creneaux[c];
        Grille.Creneau origine = d.grille.creneaux[source], arrivee = d.grille.creneaux[destination];
        // Reporter le décalage horaire sur la grille du bloqueur, dans l'autre fenêtre.
        int debut = arrivee.debut() + actuel.debut() - origine.debut();
        for (int candidat : d.lecons[l].choixC) {
            Grille.Creneau horaire = d.grille.creneaux[candidat];
            if (horaire.jour() == arrivee.jour() && horaire.debut() == debut
                    && horaire.regime() == actuel.regime()) return candidat;
        }
        return -1;
    }

    private void ajouterKempe(int l, int c) {
        marques[l] = estampille;
        coup.ajouter(l, c, etat.salle[l]);
    }

    private void reaffecter(int l) {
        int c = etat.creneau[l];  // Le recuit ne part que d'un placement complet : c >= 0.
        for (int w = 0; w < d.mots; w++) {
            for (long bits = etat.auCreneau(c, w) & masqueMobiles[w]; bits != 0; bits &= bits - 1) {
                int autre = w << 6 | Long.numberOfTrailingZeros(bits);
                coup.ajouter(autre, c, etat.salle[autre]);
            }
        }
    }
}
