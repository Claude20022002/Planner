/** Rôle : le jeu de la semaine, en grand, avec ses deux actions ; il ne défile pas (MOB-25 lot C). */
import { Box, Button, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { ds } from '../../design-system/tokens';
import { libelle } from '../../../../shared/jeux/catalogue.js';
import { imageDuJeu, phraseDuJeu } from './rayons';

const surCadre = { '&.Mui-focusVisible': { outline: `3px solid ${ds.board.titre}`, outlineOffset: 3 } };
const plein = { ...surCadre, bgcolor: ds.board.titre, color: ds.board.frame, '&:hover': { bgcolor: ds.board.letter } };
const contour = { ...surCadre, color: ds.board.titre, borderColor: ds.board.titre, '&:hover': { borderColor: ds.board.titre, bgcolor: 'rgba(255,255,255,0.1)' } };

/** `onLancer` absent : qui ne lance pas de partie n'a que « Jouer ». */
export default function JeuALaUne({ jeu, onJouer, onLancer }) {
  const { t, i18n } = useTranslation();
  const facon = t(`catalogueJeux.${jeu.modes?.includes('collectif') ? 'seulOuTableau' : 'seul'}`);
  return (
    <Box component="section" aria-labelledby="une-titre" sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, overflow: 'hidden', borderRadius: `${ds.radius.lg}px`, bgcolor: ds.board.frame, color: ds.board.titre }}>
      <Box component="img" src={imageDuJeu(jeu.code)} alt="" width={400} height={300} sx={{ flex: { xs: 'none', md: '0 1 400px' }, width: { xs: '100%', md: 'auto' }, minWidth: 0, height: { xs: 200, md: 300 }, objectFit: 'cover' }} />
      <Box sx={{ flex: { md: '1 1 0' }, minWidth: 0, p: { xs: 2.5, md: 4 }, alignSelf: { md: 'center' } }}>
        <Typography variant="body2">{t('catalogueJeux.aLaUne')}</Typography>
        <Typography id="une-titre" variant="h1" component="h3" sx={{ color: 'inherit', mt: 0.5 }}>{libelle(jeu.titre, i18n.language)}</Typography>
        <Typography sx={{ mt: 1 }}>{phraseDuJeu(jeu, i18n.language)}</Typography>
        <Typography variant="body2" sx={{ mt: 1 }}>{t('catalogueJeux.defis', { count: jeu.defis.length })}, {facon}</Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, mt: 2.5 }}>
          <Button variant="contained" disableElevation sx={plein} aria-describedby="une-titre" onClick={() => onJouer(jeu)}>{t('catalogueJeux.jouer')}</Button>
          {onLancer && <Button variant="outlined" sx={contour} aria-describedby="une-titre" onClick={() => onLancer(jeu)}>{t('catalogueJeux.lancer')}</Button>}
        </Box>
      </Box>
    </Box>
  );
}
