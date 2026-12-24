// Texts of the generation wait screen (EDT-11), checked against unslop (RI-60).
export default {
  title: 'Generation in progress',
  // La période, puis les filières (ou « toutes les filières »)
  scope: '{{periode}} · {{filieres}}',
  steps: { preparation: 'Preparation', calcul: 'Typical week', placement: 'Placing on the weeks' },
  stepState: { done: 'done', current: 'in progress', todo: 'to come' },
  now: {
    preparation: 'Reading the courses, rooms and availability.',
    calcul: 'Each session of the typical week gets a slot and a room.',
    placement: 'The typical week is copied onto the weeks of the semester.',
  },
  progress: 'Progress: {{etape}}',
  best: 'Best solution found',
  placed_one: '{{count}} session placed out of {{total}}',
  placed_other: '{{count}} sessions placed out of {{total}}',
  searching: 'Looking for a first solution.',
  kept: 'Solution kept: {{placees}} sessions out of {{total}}.',
  seconds: '{{s}} s',
  minutes: '{{m}} min {{s}} s',
  since: 'Started {{duree}} ago',
  limit: 'The calculation stops in {{duree}} at the latest.',
  stop: 'Stop and keep this solution',
  stopping: 'Stop requested',
  stopped: 'Stop requested. The solution found is being placed.',
  almostDone: 'Placing the sessions, almost done.',
  help: 'You can leave the page. The generation goes on and you will find it here.',
  done: 'Generation finished.',
};
