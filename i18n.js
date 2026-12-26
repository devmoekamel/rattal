// Every sentence of the interface, in English and Arabic.
const text = {
  en: {
    title: 'Recite: practise the Quran from memory',
    choose: 'Choose a surah', settings: 'Settings', next: 'Next page', previous: 'Previous page',
    toReview: 'Words to go over', opening: 'Opening the page', recite: 'Recite', stop: 'Stop',
    cover: 'Cover the page', light: 'Light the page',
    tapWord: 'Tap any word to hear it or its whole ayah.', stuck: 'Stuck? Press and hold the page for a light.',
    name: 'Recite',
    welcomeLines: [
      'Preparing a calm place for your recitation',
      'Take a quiet breath and bring your heart along',
      'Laying out the pages of the Mushaf',
      'An ayah a day keeps the heart close',
      'What you review today stays with you tomorrow',
      'Slowly, beautifully, one word after another',
      'Getting ready to listen to you closely',
      'A slip is only a step towards knowing it by heart',
      'Leave the noise outside for a little while',
      'Your voice, your pace, your time with the Quran',
      'Small and steady goes a long way',
      'Think of the surah you love most',
      'Every return to the Quran is a good beginning',
      'A moment more, and we begin together',
    ],
    welcomeReady: 'Your place is ready. Begin in the name of Allah', welcomeFailed: 'The connection dropped for a moment. Check it, and we will carry on.',
    onX: 'sadmoefps on X', hearIt: 'Hear it', hearWord: 'Hear the word', hearAyah: 'Hear the whole ayah',
    showWord: 'Show this word', fromHere: 'Recite from this ayah', hidden: 'Hidden word',
    pick: 'Choose where to recite', searchHint: 'Surah, page or ayah (2:255)', search: 'Search', close: 'Close', clear: 'Clear', done: 'Done',
    surahs: 'Surah', juzs: 'Juz', rubs: 'Rubʿ',
    page: 'Page {n}', place: '{surah}, ayah {ayah}', juz: 'Juz {n}', rub: 'Hizb {hizb}, quarter {n}',
    ayahs: { one: '{n} ayah', other: '{n} ayahs' }, openAyah: 'Open this ayah', openPage: 'Open this page',
    noMatch: 'Nothing matches. Try a surah name, a page from 1 to 604, or an ayah such as 2:255.',
    checkFor: 'Check my recitation for', words: 'Words only', letters: 'Words and letters', tajweed: 'Words, letters and tajweed',
    sheikh: 'Sheikh for whole ayahs', husary: 'Al-Husary', husaryTeaching: 'Al-Husary, teaching', minshawi: 'Al-Minshawi',
    abdulbaset: 'AbdulBaset AbdulSamad', alafasy: 'Al-Afasy',
    fine: 'Your voice is checked on this device and never uploaded. Corrections are suggestions and can be wrong. If you are unsure, play the recording of that word or ayah and check.',
    credits: 'Credits', listening: 'Listening', tilawa: ', the model that follows your recitation',
    recordings: 'Recordings', foundation: ' and the sheikhs listed above', quranText: 'Quran text', tanzil: ' Uthmani text, unchanged',

    soundFailed: 'That recording could not be played. Check your connection and try again.',
    pageFailed: 'This page could not be loaded. Check your connection.', retry: 'Try again',
    placeFailed: 'That place could not be opened. Check your connection and try again.',
    tapPage: 'Tap the star to recite this page from memory', tapAyah: 'Tap the star and recite from ayah {ayah}', tapOn: 'Tap the star to go on',
    getting: 'Getting ready to listen', downloading: 'Downloading the recitation checker, first time only',
    listenFrom: 'Listening. Recite from {surah}, ayah {ayah}', listeningNow: 'Listening',
    denied: 'Allow the microphone in your browser, then tap the star again.',
    noMic: 'No microphone was found. Connect one, then tap the star again.',
    noStart: 'The recitation checker could not start. Check your connection and tap the star again.',
    quiet: 'The microphone is very quiet. Move closer to it.',
    ambiguous: 'Several places match. Keep reciting.', lost: 'Lost your place. Go back a few words.',
    soundsLike: 'This sounds like {surah}, ayah {ayah}', following: 'Following you in {surah}, ayah {ayah}',
    corrected: 'Corrected, ayah {ayah}', mistakeAt: '{mistake}, ayah {ayah}',
    clean: 'No mistakes found. Tap the star to go on.', nothing: 'Nothing was recognised. Tap the star and recite again.',
    toGoOver: { one: '{n} word to go over', other: '{n} words to go over' },
    showMistakes: { one: 'Show {n} mistake', other: 'Show {n} mistakes' }, again: 'Try again from the first mistake',

    wrong_word: 'You said a different word', omitted_word: 'You missed this word', unheard: 'This word was not heard',
    added_word: 'You added a word here', skipped_passage: 'You skipped from this word',
    short_vowel: 'Check the short vowel', long_vowel: 'Check the long vowel', vowel_length: 'Check how long you hold the vowel',
    missing_shadda: 'Press the letter with shadda', consonant_other: 'One letter sounded different',
    tafkheem: 'Check the heavy or light sound', ghunna: 'Hold the nasal sound (ghunna)', qalqalah: 'Bounce the letter (qalqalah)',
    twoLetters: 'Check the letters {a} and {b}', madd: 'Check the length of the madd',
    maddExact: 'Madd held about {held} counts. Hold it for {min}', maddRange: 'Madd held about {held} counts. Hold it for {min} to {max}',
    listenAgain: 'Listen to this word again',
  },
  ar: {
    title: 'رتّل: راجع حفظك للقرآن',
    choose: 'اختر سورة', settings: 'الإعدادات', next: 'الصفحة التالية', previous: 'الصفحة السابقة',
    toReview: 'كلمات للمراجعة', opening: 'جارٍ فتح الصفحة', recite: 'ابدأ التلاوة', stop: 'إيقاف',
    cover: 'إخفاء الصفحة', light: 'إظهار الصفحة',
    tapWord: 'اضغط على أي كلمة لسماعها أو لسماع الآية كاملة.', stuck: 'نسيت؟ اضغط مطوّلًا على الصفحة لتضيء لك الكلمات.',
    name: 'رتّل',
    welcomeLines: [
      'نهيّئ لك أجواءً تليق بتلاوتك',
      'خذ نفسًا هادئًا، واستحضر قلبك',
      'نرتّب لك صفحات المصحف',
      'آية كل يوم تُبقي القلب قريبًا',
      'ما تراجعه اليوم يثبت معك غدًا',
      'على مهل، كلمةً بعد كلمة',
      'نستعد لنُصغي إليك جيدًا',
      'كل خطأ تصححه خطوة نحو الإتقان',
      'اترك ضجيج اليوم خارجًا قليلًا',
      'صوتك، ووقتك، ورفقة القرآن',
      'قليلٌ دائم خيرٌ من كثيرٍ منقطع',
      'تذكّر أحب السور إلى قلبك',
      'كل عودة إلى القرآن بداية جميلة',
      'لحظات ونبدأ معًا',
    ],
    welcomeReady: 'مكانك جاهز، ابدأ باسم الله', welcomeFailed: 'انقطع الاتصال لحظة. تأكد منه ونكمل معًا.',
    onX: 'sadmoefps على إكس', hearIt: 'استمع إليها', hearWord: 'استمع إلى الكلمة', hearAyah: 'استمع إلى الآية كاملة',
    showWord: 'أظهر هذه الكلمة', fromHere: 'اقرأ من هذه الآية', hidden: 'كلمة مخفية',
    pick: 'اختر موضع التلاوة', searchHint: 'سورة أو صفحة أو آية (٢:٢٥٥)', search: 'بحث', close: 'إغلاق', clear: 'مسح', done: 'تم',
    surahs: 'السور', juzs: 'الأجزاء', rubs: 'الأرباع',
    page: 'صفحة {n}', place: 'سورة {surah}، الآية\u00a0{ayah}', juz: 'الجزء {n}', rub: 'الحزب {hizb}، الربع {n}',
    ayahs: { few: '{n} آيات', other: '{n} آية' }, openAyah: 'افتح هذه الآية', openPage: 'افتح هذه الصفحة',
    noMatch: 'لا توجد نتائج. جرّب اسم سورة، أو صفحة من ١ إلى ٦٠٤، أو آية مثل ٢:٢٥٥.',
    checkFor: 'ما الذي نتحقق منه في تلاوتك؟', words: 'الكلمات فقط', letters: 'الكلمات والحروف', tajweed: 'الكلمات والحروف والتجويد',
    sheikh: 'القارئ عند سماع الآية كاملة', husary: 'الحصري', husaryTeaching: 'الحصري (المصحف المعلّم)', minshawi: 'المنشاوي',
    abdulbaset: 'عبد الباسط عبد الصمد', alafasy: 'مشاري العفاسي',
    fine: 'تُفحص تلاوتك على جهازك ولا يُرفع صوتك أبدًا. التصحيحات اقتراحات وقد تخطئ. إذا لم تكن متأكدًا، فاستمع إلى تسجيل الكلمة أو الآية وتحقق.',
    credits: 'شكر وتقدير', listening: 'متابعة التلاوة', tilawa: '، النموذج الذي يتابع تلاوتك',
    recordings: 'التسجيلات', foundation: ' والقرّاء المذكورون أعلاه', quranText: 'نص القرآن', tanzil: '، النص العثماني دون تغيير',

    soundFailed: 'تعذّر تشغيل التسجيل. تحقق من اتصالك وحاول مرة أخرى.',
    pageFailed: 'تعذّر تحميل الصفحة. تحقق من اتصالك.', retry: 'حاول مرة أخرى',
    placeFailed: 'تعذّر فتح هذا الموضع. تحقق من اتصالك وحاول مرة أخرى.',
    tapPage: 'اضغط على النجمة واقرأ هذه الصفحة من حفظك', tapAyah: 'اضغط على النجمة واقرأ من الآية {ayah}', tapOn: 'اضغط على النجمة للمتابعة',
    getting: 'جارٍ الاستعداد للاستماع', downloading: 'جارٍ تنزيل مدقق التلاوة، لأول مرة فقط',
    listenFrom: 'أستمع إليك. اقرأ من سورة {surah}، الآية {ayah}', listeningNow: 'أستمع إليك',
    denied: 'اسمح باستخدام الميكروفون في متصفحك، ثم اضغط على النجمة مرة أخرى.',
    noMic: 'لم يُعثر على ميكروفون. صِل واحدًا، ثم اضغط على النجمة مرة أخرى.',
    noStart: 'تعذّر تشغيل مدقق التلاوة. تحقق من اتصالك واضغط على النجمة مرة أخرى.',
    quiet: 'صوت الميكروفون منخفض جدًا. اقترب منه.',
    ambiguous: 'أكثر من موضع يطابق تلاوتك. واصل القراءة.', lost: 'لم أعد أعرف موضعك. ارجع بضع كلمات.',
    soundsLike: 'يبدو أنك تقرأ من سورة {surah}، الآية {ayah}', following: 'أتابعك في سورة {surah}، الآية {ayah}',
    corrected: 'أحسنت، صحّحتها في الآية {ayah}', mistakeAt: '{mistake}، الآية {ayah}',
    clean: 'لا أخطاء. اضغط على النجمة للمتابعة.', nothing: 'لم أتعرف على أي تلاوة. اضغط على النجمة واقرأ مرة أخرى.',
    toGoOver: { one: 'كلمة واحدة للمراجعة', two: 'كلمتان للمراجعة', few: '{n} كلمات للمراجعة', other: '{n} كلمة للمراجعة' },
    showMistakes: { one: 'عرض الخطأ', two: 'عرض الخطأين', few: 'عرض {n} أخطاء', other: 'عرض {n} خطأ' }, again: 'أعد القراءة من أول خطأ',

    wrong_word: 'قرأت كلمة مختلفة', omitted_word: 'لم تقرأ هذه الكلمة', unheard: 'لم تُسمع هذه الكلمة',
    added_word: 'زدت كلمة هنا', skipped_passage: 'تجاوزت القراءة من هذه الكلمة',
    short_vowel: 'راجع الحركة', long_vowel: 'راجع حرف المد', vowel_length: 'راجع مقدار المد',
    missing_shadda: 'انطق الشدّة', consonant_other: 'أحد الحروف بدا مختلفًا',
    tafkheem: 'راجع التفخيم والترقيق', ghunna: 'أظهر الغنّة', qalqalah: 'أظهر القلقلة',
    twoLetters: 'راجع الفرق بين {a} و{b}', madd: 'راجع مقدار المد',
    maddExact: 'مقدار مدّك نحو {held}، والمطلوب {min}', maddRange: 'مقدار مدّك نحو {held}، والمطلوب من {min} إلى {max}',
    listenAgain: 'استمع إلى هذه الكلمة مرة أخرى',
  },
};

export let lang = 'ar';
export const number = (n) => (lang === 'ar' ? Number(n).toLocaleString('ar-EG', { useGrouping: false }) : String(n));

/** A sentence in the chosen language. Numbers are written in its digits, and `n` picks its plural. */
export function t(key, values = {}) {
  let found = text[lang][key];
  if (typeof found === 'object') found = found[new Intl.PluralRules(lang).select(values.n)] ?? found.other;
  return found.replace(/\{(\w+)\}/g, (_, name) => (typeof values[name] === 'number' ? number(values[name]) : values[name]));
}

export const sentences = (key) => text[lang][key];

/** Switches the language and rewrites everything written in index.html. */
export function setLanguage(next) {
  lang = next === 'ar' ? 'ar' : 'en';
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.title = t('title');
  for (const node of document.querySelectorAll('[data-t]')) node.textContent = t(node.dataset.t);
  for (const node of document.querySelectorAll('[data-t-label]')) node.setAttribute('aria-label', t(node.dataset.tLabel));
  for (const node of document.querySelectorAll('[data-t-hint]')) node.placeholder = t(node.dataset.tHint);
}
