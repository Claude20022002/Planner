package ma.hestim.solver.domain;

import java.util.HashSet;
import java.util.Set;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;

import ai.timefold.solver.core.api.domain.lookup.PlanningId;

/** Salle disponible pour la génération (problème fixe). */
public class Salle {

    @PlanningId
    private Long id;
    private String nom;
    private int capacite;
    private String type;
    private Set<String> equipements = new HashSet<>();
    private Long campusId;
    /** Marge au-delà de la capacité ; null : aucune (la capacité est stricte). */
    private Tolerance tolerance;
    /** Plafond jamais dépassé (sécurité, postes) ; null : aucun. Il peut aussi abaisser la capacité. */
    @JsonProperty("hard_cap")
    private Integer plafondDur;

    public Salle() {
    }

    public Salle(Long id, String nom, int capacite, String type, Long campusId) {
        this.id = id;
        this.nom = nom;
        this.capacite = capacite;
        this.type = type;
        this.campusId = campusId;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }
    public int getCapacite() { return capacite; }
    public void setCapacite(int capacite) { this.capacite = capacite; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public Set<String> getEquipements() { return equipements; }
    public void setEquipements(Set<String> equipements) { this.equipements = equipements == null ? new HashSet<>() : equipements; }
    public Long getCampusId() { return campusId; }
    public void setCampusId(Long campusId) { this.campusId = campusId; }

    public Tolerance getTolerance() { return tolerance; }
    public void setTolerance(Tolerance tolerance) { this.tolerance = tolerance; }
    public Integer getPlafondDur() { return plafondDur; }
    public void setPlafondDur(Integer plafondDur) { this.plafondDur = plafondDur; }

    @JsonIgnore
    public int getMarge() {
        return tolerance == null ? 0 : tolerance.marge(capacite);
    }

    /** Effectif le plus grand que la salle peut recevoir, marge et plafond compris. */
    @JsonIgnore
    public int getLimite() {
        int limite = capacite + getMarge();
        return plafondDur == null ? limite : Math.min(limite, plafondDur);
    }

    /** Coût d'un dépassement admis : 2, 6 puis 18 par place, par tiers de la marge ; 0 sinon. */
    public int coutDepassement(int effectif) {
        int exces = effectif - capacite;
        if (exces <= 0 || effectif > getLimite()) {
            return 0;
        }
        int marge = getMarge();
        int premier = (marge + 2) / 3;
        int second = (2 * marge + 2) / 3;
        return 2 * Math.min(exces, premier) + 6 * Math.max(0, Math.min(exces, second) - premier) + 18 * Math.max(0, exces - second);
    }

    @Override
    public String toString() {
        return nom;
    }
}
