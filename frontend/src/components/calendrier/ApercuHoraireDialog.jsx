/**
 * Aperçu des horaires d'une période saisonnière (EDT-02, plan § 4) : état de la période, chiffres, conflits
 * créés, séances qui changent ou gardent leurs heures. Avant la confirmation, l'aperçu est en lecture seule
 * (réponse 15) ; confirmer prévient les personnes, d'où la question qui nomme la conséquence (RI-07). Après,
 * la même fenêtre traite les conflits (ConflitsHoraire.jsx).
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Typography,
  useMediaQuery,
} from '@mui/material';
import { ExpandMore } from '@mui/icons-material';
import ConfirmDialog from '../common/ConfirmDialog';
import StateChip from '../../design-system/components/StateChip';
import { useToast } from '../../contexts/ToastContext';
import useApercuHoraire from '../../hooks/useApercuHoraire';
import { localeEcran } from '../../utils/dates';
import ConflitsHoraire from './ConflitsHoraire';
import { parJour } from './horaires';

const P = 'gestion.horaires';
const plage = (h) => `${h.heure_debut}–${h.heure_fin}`;

function Seances({ id, titre, aide, seances, jour, t }) {
  return (
    <Accordion disableGutters TransitionProps={{ unmountOnExit: true }}>
      <AccordionSummary expandIcon={<ExpandMore />} aria-controls={`${id}-contenu`} id={`${id}-titre`}>
        <Typography>{`${titre} (${seances.length})`}</Typography>
      </AccordionSummary>
      <AccordionDetails id={`${id}-contenu`}>
        {aide && (
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            {aide}
          </Typography>
        )}
        {parJour(seances).map(([date, duJour]) => (
          <Box key={date} sx={{ mb: 1 }}>
            <Typography variant="subtitle2" component="p">
              {jour(date)}
            </Typography>
            <Box component="ul" sx={{ m: 0, paddingInlineStart: 2.5 }}>
              {duJour.map((s) => (
                <Typography component="li" variant="body2" key={s.id_affectation}>
                  {s.avant ? t(`${P}.changees.heures`, { avant: plage(s.avant), apres: plage(s.apres) }) : plage(s.apres)}
                  {' · '}
                  {t(`${P}.changees.ligne`, { cours: s.cours ?? '', groupe: s.groupe ?? '', enseignant: s.enseignant ?? '' })}
                </Typography>
              ))}
            </Box>
          </Box>
        ))}
      </AccordionDetails>
    </Accordion>
  );
}

function Chiffres({ chiffres: c, t }) {
  const lignes = [
    t(`${P}.chiffres.changees`, { count: c.seances_changees }),
    c.sans_correspondance > 0 && t(`${P}.chiffres.sansCorrespondance`, { count: c.sans_correspondance }),
    c.conflits > 0 ? t(`${P}.chiffres.conflits`, { count: c.conflits }) : t(`${P}.chiffres.conflitsAucun`),
    c.hors_periode > 0 ? t(`${P}.chiffres.horsPeriode`, { count: c.hors_periode }) : t(`${P}.chiffres.horsPeriodeAucune`),
  ].filter(Boolean);
  return (
    <Box component="section" aria-labelledby="titre-chiffres-horaire">
      <Typography id="titre-chiffres-horaire" variant="h3" component="h3" sx={{ fontSize: '1.1rem', mb: 0.5 }}>
        {t(`${P}.chiffres.titre`)}
      </Typography>
      <Box component="ul" sx={{ m: 0, paddingInlineStart: 2.5 }}>
        {lignes.map((l) => (
          <Typography component="li" key={l}>
            {l}
          </Typography>
        ))}
      </Box>
    </Box>
  );
}

export default function ApercuHoraireDialog({ periode, onClose, apresChangement }) {
  const { t, i18n } = useTranslation();
  const toast = useToast();
  const telephone = useMediaQuery('(max-width:699px)');
  const m = useApercuHoraire(periode, { t, toast, apresChangement });
  const [question, setQuestion] = useState(null);
  const locale = localeEcran(i18n.language);
  const jour = (d) => new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(`${d}T12:00:00`));
  const date = (d) => new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${d}T12:00:00`));
  const a = m.apercu;
  const confirmee = a?.periode.date_confirmee;

  const repondre = async () => {
    const action = question;
    setQuestion(null);
    if (action === 'confirmer') await m.confirmer();
    else await m.mettreAReprogrammer();
  };

  return (
    <Dialog open={Boolean(periode)} onClose={onClose} maxWidth="md" fullWidth fullScreen={telephone} aria-labelledby="titre-apercu-horaire">
      <DialogTitle id="titre-apercu-horaire">{t(`${P}.titre`, { titre: periode?.titre ?? '' })}</DialogTitle>
      <DialogContent>
        {periode && (
          <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap', alignItems: 'center', mb: 2 }}>
            <Typography>{t(`${P}.periode`, { debut: date(periode.date_debut), fin: date(periode.date_fin) })}</Typography>
            {a && (confirmee ? <Typography color="text.secondary">{t(`${P}.etatConfirmee`)}</Typography> : <StateChip tone="warning">{t(`${P}.etatAConfirmer`)}</StateChip>)}
          </Stack>
        )}
        {m.chargement && !a && (
          <Box role="status" sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 3 }}>
            <CircularProgress size={24} aria-hidden="true" />
            <Typography>{t(`${P}.chargement`)}</Typography>
          </Box>
        )}
        {m.erreur && (
          <Alert severity="error" action={<Button onClick={m.charger}>{t(`${P}.reessayer`)}</Button>}>
            {m.erreur}
          </Alert>
        )}
        {a && (
          <Stack spacing={2.5}>
            {!confirmee && a.avertissement_delai && (
              <Alert severity="warning">{a.commence_dans_jours > 0 ? t(`${P}.delai`, { count: a.commence_dans_jours }) : t(`${P}.dejaCommencee`)}</Alert>
            )}
            <Chiffres chiffres={a.chiffres} t={t} />
            <ConflitsHoraire m={m} jour={jour} t={t} />
            <Box>
              {a.seances_changees.length === 0 ? (
                <Typography variant="body2">{t(`${P}.changees.aucune`)}</Typography>
              ) : (
                <Seances id="seances-changees" titre={t(`${P}.changees.titre`)} seances={a.seances_changees} jour={jour} t={t} />
              )}
              {a.sans_correspondance.length > 0 && (
                <Seances
                  id="seances-gardees"
                  titre={t(`${P}.sansCorrespondance.titre`)}
                  aide={t(`${P}.sansCorrespondance.aide`)}
                  seances={a.sans_correspondance}
                  jour={jour}
                  t={t}
                />
              )}
            </Box>
          </Stack>
        )}
      </DialogContent>
      <DialogActions sx={{ flexWrap: 'wrap', gap: 1 }}>
        <Button onClick={onClose}>{t(`${P}.fermer`)}</Button>
        {a && !confirmee && (
          <Button variant="contained" disabled={m.envoi || m.chargement} onClick={() => setQuestion('confirmer')}>
            {t(`${P}.confirmer`)}
          </Button>
        )}
        {a && confirmee && m.choisies.length > 0 && (
          <Button variant="contained" disabled={m.envoi} onClick={() => setQuestion('reprogrammer')}>
            {t(`${P}.aReprogrammer.bouton`, { count: m.choisies.length })}
          </Button>
        )}
      </DialogActions>
      <ConfirmDialog
        open={Boolean(question)}
        title={question === 'confirmer' ? t(`${P}.confirmerTitre`, { titre: periode?.titre ?? '' }) : t(`${P}.aReprogrammer.titre`)}
        message={question === 'confirmer' ? t(`${P}.confirmerMessage`, { count: a?.chiffres.seances_changees ?? 0 }) : t(`${P}.aReprogrammer.message`, { count: m.choisies.length })}
        confirmLabel={question === 'confirmer' ? t(`${P}.confirmerEtPrevenir`) : t(`${P}.aReprogrammer.confirmer`)}
        confirmColor="primary"
        cancelLabel={t('common.cancel')}
        onConfirm={repondre}
        onCancel={() => setQuestion(null)}
      />
    </Dialog>
  );
}
