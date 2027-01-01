/** Rôle : la fiche d'un jeu : son image, ce qu'on y apprend, ses défis, sa source, « Jouer » et « Lancer avec une classe » (MOB-25 lot C). */
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Link, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { ds } from '../../design-system/tokens';
import { libelle } from '../../../../shared/jeux/catalogue.js';
import { imageDuJeu } from './rayons';

/** Un sous-titre de la fiche et son contenu. */
function Partie({ titre, children }) {
  return (
    <Box sx={{ mt: 2 }}>
      <Typography component="h3" sx={{ fontWeight: 600 }}>{titre}</Typography>
      {children}
    </Box>
  );
}

/** Les défis par leur titre ; le terminal, dont les défis n'en ont pas, dit leur nombre et ses niveaux. */
function Defis({ defis }) {
  const { t, i18n } = useTranslation();
  if (defis.every((d) => d.titre)) {
    return <Box component="ol" sx={{ m: 0, ps: 2.5 }}>{defis.map((d) => <li key={d.id}>{libelle(d.titre, i18n.language)}</li>)}</Box>;
  }
  const niveaux = new Set(defis.map((d) => d.niveau)).size;
  return <Typography>{t('catalogueJeux.fiche.niveaux', { defis: t('catalogueJeux.defis', { count: defis.length }), niveaux })}</Typography>;
}

/** `jeu` null : fiche fermée. `onLancer` absent : pas de partie avec une classe. */
export default function FicheJeu({ jeu, onFermer, onJouer, onLancer }) {
  const { t, i18n } = useTranslation();
  return (
    <Dialog open={Boolean(jeu)} onClose={onFermer} fullWidth maxWidth="md" aria-labelledby="fiche-jeu-titre">
      {jeu && (
        <>
          <DialogTitle id="fiche-jeu-titre">{libelle(jeu.titre, i18n.language)}</DialogTitle>
          <DialogContent sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 3, alignItems: 'flex-start' }}>
            <Box component="img" src={imageDuJeu(jeu.code)} alt="" width={320} height={320} sx={{ flex: { xs: 'none', sm: '0 1 320px' }, width: { xs: '100%', sm: 'auto' }, maxWidth: 320, minWidth: 0, height: 'auto', aspectRatio: '1', objectFit: 'cover', borderRadius: `${ds.radius.md}px` }} />
            <Box sx={{ flex: { sm: '1 1 0' }, minWidth: 0, '& > :first-of-type': { mt: 0 } }}>
              <Partie titre={t('catalogueJeux.fiche.apprendre')}>
                <Typography>{libelle(jeu.resume, i18n.language)}</Typography>
              </Partie>
              <Partie titre={t('catalogueJeux.fiche.defis')}><Defis defis={jeu.defis} /></Partie>
              <Partie titre={t('catalogueJeux.fiche.source')}>
                {jeu.source ? (
                  <Typography>
                    {t('jeux.source', { nom: jeu.source.nom, auteur: jeu.source.auteur, licence: jeu.source.licence })}{' '}
                    <Link href={jeu.source.url} target="_blank" rel="noopener noreferrer">{t('jeux.voirSource')}</Link>
                  </Typography>
                ) : (
                  <Typography>
                    {t('simulations.original')}
                    {jeu.curriculum && <> · {t('simulations.curriculum', { discipline: libelle(jeu.curriculum.discipline, i18n.language), niveaux: jeu.curriculum.niveaux.join(', ') })}</>}
                  </Typography>
                )}
              </Partie>
            </Box>
          </DialogContent>
          <DialogActions sx={{ flexWrap: 'wrap', gap: 1 }}>
            <Button onClick={onFermer}>{t('common.close')}</Button>
            {onLancer && <Button variant="outlined" onClick={() => onLancer(jeu)}>{t('catalogueJeux.lancer')}</Button>}
            <Button variant="contained" onClick={() => onJouer(jeu)}>{t('catalogueJeux.jouer')}</Button>
          </DialogActions>
        </>
      )}
    </Dialog>
  );
}
