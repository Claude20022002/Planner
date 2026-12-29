/** Champs de la fenêtre « Nouvelle section » et « Modifier la section » (MOB-24, lot C) : titre, nature, objectif. */
import { NATURES_SECTION, OBJECTIF_SECTION_MAX, TITRE_SECTION_MAX } from '../../../../shared/cours/section.js';

export const champsSection = (t, section) => [
  { nom: 'titre', libelle: t('espaceCours.titre'), valeur: section?.titre ?? '', requis: true, max: TITRE_SECTION_MAX, aide: section ? undefined : t('espaceCours.titreSectionAide') },
  {
    nom: 'nature',
    libelle: t('espaceCours.nature'),
    valeur: section?.nature ?? '',
    options: [{ valeur: '', libelle: t('espaceCours.natureAucune') }, ...NATURES_SECTION.map((n) => ({ valeur: n, libelle: t(`coursEtudiant.natures.${n}`) }))],
  },
  { nom: 'objectif', libelle: t('espaceCours.objectif'), valeur: section?.objectif ?? '', max: OBJECTIF_SECTION_MAX, multiligne: true, aide: t('espaceCours.objectifAide') },
];
