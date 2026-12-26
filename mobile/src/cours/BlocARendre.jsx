// Rôle : ce qu'il faut rendre dans un cours (MOB-24, lot A) : ses projets, avec leur prochain jalon ; au toucher, la fiche du projet, seul lieu de dépôt. Les comptes rendus de TD et de TP viennent au lot D.
import { useTranslation } from 'react-i18next';
import { dateLongue } from '../etudes/format';
import { remplir } from '../etudes/textes';
import Partie, { LignePartie } from './Partie';

export default function BlocARendre({ projets, tx, langue, onOuvrir }) {
  const { t } = useTranslation();
  if (!projets.length) return null;
  const jalon = (p) => (p ? t('app.projets.prochainJalon', { titre: p.titre, date: dateLongue(p.date, langue) }) : t('app.projets.aucunJalon'));
  return (
    <Partie titre={tx.titre}>
      {projets.map((p) => <LignePartie key={p.id} titre={remplir(tx.projet, { titre: p.titre })} details={[jalon(p.prochainJalon)]} aide={t('app.projets.ouvrirAide')} onPress={() => onOuvrir(p)} />)}
    </Partie>
  );
}
