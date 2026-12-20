import type { DraftQuestion, QuranAyah } from '../types/models';

const CACHE_PREFIX = 'itqan_quran_juz_v1_';
const memoryJuzCache = new Map<number, QuranAyah[]>();

const BISMILLAH_PREFIXES = [
  'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ ',
  'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ',
  'بسم الله الرحمن الرحيم ',
];

interface ApiAyahRaw {
  number: number;
  text: string;
  numberInSurah: number;
  juz: number;
  page: number;
  surah: {
    number: number;
    name: string;
    numberOfAyahs: number;
    revelationType: 'Meccan' | 'Medinan';
  };
}

interface ApiJuzResponse {
  code: number;
  data?: {
    number: number;
    ayahs: ApiAyahRaw[];
  };
}

function stripLeadingBismillah(rawText: string, surahNumber: number, numberInSurah: number): {
  cleanText: string;
  hasBismillah: boolean;
} {
  if (numberInSurah !== 1 || surahNumber === 1 || surahNumber === 9) {
    return { cleanText: rawText.trim(), hasBismillah: false };
  }
  const trimmed = rawText.trim();
  for (const prefix of BISMILLAH_PREFIXES) {
    if (trimmed.startsWith(prefix)) {
      return {
        cleanText: trimmed.slice(prefix.length).trim(),
        hasBismillah: true,
      };
    }
  }
  // Handle slight unicode diacritic variations by splitting first 4 words if matching bismillah
  if (trimmed.startsWith('بِسْمِ') && trimmed.length > 42) {
    const parts = trimmed.split(/\s+/);
    if (parts.length > 4 && parts[0].includes('بِسْمِ') && parts[3].includes('ٱلرَّحِيمِ')) {
      return {
        cleanText: parts.slice(4).join(' ').trim(),
        hasBismillah: true,
      };
    }
  }
  return { cleanText: trimmed, hasBismillah: false };
}

function normalizeApiAyahs(rawAyahs: ApiAyahRaw[]): QuranAyah[] {
  return rawAyahs.map((item) => {
    const { cleanText, hasBismillah } = stripLeadingBismillah(
      item.text,
      item.surah.number,
      item.numberInSurah
    );
    return {
      number: item.number,
      numberInSurah: item.numberInSurah,
      text: cleanText,
      surahNumber: item.surah.number,
      surahName: item.surah.name,
      surahTotalAyahs: item.surah.numberOfAyahs,
      revelationType: item.surah.revelationType,
      juz: item.juz,
      page: item.page,
      hasBismillahPrefix: hasBismillah,
    };
  });
}

function readFromLocalCache(juzNumber: number): QuranAyah[] | null {
  try {
    const raw = localStorage.getItem(`${CACHE_PREFIX}${juzNumber}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as QuranAyah[];
    if (Array.isArray(parsed) && parsed.length > 0 && parsed[0].text) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function writeToLocalCache(juzNumber: number, ayahs: QuranAyah[]): void {
  try {
    localStorage.setItem(`${CACHE_PREFIX}${juzNumber}`, JSON.stringify(ayahs));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

async function fetchJuzWithFallback(juzNumber: number): Promise<QuranAyah[]> {
  const endpoints = [
    `https://api.alquran.cloud/v1/juz/${juzNumber}/quran-uthmani`,
    `https://api.alquran.cloud/v1/juz/${juzNumber}/quran-simple`,
  ];

  let lastError: unknown = null;
  for (const url of endpoints) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 12000);
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timeout);
      if (!res.ok) continue;
      const json = (await res.json()) as ApiJuzResponse;
      if (json.code === 200 && json.data?.ayahs?.length) {
        return normalizeApiAyahs(json.data.ayahs);
      }
    } catch (err) {
      lastError = err;
    }
  }
  throw new Error(
    lastError instanceof Error
      ? `تعذّر تحميل الجزء ${juzNumber} من المصحف الشريف. يرجى التحقق من اتصال الإنترنت.`
      : `تعذّر تحميل الجزء ${juzNumber}.`
  );
}

/**
 * Loads a single Juz (1..30) in verified Uthmani script with memory + localStorage caching.
 */
export async function loadJuz(juzNumber: number): Promise<QuranAyah[]> {
  const clamped = Math.min(30, Math.max(1, Math.floor(juzNumber)));
  const mem = memoryJuzCache.get(clamped);
  if (mem) return mem;

  const cached = readFromLocalCache(clamped);
  if (cached) {
    memoryJuzCache.set(clamped, cached);
    return cached;
  }

  const fetched = await fetchJuzWithFallback(clamped);
  memoryJuzCache.set(clamped, fetched);
  writeToLocalCache(clamped, fetched);
  return fetched;
}

/**
 * Loads multiple selected Juzes in bounded batches to stay snappy on mobile networks.
 */
export async function loadSelectedJuzes(
  selectedJuz: number[],
  onProgress?: (loaded: number, total: number) => void
): Promise<Map<number, QuranAyah[]>> {
  const unique = Array.from(new Set(selectedJuz))
    .filter((n) => n >= 1 && n <= 30)
    .sort((a, b) => a - b);

  const result = new Map<number, QuranAyah[]>();
  const batchSize = 5;
  let completed = 0;

  for (let i = 0; i < unique.length; i += batchSize) {
    const batch = unique.slice(i, i + batchSize);
    const loadedBatch = await Promise.all(
      batch.map(async (juzNum) => {
        const ayahs = await loadJuz(juzNum);
        completed += 1;
        onProgress?.(completed, unique.length);
        return [juzNum, ayahs] as const;
      })
    );
    for (const [juzNum, ayahs] of loadedBatch) {
      result.set(juzNum, ayahs);
    }
  }

  return result;
}

function groupAyahsBySurah(ayahs: QuranAyah[]): QuranAyah[][] {
  const groups: QuranAyah[][] = [];
  for (const ayah of ayahs) {
    const last = groups[groups.length - 1];
    if (last && last[0].surahNumber === ayah.surahNumber) {
      last.push(ayah);
    } else {
      groups.push([ayah]);
    }
  }
  return groups;
}

/**
 * Picks one authentic random passage inside a Juz without crossing Surah boundaries.
 */
export function pickRandomPassageFromJuz(
  juzNumber: number,
  juzAyahs: QuranAyah[],
  passageLength: number,
  usedRanges: Set<string>,
  orderIndex: number
): DraftQuestion {
  const surahGroups = groupAyahsBySurah(juzAyahs);
  const candidates: QuranAyah[][] = [];

  for (const group of surahGroups) {
    const actualLen = Math.min(passageLength, group.length);
    const maxStart = Math.max(0, group.length - actualLen);
    // Collect candidate start windows
    const step = group.length > 20 ? 1 : 1;
    for (let start = 0; start <= maxStart; start += step) {
      const slice = group.slice(start, start + actualLen);
      const key = `${slice[0].surahNumber}:${slice[0].numberInSurah}`;
      if (!usedRanges.has(key)) {
        candidates.push(slice);
      }
    }
  }

  let chosen: QuranAyah[];
  if (candidates.length > 0) {
    const randIndex = Math.floor(Math.random() * candidates.length);
    chosen = candidates[randIndex];
  } else {
    // Fallback if all windows were already used (tiny Juz selection + many questions)
    const randomGroup = surahGroups[Math.floor(Math.random() * surahGroups.length)];
    const actualLen = Math.min(passageLength, randomGroup.length);
    const start = Math.floor(Math.random() * Math.max(1, randomGroup.length - actualLen + 1));
    chosen = randomGroup.slice(start, start + actualLen);
  }

  const first = chosen[0];
  const last = chosen[chosen.length - 1];
  usedRanges.add(`${first.surahNumber}:${first.numberInSurah}`);

  return {
    localId: `q-${orderIndex}-${first.surahNumber}-${first.numberInSurah}-${Date.now()}`,
    orderIndex,
    juzNumber,
    surahNumber: first.surahNumber,
    surahName: first.surahName,
    startAyah: first.numberInSurah,
    endAyah: last.numberInSurah,
    page: first.page,
    ayahs: chosen,
    hasLeadingBismillah: first.hasBismillahPrefix,
    memorizationScore: 10,
    tajweedScore: 10,
    voiceScore: 10,
    note: '',
    promptMode: 'full',
    revealedCount: chosen.length,
  };
}

/**
 * Generates evenly distributed random Quran questions across the selected Juzes.
 */
export function generateExamQuestions(
  juzDataMap: Map<number, QuranAyah[]>,
  selectedJuz: number[],
  questionCount: number,
  passageLength: number
): DraftQuestion[] {
  const uniqueJuz = Array.from(new Set(selectedJuz)).filter((j) => juzDataMap.has(j));
  if (uniqueJuz.length === 0) {
    throw new Error('لم يتم اختيار أي جزء متاح لإنشاء الأسئلة.');
  }

  // Shuffle selected Juz list so questions span across the full selected range fairly
  const shuffledJuz = [...uniqueJuz].sort(() => Math.random() - 0.5);
  const usedRanges = new Set<string>();
  const questions: DraftQuestion[] = [];

  for (let i = 0; i < questionCount; i++) {
    const juzNum = shuffledJuz[i % shuffledJuz.length];
    const ayahs = juzDataMap.get(juzNum)!;
    questions.push(pickRandomPassageFromJuz(juzNum, ayahs, passageLength, usedRanges, i + 1));
  }

  return questions;
}

export function formatPassagePlainText(ayahs: QuranAyah[]): string {
  return ayahs.map((a) => `${a.text} ﴿${a.numberInSurah}﴾`).join(' ');
}
