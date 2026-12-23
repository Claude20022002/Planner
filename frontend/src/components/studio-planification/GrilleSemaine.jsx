/**
 * Grille de la semaine d'une entité (EDT-09 E2 ; question 20 : grille propre en CSS, chef, 23 déc.). Jours en
 * colonnes, bandes horaires en lignes (RI-04) ; rôles `grid`, `row`, `columnheader`, `rowheader`, `gridcell`. Un
 * seul arrêt de tabulation (`useNavigationGrille`) ; une séance choisie fait afficher le verdict de chaque case.
 * En-têtes collants en propriétés logiques ; sens de lecture suivi.
 */
import { useId, useState } from 'react';
import { Box, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import CaseGrille from './CaseGrille.jsx';
import DetailCreneau from './DetailCreneau.jsx';
import { titreDeLaCase } from './messagesStudio.js';
import useNavigationGrille from './useNavigationGrille.js';
import { dateCourte, nomDuJour } from './formats.js';

const enTete = { position: 'sticky', backgroundColor: 'background.paper', zIndex: 1, padding: 1 };
const ligneDeGrille = { display: 'grid', gridColumn: '1 / -1', gridTemplateColumns: 'subgrid' };

export default function GrilleSemaine({ modele, libelles, vue, idTitre, choisie, verdicts, lent, onChoisir, onAnnonce, raisons }) {
  const { t, i18n } = useTranslation('translation', { keyPrefix: 'studioPlanification.grille' });
  const nav = useNavigationGrille({ modele, choisie, onChoisir });
  const idAide = useId();
  const [detail, setDetail] = useState(null);
  return (
    <>
    <Typography id={idAide} variant="body2" sx={{ color: 'text.secondary', marginBlockEnd: 1 }}>{t('aide')}</Typography>
    <Box sx={{ overflow: 'auto', maxBlockSize: '70vh', scrollPaddingBlockStart: '3.5rem', scrollPaddingInlineStart: '7rem' }}>
      <Box
        role="grid" aria-labelledby={idTitre} aria-describedby={idAide} onKeyDown={nav.surTouche}
        sx={{ display: 'grid', gridTemplateColumns: `minmax(6rem, max-content) repeat(${modele.colonnes.length}, minmax(10rem, 1fr))` }}
      >
        <Box role="row" sx={{ ...ligneDeGrille, ...enTete, insetBlockStart: 0, zIndex: 2, borderBlockEnd: 1, borderColor: 'divider' }}>
          <Box role="columnheader" sx={{ padding: 1 }} />
          {modele.colonnes.map((c) => (
            <Box key={c.date} role="columnheader" sx={{ padding: 1, textAlign: 'start' }}>
              <Typography variant="subtitle2" component="span">
                {t('jour', { jour: nomDuJour(c.date, i18n.language), date: dateCourte(c.date, i18n.language) })}
              </Typography>
            </Box>
          ))}
        </Box>
        {modele.lignes.map((l) => (
          <Box key={l.cle} role="row" sx={{ ...ligneDeGrille, borderBlockEnd: 1, borderColor: 'divider' }}>
            <Box role="rowheader" sx={{ ...enTete, insetInlineStart: 0 }}>
              <Typography variant="body2">{t('heures', { debut: l.heure_debut, fin: l.heure_fin })}</Typography>
            </Box>
            {modele.colonnes.map((c) => (
              <CaseGrille
                key={c.date} laCase={modele.cases.get(`${c.date}|${l.cle}`)} nav={nav} choisie={choisie}
                verdict={verdicts?.get(`${c.date}|${l.cle}`)} lent={lent} libelles={libelles} vue={vue} onAnnonce={onAnnonce}
                raisons={raisons} onDetail={(laCase, verdict, liste) => setDetail({ laCase, verdict, liste })}
              />
            ))}
          </Box>
        ))}
      </Box>
    </Box>
    <DetailCreneau
      ouvert={Boolean(detail)} raisons={detail?.liste ?? []} formater={raisons.formater} onFermer={() => setDetail(null)}
      titre={detail ? titreDeLaCase(raisons.t, i18n.language, detail.laCase, detail.verdict.verdict) : ''}
    />
    </>
  );
}
