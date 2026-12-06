// Lance manuellement deux calculs de 5 000 leçons dans le même service, pour mesurer le processus.
package ma.hestim.solver.rest;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.util.List;

import org.springframework.boot.SpringApplication;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import com.jayway.jsonpath.JsonPath;

import ma.hestim.solver.SolverApplication;
import ma.hestim.solver.securite.JetonFiltre;

public final class EpreuveMemoireNoyau {
    private static final String JETON = ApiProblemeTest.JETON;

    private EpreuveMemoireNoyau() {}

    /** Le fichier doit contenir un problème produit par le générateur, avec une durée de 15 s. */
    public static void main(String[] args) throws Exception {
        String probleme = Files.readString(Path.of(args[0]));
        if (((List<?>) JsonPath.read(probleme, "$.lecons")).size() != 5_000) {
            throw new IllegalArgumentException("L'épreuve attend exactement 5 000 leçons.");
        }
        try (var contexte = SpringApplication.run(SolverApplication.class, "--server.port=0",
                "--server.address=127.0.0.1", "--solver.moteur=noyau", "--solver.jeton=" + JETON)) {
            var api = MockMvcBuilders.webAppContextSetup((WebApplicationContext) contexte)
                    .addFilters(contexte.getBean(JetonFiltre.class)).build();
            String premier = lancer(api, probleme);
            String second = lancer(api, probleme);
            verifierFin(api, premier, second);
        }
    }

    private static String lancer(MockMvc api, String probleme) throws Exception {
        var reponse = api.perform(post("/timetables").header("X-Solver-Token", JETON)
                .contentType(MediaType.APPLICATION_JSON).content(probleme)).andReturn().getResponse();
        if (reponse.getStatus() != 202) {
            throw new AssertionError("Calcul refusé : " + reponse.getStatus());
        }
        return JsonPath.read(reponse.getContentAsString(StandardCharsets.UTF_8), "$.id");
    }

    private static void verifierFin(MockMvc api, String premier, String second) throws Exception {
        long limite = System.nanoTime() + Duration.ofSeconds(60).toNanos();
        boolean premierFini = false;
        boolean secondFini = false;
        while (!premierFini || !secondFini) {
            if (System.nanoTime() > limite) throw new AssertionError("Échéance de l'épreuve mémoire.");
            if (!premierFini) premierFini = lire(api, premier);
            if (!secondFini) secondFini = lire(api, second);
            if (!premierFini || !secondFini) Thread.sleep(500);
        }
    }

    private static boolean lire(MockMvc api, String id) throws Exception {
        var reponse = api.perform(get("/timetables/" + id).header("X-Solver-Token", JETON)).andReturn().getResponse();
        if (reponse.getStatus() != 200) throw new AssertionError("Lecture refusée : " + reponse.getStatus());
        var champs = JsonPath.parse(reponse.getContentAsString(StandardCharsets.UTF_8));
        String statut = champs.read("$.statut");
        if (!"noyau".equals(champs.read("$.moteur.utilise")) || "ECHEC".equals(statut)) {
            throw new AssertionError("Calcul interrompu ou relayé : " + champs.read("$.moteur"));
        }
        if (!"NOT_SOLVING".equals(statut)) return false;
        if (!Integer.valueOf(0).equals(champs.read("$.dur"))) throw new AssertionError("Niveau dur non nul.");
        System.out.printf("FIN %s moteur=%s lecons=%d nonPlacees=%d dur=0%n", id, champs.read("$.moteur.utilise"),
                ((List<?>) champs.read("$.lecons")).size(), champs.read("$.nombreNonPlacees"));
        return true;
    }
}
