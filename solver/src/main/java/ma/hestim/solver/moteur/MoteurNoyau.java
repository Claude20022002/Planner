// Lance le noyau (une recherche, ou plusieurs quand il est seul), contrôle ses résultats et relaie au besoin vers Timefold.
package ma.hestim.solver.moteur;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicInteger;

import jakarta.annotation.PreDestroy;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import ai.timefold.solver.core.api.score.buildin.hardmediumsoft.HardMediumSoftScore;
import ai.timefold.solver.core.api.solver.SolutionManager;
import ma.hestim.solver.domain.EmploiDuTemps;
import ma.hestim.solver.noyau.Calcul.Affectations;
import ma.hestim.solver.noyau.Calcul.Resultat;

@Component
public class MoteurNoyau implements Moteur {
    private static final Logger JOURNAL = LoggerFactory.getLogger(MoteurNoyau.class);
    private static final Map<String, Object> VIDE = Map.of("lecons", List.of(), "depassements", List.of());

    private final SolutionManager<EmploiDuTemps, HardMediumSoftScore> solutions;
    private final MoteurTimefold timefold;
    private final ExecutorService fils;
    private final int recherches;
    private final boolean lns;
    private final AtomicInteger actifs = new AtomicInteger();

    public MoteurNoyau(SolutionManager<EmploiDuTemps, HardMediumSoftScore> solutions, MoteurTimefold timefold,
            int maximum) {
        this(solutions, timefold, maximum, 1);
    }

    public MoteurNoyau(SolutionManager<EmploiDuTemps, HardMediumSoftScore> solutions, MoteurTimefold timefold,
            int maximum, int recherches) {
        this(solutions, timefold, maximum, recherches, "non");
    }

    /** {@code recherches} : graines lancées en parallèle par un calcul seul (P1) ; 1 dès qu'un autre calcul tourne.
     *  {@code lns} : « oui » alterne le recuit et la LNS par fenêtres (P3), hors calendrier ; « non » par défaut. */
    @Autowired
    public MoteurNoyau(SolutionManager<EmploiDuTemps, HardMediumSoftScore> solutions, MoteurTimefold timefold,
            @Value("${solver.calculs-simultanes-max:2}") int maximum,
            @Value("${solver.noyau.recherches:1}") int recherches,
            @Value("${solver.noyau.lns:non}") String lns) {
        if (recherches < 1) throw new IllegalArgumentException("SOLVER_RECHERCHES doit valoir au moins 1.");
        this.solutions = solutions;
        this.timefold = timefold;
        this.recherches = recherches;
        this.lns = lireLns(lns);
        fils = Executors.newFixedThreadPool(maximum, Thread.ofPlatform().name("solveur-noyau-", 1).factory());
    }

    /** « oui » ou « non », casse et espaces ignorés ; toute autre valeur arrête le démarrage. */
    static boolean lireLns(String valeur) {
        String texte = valeur == null ? "" : valeur.strip().toLowerCase(java.util.Locale.ROOT);
        if (texte.equals("oui")) return true;
        if (texte.equals("non")) return false;
        throw new IllegalArgumentException("SOLVER_LNS doit valoir « oui » ou « non » (reçu : « " + valeur + " »).");
    }

    boolean lns() {
        return lns;
    }

    /** Recherches d'un calcul qui démarre alors que {@code simultanes} calculs du noyau tournent, lui compris. */
    int recherchesPour(int simultanes) {
        return simultanes > 1 ? 1 : recherches;
    }

    @Override
    public Calcul lancer(String id, EmploiDuTemps probleme, Duree duree) {
        Travail travail = new Travail();
        fils.execute(() -> calculer(id, probleme, duree, travail));
        return travail;
    }

    private void calculer(String id, EmploiDuTemps probleme, Duree duree, Travail travail) {
        long debut = System.nanoTime();
        int nombre = recherchesPour(actifs.incrementAndGet());
        JOURNAL.info("Calcul noyau {} : {} recherche(s), LNS : {}", id, nombre, lns ? "oui" : "non");
        try {
            var traduction = Traduction.traduire(probleme);
            var donnees = traduction.donnees();
            travail.controle = new ControleNoyau(solutions, probleme, traduction);
            Resultat temoin = ma.hestim.solver.noyau.Calcul.lancer(donnees, duree.totale().toSeconds(),
                    duree.sansProgres().toSeconds(), debut, travail::interrompu, p -> travail.progres = p, nombre, lns);
            travail.conclure(temoin);
        } catch (IOException | RuntimeException erreur) {
            JOURNAL.warn("Calcul noyau {} refusé ou en échec", id, erreur);
            travail.relancer(id, probleme, duree, erreur);
        } finally {
            actifs.decrementAndGet();
        }
    }

    @PreDestroy
    void fermer() {
        fils.shutdownNow();
    }

    private final class Travail implements Calcul {
        private volatile boolean annule;
        private volatile RuntimeException echecControle;
        private volatile Affectations progres;
        private ControleNoyau controle;
        private Affectations dernierProgresLu;
        private Map<String, Object> dernierBilan;
        private volatile Etat termine;
        private volatile Calcul relais;
        private String raison;

        boolean interrompu() {
            return annule || echecControle != null || Thread.currentThread().isInterrupted();
        }

        synchronized void conclure(Resultat temoin) {
            if (echecControle != null) throw echecControle;
            Map<String, Object> bilan = controle.verifier(temoin.affectations(), temoin);
            if (!annule && controle.aucunPlacementNouveau()) {
                throw new IllegalStateException("Le noyau n’a placé aucune nouvelle leçon.");
            }
            controle.ajouterDiagnostic(bilan);
            termine = new Etat("NOT_SOLVING", bilan, NOYAU);
            libererControle();
        }

        synchronized void relancer(String id, EmploiDuTemps probleme, Duree duree, Exception erreur) {
            raison = erreur.getMessage() == null ? erreur.getClass().getSimpleName() : erreur.getMessage();
            if (controle != null) controle.restaurer();
            libererControle();
            if (!annule && !Thread.currentThread().isInterrupted()) {
                try {
                    relais = timefold.lancer(id, probleme, duree);
                    return;
                } catch (RuntimeException exception) {
                    JOURNAL.warn("Impossible de lancer le relais Timefold pour {}", id, exception);
                    termine = new Etat("ECHEC", Map.of("erreur", "Impossible de lancer le relais Timefold.",
                            "lecons", List.of(), "depassements", List.of()), NOYAU, raison);
                    return;
                }
            }
            termine = new Etat("ECHEC", Map.of("erreur", raison, "lecons", List.of(), "depassements", List.of()), NOYAU);
        }

        private void libererControle() {
            controle = null;
            progres = null;
            dernierProgresLu = null;
            dernierBilan = null;
        }

        @Override
        public synchronized Etat etat() {
            if (relais != null) {
                Etat etat = relais.etat();
                return new Etat(etat.statut(), etat.donnees(), etat.utilise(), raison);
            }
            if (termine != null) return termine;
            Affectations courant = progres;
            if (courant == null || echecControle != null) return new Etat("SOLVING_ACTIVE", VIDE, NOYAU);
            if (dernierProgresLu != courant) {
                try {
                    dernierBilan = controle.verifier(courant, null);
                    dernierProgresLu = courant;
                } catch (RuntimeException erreur) {
                    echecControle = erreur;
                    return new Etat("SOLVING_ACTIVE", VIDE, NOYAU);
                }
            }
            return new Etat("SOLVING_ACTIVE", dernierBilan, NOYAU);
        }

        @Override
        public boolean actif() {
            Calcul delegation = relais;
            return delegation == null ? termine == null : delegation.actif();
        }

        @Override
        public void arreter() {
            annule = true;
            Calcul actif;
            synchronized (this) {
                actif = relais;
            }
            if (actif != null) actif.arreter();
        }
    }
}
