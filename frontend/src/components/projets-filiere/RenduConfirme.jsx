// Métadonnées confirmées et liens privés, sans charger les octets en avance.
import { Link, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { aujourdhui } from '../../../../shared/dates.js';
import { projetsFiliere } from '../../services/api';
import { cible, lienHttps } from './modeleLivrables';
import { dateCivile } from './modeleProjet';

export default function RenduConfirme({ id, jalon, rendu }) {
  const { t, i18n } = useTranslation();
  const { fichier, lien, canal, remis_le, id_encadrant, confirme_le } = rendu;
  const adresse = lienHttps(lien);
  const poids = (taille) => {
    const mio = taille >= 1024 * 1024;
    const valeur = new Intl.NumberFormat(i18n.language, { maximumFractionDigits: 1 }).format(taille / (mio ? 1024 * 1024 : 1024));
    return t(mio ? 'projetsFiliere.mio' : 'projetsFiliere.kio', { poids: valeur });
  };
  return <Stack spacing={0.5} sx={{ overflowWrap: 'anywhere' }}>
    {canal === 'papier' && <Typography>{t('projetsFiliere.remiseAttestee', { date: dateCivile(remis_le, i18n.language), id: id_encadrant })}</Typography>}
    {canal === 'numerique' && confirme_le && <Typography>{t('projetsFiliere.renduConfirmeLe', { date: dateCivile(aujourdhui(confirme_le), i18n.language) })}</Typography>}
    {fichier && <Typography>
      <Link sx={{ ...cible, display: 'inline-flex', alignItems: 'center' }}
        href={projetsFiliere.lienRendu(id, jalon, rendu.id_rendu)} download><bdi>{fichier.nom}</bdi></Link>
      {' · '}{poids(fichier.taille)}
    </Typography>}
    {adresse && <Typography><Link sx={{ ...cible, display: 'inline-flex', alignItems: 'center' }}
      href={adresse} target="_blank" rel="noopener noreferrer"><bdi>{lien}</bdi></Link></Typography>}
  </Stack>;
}
