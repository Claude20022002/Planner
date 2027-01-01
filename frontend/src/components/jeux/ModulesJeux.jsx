/** Rôle : les jeux proposés dans mes modules : les proposer, les retirer et suivre les étudiants (sorti de Jeux.jsx, MOB-25 lot C). */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Skeleton, TextField, Typography } from '@mui/material';
import Panneau, { Capitales, LignePanneau } from './Panneau';
import SuiviModuleDialog from './session/SuiviModuleDialog';
import { boutonPanneau, boutonPanneauPlein } from './styles';
import { useToast } from '../../contexts/ToastContext';
import { jeuxAPI } from '../../services/api';
import { ds } from '../../design-system/tokens';
import { libelle } from '../../../../shared/jeux/catalogue.js';

/** Panneau des modules, avec la fenêtre « proposer » (but et notion) et celle du suivi. */
export default function ModulesJeux({ enseignant, accueil, jouer, recharger }) {
  const { t, i18n } = useTranslation();
  const toast = useToast();
  const [suivi, setSuivi] = useState(null); // { module, etudiants } | { chargement: true }
  const [proposition, setProposition] = useState(null); // { module, jeu, but, notion } : fenêtre « proposer »
  const modules = accueil?.modules ?? [];

  // But et notion déjà choisis pour un jeu dans un module
  const detailDe = (module, code) => (module.details ?? []).find((d) => d.code === code);

  const basculer = async (module, jeu) => {
    if (!module.jeux.includes(jeu.code)) {
      // Proposer : l'enseignant choisit d'abord le but et, s'il le souhaite, la notion
      setProposition({ module, jeu, but: 'entrainer', notion: '' });
      return;
    }
    try {
      await jeuxAPI.retirer(jeu.code, module.id_cours);
      toast.success(t('jeux.modules.retire', { module: module.nom }));
      recharger();
    } catch (e) {
      toast.error(e?.message || t('jeux.erreurAction'));
    }
  };

  const enregistrerProposition = async () => {
    const { module, jeu, but, notion } = proposition;
    const nouveau = !module.jeux.includes(jeu.code);
    try {
      await jeuxAPI.proposer(jeu.code, module.id_cours, { but, notion: notion.trim() });
      toast.success(nouveau ? t('jeux.modules.propose', { module: module.nom }) : t('jeux.modules.modifie'));
      setProposition(null);
      recharger();
    } catch (e) {
      toast.error(e?.message || t('jeux.erreurAction'));
    }
  };

  const ouvrirSuivi = async (module, code) => {
    setSuivi({ chargement: true, module });
    try {
      setSuivi(await jeuxAPI.getSuivi(code, module.id_cours));
    } catch (e) {
      setSuivi(null);
      toast.error(e?.message || t('jeux.erreurAction'));
    }
  };

  const titreJeu = (code) => libelle(accueil?.jeux.find((j) => j.code === code)?.titre, i18n.language) || code;

  return (
    <>
      {(enseignant || modules.length > 0) && (
        <Panneau titre={t(enseignant ? 'jeux.modules.titreEnseignant' : 'jeux.modules.titre')} titreId="modules-titre">
          {!accueil && <Skeleton variant="rectangular" height={64} sx={{ bgcolor: ds.board.cell }} />}
          {accueil && modules.length === 0 && (
            <LignePanneau premier>
              <Typography variant="body2" sx={{ color: ds.board.letterDim }}>{t('jeux.modules.aucun')}</Typography>
            </LignePanneau>
          )}
          {modules.map((m, i) =>
            enseignant ? (
              (accueil?.jeux ?? []).map((jeu, j) => {
                const propose = m.jeux.includes(jeu.code);
                return (
                  <LignePanneau
                    key={`${m.id_cours}-${jeu.code}`}
                    premier={i === 0 && j === 0}
                    lampe={propose ? ds.board.live : null}
                    action={
                      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                        {propose && (
                          <Button size="small" variant="outlined" sx={boutonPanneau} onClick={() => ouvrirSuivi(m, jeu.code)}>
                            {t('jeux.modules.suivi')}
                          </Button>
                        )}
                        {propose && (
                          <Button size="small" variant="outlined" sx={boutonPanneau} onClick={() => setProposition({ module: m, jeu, but: detailDe(m, jeu.code)?.but ?? 'entrainer', notion: detailDe(m, jeu.code)?.notion ?? '' })}>
                            {t('jeux.modules.modifier')}
                          </Button>
                        )}
                        <Button size="small" variant={propose ? 'outlined' : 'contained'} sx={propose ? boutonPanneau : boutonPanneauPlein} onClick={() => basculer(m, jeu)}>
                          {propose ? t('jeux.modules.retirer') : t('jeux.modules.proposer')}
                        </Button>
                      </Box>
                    }
                  >
                    <Capitales sx={{ display: 'block', fontSize: '1rem' }}>{m.code} · {m.nom}</Capitales>
                    <Box sx={{ fontSize: '0.875rem', color: ds.board.letterDim }}>
                      {propose
                        ? [libelle(jeu.titre, i18n.language), t(`jeux.buts.${detailDe(m, jeu.code)?.but ?? 'entrainer'}`), detailDe(m, jeu.code)?.notion].filter(Boolean).join(' · ')
                        : `${libelle(jeu.titre, i18n.language)} (${t('jeux.modules.nonPropose')})`}
                    </Box>
                  </LignePanneau>
                );
              })
            ) : (
              m.jeux.map((code, j) => (
                <LignePanneau
                  key={`${m.id_cours}-${code}`}
                  premier={i === 0 && j === 0}
                  lampe={ds.board.live}
                  action={
                    <Button
                      size="small"
                      variant="contained"
                      sx={boutonPanneauPlein}
                      aria-label={t('jeux.jouerNom', { jeu: titreJeu(code) })}
                      onClick={() => jouer(code)}
                    >
                      {t('jeux.jouer')}
                    </Button>
                  }
                >
                  <Capitales sx={{ display: 'block', fontSize: '1rem' }}>{titreJeu(code)}</Capitales>
                  <Box sx={{ fontSize: '0.875rem', color: ds.board.letterDim }}>{t('jeux.modules.proposePar', { module: `${m.code} · ${m.nom}` })}</Box>
                </LignePanneau>
              ))
            )
          )}
        </Panneau>
      )}

      {/* Proposer un jeu dans un module : but et notion visée */}
      <Dialog open={Boolean(proposition)} onClose={() => setProposition(null)} fullWidth maxWidth="xs">
        <DialogTitle>{proposition ? t('jeux.modules.proposerTitre', { jeu: libelle(proposition.jeu.titre, i18n.language), module: proposition.module.nom }) : ''}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'grid', gap: 2, pt: 1 }}>
            <TextField select label={t('jeux.modules.but')} value={proposition?.but ?? 'entrainer'} onChange={(e) => setProposition((p) => ({ ...p, but: e.target.value }))}>
              <MenuItem value="verifier">{t('jeux.buts.verifier')}</MenuItem>
              <MenuItem value="entrainer">{t('jeux.buts.entrainer')}</MenuItem>
            </TextField>
            <TextField label={t('jeux.modules.notion')} value={proposition?.notion ?? ''} onChange={(e) => setProposition((p) => ({ ...p, notion: e.target.value }))} inputProps={{ maxLength: 120 }} helperText={t('jeux.modules.notionAide')} />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setProposition(null)}>{t('common.cancel')}</Button>
          <Button variant="contained" onClick={enregistrerProposition}>
            {proposition && !proposition.module.jeux.includes(proposition.jeu.code) ? t('jeux.modules.proposer') : t('jeux.modules.modifier')}
          </Button>
        </DialogActions>
      </Dialog>

      <SuiviModuleDialog suivi={suivi} onClose={() => setSuivi(null)} />
    </>
  );
}
