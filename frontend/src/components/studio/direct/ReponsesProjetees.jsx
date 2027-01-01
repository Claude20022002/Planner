import { useTranslation } from 'react-i18next';
import { Check } from '@mui/icons-material';
import Volet from './Volet';

/**
 * Réponses au tableau, une ligne chacune (lignesTableau.js). À la correction, les barres arrivent sur
 * place : rien ne se déplace. La bonne réponse porte une coche et un mot, jamais la couleur seule.
 */
export default function ReponsesProjetees({ lignes }) {
  const { t, i18n } = useTranslation();
  const corrige = lignes.some((l) => l.nombre !== null);
  const pourCent = new Intl.NumberFormat(i18n.language, { style: 'percent', maximumFractionDigits: 0 });
  return (
    <ol className={corrige ? 'reps corrige' : 'reps'} aria-label={t('direct.ecran.reponses')}>
      {lignes.map((l) => (
        <li key={l.id} className={l.bonne ? 'rep bonne' : 'rep'}>
          <Volet genre={l.bonne ? 'bon' : ''}>{l.lettre}</Volet>
          <div>
            <p>
              <span dir="auto">{l.texte}</span>
              {l.bonne && (
                <em className="marque">
                  <Check aria-hidden="true" /> {t('direct.ecran.bonneReponse')}
                </em>
              )}
            </p>
            <div className="piste" aria-hidden="true">
              {l.part !== null && <i style={{ '--p': l.part }} />}
            </div>
          </div>
          {l.nombre !== null && (
            <div className="nb">
              <b>{l.nombre}</b> <span>{pourCent.format(l.part)}</span>
            </div>
          )}
        </li>
      ))}
    </ol>
  );
}
