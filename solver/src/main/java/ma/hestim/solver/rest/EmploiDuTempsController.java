// API interne du solveur : valide le problème et délègue au moteur configuré.
package ma.hestim.solver.rest;

import java.time.Duration;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import ma.hestim.solver.ConfigurationSolveur;
import ma.hestim.solver.domain.EmploiDuTemps;
import ma.hestim.solver.moteur.Moteur;
import ma.hestim.solver.moteur.MoteurNoyau;
import ma.hestim.solver.moteur.MoteurTimefold;

@RestController
public class EmploiDuTempsController {
    private static final int DUREE_MAX_SECONDES = 600;
    private static final Duration CONSERVATION = Duration.ofHours(1);
    private static final String INCONNU = "Calcul inconnu ou expiré";

    private record Travail(Moteur.Calcul calcul, Instant debut) {}

    private final int calculsSimultanesMax;
    private final String nomMoteur;
    private final Moteur moteur;
    private final Map<String, Travail> travaux = new ConcurrentHashMap<>();

    public EmploiDuTempsController(MoteurTimefold timefold, MoteurNoyau noyau,
            @Value("${solver.moteur:timefold}") String nomMoteur,
            @Value("${solver.calculs-simultanes-max:2}") int calculsSimultanesMax) {
        this.calculsSimultanesMax = calculsSimultanesMax;
        this.nomMoteur = nomMoteur;
        moteur = switch (nomMoteur) {
            case Moteur.TIMEFOLD -> timefold;
            case Moteur.NOYAU -> noyau;
            default -> throw new IllegalArgumentException("SOLVER_MOTEUR inconnu : « " + nomMoteur
                    + " ». Valeurs autorisées : timefold, noyau.");
        };
    }

    @GetMapping("/health")
    public Map<String, String> sante() {
        return Map.of("status", "UP");
    }

    @PostMapping("/timetables")
    public ResponseEntity<Map<String, Object>> lancer(@RequestBody EmploiDuTemps probleme) {
        String refus = ProblemeRecu.verifier(probleme);
        if (refus != null) return erreur(HttpStatus.BAD_REQUEST, refus);
        return admettre(probleme);
    }

    private synchronized ResponseEntity<Map<String, Object>> admettre(EmploiDuTemps probleme) {
        Instant debut = Instant.now();
        Instant limite = debut.minus(CONSERVATION);
        travaux.entrySet().removeIf(e -> e.getValue().debut().isBefore(limite) && !e.getValue().calcul().actif());
        long actifs = travaux.values().stream().filter(t -> t.calcul().actif()).count();
        if (actifs >= calculsSimultanesMax) {
            return erreur(HttpStatus.TOO_MANY_REQUESTS, "Trop de calculs en cours : réessayez dans quelques minutes");
        }
        int defaut = (int) ConfigurationSolveur.DUREE_PAR_DEFAUT.toSeconds();
        int duree = probleme.getDureeSecondes() == null ? defaut
                : Math.min(DUREE_MAX_SECONDES, Math.max(5, probleme.getDureeSecondes()));
        String id = UUID.randomUUID().toString();
        travaux.put(id, new Travail(moteur.lancer(id, probleme, Moteur.Duree.de(duree)), debut));
        return ResponseEntity.status(HttpStatus.ACCEPTED).body(Map.of("id", id, "dureeSecondes", duree));
    }

    @GetMapping("/timetables/{id}")
    public ResponseEntity<Map<String, Object>> etat(@PathVariable("id") String id) {
        Travail travail = travaux.get(id);
        if (travail == null) return erreur(HttpStatus.NOT_FOUND, INCONNU);
        var etat = travail.calcul().etat();
        Map<String, Object> reponse = new LinkedHashMap<>();
        reponse.put("id", id);
        reponse.put("statut", etat.statut());
        reponse.put("secondes", Duration.between(travail.debut(), Instant.now()).toSeconds());
        reponse.putAll(etat.donnees());
        Map<String, String> choix = new LinkedHashMap<>();
        choix.put("demande", nomMoteur);
        choix.put("utilise", etat.utilise());
        if (etat.raisonRelais() != null) choix.put("raisonRelais", etat.raisonRelais());
        reponse.put("moteur", choix);
        return ResponseEntity.ok(reponse);
    }

    @DeleteMapping("/timetables/{id}")
    public ResponseEntity<Map<String, Object>> arreter(@PathVariable("id") String id) {
        Travail travail = travaux.get(id);
        if (travail == null) return erreur(HttpStatus.NOT_FOUND, INCONNU);
        travail.calcul().arreter();
        return ResponseEntity.ok(Map.of("id", id, "statut", "ARRET_DEMANDE"));
    }

    private static ResponseEntity<Map<String, Object>> erreur(HttpStatus statut, String message) {
        return ResponseEntity.status(statut).body(Map.of("erreur", message));
    }
}
