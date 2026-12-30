export function isInsideHazmatZone(lat: number, lng: number, incLat: number, incLng: number, bufferKm: number): boolean {
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180 || bufferKm <= 0) return false;
  const r = (d: number) => (d * Math.PI) / 180;
  const dLat = r(lat - incLat);
  const dLng = r(lng - incLng);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(r(incLat)) * Math.cos(r(lat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) <= bufferKm;
}
