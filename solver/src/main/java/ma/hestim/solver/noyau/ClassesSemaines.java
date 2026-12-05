// Compile les classes de semaines par ressource ou enseignement, avec leurs poids journaliers.
package ma.hestim.solver.noyau;
import java.util.Arrays;

final class ClassesSemaines {
    private static final class Partition {
        private long[] parties;
        private int taille = 1;

        Partition(long semaines) {
            parties = new long[] {semaines};
        }

        void raffiner(long masque) {
            int limite = taille;
            for (int i = 0; i < limite; i++) {
                long partie = parties[i], communes = partie & masque;
                if (communes == 0 || communes == partie) continue;
                if (taille == parties.length) parties = Arrays.copyOf(parties, 2 * taille);
                parties[i] = communes;
                parties[taille++] = partie ^ communes;
            }
        }

        long encoder(long semaines) {
            long masque = 0;
            for (int i = 0; i < taille; i++) if ((parties[i] & semaines) != 0) masque |= 1L << i;
            return masque;
        }
    }

    final int[] debuts, poids;
    final long[] ouvertes;

    ClassesSemaines(Donnees d) {
        Calendrier calendrier = d.calendrier;
        Partition[] partitions = new Partition[d.ressources + d.enseignements];
        Arrays.setAll(partitions, i -> new Partition(calendrier.semaines));
        // Sur une ressource, deux semaines d'un même jour ont les mêmes séances
        // possibles si tous ses masques de présence coïncident. Les semaines
        // fermées ne contribuent à aucune classe ouverte ce jour-là. Les vœux
        // ne changent aucune présence : leur coût est calculé pour chaque leçon.
        for (Donnees.Lecon l : d.lecons) {
            for (int i = 0; i < l.ressources.length; i++) {
                partitions[l.ressources[i]].raffiner(l.presence.masque(i));
            }
            partitions[d.ressources + l.enseignement].raffiner(l.presence.actif);
        }
        int jours = 6 * partitions.length;
        debuts = new int[jours + 1];
        ouvertes = new long[jours];
        for (int i = 0; i < jours; i++) debuts[i + 1] = debuts[i] + partitions[i / 6].taille;
        poids = new int[debuts[jours]];
        for (int i = 0; i < jours; i++) {
            Partition partition = partitions[i / 6];
            long semaines = calendrier.ouverts[i % 6];
            for (int k = 0; k < partition.taille; k++) {
                int nombre = Long.bitCount(partition.parties[k] & semaines);
                poids[debuts[i] + k] = nombre;
                if (nombre > 0) ouvertes[i] |= 1L << k;
            }
        }
        for (Donnees.Lecon l : d.lecons) {
            Calendrier.Presence presence = l.presence;
            presence.classesRessources = new long[l.ressources.length];
            for (int i = 0; i < l.ressources.length; i++) {
                presence.classesRessources[i] = partitions[l.ressources[i]].encoder(presence.masque(i));
            }
            presence.classesEnseignement = partitions[d.ressources + l.enseignement].encoder(presence.actif);
        }
    }
}
