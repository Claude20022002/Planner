// Textes de l'attente d'une génération (EDT-11), relus selon unslop (RI-60).
export default {
  title: 'Génération en cours',
  // La période, puis les filières (ou « toutes les filières »)
  scope: '{{periode}} · {{filieres}}',
  steps: { preparation: 'Préparation', calcul: 'Calcul de la semaine type', placement: 'Placement sur les semaines' },
  stepState: { done: 'terminée', current: 'en cours', todo: 'à venir' },
  now: {
    preparation: 'Lecture des enseignements, des salles et des disponibilités.',
    calcul: 'Chaque séance de la semaine type reçoit un créneau et une salle.',
    placement: 'La semaine type est recopiée sur les semaines du semestre.',
  },
  progress: 'Avancement : {{etape}}',
  best: 'Meilleure solution trouvée',
  placed_one: '{{count}} séance placée sur {{total}}',
  placed_other: '{{count}} séances placées sur {{total}}',
  searching: 'Recherche d’une première solution.',
  kept: 'Solution retenue : {{placees}} séances sur {{total}}.',
  seconds: '{{s}} s',
  minutes: '{{m}} min {{s}} s',
  since: 'Lancée il y a {{duree}}',
  limit: 'Le calcul s’arrête au plus tard dans {{duree}}.',
  stop: 'Arrêter et garder cette solution',
  stopping: 'Arrêt demandé',
  stopped: 'Arrêt demandé. La solution trouvée est en cours de placement.',
  almostDone: 'Placement en cours, presque fini.',
  help: 'Vous pouvez quitter la page. La génération continue et vous la retrouverez ici.',
  done: 'Génération terminée.',
};
