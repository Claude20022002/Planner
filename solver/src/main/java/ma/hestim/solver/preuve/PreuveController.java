package ma.hestim.solver.preuve;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.Semaphore;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import com.google.ortools.sat.CpSolverStatus;

import ma.hestim.solver.domain.EmploiDuTemps;
import ma.hestim.solver.rest.ProblemeRecu;

/**
 * POST /timetables/preuve (MOT-14, essai) : le problème est-il prouvé impossible, et pourquoi ?
 * Réponse synchrone, une à la fois. PAS_DE_PREUVE ne veut pas dire faisable.
 */
@RestController
public class PreuveController {

    private static final double PREUVE_SECONDES = 5;
    private static final double TOTAL_SECONDES = 10;

    private final Semaphore unSeul = new Semaphore(1);

    @PostMapping("/timetables/preuve")
    public ResponseEntity<Map<String, Object>> prouver(@RequestBody EmploiDuTemps probleme) {
        String refus = ProblemeRecu.verifier(probleme);
        if (refus != null) {
            return ResponseEntity.badRequest().body(Map.of("erreur", refus));
        }
        if (!unSeul.tryAcquire()) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).body(Map.of("erreur", "Une preuve est déjà en cours"));
        }
        try {
            return ResponseEntity.ok(calculer(probleme));
        } finally {
            unSeul.release();
        }
    }

    private static Map<String, Object> calculer(EmploiDuTemps probleme) {
        long debut = System.nanoTime();
        ProblemeRecu.relier(probleme);
        Relaxation relaxation = new Relaxation(probleme);
        Map<String, Object> reponse = new LinkedHashMap<>();
        if (!relaxation.immediates().isEmpty()) {
            reponse.put("verdict", "INFAISABLE");
            reponse.put("raisons", relaxation.immediates());
            reponse.put("minimal", true);
            reponse.put("secondes", secondes(debut));
            return reponse;
        }
        List<Raison> comptees = Comptages.chercher(relaxation);
        if (!comptees.isEmpty()) {
            reponse.put("verdict", "INFAISABLE");
            reponse.put("raisons", comptees.stream().map(Raison::texte).toList());
            reponse.put("minimal", true);
            reponse.put("secondes", secondes(debut));
            return reponse;
        }
        CpSolverStatus statut = relaxation.resoudre(relaxation.raisons(), PREUVE_SECONDES);
        reponse.put("secondesPreuve", secondes(debut));
        if (statut == CpSolverStatus.INFEASIBLE) {
            Explication explication = new Explication(relaxation, debut + (long) (TOTAL_SECONDES * 1e9));
            List<Raison> raisons = explication.chercher();
            reponse.put("verdict", "INFAISABLE");
            reponse.put("raisons", raisons.stream().map(Raison::texte).toList());
            reponse.put("minimal", !raisons.isEmpty() && explication.minimale());
            reponse.put("essais", explication.essais());
        } else {
            reponse.put("verdict", statut == CpSolverStatus.UNKNOWN ? "INDETERMINE" : "PAS_DE_PREUVE");
        }
        reponse.put("secondes", secondes(debut));
        return reponse;
    }

    private static double secondes(long debut) {
        return Math.round((System.nanoTime() - debut) * 1e-6) / 1000.0;
    }
}
