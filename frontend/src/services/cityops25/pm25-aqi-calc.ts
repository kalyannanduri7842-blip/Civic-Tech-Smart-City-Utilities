export function calculatePm25Aqi(pm25: number) {
  if (pm25 < 0) throw new Error('PM2.5 must be non-negative');
  const bands: ReadonlyArray<[number, number, number, number]> = [
    [0, 12, 0, 50],
    [12.1, 35.4, 51, 100],
    [35.5, 55.4, 101, 150],
    [55.5, 150.4, 151, 200],
    [150.5, 250.4, 201, 300],
    [250.5, 500.4, 301, 500],
  ];
  const b = bands.find((row) => pm25 <= row[1]) ?? bands[bands.length - 1];
  const clamped = Math.min(b[1], Math.max(b[0], pm25));
  const aqi = Math.round(((b[3] - b[2]) / (b[1] - b[0])) * (clamped - b[0]) + b[2]);
  const category =
    aqi <= 50 ? 'GOOD' : aqi <= 100 ? 'MODERATE' : aqi <= 150 ? 'SENSITIVE' : aqi <= 200 ? 'UNHEALTHY' : aqi <= 300 ? 'VERY_UNHEALTHY' : 'HAZARDOUS';
  return { aqi, category };
}
