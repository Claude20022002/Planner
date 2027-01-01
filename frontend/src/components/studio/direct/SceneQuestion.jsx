import { useTranslation } from 'react-i18next';
import { Check } from '@mui/icons-material';
import MediaQuestion from '../MediaQuestion';
import ReponseQuestion from '../reponses/ReponseQuestion';
import ReponsesProjetees from './ReponsesProjetees';
import { bonneReponseEcrite, lignesReponses } from './lignesTableau';
import { correctionDe } from './outilsDirect';

// Au-delà, l'énoncé passe en plus petit pour laisser la place aux réponses
const ENONCE_LONG = 110;

/**
 * Question au tableau : l'énoncé, l'image, le son ou la vidéo choisis par l'enseignant, puis les réponses.
 * Un mot ou un nombre s'écrit sur le téléphone : le tableau n'a pas de champ. Les autres types sans choix
 * (ordre, association…) gardent leur affichage du Studio, en lecture seule.
 */
export default function SceneQuestion({ vue, srcMedia }) {
  const { t } = useTranslation();
  const { question, correction, media } = vue;
  const lignes = lignesReponses(question, { correction, recues: vue.reponses_recues, vrai: t('studio.question.vrai'), faux: t('studio.question.faux') });
  const ecrite = bonneReponseEcrite(question, correction);
  const plusCite = Math.max(1, ...(correction?.nuage ?? []).map((m) => m.nombre));
  return (
    <>
      <p className="fil">{t('direct.ecran.question', { n: vue.index + 1, total: vue.total })}</p>
      <h2 className={question.enonce.length > ENONCE_LONG ? 'long' : undefined}>
        <bdi>{question.enonce}</bdi>
      </h2>
      <div className={media ? 'avec-media' : undefined}>
        {media && (
          <div className={`media ${media.type}`}>
            <MediaQuestion media={media} src={srcMedia} extrait={question.extrait} />
          </div>
        )}
        <div>
          {lignes && <ReponsesProjetees lignes={lignes} />}
          {ecrite === '' && (
            <p className="ecrite">
              {t('direct.ecran.ecrireTelephone')} {question.unite && <bdi>({question.unite})</bdi>}
            </p>
          )}
          {ecrite && (
            <p className="ecrite juste">
              <Check aria-hidden="true" /> {t('direct.ecran.bonneReponse')} : <bdi>{ecrite}</bdi>
            </p>
          )}
          {!lignes && ecrite === null && (
            <div className="reponse-studio">
              <ReponseQuestion question={question} valeur={null} desactive correction={correction ? correctionDe(correction.bonne_reponse) : null} />
            </div>
          )}
          {correction?.nuage?.length > 0 && (
            <ul className="mots" aria-label={t('direct.ecran.nuage')}>
              {correction.nuage.map((m) => (
                <li key={m.texte} className={m.nombre === plusCite ? 'fort' : undefined} style={{ '--taille': 1.3 + (m.nombre / plusCite) * 1.6 }}>
                  <span dir="auto">{m.texte}</span> <small>{m.nombre}</small>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      {correction && (
        <p className="bilan">
          <b>{t('direct.ecran.justes', { justes: correction.justes, recues: vue.reponses_recues })}</b>
          {correction.explication && <span dir="auto"> {correction.explication}</span>}
        </p>
      )}
    </>
  );
}
