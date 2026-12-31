import { useTranslation } from 'react-i18next';
import Volet from './Volet';
import { joueursAuTableau } from './lignesTableau';

/**
 * Classement au tableau, comme un panneau des départs : les dix premiers et, quand la classe en a, ses
 * groupes de TP. À la fin, les trois premiers rangs passent en grand.
 */

function Rangs({ lignes, libelle, classe, premier = false }) {
  const { t, i18n } = useTranslation();
  return (
    <ol className={classe} aria-label={libelle}>
      {lignes.map((l) => (
        <li key={l.id_user ?? l.id ?? l.nom} className="rang">
          <Volet genre={premier && l.rang === 1 ? 'premier' : ''} aria-label={l.rang === 1 ? t('direct.rang_un') : t('direct.rang', { rang: l.rang })} role="img">
            {l.rang}
          </Volet>
          <span dir="auto">{[l.prenom, l.nom].filter(Boolean).join(' ')}</span>
          <b>{t('direct.pointsAffiches', { count: l.points, points: new Intl.NumberFormat(i18n.language).format(l.points) })}</b>
        </li>
      ))}
    </ol>
  );
}

export default function ClassementProjete({ classement, equipes }) {
  const { t } = useTranslation();
  if (!classement?.length) return <p className="bilan">{t('direct.ecran.aucunJoueur')}</p>;
  return (
    <div className={equipes?.length ? 'depart' : 'depart seul'}>
      <div>
        {equipes?.length > 0 && <h3>{t('direct.ecran.etudiants')}</h3>}
        <Rangs lignes={joueursAuTableau(classement)} libelle={t('direct.ecran.classement')} />
      </div>
      {equipes?.length > 0 && (
        <div>
          <h3>{t('direct.ecran.equipes')}</h3>
          <Rangs lignes={equipes} libelle={t('direct.ecran.equipes')} />
        </div>
      )}
    </div>
  );
}

export function FinProjetee({ classement, equipes }) {
  const { t } = useTranslation();
  const joueurs = joueursAuTableau(classement);
  if (!joueurs.length) return <p className="bilan">{t('direct.ecran.aucunJoueur')}</p>;
  const suite = joueurs.filter((j) => j.rang > 3);
  return (
    <>
      <Rangs lignes={joueurs.filter((j) => j.rang <= 3)} libelle={t('direct.podium')} classe="podium" premier />
      {suite.length > 0 && <Rangs lignes={suite} libelle={t('direct.ecran.suite')} classe="suite" />}
      {equipes?.length > 0 && (
        <div className="equipes-fin">
          <h3>{t('direct.ecran.equipes')}</h3>
          <Rangs lignes={equipes} libelle={t('direct.ecran.equipes')} classe="suite" />
        </div>
      )}
    </>
  );
}
