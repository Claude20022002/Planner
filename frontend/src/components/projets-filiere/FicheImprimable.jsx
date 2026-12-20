// Contenu commun à la fiche de l'écran et à la feuille sans commandes.
import { useRef } from 'react';
import { Box, Button, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { dateCivile, nomEncadrant } from './modeleProjet';

export default function FicheImprimable({ projet, erreurImpression }) {
  const { t, i18n } = useTranslation();
  const article = useRef(null);
  const date = (jour) => dateCivile(jour, i18n.language);

  const imprimer = () => {
    const fenetre = window.open('', '_blank');
    if (!fenetre) return erreurImpression();
    fenetre.opener = null;
    const document = fenetre.document;
    document.title = projet.titre;
    document.documentElement.lang = i18n.language;
    document.documentElement.dir = i18n.dir();
    const style = document.createElement('style');
    style.textContent = `@page { margin: 17mm; }
      body { color: #171717; font: 11pt/1.45 system-ui, sans-serif; overflow-wrap: anywhere; }
      h2 { font-size: 18pt; } h3 { font-size: 13pt; }
      h2, h3 { break-after: avoid; } li { break-inside: avoid; margin-block: .4em; }
      p { white-space: pre-wrap; }`;
    document.head.append(style);
    document.body.append(document.importNode(article.current, true));
    fenetre.focus();
    fenetre.requestAnimationFrame(() => fenetre.print());
  };

  return <>
    <Box component="article" ref={article} aria-labelledby="titre-projet-filiere" sx={{ overflowWrap: 'anywhere' }}>
      <Typography id="titre-projet-filiere" component="h2" variant="h4" dir="auto">{projet.titre}</Typography>
      <Typography color="text.secondary" dir="auto">{projet.rattachement.nom_cours ?? projet.rattachement.nom_projet_annuel}</Typography>
      {projet.description && <Typography sx={{ marginBlockStart: 2, whiteSpace: 'pre-wrap' }} dir="auto">{projet.description}</Typography>}
      <Typography component="h3" variant="h6" sx={{ marginBlockStart: 2 }}>{t('projetsFiliere.encadrant')}</Typography>
      <Typography><bdi>{nomEncadrant(projet.encadrant_principal) || t('projetsFiliere.sansEncadrant')}</bdi></Typography>
      <Typography component="h3" variant="h6" sx={{ marginBlockStart: 2 }}>{t('projetsFiliere.jalons')}</Typography>
      {projet.jalons.length === 0 && <Typography>{t('projetsFiliere.sansJalon')}</Typography>}
      {projet.jalons.length > 0 && <Box component="ol" sx={{ paddingInlineStart: 3 }}>
        {projet.jalons.map((jalon) => <Box component="li" key={jalon.id_jalon} sx={{ marginBlockEnd: 1 }}>
          <time dateTime={jalon.date_jalon}>{date(jalon.date_jalon)}</time>{' · '}<strong><bdi>{jalon.titre}</bdi></strong>
          {jalon.description && <Typography dir="auto" sx={{ whiteSpace: 'pre-wrap' }}>{jalon.description}</Typography>}
          {jalon.type_livrable && <Typography>{t(`projetsFiliere.attendu_${jalon.type_livrable}`)}</Typography>}
        </Box>)}
      </Box>}
    </Box>
    <Box><Button variant="outlined" onClick={imprimer} sx={{ minBlockSize: 44 }}>{t('projetsFiliere.imprimer')}</Button></Box>
  </>;
}
