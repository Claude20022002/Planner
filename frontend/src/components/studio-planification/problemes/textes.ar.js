/**
 * Textes de l'onglet « Problèmes » du studio (EDT-09 P2), en arabe, sous `studioPlanification.problemes`.
 * Les règles viennent du catalogue d'EDT-03 (`planification.explications`). Chaque clé comptée a ses six formes.
 */
const six = (zero, one, two, few, many, other) => ({ zero, one, two, few, many, other });
/** Les six formes du pluriel arabe d'une clé : `cle_zero` … `cle_other`. */
const pluriel = (cle, formes) => Object.fromEntries(Object.entries(formes).map(([forme, texte]) => [`${cle}_${forme}`, texte]));

export default {
  region: 'مشكلات يجب التنبيه إليها',
  recherche: {
    libelle: 'ابحث في المشكلات',
    effacer: 'امسح البحث',
    aucun: 'لا توجد مشكلة تطابق «{{texte}}».',
  },
  etats: {
    vide: 'لا توجد مشكلات.',
    chargement: 'جارٍ حساب المشكلات…',
    erreur: 'تعذّر حساب المشكلات.',
    reessayer: 'أعد المحاولة',
    actualiser: 'تحديث',
    calcule: 'محسوبة على الجدول المحفوظ، في الساعة {{heure}}.',
    ...pluriel('enAttente', six(
      'لا توجد تغييرات غير مطبّقة.', 'تغييرك غير المطبّق غير محسوب هنا.', 'تغييراك غير المطبّقين غير محسوبين هنا.',
      '{{count}} تغييرات غير مطبّقة غير محسوبة هنا.', '{{count}} تغييرًا غير مطبّق غير محسوب هنا.', '{{count}} تغيير غير مطبّق غير محسوب هنا.',
    )),
  },
  gravite: { bloquant: 'يمنع', a_savoir: 'للعلم' },
  sections: {
    seances_en_conflit: 'حصص متعارضة',
    seances_sans_place: 'حصص بلا موعد',
    salles_trop_petites: 'قاعات صغيرة جدًا',
    charges_enseignants: 'أساتذة فوق عبئهم',
    enseignants_indisponibles: 'أساتذة غير متاحين لحصة',
    autres_regles: 'قواعد أخرى غير محترمة',
    enseignements_sans_enseignant: 'مقررات بلا أستاذ',
    disponibilites_manquantes: 'إتاحات ناقصة',
    demandes_report: 'طلبات تأجيل قيد الانتظار',
    enseignements_en_retard: 'مقررات متأخرة',
  },
  compte: {
    ...pluriel('problemes', six('لا مشكلة', 'مشكلة واحدة', 'مشكلتان', '{{count}} مشكلات', '{{count}} مشكلة', '{{count}} مشكلة')),
    ...pluriel('seances', six('لا حصة', 'حصة واحدة', 'حصتان', '{{count}} حصص', '{{count}} حصة', '{{count}} حصة')),
    heures: '{{heures}} س',
  },
  titres: {
    conflit_salle: 'القاعة {{salle}} محجوزة أكثر من مرة {{jour}}',
    conflit_enseignant: 'لدى {{enseignant}} حصتان في الوقت نفسه {{jour}}',
    conflit_groupe: 'لدى {{groupe}} حصتان في الوقت نفسه {{jour}}',
    capacite: 'القاعة {{salle}} صغيرة جدًا',
    charge: '{{enseignant}} يتجاوز عبئه',
    indisponible: '{{enseignant}} غير متاح لحصة',
    autre: '{{regle}}',
    heures_sans_place: '{{enseignement}}: تنقص {{heures}} س من {{prevues}}',
    ...pluriel('a_reprogrammer', six(
      '{{enseignement}}: لا حصة لإعادة البرمجة', '{{enseignement}}: حصة واحدة لإعادة البرمجة', '{{enseignement}}: حصتان لإعادة البرمجة',
      '{{enseignement}}: {{count}} حصص لإعادة البرمجة', '{{enseignement}}: {{count}} حصة لإعادة البرمجة', '{{enseignement}}: {{count}} حصة لإعادة البرمجة',
    )),
    sans_enseignant: '{{enseignement}} بلا أستاذ',
    disponibilite_manquante: 'لم يصرّح {{enseignant}} بأي إتاحة',
    demande_report: '{{enseignant}} يطلب تأجيلًا',
    en_retard: '{{enseignement}} متأخر: {{realisees}} س منجزة من {{attendues}} متوقعة',
  },
  phrases: {
    heures_sans_place: 'هذا الأسبوع: {{libres}} مواعيد شاغرة من {{total}}.',
    heures_sans_place_sans_analyse: 'لا تُحلَّل المواعيد إلا للمقررات الأكثر نقصًا.',
    a_reprogrammer: 'قُبل التأجيل دون تاريخ جديد.',
    disponibilite_manquante: 'أستاذ متعاقد على الفترة، دون إتاحة مصرّح بها.',
    demande_report: 'الطلب ينتظر ردًا.',
    en_retard: 'الإيقاع المتوقع يحتسب الأسابيع التي مضت.',
    ...pluriel('hors_portee', six(
      'لا حصة أخرى خارج نطاقك.', 'حصة أخرى خارج نطاقك معنية.', 'حصتان أخريان خارج نطاقك معنيتان.',
      '{{count}} حصص أخرى خارج نطاقك معنية.', '{{count}} حصة أخرى خارج نطاقك معنية.', '{{count}} حصة أخرى خارج نطاقك معنية.',
    )),
  },
  detail: {
    bouton: 'التفاصيل',
    ...pluriel('groupeSeances', six(
      '{{groupe}}: لا حصة', '{{groupe}}: حصة واحدة', '{{groupe}}: حصتان', '{{groupe}}: {{count}} حصص', '{{groupe}}: {{count}} حصة', '{{groupe}}: {{count}} حصة',
    )),
    effectif: '{{groupe}}: {{effectif}} شخصًا لـ {{limite}} مقعدًا',
    jour: '{{jour}}: {{regle}}',
    ...pluriel('cause', six(
      '{{cause}}: لا موعد', '{{cause}}: موعد واحد', '{{cause}}: موعدان',
      '{{cause}}: {{count}} مواعيد', '{{cause}}: {{count}} موعدًا', '{{cause}}: {{count}} موعد',
    )),
    etat: {
      propose: 'مقترح، لم يُقبل بعد',
      aucun: 'لا أستاذ',
      en_attente: 'في انتظار الإدارة',
      a_confirmer: 'ينتظر تأكيد الأستاذ',
    },
    seance: '{{jour}}، {{debut}} – {{fin}} · {{cours}}',
  },
  actions: {
    ouvrir_tableau: 'افتح في الجدول',
    voir_creneaux: 'اعرض المواعيد الممكنة',
    reajuster: 'أعد الترتيب حولها',
    choisir_enseignant: 'اختر أستاذًا',
    dedoubler_groupe: 'قسّم الفوج',
    ouvrir_preparation: 'افتح التحضير',
    ouvrir_demande: 'افتح الطلب',
  },
  ignorer: {
    ignorer: 'تجاهل',
    ignore: 'تجاهلتَه',
    neplus: 'أوقف التجاهل',
  },
  inconnu: {
    salle: 'قاعة',
    enseignant: 'أستاذ',
    groupe: 'فوج',
    enseignement: 'مقرر',
    cours: 'مقرر',
  },
};
