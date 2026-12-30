const SAFE_FIELDS = new Set(['recordedAt', 'wardCode', 'severity', 'readingValue']);

export function sanitizeTelemetryPage(page: number, size: number, sortField?: string) {
  return {
    page: Math.max(0, Math.trunc(page || 0)),
    size: Math.min(200, Math.max(1, Math.trunc(size || 50))),
    sortField: sortField && SAFE_FIELDS.has(sortField.trim()) ? sortField.trim() : 'recordedAt',
  };
}
