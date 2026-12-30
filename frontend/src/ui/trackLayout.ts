/** İskandil çizgisinin yatay yerleşimi. Saf hesap; ekrandan bağımsız test edilir. */

export const PIN_GAP = 22; // px; aynı anda gelen bulgular üst üste binmez
const MIN_PIN_GAP = 12;
const EDGE = PIN_GAP / 2;

interface Input {
  /** Aşamaların başladığı adımlar, artan sırada; ilki 0. */
  starts: number[];
  /** Bulguların adımları, artan sırada. */
  pins: number[];
  /** Çizginin tamamına karşılık gelen adım sayısı. */
  domain: number;
  /** Şu ana kadar atılan adım. */
  length: number;
  width: number;
}

export interface TrackLayout {
  toX: (at: number) => number;
  /** Aşama sınırları: starts.length + 1 değer, sonuncusu genişliktir. */
  bounds: number[];
  pinX: number[];
}

/**
 * Her aşama en az bulgularını yan yana gösterecek kadar yer alır; bir iğne
 * hiçbir zaman komşu aşamaya taşmaz. Genişlik bu yüzden süreyle orantılı değildir.
 */
export function layoutTrack({ starts, pins, domain, length, width }: Input): TrackLayout {
  const edges = [...starts, domain];
  const phaseOf = (at: number) => Math.max(0, starts.findLastIndex((start) => start <= at));
  const pinsIn = starts.map((_, phase) => pins.filter((at) => phaseOf(at) === phase));

  const raw = starts.map((start, i) => (Math.max(0, edges[i + 1]! - start) / domain) * width);
  const need = pinsIn.map((list) => (list.length ? list.length * PIN_GAP + 4 : 0));
  const needTotal = need.reduce((sum, n) => sum + n, 0);
  const scale = needTotal > width ? width / needTotal : 1;
  const min = need.map((n) => n * scale);

  // Eksik kalan aşamanın payı, fazlası olanlardan fazlaları oranında alınır
  const missing = raw.reduce((sum, w, i) => sum + Math.max(0, min[i]! - w), 0);
  const slack = raw.reduce((sum, w, i) => sum + Math.max(0, w - min[i]!), 0);
  const cut = slack > 0 ? Math.min(1, missing / slack) : 0;
  const widths = raw.map((w, i) => (w < min[i]! ? min[i]! : w - (w - min[i]!) * cut));

  const bounds = widths.reduce<number[]>((acc, w) => [...acc, acc.at(-1)! + w], [0]);

  const toX = (at: number) => {
    const clamped = Math.min(at, domain);
    const i = phaseOf(clamped);
    const span = edges[i + 1]! - edges[i]!;
    return span > 0 ? bounds[i]! + ((clamped - edges[i]!) / span) * widths[i]! : bounds[i]!;
  };

  const head = toX(length);
  const pinX = pinsIn.flatMap((list, i) => {
    const from = bounds[i]! + EDGE;
    // Süren aşamada iğne, çizginin ulaştığı noktanın önüne geçmez
    const to = Math.max(from, Math.min(bounds[i + 1]! - EDGE, i === starts.length - 1 ? Math.max(head, from) : Infinity));
    const gap = list.length > 1 ? Math.max(MIN_PIN_GAP, Math.min(PIN_GAP, (to - from) / (list.length - 1))) : 0;
    const placed: number[] = [];
    for (const at of list) placed.push(Math.max(from, toX(at), (placed.at(-1) ?? -Infinity) + gap));
    let limit = to;
    for (let k = placed.length - 1; k >= 0 && placed[k]! > limit; k--, limit -= gap) placed[k] = Math.max(limit, from + k * gap);
    return placed;
  });

  return { toX, bounds, pinX };
}
