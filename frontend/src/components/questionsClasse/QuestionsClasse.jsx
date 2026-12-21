// Panneau du cours, du filtre de la liste au fil ou au brouillon.
import { useEffect, useRef, useState } from 'react';
import { Alert, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import FilQuestion from './FilQuestion';
import ListeQuestions from './ListeQuestions';
import PublicationQuestion from './PublicationQuestion';

export default function QuestionsClasse({ api, groupe, capacites, idFil, definirFil }) {
  const { t } = useTranslation();
  const [composer, setComposer] = useState(false);
  const [avis, annoncer] = useState(null);
  const [revision, setRevision] = useState(0);
  const declencheur = useRef(null);
  const referenceListe = useRef(null);
  const titre = useRef(null);
  const focusRetour = useRef(false);

  useEffect(() => {
    if (idFil || composer || !focusRetour.current) return;
    focusRetour.current = false;
    const cible = declencheur.current?.isConnected ? declencheur.current : (referenceListe.current ?? titre.current);
    cible?.focus();
  }, [idFil, composer]);

  const changer = () => setRevision((n) => n + 1);
  const retour = (message = null) => {
    focusRetour.current = true;
    annoncer(message);
    setComposer(false);
    definirFil(null);
  };

  return (
    <Stack spacing={2}>
      <Typography component="h2" variant="h5" tabIndex={-1} ref={titre}>{t('questionsClasse.titre')}</Typography>
      {!idFil && !composer && avis && <Alert severity="success" role="status">{t(`questionsClasse.${avis}`)}</Alert>}
      <ListeQuestions api={api} cachee={Boolean(idFil || composer)}
        referenceListe={referenceListe} revision={revision} peutPublier={capacites.peut_publier && Boolean(groupe)}
        onPoser={() => {
          annoncer(null);
          declencheur.current = referenceListe.current;
          setComposer(true);
        }} onOuvrir={(id, bouton) => {
          annoncer(null);
          declencheur.current = bouton;
          definirFil(id);
        }} />
      {composer && !idFil && <PublicationQuestion api={api} groupe={groupe} onAnnuler={() => retour()}
        onPublie={(recu) => {
          annoncer('publieeQuestion');
          setComposer(false);
          changer();
          definirFil(recu.id_question);
        }} />}
      {idFil && <FilQuestion key={idFil} api={api} id={idFil} groupe={groupe}
        peutRepondre={capacites.peut_repondre} onRetour={retour}
        avis={avis} annoncer={annoncer} onChanger={changer} />}
    </Stack>
  );
}
