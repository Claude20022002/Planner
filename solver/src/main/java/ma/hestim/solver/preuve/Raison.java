package ma.hestim.solver.preuve;

/**
 * Un groupe de contraintes qu'on peut mettre ou retirer du modèle : la matière d'une explication.
 * {@code cle} : identifiant de l'enseignant ou du groupe, ou rang de la famille de salles.
 */
public record Raison(Nature nature, long cle, String texte) {

    public enum Nature { SALLES, ENSEIGNANT, INDISPONIBILITES, GROUPE }
}
