// Rôle : rappel en tête d'un formulaire quand plusieurs champs sont à corriger ; un seul se lit déjà sous son champ.
import { useTranslation } from 'react-i18next';
import ErreurAction from '../ui/ErreurAction';

export default function RappelErreurs({ nombre }) {
  const { t } = useTranslation();
  return nombre > 1 ? <ErreurAction muette>{t('app.formulaire.aCorriger', { count: nombre })}</ErreurAction> : null;
}
