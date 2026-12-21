// Libellés français, anglais et arabes des liens de Bibliothèque.
export const fr = {
  titre: 'Liens de l’école', gestion: 'Gérer les liens de l’école', titreLien: 'Titre du lien', adresse: 'Adresse HTTPS',
  aideAdresse: 'Saisissez l’adresse complète, en commençant par https://.', description: 'Description (facultative)', public: 'Public visé',
  publics: { tous: 'Toute l’école', etudiants: 'Étudiants', enseignants: 'Enseignants' },
  actif: 'Publié', retire: 'Retiré', ajouter: 'Ajouter un lien', modifier: 'Modifier le lien', retirer: 'Retirer le lien',
  reactiver: 'Réactiver le lien', annuler: 'Annuler', enregistrer: 'Enregistrer', enregistre: 'Lien enregistré',
  confirmerRetrait: 'Retirer « {{titre}} » de la Bibliothèque ? Vous pourrez le réactiver.',
  vide: 'Aucun lien à afficher.', fermee: 'La Bibliothèque est fermée pour cet établissement.',
  chargement: 'Chargement des liens', chargementEchoue: 'Impossible de charger les liens. Vérifiez votre connexion et réessayez.',
  enregistrementEchoue: 'Impossible d’enregistrer ce lien. Réessayez.', reessayer: 'Réessayer', pages: 'Pages de liens',
  pagination: { page: 'Page {{numero}}', first: 'Première page', last: 'Dernière page', next: 'Page suivante', previous: 'Page précédente', 'start-ellipsis': 'Pages précédentes', 'end-ellipsis': 'Pages suivantes' },
  erreurs: {
    LIEN_TITRE_INVALIDE: 'Saisissez un titre de 200 caractères au plus.',
    LIEN_ADRESSE_INVALIDE: 'Saisissez une adresse HTTPS valide de 2 048 caractères au plus, sans identifiants.',
    LIEN_DESCRIPTION_INVALIDE: 'La description doit tenir en 2 000 caractères.',
    LIEN_PUBLIC_INVALIDE: 'Choisissez un public dans la liste.',
    DROIT_REQUIS: 'Votre compte n’a plus le droit de gérer les liens.',
  },
};

export const en = {
  titre: 'School links', gestion: 'Manage school links', titreLien: 'Link title', adresse: 'HTTPS address',
  aideAdresse: 'Enter the full address, starting with https://.', description: 'Description (optional)', public: 'Audience',
  publics: { tous: 'Everyone at the school', etudiants: 'Students', enseignants: 'Teachers' },
  actif: 'Published', retire: 'Withdrawn', ajouter: 'Add a link', modifier: 'Edit link', retirer: 'Withdraw link',
  reactiver: 'Publish again', annuler: 'Cancel', enregistrer: 'Save', enregistre: 'Link saved',
  confirmerRetrait: 'Withdraw “{{titre}}” from the Library? You can publish it again later.',
  vide: 'There are no links to display.', fermee: 'The Library is closed for this school.',
  chargement: 'Loading links', chargementEchoue: 'Could not load the links. Check your connection and try again.',
  enregistrementEchoue: 'Could not save this link. Try again.', reessayer: 'Try again', pages: 'Link pages',
  pagination: { page: 'Page {{numero}}', first: 'First page', last: 'Last page', next: 'Next page', previous: 'Previous page', 'start-ellipsis': 'Earlier pages', 'end-ellipsis': 'Later pages' },
  erreurs: {
    LIEN_TITRE_INVALIDE: 'Enter a title of up to 200 characters.',
    LIEN_ADRESSE_INVALIDE: 'Enter a valid HTTPS address of up to 2,048 characters without credentials.',
    LIEN_DESCRIPTION_INVALIDE: 'The description can contain up to 2,000 characters.',
    LIEN_PUBLIC_INVALIDE: 'Choose an audience from the list.',
    DROIT_REQUIS: 'Your account can no longer manage links.',
  },
};

export const ar = {
  titre: 'روابط المؤسسة', gestion: 'إدارة روابط المؤسسة', titreLien: 'عنوان الرابط', adresse: 'عنوان HTTPS',
  aideAdresse: 'أدخل العنوان الكامل الذي يبدأ بـ https://.', description: 'الوصف (اختياري)', public: 'الفئة المستهدفة',
  publics: { tous: 'جميع أفراد المؤسسة', etudiants: 'الطلبة', enseignants: 'المدرسون' },
  actif: 'منشور', retire: 'مسحوب', ajouter: 'إضافة رابط', modifier: 'تعديل الرابط', retirer: 'سحب الرابط',
  reactiver: 'إعادة النشر', annuler: 'إلغاء', enregistrer: 'حفظ', enregistre: 'تم حفظ الرابط',
  confirmerRetrait: 'هل تريد سحب «{{titre}}» من المكتبة؟ يمكنك إعادة نشره لاحقًا.',
  vide: 'لا توجد روابط للعرض.', fermee: 'المكتبة غير مفعلة في هذه المؤسسة.',
  chargement: 'جارٍ تحميل الروابط', chargementEchoue: 'تعذر تحميل الروابط. تحقق من الاتصال وحاول مجددًا.',
  enregistrementEchoue: 'تعذر حفظ الرابط. حاول مجددًا.', reessayer: 'إعادة المحاولة', pages: 'صفحات الروابط',
  pagination: { page: 'الصفحة {{numero}}', first: 'الصفحة الأولى', last: 'الصفحة الأخيرة', next: 'الصفحة التالية', previous: 'الصفحة السابقة', 'start-ellipsis': 'الصفحات السابقة', 'end-ellipsis': 'الصفحات التالية' },
  erreurs: {
    LIEN_TITRE_INVALIDE: 'أدخل عنوانًا لا يزيد عن 200 حرف.',
    LIEN_ADRESSE_INVALIDE: 'أدخل عنوان HTTPS صالحًا لا يزيد عن 2048 حرفًا وبدون بيانات تسجيل الدخول.',
    LIEN_DESCRIPTION_INVALIDE: 'يجب ألا يتجاوز الوصف 2000 حرف.',
    LIEN_PUBLIC_INVALIDE: 'اختر فئة من القائمة.',
    DROIT_REQUIS: 'لم يعد حسابك مخولًا لإدارة الروابط.',
  },
};
