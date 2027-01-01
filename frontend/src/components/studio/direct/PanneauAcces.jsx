import { useTranslation } from 'react-i18next';
import { lienQuiz } from '../outils';
import useQrCode from '../useQrCode';
import { CodeEnVolets } from './Volet';

/**
 * Panneau de gauche du tableau : le QR code et le code restent visibles pendant toute la partie, pour
 * les retardataires, avec le chrono et les réponses reçues. À la fin, plus rien à rejoindre : ils partent.
 */

// Au-delà, les cases deviennent trop petites pour se compter : une barre les remplace
const CASES_MAX = 64;

function Arrivages({ recues, joueurs }) {
  if (joueurs > CASES_MAX) return <Jauge part={recues / joueurs} />;
  return (
    <div className="arrivages" aria-hidden="true">
      {Array.from({ length: joueurs }, (_, i) => (
        <i key={i} className={i < recues ? 'la' : undefined} />
      ))}
    </div>
  );
}

const Jauge = ({ part }) => (
  <div className="jauge" aria-hidden="true">
    <i style={{ '--p': Math.min(1, Math.max(0, part)) }} />
  </div>
);

function Suivi({ vue, restant }) {
  const { t } = useTranslation();
  const recues = t('direct.ecran.recues', { count: vue.reponses_recues, joueurs: vue.joueurs });
  if (vue.etape !== 'question') {
    return (
      <div className="temps">
        <b className="clos">{t('direct.ecran.voteFerme')}</b>
        <small>{recues}</small>
      </div>
    );
  }
  return (
    <>
      {restant !== null && (
        <div className={restant <= 5 ? 'temps presse' : 'temps'}>
          <div role="timer" aria-label={t('direct.chrono', { n: restant })}>
            <b aria-hidden="true">{restant}</b>
            <small aria-hidden="true">{t('direct.ecran.secondes', { count: restant })}</small>
          </div>
          <Jauge part={vue.duree_s ? restant / vue.duree_s : 0} />
        </div>
      )}
      <div className="suivi">
        <span className="recues">{recues}</span>
        <Arrivages recues={vue.reponses_recues} joueurs={vue.joueurs} />
      </div>
    </>
  );
}

export default function PanneauAcces({ vue, restant }) {
  const { t } = useTranslation();
  const lien = lienQuiz(vue.code);
  const qr = useQrCode(lien, 1024);
  if (vue.etape === 'termine') {
    return (
      <div className="acces">
        <div className="temps">
          <b className="clos">{t('direct.ecran.quizTermine')}</b>
          <small>{t('direct.ecran.participants', { count: vue.joueurs })}</small>
        </div>
      </div>
    );
  }
  const attente = vue.etape === 'attente';
  const adresse = <bdi>{`${window.location.host}/quiz`}</bdi>;
  return (
    <div className="acces" role="group" aria-label={t('direct.ecran.rejoindre')}>
      <div className="qr">{qr && <img src={qr} alt={t('studio.passation.qrAlt', { lien })} />}</div>
      <div>
        <CodeEnVolets code={vue.code} libelle={t('direct.ecran.code')} bascule={attente} />
        <small className="adresse">
          {attente && <>{t('direct.ecran.scannez')} </>}
          {adresse}
        </small>
      </div>
      {!attente && <Suivi vue={vue} restant={restant} />}
    </div>
  );
}
