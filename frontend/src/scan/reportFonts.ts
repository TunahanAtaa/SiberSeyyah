/** Rapor internetsiz açılır; yazı tipleri dosyanın içine gömülür. */

import archivoLatin from "@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2?url";
import archivoLatinExt from "@fontsource-variable/archivo/files/archivo-latin-ext-wdth-normal.woff2?url";
import martianLatin from "@fontsource-variable/martian-mono/files/martian-mono-latin-wdth-normal.woff2?url";
import martianLatinExt from "@fontsource-variable/martian-mono/files/martian-mono-latin-ext-wdth-normal.woff2?url";

// ş, ğ, İ latin-ext dosyasındadır. Aynı ailede sonra tanımlanan yüz önce denenir,
// bu yüzden aralıklı yüz aralıksızdan sonra gelir.
const EXT_RANGE = "U+0100-0130, U+0132-0151, U+0154-02BA, U+1E00-1E9F, U+1EF2-1EFF, U+20A0-20AB, U+20AD-20C0";

const ARCHIVO = "font-weight:100 900;font-stretch:62% 125%;";
const MARTIAN = "font-weight:100 800;font-stretch:75% 112.5%;";

const FACES = [
  { family: "Archivo", axes: ARCHIVO, url: archivoLatin },
  { family: "Archivo", axes: ARCHIVO, url: archivoLatinExt, range: EXT_RANGE },
  { family: "Martian Mono", axes: MARTIAN, url: martianLatin },
  { family: "Martian Mono", axes: MARTIAN, url: martianLatinExt, range: EXT_RANGE },
];

function toDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

/** @font-face kuralları. Yüklenemezse boş döner; rapor sistem yazı tipiyle açılır. */
export async function loadReportFonts(): Promise<string> {
  try {
    const rules = await Promise.all(
      FACES.map(async ({ family, axes, url, range }) => {
        const response = await fetch(url);
        if (!response.ok) throw new Error(String(response.status));
        const data = await toDataUrl(await response.blob());
        const unicode = range ? `unicode-range:${range};` : "";
        return `@font-face{font-family:"${family}";${axes}${unicode}src:url(${data}) format("woff2");}`;
      }),
    );
    return rules.join("\n");
  } catch {
    return "";
  }
}
