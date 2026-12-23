import { Box, Button, Chip, Paper, Stack, Typography } from '@mui/material';
import { ContentCopy, MailOutline, OpenInNew } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { ds } from '../../design-system/tokens';
import { lienCandidature, periodeDe, prixAffiche } from '../../utils/offresStage';
import { manquesPourPublier } from '../../../../shared/offresStage.js';

const periodeTexte = (offre, t) => {
  const periode = periodeDe(offre);
  if (periode.type === 'periode') return t('offresStage.periode', { debut: periode.debut, fin: periode.fin });
  if (periode.type === 'debut') return t('offresStage.aPartirDu', { debut: periode.debut });
  if (periode.type === 'fin') return t('offresStage.jusquAu', { fin: periode.fin });
  return null;
};

/** Couleur du badge de statut : publiée en succès, brouillon en attente, fermée en neutre. */
const couleurStatut = (statut) => (statut === 'publiee' ? 'success' : statut === 'brouillon' ? 'warning' : 'default');

/**
 * Une offre de stage dans la liste (STA-01) : le texte, le prix tel que saisi, et les actions de
 * celui qui l'écrit — postuler, écrire, partager, modifier, fermer, rouvrir, supprimer, publier.
 */
export default function CarteOffre({ offre, peutPublier, mien, onModifier, onChanger, onSupprimer, onCopier }) {
  const { t } = useTranslation();
  const prix = prixAffiche(offre);

  return (
    <Paper sx={{ p: { xs: 2, sm: 2.5 }, border: '1px solid', borderColor: 'divider' }}>
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ alignItems: { md: 'flex-start' } }}>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              {offre.titre}
            </Typography>
            {peutPublier && <Chip size="small" label={t(`offresStage.statuts.${offre.statut}`)} color={couleurStatut(offre.statut)} />}
          </Stack>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
            {[offre.entreprise, offre.ville, offre.filiere, offre.niveau].filter(Boolean).join(' · ')}
          </Typography>
          <Typography variant="body2" sx={{ mt: 1, whiteSpace: 'pre-line' }}>
            {offre.description}
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
            {[periodeTexte(offre, t), offre.auteur].filter(Boolean).join(' · ')}
          </Typography>
        </Box>

        <Stack spacing={1} sx={{ minWidth: { md: 230 }, alignItems: { md: 'flex-end' } }}>
          {prix && (
            <Typography sx={{ fontFamily: ds.font.board, fontWeight: 700, fontSize: '1.15rem' }}>
              {t('offresStage.parMois', { montant: prix })}
            </Typography>
          )}
          <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', justifyContent: { md: 'flex-end' } }}>
            {lienCandidature(offre) && (
              <Button size="small" variant="contained" href={lienCandidature(offre)} target="_blank" rel="noopener noreferrer" endIcon={<OpenInNew />}>
                {t('offresStage.postuler')}
              </Button>
            )}
            {offre.contact_email && (
              <Button size="small" variant="outlined" href={`mailto:${offre.contact_email}`} startIcon={<MailOutline />}>
                {t('offresStage.ecrireA', { courriel: offre.contact_email })}
              </Button>
            )}
            {mien && offre.statut === 'publiee' && (
              <Button size="small" variant="outlined" startIcon={<ContentCopy />} onClick={() => onCopier(offre)}>
                {t('offresStage.partager')}
              </Button>
            )}
            {mien && (
              <Button size="small" onClick={() => onModifier(offre)}>
                {t('offresStage.modifier')}
              </Button>
            )}
            {mien && offre.statut === 'publiee' && (
              <Button size="small" onClick={() => onChanger(offre, 'close')}>
                {t('offresStage.fermer')}
              </Button>
            )}
            {mien && offre.statut === 'close' && (
              <Button size="small" onClick={() => onChanger(offre, 'publiee')}>
                {t('offresStage.rouvrir')}
              </Button>
            )}
            {mien && offre.statut !== 'publiee' && (
              <Button size="small" color="error" onClick={() => onSupprimer(offre)}>
                {t('offresStage.supprimer')}
              </Button>
            )}
            {mien && offre.statut === 'brouillon' && (
              <Button size="small" variant="contained" onClick={() => onChanger(offre, 'publiee')} disabled={manquesPourPublier(offre).length > 0}>
                {t('offresStage.publier')}
              </Button>
            )}
          </Stack>
        </Stack>
      </Stack>
    </Paper>
  );
}
