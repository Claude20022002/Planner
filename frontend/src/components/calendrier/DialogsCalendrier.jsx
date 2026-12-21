/** Fenêtres du calendrier ouvertes depuis la page : année, semestre, événement, confirmation de date, aperçu des horaires et suppression. */
import ConfirmDialog from '../common/ConfirmDialog';
import AnneeDialog from './AnneeDialog';
import ApercuHoraireDialog from './ApercuHoraireDialog';
import ConfirmationDialog from './ConfirmationDialog';
import EvenementDialog from './EvenementDialog';
import PeriodeDialog from './PeriodeDialog';
import { estSaisonnier } from './constantes';

export default function DialogsCalendrier({ modele: m }) {
  const { t, aSupprimer } = m;
  return (
    <>
      <AnneeDialog etat={m.anneeDialog} setEtat={m.setAnneeDialog} onSubmit={m.enregistrerAnnee} />
      <PeriodeDialog etat={m.periodeDialog} setEtat={m.setPeriodeDialog} onSubmit={m.enregistrerPeriode} />
      {m.evenementDialog.open && (
        <EvenementDialog
          etat={m.evenementDialog} setEtat={m.setEvenementDialog} cibles={m.cibles}
          onSubmit={m.enregistrerEvenement} onTerminer={m.terminerEvenement}
        />
      )}
      <ConfirmationDialog etat={m.confirmation} setEtat={m.setConfirmation} onSubmit={m.confirmer} />
      <ApercuHoraireDialog periode={m.apercuHoraire} onClose={() => m.setApercuHoraire(null)} apresChangement={m.relireEvenements} />
      <ConfirmDialog
        open={Boolean(aSupprimer)}
        title={t('ref.calendar.deleteTitle')}
        message={
          aSupprimer?.type === 'annee'
            ? t('ref.calendar.deleteYearBody', { name: aSupprimer.item.libelle })
            : estSaisonnier(aSupprimer?.item?.type_evenement) && aSupprimer.item.date_confirmee
              ? t('gestion.horaires.supprimerConfirmee', { name: aSupprimer.item.titre })
              : t('ref.calendar.deleteBody', { name: aSupprimer?.item?.titre || aSupprimer?.item?.code })
        }
        onConfirm={m.supprimer}
        onCancel={() => m.setASupprimer(null)}
      />
    </>
  );
}
