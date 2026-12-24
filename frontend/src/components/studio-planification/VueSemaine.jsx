/**
 * La semaine d'une entité dans le studio (EDT-09 E2) : l'aide, la mesure de la zone, la navigation et le détail d'un
 * créneau, communs aux deux formes. Zone de 700 px ou plus : la grille (jours en colonnes) ; en dessous : la liste des
 * créneaux, jour après jour (plan de travail § 13). Le choix d'une séance et les verdicts ne dépendent pas de la forme.
 */
import { useCallback, useId, useState } from 'react';
import { Box, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import DetailCreneau from './DetailCreneau.jsx';
import GrilleSemaine from './GrilleSemaine.jsx';
import ListeSemaine from './ListeSemaine.jsx';
import { titreDeLaCase } from './messagesStudio.js';
import { cleActiveDans } from './navigationGrille.js';
import useNavigationGrille from './useNavigationGrille.js';
import useZoneEtroite from './useZoneEtroite.js';

export default function VueSemaine({ modele, libelles, vue, idTitre, choisie, verdicts, lent, onChoisir, onAnnonce, raisons }) {
  const { t, i18n } = useTranslation('translation', { keyPrefix: 'studioPlanification.grille' });
  const { ref, etroite } = useZoneEtroite();
  const nav = useNavigationGrille({ modele, choisie, onChoisir, enUneColonne: etroite });
  const idAide = useId();
  const [detail, setDetail] = useState(null);
  const onDetail = useCallback((laCase, verdict, liste) => setDetail({ laCase, verdict, liste }), []);
  // Chaque case ne reçoit que ce qui la concerne, et des rappels stables : elle est mémorisée (CaseGrille)
  const propsDeLaCase = (cle) => {
    const laCase = modele.cases.get(cle);
    return {
      laCase, actif: cleActiveDans(nav.cleActive, laCase), refDe: nav.refDe, surFocus: nav.surFocus, choisir: nav.choisir,
      choisie, verdict: verdicts?.get(cle), lent, libelles, vue, onAnnonce, raisons, onDetail,
    };
  };
  const Forme = etroite ? ListeSemaine : GrilleSemaine;
  return (
    <Box ref={ref} sx={{ minInlineSize: 0 }} data-forme={etroite ? 'liste' : 'grille'}>
      <Typography id={idAide} variant="body2" sx={{ color: 'text.secondary', marginBlockEnd: 1 }}>{t('aide')}</Typography>
      <Forme modele={modele} idTitre={idTitre} idAide={idAide} nav={nav} propsDeLaCase={propsDeLaCase} />
      <DetailCreneau
        ouvert={Boolean(detail)} raisons={detail?.liste ?? []} formater={raisons.formater} onFermer={() => setDetail(null)}
        titre={detail ? titreDeLaCase(raisons.t, i18n.language, detail.laCase, detail.verdict.verdict) : ''}
      />
    </Box>
  );
}
