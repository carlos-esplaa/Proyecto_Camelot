/**
 * Parser heurístico de texto extraído por Vision API.
 *
 * Extrae: fecha, importe total, proveedor, NIF/CIF, concepto.
 * Devuelve una "confianza" entre 0 y 1.
 *
 * Optimizado para facturas españolas. Casos no cubiertos pueden corregirse
 * manualmente desde la app antes de confirmar el gasto.
 */
export interface ParsedInvoice {
  fecha?: string;          // ISO yyyy-mm-dd
  importe?: number;
  concepto?: string;
  proveedor?: string;
  nif?: string;
  confianza: number;
}

const DATE_REGEXES = [
  /\b(\d{2})[\/\-.](\d{2})[\/\-.](\d{4})\b/,  // dd/mm/yyyy
  /\b(\d{4})[\/\-.](\d{2})[\/\-.](\d{2})\b/,  // yyyy-mm-dd
];

const NIF_REGEX = /\b([A-Z]\d{8}|\d{8}[A-Z]|[XYZ]\d{7}[A-Z])\b/i;

const TOTAL_REGEX =
  /\b(?:total|importe(?:\s+total)?|a\s+pagar|total\s+factura)[\s:€]*([0-9]+[.,][0-9]{2})\s*€?/gi;

const ANY_AMOUNT_REGEX = /\b([0-9]{1,5}[.,][0-9]{2})\s*€\b/g;

export function extractInvoiceData(text: string): ParsedInvoice {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  let confianza = 0;

  // === FECHA ===
  let fecha: string | undefined;
  for (const line of lines) {
    for (const re of DATE_REGEXES) {
      const m = line.match(re);
      if (m) {
        fecha = normalizeDate(m);
        if (fecha) { confianza += 0.25; break; }
      }
    }
    if (fecha) break;
  }

  // === IMPORTE ===
  let importe: number | undefined;
  const totalMatches = [...text.matchAll(TOTAL_REGEX)];
  if (totalMatches.length > 0) {
    importe = parseAmount(totalMatches[totalMatches.length - 1][1]);
    confianza += 0.35;
  } else {
    const amounts = [...text.matchAll(ANY_AMOUNT_REGEX)]
      .map((m) => parseAmount(m[1]))
      .filter((n): n is number => n !== undefined);
    if (amounts.length > 0) {
      importe = Math.max(...amounts);
      confianza += 0.15;
    }
  }

  // === NIF ===
  const nifMatch = text.match(NIF_REGEX);
  const nif = nifMatch?.[1]?.toUpperCase();
  if (nif) confianza += 0.1;

  // === PROVEEDOR ===
  // Heurística: primera línea no vacía con letras que no contenga "factura" ni números largos.
  let proveedor: string | undefined;
  for (const line of lines.slice(0, 5)) {
    if (/factura|ticket|recibo/i.test(line)) continue;
    if (/\d{6,}/.test(line)) continue;
    if (line.length < 3 || line.length > 60) continue;
    proveedor = line;
    confianza += 0.15;
    break;
  }

  // === CONCEPTO ===
  // Buscar primera línea tras "descripción" / "concepto" si existe; si no, la línea media.
  let concepto: string | undefined;
  const conceptoIdx = lines.findIndex((l) => /^(concepto|descripci[oó]n|detalle)/i.test(l));
  if (conceptoIdx >= 0 && lines[conceptoIdx + 1]) {
    concepto = lines[conceptoIdx + 1];
    confianza += 0.1;
  }

  return {
    fecha,
    importe,
    concepto,
    proveedor,
    nif,
    confianza: Math.min(1, Math.round(confianza * 100) / 100),
  };
}

function normalizeDate(m: RegExpMatchArray): string | undefined {
  const a = m[1];
  const b = m[2];
  const c = m[3];
  // dd/mm/yyyy
  if (a.length === 2 && c.length === 4) {
    return `${c}-${b}-${a}`;
  }
  // yyyy-mm-dd
  if (a.length === 4) {
    return `${a}-${b}-${c}`;
  }
  return undefined;
}

function parseAmount(s: string): number | undefined {
  const normalized = s.replace(/\./g, '').replace(',', '.');
  const n = Number(normalized);
  return Number.isFinite(n) ? n : undefined;
}
