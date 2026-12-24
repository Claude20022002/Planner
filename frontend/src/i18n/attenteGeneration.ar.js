// نصوص شاشة انتظار التوليد (EDT-11).
export default {
  title: "التوليد جارٍ",
  // La période, puis les filières (ou « toutes les filières »)
  scope: "{{periode}} · {{filieres}}",
  steps: { preparation: "التحضير", calcul: "حساب الأسبوع النموذجي", placement: "التوزيع على الأسابيع" },
  stepState: { done: "منتهية", current: "جارية", todo: "قادمة" },
  now: {
    preparation: "قراءة المقررات والقاعات والتوفر.",
    calcul: "تحصل كل حصة من الأسبوع النموذجي على موعد وقاعة.",
    placement: "يُنسخ الأسبوع النموذجي على أسابيع الفصل.",
  },
  progress: "التقدّم: {{etape}}",
  best: "أفضل حل وُجد",
  // Six formes de pluriel en arabe : sans elles, i18next retombe sur le français
  placed_zero: "لا حصة موزعة من أصل {{total}}",
  placed_one: "حصة واحدة موزعة من أصل {{total}}",
  placed_two: "حصتان موزعتان من أصل {{total}}",
  placed_few: "{{count}} حصص موزعة من أصل {{total}}",
  placed_many: "{{count}} حصة موزعة من أصل {{total}}",
  placed_other: "{{count}} حصة موزعة من أصل {{total}}",
  searching: "البحث عن حل أول.",
  kept: "الحل المعتمد: {{placees}} حصة من أصل {{total}}.",
  seconds: "{{s}} ث",
  minutes: "{{m}} د {{s}} ث",
  since: "بدأ منذ {{duree}}",
  limit: "يتوقف الحساب بعد {{duree}} على الأكثر.",
  stop: "إيقاف والاحتفاظ بهذا الحل",
  stopping: "طُلب الإيقاف",
  stopped: "طُلب الإيقاف. يجري توزيع الحل الذي وُجد.",
  almostDone: "التوزيع جارٍ، أوشك على الانتهاء.",
  help: "يمكنك مغادرة الصفحة. يستمر التوليد وستجده هنا.",
  done: "انتهى التوليد.",
};
