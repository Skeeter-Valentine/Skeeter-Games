// A small reader for Excel (.xlsx) files, with no extra packages: an .xlsx is
// a zip of XML files, unzipped here with the browser's DecompressionStream.
// readXlsx(arrayBuffer) -> [{ name, rows }], one entry per sheet in workbook
// order; rows[r][c] is the cell's text or number (null when empty), counting
// from 0 (so Excel's B2 is rows[1][1]).

async function unzip(buffer) {
  const bytes = new Uint8Array(buffer), view = new DataView(buffer);
  let end = bytes.length - 22;
  while (end >= 0 && view.getUint32(end, true) !== 0x06054b50) end--;
  if (end < 0) throw new Error('Not an Excel file');
  const count = view.getUint16(end + 10, true);
  let at = view.getUint32(end + 16, true);
  const files = new Map();
  for (let i = 0; i < count; i++) {
    if (view.getUint32(at, true) !== 0x02014b50) throw new Error('Not an Excel file');
    const method = view.getUint16(at + 10, true), size = view.getUint32(at + 20, true);
    const nameLength = view.getUint16(at + 28, true), extra = view.getUint16(at + 30, true), comment = view.getUint16(at + 32, true);
    const local = view.getUint32(at + 42, true);
    const name = new TextDecoder().decode(bytes.subarray(at + 46, at + 46 + nameLength));
    files.set(name, { method, size, local });
    at += 46 + nameLength + extra + comment;
  }
  return async name => {
    const file = files.get(name);
    if (!file) return null;
    const start = file.local + 30 + view.getUint16(file.local + 26, true) + view.getUint16(file.local + 28, true);
    const data = bytes.subarray(start, start + file.size);
    if (file.method === 0) return new TextDecoder().decode(data);
    if (file.method !== 8) throw new Error('Unsupported Excel file');
    const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    return new Response(stream).text();
  };
}

const decode = text => text.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (_, entity) => {
  const named = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }[entity.toLowerCase()];
  if (named) return named;
  return String.fromCodePoint(entity[1].toLowerCase() === 'x' ? parseInt(entity.slice(2), 16) : parseInt(entity.slice(1), 10));
});
const attribute = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1] ?? null;
const textOf = xml => [...xml.matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map(match => decode(match[1])).join('');
const columnIndex = letters => [...letters].reduce((sum, letter) => sum * 26 + letter.charCodeAt(0) - 64, 0) - 1;

function parseSheet(xml, shared) {
  const rows = [];
  for (const match of xml.matchAll(/<c\b([^>]*?)(\/>|>([\s\S]*?)<\/c>)/g)) {
    const [, attrs, , body = ''] = match;
    const ref = attribute(attrs, 'r')?.match(/^([A-Z]+)(\d+)$/);
    if (!ref) continue;
    const type = attribute(attrs, 't'), raw = body.match(/<v>([\s\S]*?)<\/v>/)?.[1];
    let value = null;
    if (type === 's') value = raw === undefined ? null : shared[Number(raw)] ?? null;
    else if (type === 'inlineStr') value = textOf(body);
    else if (type === 'str' || type === 'e') value = raw === undefined ? null : decode(raw);
    else if (type === 'b') value = raw === '1';
    else if (raw !== undefined) value = Number(raw);
    const row = Number(ref[2]) - 1, column = columnIndex(ref[1]);
    (rows[row] ??= [])[column] = value;
  }
  return Array.from(rows, row => Array.from(row ?? [], cell => (cell === undefined ? null : cell)));
}

export async function readXlsx(buffer) {
  const read = await unzip(buffer);
  const workbook = await read('xl/workbook.xml');
  if (!workbook) throw new Error('Not an Excel file');
  const rels = await read('xl/_rels/workbook.xml.rels') ?? '';
  const targets = new Map([...rels.matchAll(/<Relationship\b[^>]*>/g)].map(([tag]) => [attribute(tag, 'Id'), attribute(tag, 'Target')]));
  const sharedXml = await read('xl/sharedStrings.xml');
  const shared = sharedXml ? [...sharedXml.matchAll(/<si>([\s\S]*?)<\/si>/g)].map(match => textOf(match[1])) : [];
  const sheets = [];
  for (const [tag] of workbook.matchAll(/<sheet\b[^>]*>/g)) {
    const target = targets.get(attribute(tag, 'r:id'));
    if (!target) continue;
    const path = target.startsWith('/') ? target.slice(1) : `xl/${target}`;
    const xml = await read(path);
    if (xml) sheets.push({ name: decode(attribute(tag, 'name') ?? ''), rows: parseSheet(xml, shared) });
  }
  return sheets;
}
