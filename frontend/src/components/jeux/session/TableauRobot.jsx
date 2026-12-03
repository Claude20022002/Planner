import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Box, Button, IconButton, MenuItem, Stack, TextField, Tooltip, Typography } from '@mui/material';
import { Replay } from '@mui/icons-material';
import { useToast } from '../../../contexts/ToastContext';
import { sessionsJeuAPI } from '../../../services/api';
import { jeuParCode } from '../../../../../shared/jeux/catalogue.js';
import { caseRobot } from '../../../../../shared/simulations/presentation.js';
import { evaluerSimulation } from '../../../../../shared/simulations/moteur.js';
import { Table, TableBody, TableCell, TableRow } from '@mui/material';

/**
 * Robot Route au tableau (EP-18) : l'enseignant saisit le programme que la classe propose.
 * Aucune proposition d'élève ; le résultat est celui de la session (`reussi`).
 */

const libelle = (texte, langue) => (texte && typeof texte === 'object' ? texte[langue?.startsWith('en') ? 'en' : 'fr'] ?? texte.fr ?? '' : texte);

export default function TableauRobot({ session, onMaj }) {
  const { t, i18n } = useTranslation();
  const toast = useToast();
  const jeu = useMemo(() => jeuParCode(session.code_jeu), [session.code_jeu]);
  const defis = jeu?.defis ?? [];
  const defi = defis.find((d) => d.id === session.id_defi) ?? defis[0];
  const [programme, setProgramme] = useState(session.commandes?.[0] ?? '');
  const [envoi, setEnvoi] = useState(false);
  const ouverte = session.statut === 'ouverte';
  const langue = i18n.language;

  const apercu = useMemo(() => {
    if (!jeu || !defi || !programme.replace(/\s/g, '')) return null;
    return evaluerSimulation(jeu, defi, { programme });
  }, [jeu, defi, programme]);

  const agir = async (action) => {
    setEnvoi(true);
    try {
      await action();
      await onMaj();
    } catch (e) {
      toast.error(e?.message || t('jeux.erreurAction'));
    } finally {
      setEnvoi(false);
    }
  };

  const jouer = () => agir(async () => {
    const res = await sessionsJeuAPI.jouerProgramme(session.id_session_jeu, programme);
    setProgramme(res.commandes?.[0] ?? programme);
  });
  const changerDefi = (idDefi) => agir(async () => {
    await sessionsJeuAPI.changerDefi(session.id_session_jeu, idDefi);
    setProgramme('');
  });

  if (!defi) return null;
  const simT = (cle) => t(`simulations.${cle}`);

  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} justifyContent="space-between" alignItems={{ md: 'flex-start' }}>
        <Box>
          <Typography variant="h2" component="h2">{libelle(defi.titre, langue)}</Typography>
          <Typography color="text.secondary" sx={{ mt: 0.5 }}>{libelle(defi.consigne, langue)}</Typography>
        </Box>
        <TextField select size="small" label={t('sessionsJeu.collectif.defi')} value={defi.id} onChange={(e) => changerDefi(e.target.value)} disabled={!ouverte || envoi} sx={{ minWidth: 220 }}>
          {defis.map((d) => (
            <MenuItem key={d.id} value={d.id}>{libelle(d.titre, langue)}</MenuItem>
          ))}
        </TextField>
      </Stack>

      {session.reussi && (
        <Alert severity="success">{t('sessionsJeu.collectif.reussi')}</Alert>
      )}

      <Box sx={{ maxWidth: 420, mx: 'auto', width: '100%' }}>
        <Table size="small" sx={{ tableLayout: 'fixed' }} aria-label={simT('grille')}>
          <TableBody>
            {Array.from({ length: defi.taille }, (_, y) => (
              <TableRow key={y}>
                {Array.from({ length: defi.taille }, (_, x) => {
                  const c = caseRobot(defi, x, y, apercu, simT);
                  return (
                    <TableCell
                      key={x}
                      align="center"
                      aria-label={c.label}
                      sx={{
                        p: 0.5,
                        border: 1,
                        borderColor: 'divider',
                        bgcolor: c.type === 'obstacle' ? 'action.hover' : c.visite ? 'success.light' : 'background.paper',
                        fontFamily: 'monospace',
                      }}
                    >
                      {c.symbole}
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Box>

      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap alignItems="center">
        {['N', 'E', 'S', 'W'].map((d) => (
          <Button key={d} variant="outlined" disabled={!ouverte || envoi || programme.replace(/\s/g, '').length >= 40} onClick={() => setProgramme((p) => `${p}${d}`)}>
            {simT(d)}
          </Button>
        ))}
        <Button disabled={!ouverte || envoi || !programme} onClick={() => setProgramme((p) => p.trimEnd().slice(0, -1))}>{simT('effacer')}</Button>
        <Tooltip title={t('sessionsJeu.collectif.recommencer')}>
          <span>
            <IconButton onClick={() => changerDefi(defi.id)} disabled={!ouverte || envoi} aria-label={t('sessionsJeu.collectif.recommencer')}>
              <Replay />
            </IconButton>
          </span>
        </Tooltip>
        <Button variant="contained" disabled={!ouverte || envoi || !programme.replace(/\s/g, '')} onClick={jouer}>
          {t('sessionsJeu.robot.jouerProgramme')}
        </Button>
      </Stack>
      <TextField
        label={t('sessionsJeu.robot.programme')}
        value={programme}
        onChange={(e) => setProgramme(e.target.value.toUpperCase())}
        disabled={!ouverte || envoi}
        helperText={t('sessionsJeu.robot.aide')}
        fullWidth
      />
    </Box>
  );
}
