// Partage le budget, les compteurs de recherche et les instantanés des améliorations.
package ma.hestim.solver.noyau;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.SplittableRandom;
import java.util.function.BooleanSupplier;
import java.util.function.Consumer;

final class Execution {
    record Point(double temps, long cout) {}

    private static final long INTERVALLE_ARRET_NS = 50_000_000L;

    final Etat etat;
    final SplittableRandom hasard;
    final List<Point> trajectoire = new ArrayList<>();
    final boolean statistiques;
    private final Controle controle;
    private final long intervalle, maximum, echeance, depart, delaiSansProgres;
    private final Path fichierArret;
    private final BooleanSupplier arretMemoire;
    private final Consumer<Execution> surProgres;
    private long dernierProgres, derniereLectureArret;
    private boolean arretParFichier;
    long coups, evaluations, coupsRecuit, acceptations, moyen = Long.MAX_VALUE, cout = Long.MAX_VALUE;
    int restantes;
    boolean partiel;
    int[] meilleursC, meilleuresS;

    Execution(Etat etat, long graine, long maximum, long intervalle, double secondes, long lancement, boolean statistiques) {
        this(etat, graine, maximum, intervalle, secondes, lancement, statistiques, null, Double.POSITIVE_INFINITY);
    }

    Execution(Etat etat, long graine, long maximum, long intervalle, double secondes, long lancement,
              boolean statistiques, Path fichierArret, double secondesSansProgres) {
        this(etat, graine, maximum, intervalle, secondes, lancement, statistiques, fichierArret,
                secondesSansProgres, null, null);
    }

    Execution(Etat etat, long graine, long maximum, long intervalle, double secondes, long lancement,
              boolean statistiques, Path fichierArret, double secondesSansProgres,
              BooleanSupplier arretMemoire, Consumer<Execution> surProgres) {
        this.etat = etat;
        this.statistiques = statistiques;
        hasard = new SplittableRandom(graine);
        controle = intervalle > 0 ? new Controle(etat.d) : null;
        this.maximum = maximum;
        this.intervalle = intervalle;
        depart = System.nanoTime();
        dernierProgres = depart;
        derniereLectureArret = depart - INTERVALLE_ARRET_NS;
        this.fichierArret = fichierArret;
        this.arretMemoire = arretMemoire;
        this.surProgres = surProgres;
        delaiSansProgres = (long)(secondesSansProgres * 1e9);
        echeance = Double.isFinite(secondes) ? lancement + (long)(secondes * 1e9) : Long.MAX_VALUE;
    }

    boolean continuer() {
        if (coups >= maximum || arretMemoire != null && arretMemoire.getAsBoolean()) return false;
        long maintenant = System.nanoTime();
        if (maintenant >= echeance || sansProgres(maintenant)) return false;
        if (fichierArret == null) return true;
        if (maintenant - derniereLectureArret >= INTERVALLE_ARRET_NS) lireFichierArret(maintenant);
        return !arretParFichier;
    }

    boolean suitProgres() {
        return delaiSansProgres != Long.MAX_VALUE;
    }

    void noterProgres() {
        if (suitProgres()) dernierProgres = System.nanoTime();
        if (surProgres != null) surProgres.accept(this);
    }

    boolean arretDemande() {
        if (arretMemoire != null && arretMemoire.getAsBoolean()) return true;
        if (fichierArret == null && !suitProgres()) return false;
        long maintenant = System.nanoTime();
        return fichierArret != null && lireFichierArret(maintenant) || sansProgres(maintenant);
    }

    private boolean sansProgres(long maintenant) {
        return suitProgres() && maintenant - dernierProgres >= delaiSansProgres;
    }

    private boolean lireFichierArret(long maintenant) {
        derniereLectureArret = maintenant;
        arretParFichier = Files.exists(fichierArret);
        return arretParFichier;
    }

    boolean dernieresSecondes(int secondes) {
        return echeance != Long.MAX_VALUE && echeance - System.nanoTime() <= secondes * 1_000_000_000L;
    }

    void avancer() {
        coups++;
        if (controle != null && coups % intervalle == 0) controle.verifier(etat, coups);
    }

    void conserver() {
        long niveau = etat.moyen(), candidat = etat.cout();
        if (niveau > moyen || niveau == moyen && candidat >= cout) return;
        moyen = niveau;
        cout = candidat;
        meilleursC = etat.creneau.clone();
        meilleuresS = etat.salle.clone();
        trajectoire.add(new Point(temps(), cout));
        noterProgres();
    }

    /** Remplace le meilleur témoin sans condition de coût (passe finale de la marge). */
    void remplacer() {
        moyen = etat.moyen();
        cout = etat.cout();
        meilleursC = etat.creneau.clone();
        meilleuresS = etat.salle.clone();
        trajectoire.add(new Point(temps(), cout));
    }

    void rendrePartiel(MeilleurPartiel partiels) {
        if (partiels.creneaux == null) throw new IllegalStateException("Aucun partiel valide.");
        partiel = true;
        meilleursC = partiels.creneaux;
        meilleuresS = partiels.salles;
        cout = partiels.cout;
        restantes = 0;
        for (int c : meilleursC) if (c < 0) restantes++;
    }

    double temps() {
        return (System.nanoTime() - depart) * 1e-9;
    }
}
