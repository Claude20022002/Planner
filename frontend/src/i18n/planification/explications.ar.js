/** نصوص أسباب EDT-03 للموقع (EDT-09 E2). الرموز والمفاتيح نفسها كما في كتالوج الخادم `CATALOGUE_MOTIFS`. */
export default {
  requiert_manquant: {
    libelle: 'إعداد مطلوب غير موجود',
    cle_solution: 'renseigner_reglage',
    solution: 'أدخل الإعداد المطلوب.',
  },
  borne_depassee: {
    libelle: 'تجاوز حدّ الإعداد',
    cle_solution: 'ajuster_reglages',
    solution: 'عدّل القيم إلى الحد المذكور.',
  },
  exclusion_mutuelle: {
    libelle: 'إعدادات غير متوافقة',
    cle_solution: 'choisir_reglage',
    solution: 'اختر أيّ الإعدادين تستعمل.',
  },
  place_insuffisante: {
    libelle: 'لا يكفي الوقت المتبقي بعد الفترات الممنوعة',
    cle_solution: 'ouvrir_creneau_ou_revoir_plage',
    solution: 'افتح حصة زمنية مناسبة أو راجع الفترة المذكورة.',
  },
  sans_enseignant: {
    libelle: 'لا يوجد أستاذ رئيسي',
    cle_solution: 'affecter_enseignant',
    solution: 'عيّن أستاذًا رئيسيًا.',
  },
  sans_groupe: {
    libelle: 'لا يوجد فوج مرتبط',
    cle_solution: 'rattacher_groupe',
    solution: 'اربط فوجًا.',
  },
  aucune_salle: {
    libelle: 'لا توجد قاعة مناسبة',
    cle_solution: 'ajouter_salle',
    solution: 'أضف قاعة تلبي الحاجة.',
  },
  aucun_creneau: {
    libelle: 'لا توجد حصة زمنية مناسبة',
    cle_solution: 'ouvrir_creneau',
    solution: 'افتح حصة زمنية يستطيع فيها الفريق التدريس.',
  },
  salles_insuffisantes: {
    libelle: 'ساعات القاعات غير كافية',
    cle_solution: 'ouvrir_salles',
    solution: 'أتح ساعات قاعات أكثر في الحصص الزمنية الصالحة.',
  },
  enseignant_surcharge: {
    libelle: 'العبء يفوق الساعات المتاحة',
    cle_solution: 'reaffecter_cours',
    solution: 'أعد توزيع جزء من الدروس.',
  },
  groupe_surcharge: {
    libelle: 'ساعات الفوج غير كافية',
    cle_solution: 'etaler_seances',
    solution: 'وزّع الحصص على الحصص الزمنية للفوج.',
  },
  doubles_insuffisantes: {
    libelle: 'الحصص المزدوجة غير كافية',
    cle_solution: 'ouvrir_creneaux_consecutifs',
    solution: 'افتح حصصًا زمنية متتالية.',
  },
  plafond_hebdomadaire: {
    libelle: 'عبء يتجاوز السقف الأسبوعي',
    cle_solution: 'repartir_charge',
    solution: 'وزّع العبء بين الأساتذة.',
  },
  disponibilites_insuffisantes: {
    libelle: 'أوقات التوفر قصيرة جدًا',
    cle_solution: 'ouvrir_disponibilites',
    solution: 'اتفق على حصص زمنية إضافية.',
  },
  conflit_salle: {
    libelle: 'القاعة مشغولة',
    cle_solution: 'changer_salle_ou_creneau',
    solution: 'غيّر القاعة أو الحصة الزمنية.',
  },
  conflit_enseignant: {
    libelle: 'الأستاذ مشغول',
    cle_solution: 'deplacer_seance',
    solution: 'انقل إحدى الحصتين.',
  },
  conflit_groupe: {
    libelle: 'الفوج مشغول',
    cle_solution: 'deplacer_seance_groupe',
    solution: 'انقل إحدى حصص الفوج المعني.',
  },
  capacite: {
    libelle: 'سعة القاعة غير كافية',
    cle_solution: 'choisir_salle_capacite',
    solution: 'اختر قاعة كبيرة بما يكفي.',
  },
  type_salle: {
    libelle: 'نوع القاعة غير مناسب',
    cle_solution: 'choisir_type_salle',
    solution: 'اختر نوع القاعة المطلوب.',
  },
  equipements: {
    libelle: 'تجهيز مطلوب غير موجود',
    cle_solution: 'choisir_salle_equipee',
    solution: 'اختر قاعة مجهزة.',
  },
  salle_requise: {
    libelle: 'قاعة مطلوبة للحضور',
    cle_solution: 'attribuer_salle',
    solution: 'خصّص قاعة للحصة.',
  },
  grille_regime: {
    libelle: 'حصة زمنية خارج الجدول',
    cle_solution: 'choisir_creneau_grille',
    solution: 'اختر حصة زمنية من جدول الفوج.',
  },
  creneaux_consecutifs: {
    libelle: 'مطلوب حصتان زمنيتان متتاليتان',
    cle_solution: 'choisir_creneaux_consecutifs',
    solution: 'اختر حصتين زمنيتين متتاليتين.',
  },
  enseignant_indisponible: {
    libelle: 'الأستاذ غير متاح',
    cle_solution: 'choisir_creneau_enseignant',
    solution: 'اختر حصة زمنية يكون فيها هذا الأستاذ متاحًا.',
  },
  max_heures_groupe: {
    libelle: 'السقف اليومي للفوج',
    cle_solution: 'deplacer_autre_jour',
    solution: 'انقل حصة إلى يوم آخر.',
  },
  max_heures_enseignant: {
    libelle: 'السقف اليومي للأستاذ',
    cle_solution: 'repartir_cours_prevoir_jours',
    solution: 'وزّع الدروس على عدة أيام.',
  },
  trajet_campus: {
    libelle: 'وقت التنقل غير كافٍ',
    cle_solution: 'espacer_seances',
    solution: 'باعد بين الحصص أو اجمعها في الحرم نفسه.',
  },
  plage_interdite: {
    libelle: 'فترة تمنعها المؤسسة',
    cle_solution: 'choisir_hors_plage',
    solution: 'اختر حصة زمنية خارج الفترة الممنوعة.',
  },
  plafond_par_jour: {
    libelle: 'سقف يومي حددته المؤسسة',
    cle_solution: 'deplacer_autre_jour',
    solution: 'انقل حصة إلى يوم آخر.',
  },
  repartition: {
    libelle: 'توزيع حددته المؤسسة',
    cle_solution: 'repartir_seances',
    solution: 'وزّع الحصص وفق القاعدة المعروضة.',
  },
  ensemble_ou_separe: {
    libelle: 'حصص يجب جمعها أو فصلها',
    cle_solution: 'ajuster_relation',
    solution: 'عدّل الحصص الزمنية وفق العلاقة المعروضة.',
  },
  evenement: {
    libelle: 'حصة زمنية محجوزة في التقويم',
    cle_solution: 'deplacer_hors_evenement',
    solution: 'انقل الحصة خارج الحدث.',
  },
  date_passee: {
    libelle: 'تاريخ الحصة قد مضى',
    cle_solution: 'choisir_date_a_venir',
    solution: 'اختر تاريخًا قادمًا.',
  },
  jour_creneau: {
    libelle: 'يوم الحصة الزمنية يختلف عن التاريخ',
    cle_solution: 'choisir_creneau_du_jour',
    solution: 'اختر حصة زمنية من يوم الحصة.',
  },
  salle_indisponible: {
    libelle: 'القاعة خارج الخدمة',
    cle_solution: 'choisir_salle_en_service',
    solution: 'اختر قاعة في الخدمة.',
  },
  introuvable: {
    libelle: 'مرجع الحصة غير موجود',
    cle_solution: 'rouvrir_seance',
    solution: 'أعد فتح الحصة واختر مرجعًا متاحًا.',
  },
  placement_a_verifier: {
    libelle: 'موضع يحتاج إلى تحقق',
    cle_solution: 'verifier_creneau',
    solution: 'تحقق من هذه الحصة الزمنية في الجدول.',
  },
  motif_non_etabli: {
    libelle: 'سبب عدم البرمجة غير محدد',
    cle_solution: 'verifier_creneaux_et_salles',
    solution: 'راجع الحصص الزمنية والقاعات المناسبة ثم أعد التشغيل.',
  },
};
