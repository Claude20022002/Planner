// Rôle : ce qu'il faut rendre dans un cours (MOB-24) : ses devoirs avec fichier (lot D1), puis ses projets avec leur prochain jalon ; au toucher, la fiche du devoir ou du projet, seuls lieux de dépôt.
import { useTranslation } from 'react-i18next';
import { dateLongue } from '../etudes/format';
import { remplir } from '../etudes/textes';
import { direDevoir } from './devoirsCours';
import Partie, { LignePartie } from './Partie';

export default function BlocARendre({ devoirs = [], projets, tx, langue, onOuvrirDevoir, onOuvrir }) {
  const { t } = useTranslation();
  if (!devoirs.length && !projets.length) return null;
  const jalon = (p) => (p ? t('app.projets.prochainJalon', { titre: p.titre, date: dateLongue(p.date, langue) }) : t('app.projets.aucunJalon'));
  return (
    <Partie titre={tx.titre}>
      {devoirs.map((d) => <LignePartie key={`devoir-${d.id}`} titre={d.titre} details={[direDevoir(d, tx, langue)]} aide={tx.aide} onPress={() => onOuvrirDevoir(d)} />)}
      {projets.map((p) => <LignePartie key={`projet-${p.id}`} titre={remplir(tx.projet, { titre: p.titre })} details={[jalon(p.prochainJalon)]} aide={t('app.projets.ouvrirAide')} onPress={() => onOuvrir(p)} />)}
    </Partie>
  );
}
