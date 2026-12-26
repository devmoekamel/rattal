// The Quran text (Tanzil, unmodified, in data/) laid out by Mushaf page, and where each sound is.
const { Sura, Page, HizbQaurter: Rub } = globalThis.QuranData;
export const LAST_PAGE = 604;
export const BASMALA = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ';

export const chapters = Sura.slice(1, 115).map(([, ayahs, , , arabic, name, english], i) => ({
  id: i + 1, ayahs, arabic, name, english,
}));

/** One sortable number per word, in Mushaf order. Words are counted from 1 in each ayah, as Tilawa does. */
export const keyOf = ({ surah, ayah, word }) => surah * 1e6 + ayah * 1e3 + word;

export function pageOf(surah, ayah) {
  let page = 1;
  while (page < LAST_PAGE && (Page[page + 1][0] < surah || (Page[page + 1][0] === surah && Page[page + 1][1] <= ayah))) page++;
  return page;
}
export const rubStart = (rub) => ({ surah: Rub[rub][0], ayah: Rub[rub][1] });

let text;
const loadText = () => text ??= fetch('data/quran-uthmani.txt').then((response) => {
  if (!response.ok) throw new Error(`Quran text: ${response.status}`);
  return response.text();
}).then((body) => {
  const ayahs = new Map();
  for (const line of body.split(/\r?\n/)) {
    const [surah, ayah, words] = line.split('|');
    if (words) ayahs.set(`${surah}:${ayah}`, words);
  }
  return ayahs;
}).catch((error) => { text = undefined; throw error; });

// Word recordings are numbered by the pieces of the text between spaces, pause marks included.
// In these ayahs the recordings run one behind from the given piece on.
const oneBehind = { '2:181': 4, '8:6': 5, '13:37': 10, '36:52': 9, '37:130': 4 };
const unrecorded = '36:52:9';
// Vercel and serve.mjs forward media/ to the recordings (vercel.json). GitHub Pages cannot forward, so there
// the browser asks for the same recordings directly.
const direct = {
  'media/word/': 'https://audio.qurancdn.com/wbw/',
  'media/ayah/alafasy/': 'https://verses.quran.com/Alafasy/mp3/',
  'media/ayah/minshawi/': 'https://verses.quran.com/Minshawi/Murattal/mp3/',
  'media/ayah/abdulbaset/': 'https://verses.quran.com/AbdulBaset/Murattal/mp3/',
  'media/ayah/husary/': 'https://mirrors.quranicaudio.com/everyayah/Husary_64kbps/',
  'media/ayah/husary-teaching/': 'https://mirrors.quranicaudio.com/everyayah/Husary_Muallim_128kbps/',
};
const media = (folder, file) => (location.hostname.endsWith('.github.io') ? direct[folder] : folder) + file;
const pad = (n) => String(n).padStart(3, '0');
function wordAudio(surah, ayah, piece) {
  const place = `${surah}:${ayah}:${piece}`;
  if (place === unrecorded) return null;
  const file = place === '2:181:12' ? 10 : piece >= oneBehind[`${surah}:${ayah}`] ? piece - 1 : piece;
  return media('media/word/', `${pad(surah)}_${pad(ayah)}_${pad(file)}.mp3`);
}
export const ayahAudio = (reciter, surah, ayah) => media(`media/ayah/${reciter}/`, `${pad(surah)}${pad(ayah)}.mp3`);

const pages = new Map();
/** { number, words, ayahs: [{ surah, ayah, pieces }] }, where a piece is a word or a mark between words. */
export async function loadPage(number) {
  if (pages.has(number)) return pages.get(number);
  const source = await loadText();
  const page = { number, words: [], ayahs: [] };
  let [surah, ayah] = Page[number];
  const [endSurah, endAyah] = number < LAST_PAGE ? Page[number + 1] : [115, 1];
  while (surah < endSurah || (surah === endSurah && ayah < endAyah)) {
    let raw = source.get(`${surah}:${ayah}`).split(' ');
    // Tanzil writes the basmala at the start of a surah's first ayah. The page shows it on its own line.
    if (ayah === 1 && surah !== 1 && surah !== 9) raw = raw.slice(4);
    let word = 0;
    const pieces = raw.map((piece, i) => {
      if (!/[ء-غف-يٱ]/.test(piece)) return { mark: piece };
      word++;
      const w = { surah, ayah, text: piece, key: keyOf({ surah, ayah, word }), audio: wordAudio(surah, ayah, i + 1) };
      page.words.push(w);
      return w;
    });
    page.ayahs.push({ surah, ayah, pieces });
    if (ayah < chapters[surah - 1].ayahs) ayah++;
    else { surah++; ayah = 1; }
  }
  pages.set(number, page);
  return page;
}
