// KST 벽시계 시각('YYYY-MM-DDTHH:mm')을 UTC 필드에 담아 계산합니다. 서버와 브라우저에서 같이 씁니다.
export const HOUR = 3600e3;
export const DAY = 24 * HOUR;
export const pad = (n: number) => String(n).padStart(2, "0");
export const P = (s: string) => new Date(s + ":00Z");
export const iso = (d: Date) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
export const hm = (d: Date) => `${pad(d.getUTCHours())}.${pad(d.getUTCMinutes())}`;
export const dayStart = (d: Date) => Date.parse(iso(d));
export const dayDiff = (a: Date, b: Date) => Math.round((dayStart(a) - dayStart(b)) / DAY);
export const toWib = (d: Date) => new Date(d.getTime() - 2 * HOUR);
