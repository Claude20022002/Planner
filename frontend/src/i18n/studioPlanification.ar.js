/** نصوص استوديو التخطيط (EDT-09 E2، شاشات القراءة). المفاتيح نفسها كما في الملف الفرنسي. */
export default {
  titre: 'استوديو التخطيط',
  menu: 'استوديو التخطيط',
  zones: { bandeau: 'الأسبوع المعروض', grille: 'جدول الأسبوع' },
  vue: {
    type: 'عرض',
    groupe: 'فوج',
    enseignant: 'أستاذ',
    salle: 'قاعة',
    entite: 'فوج أو أستاذ أو قاعة',
    aucune: 'لا يوجد ما يُختار',
  },
  semaine: {
    du: 'أسبوع {{date}}',
    precedente: 'الأسبوع السابق',
    suivante: 'الأسبوع التالي',
  },
  etats: {
    premiere: 'اختر فوجًا لعرض أسبوعه. يمكنك بعد ذلك اختيار أساتذته وقاعاته.',
    chargement: 'قراءة الأسبوع',
    vide: 'لا توجد حصص هذا الأسبوع.',
    erreur: 'تعذّرت قراءة الأسبوع.',
    introuvable: 'هذا الفوج أو الأستاذ أو القاعة غير موجود، أو خارج نطاقك.',
    interdit: 'لا يمكن لحسابك قراءة جداول الحصص.',
    reessayer: 'أعد المحاولة',
  },
  annonce: {
    chargee: 'أسبوع {{date}}: عدد الحصص {{nombre}}.',
    case: '{{jour}}، {{heures}}: {{verdict}}',
  },
  verdict: {
    possible: 'شاغر',
    possible_mais: 'ممكن، ولكن',
    impossible: 'غير ممكن',
    actuel: 'الحصة الزمنية الحالية',
    calcul: 'جارٍ التحقق…',
  },
  grille: {
    aide: 'اضغط Enter أو انقر لاختيار حصة: تبيّن كل خانة عندئذ هل يمكن نقلها إليها. يعيدك Escape إلى الحصص.',
    jour: '{{jour}} {{date}}',
    heures: '{{debut}} – {{fin}}',
    caseVide: 'شاغر',
    seances: 'عدد الحصص: {{nombre}}',
    pasDeCreneau: 'لا توجد حصة زمنية',
  },
  seance: {
    sansSalle: 'دون قاعة',
    choisie: 'الحصة المختارة',
    statut: {
      planifie: 'مبرمجة',
      confirme: 'مؤكدة',
      realise: 'منجزة',
      annule: 'ملغاة',
      reporte: 'مؤجلة',
      a_reprogrammer: 'تُعاد برمجتها',
    },
  },
};
