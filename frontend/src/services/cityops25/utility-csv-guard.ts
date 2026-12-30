export function sanitizeUtilityCsvCell(cell: string | null | undefined): string {
  if (cell == null) return '""';
  let val = String(cell);
  if (val.length > 0 && '=+-@\t\r'.includes(val[0])) val = `'${val}`;
  return `"${val.replace(/"/g, '""')}"`;
}
