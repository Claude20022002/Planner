// Entrées COU-04. Les capacités de publication et le mandat sont confirmés par le serveur.
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef } from 'react';
import { Box, Button, Skeleton, Stack } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { questionsClasseAPI } from './apiQuestions';
import { hauteurAction, statutAcces, useLecture } from './lecture';
import { AlerteQuestion, EtatLecture } from './EtatsLecture';

const QuestionsClasse = lazy(() => import('./QuestionsClasse'));
const ModerationQuestions = lazy(() => import('./ModerationQuestions'));

export default function EntreeQuestions({ idCours, idGroupe, groupe, role, parametres, setParametres }) {
  const { t, i18n } = useTranslation();
  const api = useMemo(() => questionsClasseAPI.classe(idCours, idGroupe), [idCours, idGroupe]);
  const disponible = role === 'etudiant' || role === 'enseignant';
  const charger = useCallback((signal) => disponible ? api.capacites(signal) : null, [api, disponible]);
  const chargerModeration = useCallback(
    (signal) => role === 'enseignant' ? questionsClasseAPI.moderation({ etat: 'ouverts' }, signal) : null, [role],
  );
  const capacites = useLecture(charger);
  const moderation = useLecture(chargerModeration);
  const onglet = parametres.get('onglet');
  const vue = onglet === 'questions' || onglet === 'signalements' ? onglet : null;
  const entree = useRef(null);
  const panneau = useRef(null);
  const focusEntree = useRef(false);

  const choisir = (valeur) => {
    const url = new URLSearchParams(parametres);
    url.delete('fil');
    if (valeur) url.set('onglet', valeur);
    else url.delete('onglet');
    setParametres(url, { replace: true });
  };
  const definirFil = (id) => {
    const url = new URLSearchParams(parametres);
    if (id) url.set('fil', id);
    else url.delete('fil');
    setParametres(url, { replace: true });
  };

  useEffect(() => {
    if (vue) panneau.current?.focus();
    else if (focusEntree.current) {
      focusEntree.current = false;
      entree.current?.focus();
    }
  }, [vue]);

  const etat = vue === 'questions' ? capacites : moderation;
  return (
    <Box lang={i18n.language} dir={i18n.dir()} sx={{ minInlineSize: 0 }}>
      <Stack direction="row" flexWrap="wrap" useFlexGap gap={1}>
        {vue ? (
          <Button sx={hauteurAction} onClick={() => {
            focusEntree.current = true;
            choisir(null);
          }}>{t('questionsClasse.retourCours')}</Button>
        ) : (
          <>
            {capacites.donnees?.peut_publier && <Button ref={entree} sx={hauteurAction} onClick={() => choisir('questions')}>
              {t('questionsClasse.titre')}
            </Button>}
            {moderation.donnees && <Button ref={capacites.donnees ? undefined : entree} sx={hauteurAction} onClick={() => choisir('signalements')}>
              {t('questionsClasse.signalementsNombre', { nombre: new Intl.NumberFormat(i18n.language).format(moderation.donnees.ouverts) })}
            </Button>}
            {[capacites, moderation].filter((e) => e.erreur && !statutAcces(e.erreur)).map((e, i) => (
              <EtatLecture key={i} lecture={e} />
            ))}
          </>
        )}
      </Stack>
      {vue && (
        <Box ref={panneau} tabIndex={-1} sx={{ py: 2 }}>
          {!etat.donnees && (etat.attente || etat.erreur ? <EtatLecture lecture={etat} /> : <AlerteQuestion cle="inaccessible" />)}
          {etat.donnees && (
            <Suspense fallback={<Skeleton variant="rounded" height={100} aria-label={t('questionsClasse.charger')} />}>
              {vue === 'questions' ? <QuestionsClasse api={api} groupe={groupe}
                capacites={capacites.donnees} idFil={parametres.get('fil')} definirFil={definirFil} />
                : <ModerationQuestions onChanger={moderation.lire} />}
            </Suspense>
          )}
        </Box>
      )}
    </Box>
  );
}
