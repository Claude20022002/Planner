import { Alert, Box, Button, Chip, Link, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { dureeEnJours } from '../../../../shared/conventionsStage.js';
import { localeEcran } from '../../utils/dates';

const COULEUR = { brouillon: 'default', deposee: 'info', signee: 'success', refusee: 'error' };

const enDate = (valeur) => (valeur ? new Date(`${valeur}T00:00:00`) : null);

/**
 * Une convention de stage (STA-02) : entreprise, poste, dates, statut, tuteur et motif de refus.
 * Les libellés libres (missions, motif, tuteur) restent isolés par `dir="auto"` ; la durée est
 * écrite, jamais portée par une seule couleur. Les actions viennent de la page, selon le rôle.
 */
export default function CarteConvention({ convention, actions = [], personnel = false, onMonStage }) {
  const { t, i18n } = useTranslation();
  const date = (valeur) =>
    enDate(valeur)?.toLocaleDateString(localeEcran(i18n.language), { day: 'numeric', month: 'short', year: 'numeric' }) ?? null;
  const debut = date(convention.date_debut);
  const fin = date(convention.date_fin);
  const duree = dureeEnJours(convention.date_debut, convention.date_fin);
  const statut = t(`conventions.statut.${convention.statut}`, { defaultValue: convention.statut });
  const vueReferent = convention.role_vue === 'referent';

  return (
    <Box
      component="li"
      lang={i18n.language}
      aria-label={t('conventions.carte.lire', { entreprise: convention.entreprise, statut })}
      sx={{ p: { xs: 2, sm: 2.5 }, bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', borderRadius: 2 }}
    >
      <Stack direction="row" spacing={1.5} alignItems="flex-start" justifyContent="space-between">
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h3" component="span" dir="auto" sx={{ display: 'block', fontSize: '1.05rem' }}>
            {convention.entreprise}
          </Typography>
          <Typography variant="body2" color="text.secondary" dir="auto" sx={{ mt: 0.25 }}>
            {[convention.poste, convention.ville].filter(Boolean).join(' · ')}
          </Typography>
        </Box>
        <Chip size="small" color={COULEUR[convention.statut] ?? 'default'} label={statut} sx={{ flexShrink: 0 }} />
      </Stack>

      <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" sx={{ mt: 1.5 }}>
        {debut && fin ? (
          <Chip size="small" variant="outlined" label={t('conventions.carte.dates', { debut, fin })} />
        ) : null}
        {duree ? <Chip size="small" variant="outlined" label={t('conventions.carte.duree', { count: duree })} /> : null}
        {convention.filiere ? <Chip size="small" variant="outlined" label={convention.filiere} /> : null}
        {(personnel || vueReferent) && convention.etudiant ? (
          <Chip size="small" label={t('conventions.carte.etudiant', { nom: convention.etudiant })} sx={{ marginInlineStart: 'auto' }} />
        ) : null}
      </Stack>

      {vueReferent ? null : (
        <Typography variant="body2" color="text.secondary" dir="auto" sx={{ mt: 1.25 }}>
          {convention.tuteur?.nom ? t('conventions.carte.tuteur', { nom: convention.tuteur.nom }) : t('conventions.carte.tuteurAbsent')}
          {convention.tuteur?.fonction ? ` · ${convention.tuteur.fonction}` : ''}
        </Typography>
      )}

      {convention.statut === 'refusee' && convention.motif_refus ? (
        <Alert severity="warning" sx={{ mt: 1.5 }}>
          <Typography variant="body2" dir="auto">
            {t('conventions.carte.motif', { motif: convention.motif_refus })}
          </Typography>
        </Alert>
      ) : null}

      {(actions.length > 0 || onMonStage) && (
        <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" sx={{ mt: 2 }} alignItems="center">
          {actions.map((action) => (
            <Button
              key={action.label}
              size="small"
              variant={action.variant ?? 'text'}
              color={action.color ?? 'primary'}
              onClick={() => action.onClick(convention)}
              sx={{ minHeight: 44 }}
            >
              {action.label}
            </Button>
          ))}
          {onMonStage ? (
            <Link
              href="#mon-stage"
              onClick={(evenement) => {
                evenement.preventDefault();
                onMonStage(convention);
              }}
              sx={{ minHeight: 44, display: 'inline-flex', alignItems: 'center' }}
            >
              {t('monStage.ouvrir')}
            </Link>
          ) : null}
        </Stack>
      )}
    </Box>
  );
}
