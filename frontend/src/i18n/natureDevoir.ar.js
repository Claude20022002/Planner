/** نوع العمل المطلوب في الواجب والصيغ المقبولة (COU-19). */
export default {
  titre: 'نوع العمل',
  natures: { rapport: 'تقرير', presentation: 'عرض تقديمي', manuscrit: 'عمل مكتوب بخط اليد', autre: 'عمل آخر' },
  formats: {
    rapport: 'PDF أو Word (.docx)',
    presentation: 'PowerPoint (.pptx) أو PDF',
    manuscrit: 'صورة (JPEG أو PNG أو WebP) أو PDF',
    autre: 'PDF أو Word (.docx) أو PowerPoint (.pptx) أو صورة',
  },
  formatsAcceptes: 'الصيغ المقبولة: {{formats}}.',
  aRendreEn: 'الصيغ المقبولة: {{formats}}.',
  mauvaisFormat: 'صيغة هذا الملف غير مناسبة. الصيغ المقبولة: {{formats}}. اختر ملفًا آخر.',
  accepter: 'قبول جميع الصيغ',
  confirmer: 'هل تريد قبول جميع الصيغ لهذا الواجب؟',
  effet: 'سيتمكن الطلاب من تسليم عملهم بإحدى هذه الصيغ: {{formats}}. لن يمكنك العودة إلى « {{nature}} ».',
  ouverts: 'جميع الصيغ مقبولة.',
  nonConfirme: 'لم يتأكد التغيير. أعد المحاولة.',
};
