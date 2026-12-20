export interface JuzMeta {
  number: number;
  name: string;
  startLabel: string;
  endLabel: string;
  surahRange: string;
}

export const JUZ_METADATA: JuzMeta[] = [
  { number: 1, name: 'آلم', startLabel: 'الفاتحة 1', endLabel: 'البقرة 141', surahRange: 'الفاتحة – البقرة' },
  { number: 2, name: 'سَيَقُولُ', startLabel: 'البقرة 142', endLabel: 'البقرة 252', surahRange: 'البقرة' },
  { number: 3, name: 'تِلْكَ الرُّسُلُ', startLabel: 'البقرة 253', endLabel: 'آل عمران 92', surahRange: 'البقرة – آل عمران' },
  { number: 4, name: 'لَنْ تَنَالُوا', startLabel: 'آل عمران 93', endLabel: 'النساء 23', surahRange: 'آل عمران – النساء' },
  { number: 5, name: 'وَالْمُحْصَنَاتُ', startLabel: 'النساء 24', endLabel: 'النساء 147', surahRange: 'النساء' },
  { number: 6, name: 'لَا يُحِبُّ اللَّهُ', startLabel: 'النساء 148', endLabel: 'المائدة 81', surahRange: 'النساء – المائدة' },
  { number: 7, name: 'وَإِذَا سَمِعُوا', startLabel: 'المائدة 82', endLabel: 'الأنعام 110', surahRange: 'المائدة – الأنعام' },
  { number: 8, name: 'وَلَوْ أَنَّنَا', startLabel: 'الأنعام 111', endLabel: 'الأعراف 87', surahRange: 'الأنعام – الأعراف' },
  { number: 9, name: 'قَالَ الْمَلَأُ', startLabel: 'الأعراف 88', endLabel: 'الأنفال 40', surahRange: 'الأعراف – الأنفال' },
  { number: 10, name: 'وَاعْلَمُوا', startLabel: 'الأنفال 41', endLabel: 'التوبة 92', surahRange: 'الأنفال – التوبة' },
  { number: 11, name: 'يَعْتَذِرُونَ', startLabel: 'التوبة 93', endLabel: 'هود 5', surahRange: 'التوبة – هود' },
  { number: 12, name: 'وَمَا مِنْ دَابَّةٍ', startLabel: 'هود 6', endLabel: 'يوسف 52', surahRange: 'هود – يوسف' },
  { number: 13, name: 'وَمَا أُبَرِّئُ', startLabel: 'يوسف 53', endLabel: 'إبراهيم 52', surahRange: 'يوسف – إبراهيم' },
  { number: 14, name: 'رُبَمَا', startLabel: 'الحجر 1', endLabel: 'النحل 128', surahRange: 'الحجر – النحل' },
  { number: 15, name: 'سُبْحَانَ الَّذِي', startLabel: 'الإسراء 1', endLabel: 'الكهف 74', surahRange: 'الإسراء – الكهف' },
  { number: 16, name: 'قَالَ أَلَمْ', startLabel: 'الكهف 75', endLabel: 'طه 135', surahRange: 'الكهف – طه' },
  { number: 17, name: 'اقْتَرَبَ لِلنَّاسِ', startLabel: 'الأنبياء 1', endLabel: 'الحج 78', surahRange: 'الأنبياء – الحج' },
  { number: 18, name: 'قَدْ أَفْلَحَ', startLabel: 'المؤمنون 1', endLabel: 'الفرقان 20', surahRange: 'المؤمنون – الفرقان' },
  { number: 19, name: 'وَقَالَ الَّذِينَ', startLabel: 'الفرقان 21', endLabel: 'النمل 55', surahRange: 'الفرقان – النمل' },
  { number: 20, name: 'أَمَّنْ خَلَقَ', startLabel: 'النمل 56', endLabel: 'العنكبوت 45', surahRange: 'النمل – العنكبوت' },
  { number: 21, name: 'اتْلُ مَا أُوحِيَ', startLabel: 'العنكبوت 46', endLabel: 'الأحزاب 30', surahRange: 'العنكبوت – الأحزاب' },
  { number: 22, name: 'وَمَنْ يَقْنُتْ', startLabel: 'الأحزاب 31', endLabel: 'يس 27', surahRange: 'الأحزاب – يس' },
  { number: 23, name: 'وَمَا لِيَ', startLabel: 'يس 28', endLabel: 'الزمر 31', surahRange: 'يس – الزمر' },
  { number: 24, name: 'فَمَنْ أَظْلَمُ', startLabel: 'الزمر 32', endLabel: 'فصلت 46', surahRange: 'الزمر – فصلت' },
  { number: 25, name: 'إِلَيْهِ يُرَدُّ', startLabel: 'فصلت 47', endLabel: 'الجاثية 37', surahRange: 'فصلت – الجاثية' },
  { number: 26, name: 'حم', startLabel: 'الأحقاف 1', endLabel: 'الذاريات 30', surahRange: 'الأحقاف – الذاريات' },
  { number: 27, name: 'قَالَ فَمَا خَطْبُكُمْ', startLabel: 'الذاريات 31', endLabel: 'الحديد 29', surahRange: 'الذاريات – الحديد' },
  { number: 28, name: 'قَدْ سَمِعَ اللَّهُ', startLabel: 'المجادلة 1', endLabel: 'التحريم 12', surahRange: 'المجادلة – التحريم' },
  { number: 29, name: 'تَبَارَكَ الَّذِي', startLabel: 'الملك 1', endLabel: 'المرسلات 50', surahRange: 'الملك – المرسلات' },
  { number: 30, name: 'عَمَّ', startLabel: 'النبأ 1', endLabel: 'الناس 6', surahRange: 'النبأ – الناس' },
];
