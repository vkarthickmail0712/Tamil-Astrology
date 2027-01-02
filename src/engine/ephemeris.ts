import { DASA_YEARS, NAKSHATRAS, RASIS, VIMSOTTARI_ORDER } from '../data/constants';
import type {
  AyanamsaSystem,
  BhuktiPeriod,
  BirthProfile,
  CalculatedChart,
  DasaBalance,
  LifeAspectKey,
  MahadasaPeriod,
  NodeType,
  PlanetKey,
  PlanetPosition,
  PratyantardasaPeriod,
} from '../types/astro';

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

export function norm360(deg: number): number {
  const x = deg % 360;
  return x < 0 ? x + 360 : x;
}

export function norm180(deg: number): number {
  const x = norm360(deg);
  return x > 180 ? x - 360 : x;
}

export function toJulianDay(
  year: number,
  month: number,
  day: number,
  hourUtc: number
): number {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return (
    Math.floor(365.25 * (y + 4716)) +
    Math.floor(30.6001 * (m + 1)) +
    day +
    hourUtc / 24 +
    B -
    1524.5
  );
}

/**
 * Lahiri (Chitrapaksha) Ayanamsa accurate within ~1-2 arcmin across 1900-2100.
 * Vakya Panchangam applies traditional classical Tamil offset (~ -0.05 to +0.8° regional variation; we model a 0.62° Vakya differential for comparative toggle).
 */
export function getAyanamsa(jd: number, system: AyanamsaSystem = 'lahiri'): number {
  const T = (jd - 2451545.0) / 36525.0; // centuries from J2000.0
  // J2000 Lahiri = 23° 51' 25.53" = 23.857092°
  const lahiri = 23.857092 + T * (5029.0966 / 3600) + T * T * (1.11113 / 3600);
  if (system === 'vakya') {
    return lahiri - 0.62;
  }
  return lahiri;
}

function solveKepler(Mdeg: number, e: number): number {
  const M = norm360(Mdeg) * DEG2RAD;
  let E = M;
  for (let i = 0; i < 6; i++) {
    E = E - (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  }
  return E;
}

interface OrbitalElements {
  N: number; // ascending node
  i: number; // inclination
  w: number; // argument of perihelion
  a: number; // semi-major axis (AU)
  e: number; // eccentricity
  M: number; // mean anomaly
}

function heliocentricXYZ(el: OrbitalElements): { x: number; y: number; z: number } {
  const E = solveKepler(el.M, el.e);
  const xv = el.a * (Math.cos(E) - el.e);
  const yv = el.a * (Math.sqrt(1 - el.e * el.e) * Math.sin(E));
  const v = Math.atan2(yv, xv);
  const r = Math.hypot(xv, yv);

  const N = el.N * DEG2RAD;
  const w = el.w * DEG2RAD;
  const inc = el.i * DEG2RAD;

  const cosO = Math.cos(N);
  const sinO = Math.sin(N);
  const cosVW = Math.cos(v + w);
  const sinVW = Math.sin(v + w);
  const cosI = Math.cos(inc);
  const sinI = Math.sin(inc);

  const x = r * (cosO * cosVW - sinO * sinVW * cosI);
  const y = r * (sinO * cosVW + cosO * sinVW * cosI);
  const z = r * (sinVW * sinI);
  return { x, y, z };
}

function sunTropicalLongitude(d: number): { lon: number; x: number; y: number; r: number } {
  const w = 282.9404 + 4.70935e-5 * d;
  const e = 0.016709 - 1.151e-9 * d;
  const M = norm360(356.047 + 0.9856002585 * d);
  const E = solveKepler(M, e);
  const xv = Math.cos(E) - e;
  const yv = Math.sqrt(1 - e * e) * Math.sin(E);
  const v = Math.atan2(yv, xv) * RAD2DEG;
  const r = Math.hypot(xv, yv);
  const lon = norm360(v + w);
  const rad = lon * DEG2RAD;
  return { lon, x: r * Math.cos(rad), y: r * Math.sin(rad), r };
}

/**
 * High-precision Jean Meeus Ch. 47 (ELP-2000 truncated) lunar ecliptic tropical longitude.
 * Expects dJ2000 = jd - 2451545.0 (days from J2000.0 TT/UT). Accurate within ~1–2 arcminutes across 1900–2100.
 */
export function moonTropicalLongitude(dJ2000: number): number {
  const T = dJ2000 / 36525.0;
  const Lp = norm360(218.3164477 + 481267.88123421 * T - 0.0015786 * T * T + (T * T * T) / 538841 - (T * T * T * T) / 65194000);
  const D = norm360(297.8501921 + 445267.1114034 * T - 0.0018819 * T * T + (T * T * T) / 545868 - (T * T * T * T) / 113065000);
  const M = norm360(357.5291092 + 35999.0502909 * T - 0.0001536 * T * T + (T * T * T) / 24490000);
  const Mp = norm360(134.9633964 + 477198.8675055 * T + 0.0087414 * T * T + (T * T * T) / 69699 - (T * T * T * T) / 14712000);
  const F = norm360(93.2720950 + 483202.0175233 * T - 0.0036539 * T * T - (T * T * T) / 3526000 + (T * T * T * T) / 863310000);
  const A1 = norm360(119.75 + 131.849 * T);
  const A2 = norm360(53.09 + 479264.29 * T);
  const E = 1 - 0.002516 * T - 0.0000074 * T * T;

  let lon = Lp;
  lon += 6.288774 * Math.sin(Mp * DEG2RAD);
  lon += 1.274027 * Math.sin((2 * D - Mp) * DEG2RAD);
  lon += 0.658314 * Math.sin(2 * D * DEG2RAD);
  lon += 0.213618 * Math.sin(2 * Mp * DEG2RAD);
  lon += -0.185116 * E * Math.sin(M * DEG2RAD);
  lon += -0.114332 * Math.sin(2 * F * DEG2RAD);
  lon += 0.058793 * Math.sin((2 * D - 2 * Mp) * DEG2RAD);
  lon += 0.057066 * E * Math.sin((2 * D - M - Mp) * DEG2RAD);
  lon += 0.053322 * Math.sin((2 * D + Mp) * DEG2RAD);
  lon += 0.045758 * E * Math.sin((2 * D - M) * DEG2RAD);
  lon += -0.040923 * E * Math.sin((M - Mp) * DEG2RAD);
  lon += -0.034720 * Math.sin(D * DEG2RAD);
  lon += -0.030383 * E * Math.sin((M + Mp) * DEG2RAD);
  lon += 0.015327 * Math.sin((2 * D - 2 * F) * DEG2RAD);
  lon += -0.012528 * Math.sin((Mp + 2 * F) * DEG2RAD);
  lon += 0.010980 * Math.sin((Mp - 2 * F) * DEG2RAD);
  lon += 0.010675 * Math.sin((4 * D - Mp) * DEG2RAD);
  lon += 0.010034 * Math.sin(3 * Mp * DEG2RAD);
  lon += 0.008548 * Math.sin((4 * D - 2 * Mp) * DEG2RAD);
  lon += -0.007888 * E * Math.sin((2 * D + M - Mp) * DEG2RAD);
  lon += -0.006766 * E * Math.sin((2 * D + M) * DEG2RAD);
  lon += 0.003958 * Math.sin(A1 * DEG2RAD);
  lon += 0.001962 * Math.sin((Lp - F) * DEG2RAD);
  lon += 0.000318 * Math.sin(A2 * DEG2RAD);
  return norm360(lon);
}

function getPlanetElements(planet: 'mars' | 'mercury' | 'jupiter' | 'venus' | 'saturn', d: number): OrbitalElements {
  switch (planet) {
    case 'mercury':
      return { N: 48.3313 + 3.24587e-5 * d, i: 7.0047 + 5e-8 * d, w: 29.1241 + 1.01444e-5 * d, a: 0.387098, e: 0.205635 + 5.59e-10 * d, M: 168.6562 + 4.0923344368 * d };
    case 'venus':
      return { N: 76.6799 + 2.4659e-5 * d, i: 3.3946 + 2.75e-8 * d, w: 54.891 + 1.38374e-5 * d, a: 0.72333, e: 0.006773 - 1.302e-9 * d, M: 48.0052 + 1.6021302244 * d };
    case 'mars':
      return { N: 49.5574 + 2.11081e-5 * d, i: 1.8497 - 1.78e-8 * d, w: 286.5016 + 2.92961e-5 * d, a: 1.523688, e: 0.093405 + 2.516e-9 * d, M: 18.6021 + 0.5240207766 * d };
    case 'jupiter':
      return { N: 100.4542 + 2.76854e-5 * d, i: 1.303 - 1.557e-7 * d, w: 273.8777 + 1.64505e-5 * d, a: 5.20256, e: 0.048498 + 4.469e-9 * d, M: 19.895 + 0.0830853001 * d };
    case 'saturn':
      return { N: 113.6634 + 2.3898e-5 * d, i: 2.4886 - 1.081e-7 * d, w: 339.3939 + 2.97661e-5 * d, a: 9.55475, e: 0.055546 - 9.499e-9 * d, M: 316.967 + 0.0334442282 * d };
  }
}

function planetTropicalLongitude(planet: 'mars' | 'mercury' | 'jupiter' | 'venus' | 'saturn', d: number): number {
  const sun = sunTropicalLongitude(d);
  const el = getPlanetElements(planet, d);
  const p = heliocentricXYZ(el);
  const xg = p.x + sun.x;
  const yg = p.y + sun.y;
  let lon = norm360(Math.atan2(yg, xg) * RAD2DEG);

  // Key Jupiter–Saturn mutual perturbation for better sign-ingress timing
  if (planet === 'jupiter') {
    const Mj = norm360(19.895 + 0.0830853001 * d) * DEG2RAD;
    const Ms = norm360(316.967 + 0.0334442282 * d) * DEG2RAD;
    lon += -0.332 * Math.sin(2 * Mj - 5 * Ms - 67.6 * DEG2RAD);
    lon += -0.056 * Math.sin(2 * Mj - 2 * Ms + 21 * DEG2RAD);
    lon += 0.042 * Math.sin(3 * Mj - 5 * Ms + 21 * DEG2RAD);
  } else if (planet === 'saturn') {
    const Mj = norm360(19.895 + 0.0830853001 * d) * DEG2RAD;
    const Ms = norm360(316.967 + 0.0334442282 * d) * DEG2RAD;
    lon += 0.812 * Math.sin(2 * Mj - 5 * Ms - 67.6 * DEG2RAD);
    lon += -0.229 * Math.cos(2 * Mj - 4 * Ms - 2 * DEG2RAD);
    lon += 0.119 * Math.sin(Mj - 2 * Ms - 3 * DEG2RAD);
  }
  return norm360(lon);
}

function rahuTropicalLongitude(d: number, nodeType: NodeType): number {
  // Mean ascending node (Meeus)
  let node = norm360(125.04452 - 0.0529537648 * d);
  if (nodeType === 'true') {
    const D = norm360(297.85036 + 12.19074912 * d);
    node += -1.4979 * Math.sin(2 * D * DEG2RAD);
  }
  return norm360(node);
}

function tropicalAscendant(jd: number, lat: number, lonEast: number): number {
  const T = (jd - 2451545.0) / 36525.0;
  // Greenwich Mean Sidereal Time (deg)
  const gmst = norm360(
    280.46061837 + 360.98564736629 * (jd - 2451545.0) + 0.000387933 * T * T
  );
  const lst = norm360(gmst + lonEast) * DEG2RAD;
  const eps = (23.439291 - 0.0130042 * T) * DEG2RAD;
  const phi = lat * DEG2RAD;

  const y = -Math.cos(lst);
  const x = Math.sin(lst) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps);
  let asc = Math.atan2(y, x) * RAD2DEG;
  asc = norm360(asc + 180);
  // Quadrant check: ascendant rises on eastern horizon
  const alt = norm360(Math.atan2(Math.cos(lst), -Math.sin(lst) * Math.cos(eps) - Math.tan(phi) * Math.sin(eps)) * RAD2DEG);
  return norm360(alt);
}

export function getNavamsaRasi(siderealLon: number): number {
  const rasi = Math.floor(norm360(siderealLon) / 30);
  const deg = norm360(siderealLon) % 30;
  const part = Math.floor(deg / (30 / 9)); // 0..8
  // Movable (0,3,6,9) starts from same sign; Fixed (1,4,7,10) from 9th; Dual (2,5,8,11) from 5th
  const start = rasi % 3 === 0 ? rasi : rasi % 3 === 1 ? (rasi + 8) % 12 : (rasi + 4) % 12;
  return (start + part) % 12;
}

const EXALTATION: Partial<Record<PlanetKey, number>> = {
  sun: 0, moon: 1, mars: 9, mercury: 5, jupiter: 3, venus: 11, saturn: 6, rahu: 1, ketu: 7,
};
const DEBILITATION: Partial<Record<PlanetKey, number>> = {
  sun: 6, moon: 7, mars: 3, mercury: 11, jupiter: 9, venus: 5, saturn: 0, rahu: 7, ketu: 1,
};
const OWN_SIGNS: Partial<Record<PlanetKey, number[]>> = {
  sun: [4], moon: [3], mars: [0, 7], mercury: [2, 5], jupiter: [8, 11], venus: [1, 6], saturn: [9, 10],
};

export const PLANET_FRIENDS: Record<Exclude<PlanetKey, 'rahu' | 'ketu'>, { friends: PlanetKey[]; enemies: PlanetKey[] }> = {
  sun: { friends: ['moon', 'mars', 'jupiter'], enemies: ['venus', 'saturn'] },
  moon: { friends: ['sun', 'mercury'], enemies: [] },
  mars: { friends: ['sun', 'moon', 'jupiter'], enemies: ['mercury'] },
  mercury: { friends: ['sun', 'venus'], enemies: ['moon'] },
  jupiter: { friends: ['sun', 'moon', 'mars'], enemies: ['mercury', 'venus'] },
  venus: { friends: ['mercury', 'saturn'], enemies: ['sun', 'moon'] },
  saturn: { friends: ['mercury', 'venus'], enemies: ['sun', 'moon', 'mars'] },
};

function getDignity(key: PlanetKey | 'lagna', rasiIndex: number): PlanetPosition['dignity'] {
  if (key === 'lagna') return 'neutral';
  if (EXALTATION[key] === rasiIndex) return 'exalted';
  if (DEBILITATION[key] === rasiIndex) return 'debilitated';
  if (OWN_SIGNS[key]?.includes(rasiIndex)) return 'own';
  if (key === 'rahu' || key === 'ketu') return 'neutral';
  const signLord = RASIS[rasiIndex].lord;
  const rel = PLANET_FRIENDS[key];
  if (rel.friends.includes(signLord)) return 'friendly';
  if (rel.enemies.includes(signLord)) return 'enemy';
  return 'neutral';
}

const COMBUST_ORB: Partial<Record<PlanetKey, number>> = {
  moon: 12, mars: 17, mercury: 14, jupiter: 11, venus: 10, saturn: 15,
};

function buildPosition(
  key: PlanetKey | 'lagna',
  siderealLon: number,
  lagnaRasi: number,
  isRetrograde: boolean,
  sunSiderealLon: number
): PlanetPosition {
  const lon = norm360(siderealLon);
  const rasiIndex = Math.floor(lon / 30);
  const degreeInRasi = lon % 30;
  const navamsaIndex = getNavamsaRasi(lon);
  const bhavaIndex = (rasiIndex - lagnaRasi + 12) % 12;
  const nakSize = 360 / 27; // 13.3333°
  const nakshatraIndex = Math.floor(lon / nakSize) % 27;
  const pada = Math.floor((lon % nakSize) / (nakSize / 4)) + 1;
  const orb = key !== 'lagna' && key !== 'sun' ? COMBUST_ORB[key] : undefined;
  const isCombust = orb !== undefined ? Math.abs(norm180(lon - sunSiderealLon)) <= orb : false;

  return {
    key,
    longitude: lon,
    rasiIndex,
    degreeInRasi,
    navamsaIndex,
    bhavaIndex,
    nakshatraIndex,
    pada,
    isRetrograde,
    isCombust,
    dignity: getDignity(key, rasiIndex),
  };
}

/**
 * Simplified classical Parashara Sarvashtakavarga bindu calculation from all 7 planets + Lagna.
 */
const ASHTAKA_BENEFIC_HOUSES: Record<Exclude<PlanetKey, 'rahu' | 'ketu'>, Record<Exclude<PlanetKey, 'rahu' | 'ketu'> | 'lagna', number[]>> = {
  sun: {
    sun: [1, 2, 4, 7, 8, 9, 10, 11], moon: [3, 6, 10, 11], mars: [1, 2, 4, 7, 8, 9, 10, 11],
    mercury: [3, 5, 6, 9, 10, 11, 12], jupiter: [5, 6, 9, 11], venus: [6, 7, 12],
    saturn: [1, 2, 4, 7, 8, 9, 10, 11], lagna: [3, 4, 6, 10, 11, 12],
  },
  moon: {
    sun: [3, 6, 7, 8, 10, 11], moon: [1, 3, 6, 7, 10, 11], mars: [2, 3, 5, 6, 9, 10, 11],
    mercury: [1, 3, 4, 5, 7, 8, 10, 11], jupiter: [1, 4, 7, 8, 10, 11, 12], venus: [3, 4, 5, 7, 9, 10, 11],
    saturn: [3, 5, 6, 11], lagna: [3, 6, 10, 11],
  },
  mars: {
    sun: [3, 5, 6, 10, 11], moon: [3, 6, 11], mars: [1, 2, 4, 7, 8, 10, 11],
    mercury: [3, 5, 6, 11], jupiter: [6, 10, 11, 12], venus: [6, 8, 11, 12],
    saturn: [1, 4, 7, 8, 9, 10, 11], lagna: [1, 3, 6, 10, 11],
  },
  mercury: {
    sun: [5, 6, 9, 11, 12], moon: [2, 4, 6, 8, 10, 11], mars: [1, 2, 4, 7, 8, 9, 10, 11],
    mercury: [1, 3, 5, 6, 9, 10, 11, 12], jupiter: [6, 8, 11, 12], venus: [1, 2, 3, 4, 5, 8, 9, 11],
    saturn: [1, 2, 4, 7, 8, 9, 10, 11], lagna: [1, 2, 4, 6, 8, 10, 11],
  },
  jupiter: {
    sun: [1, 2, 3, 4, 7, 8, 9, 10, 11], moon: [2, 5, 7, 9, 11], mars: [1, 2, 4, 7, 8, 10, 11],
    mercury: [1, 2, 4, 5, 6, 9, 10, 11], jupiter: [1, 2, 3, 4, 7, 8, 10, 11], venus: [2, 5, 6, 9, 10, 11],
    saturn: [3, 5, 6, 12], lagna: [1, 2, 4, 5, 6, 7, 9, 10, 11],
  },
  venus: {
    sun: [8, 11, 12], moon: [1, 2, 3, 4, 5, 8, 9, 11, 12], mars: [3, 5, 6, 9, 11, 12],
    mercury: [3, 5, 6, 9, 11], jupiter: [5, 8, 9, 10, 11], venus: [1, 2, 3, 4, 5, 8, 9, 10, 11],
    saturn: [3, 4, 5, 8, 9, 10, 11], lagna: [1, 2, 3, 4, 5, 8, 9, 11],
  },
  saturn: {
    sun: [1, 2, 4, 7, 8, 10, 11], moon: [3, 6, 11], mars: [3, 5, 6, 10, 11, 12],
    mercury: [6, 8, 9, 10, 11, 12], jupiter: [5, 6, 11, 12], venus: [6, 11, 12],
    saturn: [3, 5, 6, 11], lagna: [1, 3, 4, 6, 10, 11],
  },
};

function computeAshtakavarga(planets: PlanetPosition[], lagna: PlanetPosition) {
  const rasiMap: Record<string, number> = { lagna: lagna.rasiIndex };
  for (const p of planets) rasiMap[p.key] = p.rasiIndex;
  const totals = new Array(12).fill(0);
  const byPlanet = {} as Record<Exclude<PlanetKey, 'rahu' | 'ketu'>, number[]>;
  const keys: Array<Exclude<PlanetKey, 'rahu' | 'ketu'>> = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn'];
  for (const p of keys) {
    const arr = new Array(12).fill(0);
    const rules = ASHTAKA_BENEFIC_HOUSES[p];
    for (const ref of Object.keys(rules) as Array<keyof typeof rules>) {
      const base = rasiMap[ref];
      for (const h of rules[ref]) {
        arr[(base + h - 1) % 12] += 1;
      }
    }
    byPlanet[p] = arr;
    for (let i = 0; i < 12; i++) totals[i] += arr[i];
  }
  return { totals, byPlanet };
}

function addYears(date: Date, years: number): Date {
  const ms = years * 365.2425 * 24 * 3600 * 1000;
  return new Date(date.getTime() + ms);
}

function dignityScore(d: PlanetPosition['dignity']): number {
  switch (d) {
    case 'exalted': return 86;
    case 'own': return 80;
    case 'friendly': return 70;
    case 'neutral': return 60;
    case 'enemy': return 48;
    case 'debilitated': return 40;
  }
}

function aspectModifier(lord: PlanetKey, aspect: LifeAspectKey): number {
  const table: Record<PlanetKey, Partial<Record<LifeAspectKey, number>>> = {
    sun: { career: 12, health: 8, wealth: 5 },
    moon: { marriage: 10, property: 6, health: 4, education: 5 },
    mars: { property: 12, career: 8, health: -4, marriage: -5 },
    mercury: { education: 14, career: 10, wealth: 8 },
    jupiter: { wealth: 12, marriage: 12, education: 10, health: 8, career: 8 },
    venus: { marriage: 14, property: 12, wealth: 10 },
    saturn: { career: 10, property: 6, health: -6, wealth: 4 },
    rahu: { education: 10, career: 8, wealth: 6, health: -5 },
    ketu: { education: 8, health: -4, marriage: -4 },
  };
  return table[lord][aspect] ?? 0;
}

function getTransitBonusForDate(date: Date, moonRasi: number, ayanamsaSystem: AyanamsaSystem = 'lahiri'): number {
  const y = date.getUTCFullYear();
  const m = date.getUTCMonth() + 1;
  const day = date.getUTCDate();
  const jdMid = toJulianDay(y, m, day, 12);
  const dSchlyter = jdMid - 2451543.5;
  const ayan = getAyanamsa(jdMid, ayanamsaSystem);
  const guruLon = norm360(planetTropicalLongitude('jupiter', dSchlyter) - ayan);
  const satLon = norm360(planetTropicalLongitude('saturn', dSchlyter) - ayan);
  const guruRasi = Math.floor(guruLon / 30);
  const satRasi = Math.floor(satLon / 30);

  const gHouse = ((guruRasi - moonRasi + 12) % 12) + 1;
  const sHouse = ((satRasi - moonRasi + 12) % 12) + 1;
  let bonus = 0;
  if ([2, 5, 7, 9, 11].includes(gHouse)) bonus += 8;
  else if ([6, 8, 12].includes(gHouse)) bonus -= 5;
  if ([3, 6, 11].includes(sHouse)) bonus += 6;
  else if ([12, 1, 2, 8].includes(sHouse)) bonus -= 6;
  return bonus;
}

function computeVimsottari80(
  birthUtc: Date,
  moonLon: number,
  planets: PlanetPosition[],
  lagnaRasi: number,
  moonRasi: number,
  savTotals: number[],
  ayanamsaSystem: AyanamsaSystem = 'lahiri'
): { balance: DasaBalance; mahadasas: MahadasaPeriod[] } {
  const nakSize = 360 / 27;
  const nakIdx = Math.floor(norm360(moonLon) / nakSize) % 27;
  const traversed = (norm360(moonLon) % nakSize) / nakSize;
  const remaining = 1 - traversed;

  const startLord = NAKSHATRAS[nakIdx].lord;
  const startOrderIdx = VIMSOTTARI_ORDER.indexOf(startLord);
  const fullYears = DASA_YEARS[startLord];
  const remYearsFloat = fullYears * remaining;
  const years = Math.floor(remYearsFloat);
  const remMonthsFloat = (remYearsFloat - years) * 12;
  const months = Math.floor(remMonthsFloat);
  const days = Math.round((remMonthsFloat - months) * 30);

  const balance: DasaBalance = {
    lord: startLord,
    years,
    months,
    days,
    remainingFraction: remaining,
  };

  const planetByKey = new Map(planets.map((p) => [p.key, p]));
  const horizonEnd = addYears(birthUtc, 80);
  const mahadasas: MahadasaPeriod[] = [];

  let cursor = new Date(birthUtc.getTime());
  let idx = startOrderIdx;
  let first = true;

  while (cursor < horizonEnd && mahadasas.length < 10) {
    const lord = VIMSOTTARI_ORDER[idx % 9];
    const totalMDYears = DASA_YEARS[lord];
    const mdStart = first ? addYears(birthUtc, -totalMDYears * traversed) : new Date(cursor.getTime());
    const mdEndFull = addYears(mdStart, totalMDYears);
    const mdEffectiveEnd = mdEndFull > horizonEnd ? new Date(horizonEnd.getTime()) : mdEndFull;

    const pObj = planetByKey.get(lord);
    const house = pObj ? (pObj.rasiIndex - lagnaRasi + 12) % 12 + 1 : 1;
    const sav = pObj ? savTotals[pObj.rasiIndex] : 28;
    const baseScore = Math.max(
      32,
      Math.min(
        95,
        Math.round(
          (pObj ? dignityScore(pObj.dignity) : 60) * 0.55 +
            ([1, 4, 5, 7, 9, 10, 11].includes(house) ? 24 : house === 2 || house === 3 ? 18 : 11) +
            ((sav - 28) * 1.4) +
            (pObj?.isCombust ? -6 : 0)
        )
      )
    );

    const bhuktis: BhuktiPeriod[] = [];
    let bCursor = new Date(mdStart.getTime());
    for (let b = 0; b < 9; b++) {
      const bLord = VIMSOTTARI_ORDER[(idx + b) % 9];
      const bYears = (totalMDYears * DASA_YEARS[bLord]) / 120;
      const bEnd = addYears(bCursor, bYears);
      if (bEnd > birthUtc && bCursor < horizonEnd) {
        const effStart = bCursor < birthUtc ? new Date(birthUtc.getTime()) : new Date(bCursor.getTime());
        const effEnd = bEnd > horizonEnd ? new Date(horizonEnd.getTime()) : bEnd;
        const bpObj = planetByKey.get(bLord);
        const bpScore = bpObj ? dignityScore(bpObj.dignity) : 60;
        const transit = getTransitBonusForDate(new Date((effStart.getTime() + effEnd.getTime()) / 2), moonRasi, ayanamsaSystem);
        const score = Math.max(28, Math.min(96, Math.round(baseScore * 0.55 + bpScore * 0.45 + transit)));

        const makeRating = (asp: LifeAspectKey) => {
          const val = score + aspectModifier(lord, asp) * 0.45 + aspectModifier(bLord, asp) * 0.55;
          return Math.max(1, Math.min(5, Math.round(val / 20)));
        };

        const aspects: Record<LifeAspectKey, number> = {
          career: makeRating('career'),
          wealth: makeRating('wealth'),
          marriage: makeRating('marriage'),
          health: makeRating('health'),
          property: makeRating('property'),
          education: makeRating('education'),
        };

        const pratyantardasas: PratyantardasaPeriod[] = [];
        let pCursor = new Date(bCursor.getTime());
        for (let pr = 0; pr < 9; pr++) {
          const prLord = VIMSOTTARI_ORDER[(idx + b + pr) % 9];
          const prYears = (bYears * DASA_YEARS[prLord]) / 120;
          const prEnd = addYears(pCursor, prYears);
          if (prEnd > birthUtc && pCursor < horizonEnd) {
            pratyantardasas.push({
              lord: prLord,
              start: pCursor < birthUtc ? new Date(birthUtc.getTime()) : new Date(pCursor.getTime()),
              end: prEnd > horizonEnd ? new Date(horizonEnd.getTime()) : prEnd,
            });
          }
          pCursor = prEnd;
        }

        const toneEn = score >= 74 ? 'favourable momentum for steady progress' : score >= 56 ? 'balanced phase requiring disciplined planning' : 'cautious phase suited for consolidation and remedies';
        const toneTa = score >= 74 ? 'முன்னேற்றம் தரும் சாதகமான காலகட்டம்' : score >= 56 ? 'திட்டமிட்ட முயற்சியால் நன்மை தரும் சமநிலைக் காலம்' : 'பொறுமையும் பரிகாரமும் அவசியமான சவாலான காலம்';

        bhuktis.push({
          lord: bLord,
          start: effStart,
          end: effEnd,
          score,
          aspects,
          summaryEn: `${lord.charAt(0).toUpperCase() + lord.slice(1)}–${bLord.charAt(0).toUpperCase() + bLord.slice(1)} brings ${toneEn} across House ${house} themes.`,
          summaryTa: `${lord === 'jupiter' ? 'குரு' : lord === 'saturn' ? 'சனி' : lord === 'mercury' ? 'புதன்' : lord === 'venus' ? 'சுக்கிரன்' : lord === 'mars' ? 'செவ்வாய்' : lord === 'sun' ? 'சூரியன்' : lord === 'moon' ? 'சந்திரன்' : lord === 'rahu' ? 'ராகு' : 'கேது'} திசை ${bLord === 'jupiter' ? 'குரு' : bLord === 'saturn' ? 'சனி' : bLord === 'mercury' ? 'புதன்' : bLord === 'venus' ? 'சுக்கிரன்' : bLord === 'mars' ? 'செவ்வாய்' : bLord === 'sun' ? 'சூரியன்' : bLord === 'moon' ? 'சந்திரன்' : bLord === 'rahu' ? 'ராகு' : 'கேது'} புத்தி: ${toneTa}.`,
          pratyantardasas,
        });
      }
      bCursor = bEnd;
    }

    const mdAspects: Record<LifeAspectKey, number> = {
      career: Math.max(1, Math.min(5, Math.round((baseScore + aspectModifier(lord, 'career')) / 20))),
      wealth: Math.max(1, Math.min(5, Math.round((baseScore + aspectModifier(lord, 'wealth')) / 20))),
      marriage: Math.max(1, Math.min(5, Math.round((baseScore + aspectModifier(lord, 'marriage')) / 20))),
      health: Math.max(1, Math.min(5, Math.round((baseScore + aspectModifier(lord, 'health')) / 20))),
      property: Math.max(1, Math.min(5, Math.round((baseScore + aspectModifier(lord, 'property')) / 20))),
      education: Math.max(1, Math.min(5, Math.round((baseScore + aspectModifier(lord, 'education')) / 20))),
    };

    mahadasas.push({
      lord,
      start: first ? new Date(birthUtc.getTime()) : mdStart,
      end: mdEffectiveEnd,
      durationYears: Number(((mdEffectiveEnd.getTime() - (first ? birthUtc.getTime() : mdStart.getTime())) / (365.2425 * 24 * 3600 * 1000)).toFixed(2)),
      isBirthBalance: first,
      score: baseScore,
      aspects: mdAspects,
      bhuktis,
    });

    cursor = mdEndFull;
    idx += 1;
    first = false;
  }

  return { balance, mahadasas };
}

function evaluateDosham(planets: PlanetPosition[], lagnaRasi: number, moonRasi: number) {
  const byKey = new Map(planets.map((p) => [p.key, p]));
  const mars = byKey.get('mars')!;
  const venus = byKey.get('venus')!;
  const jupiter = byKey.get('jupiter')!;
  const rahu = byKey.get('rahu')!;
  const ketu = byKey.get('ketu')!;

  const doshaHouses = [2, 4, 7, 8, 12];
  const hFrom = (pRasi: number, refRasi: number) => ((pRasi - refRasi + 12) % 12) + 1;
  const fromLagna = doshaHouses.includes(hFrom(mars.rasiIndex, lagnaRasi));
  const fromMoon = doshaHouses.includes(hFrom(mars.rasiIndex, moonRasi));
  const fromVenus = doshaHouses.includes(hFrom(mars.rasiIndex, venus.rasiIndex));
  const rawChevvai = fromLagna || fromMoon || fromVenus;

  const marsHouseLagna = hFrom(mars.rasiIndex, lagnaRasi);
  const marsHouseMoon = hFrom(mars.rasiIndex, moonRasi);
  const jupAspectDist = ((mars.rasiIndex - jupiter.rasiIndex + 12) % 12) + 1;
  const aspectedByJupiter = [1, 5, 7, 9].includes(jupAspectDist);
  const withMoon = mars.rasiIndex === moonRasi;
  const marsStrong = mars.dignity === 'own' || mars.dignity === 'exalted';
  const signException =
    (marsHouseLagna === 2 && [2, 5].includes(mars.rasiIndex)) ||
    (marsHouseLagna === 12 && [1, 6].includes(mars.rasiIndex)) ||
    (marsHouseLagna === 4 && [0, 7].includes(mars.rasiIndex)) ||
    (marsHouseLagna === 7 && [3, 9].includes(mars.rasiIndex)) ||
    (marsHouseLagna === 8 && [8, 11].includes(mars.rasiIndex)) ||
    [3, 9].includes(mars.rasiIndex) || // Cancer/Capricorn classical softening
    (marsHouseMoon === 2 && [2, 5].includes(mars.rasiIndex));
  const cancelled = rawChevvai && (marsStrong || aspectedByJupiter || withMoon || signException);

  const nagaHouses: number[] = [];
  for (const h of [1, 2, 7, 8]) {
    if (hFrom(rahu.rasiIndex, lagnaRasi) === h || hFrom(ketu.rasiIndex, lagnaRasi) === h) {
      nagaHouses.push(h);
    }
  }

  // Papasamyam weighted points (Mars, Saturn, Sun, Rahu, Ketu in 1,2,4,7,8,12)
  const papaWeights: Array<[PlanetKey, number]> = [
    ['mars', 2],
    ['saturn', 2],
    ['sun', 1],
    ['rahu', 1.5],
    ['ketu', 1.5],
  ];
  let papasamyamPoints = 0;
  for (const [k, w] of papaWeights) {
    const p = byKey.get(k)!;
    if ([1, 2, 4, 7, 8, 12].includes(hFrom(p.rasiIndex, lagnaRasi))) papasamyamPoints += w;
    if ([1, 2, 4, 7, 8, 12].includes(hFrom(p.rasiIndex, moonRasi))) papasamyamPoints += w * 0.5;
  }

  return {
    chevvaiDosham: {
      hasDosham: rawChevvai && !cancelled,
      fromLagna,
      fromMoon,
      fromVenus,
      cancelled,
      reasonEn: !rawChevvai
        ? 'Suddha Jathagam — No Chevvai Dosham from Lagna, Moon, or Venus.'
        : cancelled
        ? marsStrong
          ? 'Chevvai Dosham Pariharam (Mars in own or exalted sign).'
          : aspectedByJupiter
          ? 'Chevvai Dosham Pariharam (Benefic Jupiter aspect/conjunction on Mars).'
          : withMoon
          ? 'Chevvai Dosham Pariharam (Chandra–Mangala conjunction neutrality).'
          : 'Chevvai Dosham Pariharam (Classical sign placement exception).'
        : `Active Chevvai Dosham: Mars in sensitive house from ${[fromLagna && 'Lagna', fromMoon && 'Moon', fromVenus && 'Venus'].filter(Boolean).join(', ')}.`,
      reasonTa: !rawChevvai
        ? 'சுத்த ஜாதகம் — லக்னம், சந்திரன், சுக்கிரனில் செவ்வாய் தோஷம் இல்லை.'
        : cancelled
        ? marsStrong
          ? 'செவ்வாய் ஆட்சி/உச்சம் பெற்றதால் தோஷ நிவர்த்தி.'
          : aspectedByJupiter
          ? 'குரு பார்வை/சேர்க்கையால் செவ்வாய் தோஷ நிவர்த்தி.'
          : withMoon
          ? 'சந்திர–மங்கள இணைப்பால் செவ்வாய் தோஷ நிவர்த்தி.'
          : 'ராசி விதிவிலக்கால் செவ்வாய் தோஷம் சமநிலையடைகிறது.'
        : `செவ்வாய் தோஷம் உள்ளது (${[fromLagna && 'லக்னம்', fromMoon && 'சந்திரன்', fromVenus && 'சுக்கிரன்'].filter(Boolean).join(', ')}).`,
    },
    nagaDosham: {
      hasDosham: nagaHouses.length > 0,
      houses: nagaHouses,
      reasonEn:
        nagaHouses.length > 0
          ? `Rahu/Ketu positioned in house(s) ${nagaHouses.join(', ')} from Lagna.`
          : 'No Rahu–Ketu / Nagadosham from Lagna.',
      reasonTa:
        nagaHouses.length > 0
          ? `லக்னத்தில் இருந்து ${nagaHouses.join(', ')} ஆம் வீட்டில் ராகு/கேது.`
          : 'லக்னத்தில் இருந்து ராகு–கேது / நாகதோஷம் இல்லை.',
    },
    papasamyamPoints: Math.round(papasamyamPoints * 10) / 10,
  };
}

export function calculateChart(
  profile: BirthProfile,
  ayanamsaOverride?: AyanamsaSystem,
  nodeType: NodeType = 'mean'
): CalculatedChart {
  const dobParts = String(profile.dob || '').split('-').map(Number);
  const y = Number.isFinite(dobParts[0]) && dobParts[0] >= 1800 && dobParts[0] <= 2200 ? dobParts[0] : 1990;
  const m = Number.isFinite(dobParts[1]) && dobParts[1] >= 1 && dobParts[1] <= 12 ? dobParts[1] : 1;
  const d = Number.isFinite(dobParts[2]) && dobParts[2] >= 1 && dobParts[2] <= 31 ? dobParts[2] : 1;
  const tobParts = String(profile.tob || '06:00:00').split(':').map(Number);
  const hh = Number.isFinite(tobParts[0]) ? tobParts[0] : 6;
  const mm = Number.isFinite(tobParts[1]) ? tobParts[1] : 0;
  const ss = Number.isFinite(tobParts[2]) ? tobParts[2] : 0;

  const localHours = hh + mm / 60 + ss / 3600;
  const utcHours = localHours - profile.tzOffset;
  const birthUtc = new Date(Date.UTC(y, m - 1, d, 0, 0, 0) + Math.round(utcHours * 3600 * 1000));

  const jd = toJulianDay(y, m, d, utcHours);
  const daysFromJ2000 = jd - 2451545.0; // Epoch J2000.0 (Meeus Moon, Ayanamsa, Rahu)
  const dSchlyter = jd - 2451543.5; // Epoch 2000 Jan 0.0 UT (Paul Schlyter Sun & Planets)
  const ayanamsaSystem = ayanamsaOverride ?? profile.ayanamsa ?? 'lahiri';
  const ayanamsaDegrees = getAyanamsa(jd, ayanamsaSystem);

  const sunTrop = sunTropicalLongitude(dSchlyter).lon;
  const sunSid = norm360(sunTrop - ayanamsaDegrees);
  const lagnaTrop = tropicalAscendant(jd, profile.lat, profile.lon);
  let lagnaSid = norm360(lagnaTrop - ayanamsaDegrees);
  const rasiOverrides = profile.customRasiOverrides || {};
  const navOverrides = profile.customNavamsaOverrides || {};
  if (typeof rasiOverrides.lagna === 'number' && rasiOverrides.lagna >= 0 && rasiOverrides.lagna <= 11) {
    lagnaSid = rasiOverrides.lagna * 30 + (lagnaSid % 30);
  }
  const lagnaRasi = Math.floor(lagnaSid / 30);

  const lagna = buildPosition('lagna', lagnaSid, lagnaRasi, false, sunSid);
  if (typeof navOverrides.lagna === 'number' && navOverrides.lagna >= 0 && navOverrides.lagna <= 11) {
    lagna.navamsaIndex = navOverrides.lagna;
  }

  const dt = 0.05; // delta days for retrograde detection
  const computeRetro = (fn: (dd: number) => number) => norm180(fn(dSchlyter + dt) - fn(dSchlyter - dt)) < 0;

  const moonSid = norm360(moonTropicalLongitude(daysFromJ2000) - ayanamsaDegrees);
  const marsSid = norm360(planetTropicalLongitude('mars', dSchlyter) - ayanamsaDegrees);
  const mercSid = norm360(planetTropicalLongitude('mercury', dSchlyter) - ayanamsaDegrees);
  const jupSid = norm360(planetTropicalLongitude('jupiter', dSchlyter) - ayanamsaDegrees);
  const venSid = norm360(planetTropicalLongitude('venus', dSchlyter) - ayanamsaDegrees);
  const satSid = norm360(planetTropicalLongitude('saturn', dSchlyter) - ayanamsaDegrees);
  const rahuSid = norm360(rahuTropicalLongitude(daysFromJ2000, nodeType) - ayanamsaDegrees);
  const ketuSid = norm360(rahuSid + 180);

  const overrideSid = (key: PlanetKey, baseLon: number): number => {
    const o = rasiOverrides[key];
    return typeof o === 'number' && o >= 0 && o <= 11 ? o * 30 + (baseLon % 30) : baseLon;
  };

  const planets: PlanetPosition[] = [
    buildPosition('sun', overrideSid('sun', sunSid), lagnaRasi, false, overrideSid('sun', sunSid)),
    buildPosition('moon', overrideSid('moon', moonSid), lagnaRasi, false, overrideSid('sun', sunSid)),
    buildPosition('mars', overrideSid('mars', marsSid), lagnaRasi, computeRetro((dd) => planetTropicalLongitude('mars', dd)), overrideSid('sun', sunSid)),
    buildPosition('mercury', overrideSid('mercury', mercSid), lagnaRasi, computeRetro((dd) => planetTropicalLongitude('mercury', dd)), overrideSid('sun', sunSid)),
    buildPosition('jupiter', overrideSid('jupiter', jupSid), lagnaRasi, computeRetro((dd) => planetTropicalLongitude('jupiter', dd)), overrideSid('sun', sunSid)),
    buildPosition('venus', overrideSid('venus', venSid), lagnaRasi, computeRetro((dd) => planetTropicalLongitude('venus', dd)), overrideSid('sun', sunSid)),
    buildPosition('saturn', overrideSid('saturn', satSid), lagnaRasi, computeRetro((dd) => planetTropicalLongitude('saturn', dd)), overrideSid('sun', sunSid)),
    buildPosition('rahu', overrideSid('rahu', rahuSid), lagnaRasi, true, overrideSid('sun', sunSid)),
    buildPosition('ketu', overrideSid('ketu', ketuSid), lagnaRasi, true, overrideSid('sun', sunSid)),
  ];
  for (const p of planets) {
    const no = navOverrides[p.key];
    if (typeof no === 'number' && no >= 0 && no <= 11) {
      p.navamsaIndex = no;
    }
  }

  const moon = planets[1];
  const ashtakavarga = computeAshtakavarga(planets, lagna);
  const { balance, mahadasas } = computeVimsottari80(
    birthUtc,
    moon.longitude,
    planets,
    lagnaRasi,
    moon.rasiIndex,
    ashtakavarga.totals,
    ayanamsaSystem
  );
  const doshams = evaluateDosham(planets, lagnaRasi, moon.rasiIndex);

  return {
    profile,
    ayanamsaSystem,
    ayanamsaDegrees,
    nodeType,
    julianDay: jd,
    lagna,
    planets,
    moonRasiIndex: moon.rasiIndex,
    moonNakshatraIndex: moon.nakshatraIndex,
    moonPada: moon.pada,
    dasaBalance: balance,
    mahadasas,
    ashtakavarga,
    ...doshams,
  };
}

export function formatDegrees(deg: number): string {
  const d = Math.floor(deg);
  const mf = (deg - d) * 60;
  const m = Math.floor(mf);
  return `${d.toString().padStart(2, '0')}°${m.toString().padStart(2, '0')}'`;
}

export function formatTob12(tob: string, forceSeconds: boolean = false): string {
  if (!tob) return '';
  const trimmed = tob.trim();
  if (/am|pm/i.test(trimmed)) return trimmed;

  const parts = trimmed.split(':');
  if (parts.length < 2) return trimmed;
  const h = Number(parts[0]);
  const m = Number(parts[1]);
  if (Number.isNaN(h) || Number.isNaN(m)) return trimmed;

  const period = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  const padH = String(h12).padStart(2, '0');
  const padM = String(m).padStart(2, '0');

  if (parts.length >= 3) {
    const s = Number(parts[2]);
    if (!Number.isNaN(s) && (s > 0 || forceSeconds)) {
      return `${padH}:${padM}:${String(s).padStart(2, '0')} ${period}`;
    }
  }
  return `${padH}:${padM} ${period}`;
}

export function getNakshatraRasiIndex(nakIndex: number, pada = 1): number {
  const deg = (nakIndex * 13.333333) + (pada - 0.5) * 3.333333;
  return Math.floor(norm360(deg) / 30);
}

export interface DatePlanetSnapshot {
  key: PlanetKey;
  rasiIndex: number;
  degreeInRasi: number;
  nakshatraIndex: number;
  pada: number;
}

export function getPlanetSnapshotForDate(
  dateIso: string,
  ayanamsaSystem: AyanamsaSystem = 'lahiri'
): { ayanamsaDeg: number; planets: DatePlanetSnapshot[] } {
  const parts = String(dateIso || '').split('-').map(Number);
  const y = Number.isFinite(parts[0]) && parts[0] >= 1900 && parts[0] <= 2100 ? parts[0] : 2026;
  const m = Number.isFinite(parts[1]) && parts[1] >= 1 && parts[1] <= 12 ? parts[1] : 12;
  const d = Number.isFinite(parts[2]) && parts[2] >= 1 && parts[2] <= 31 ? parts[2] : 30;
  // 06:00 IST = 00:30 UTC
  const jd = toJulianDay(y, m, d, 0.5);
  const daysJ2000 = jd - 2451545.0;
  const dSchlyter = jd - 2451543.5;
  const ayan = getAyanamsa(jd, ayanamsaSystem);
  const vakyaSunShift = ayanamsaSystem === 'vakya' ? -0.18 : 0;
  const vakyaMoonShift = ayanamsaSystem === 'vakya' ? 0.34 : 0;

  const raw: Array<[PlanetKey, number]> = [
    ['sun', norm360(sunTropicalLongitude(dSchlyter).lon - ayan + vakyaSunShift)],
    ['moon', norm360(moonTropicalLongitude(daysJ2000) - ayan + vakyaMoonShift)],
    ['mars', norm360(planetTropicalLongitude('mars', dSchlyter) - ayan)],
    ['mercury', norm360(planetTropicalLongitude('mercury', dSchlyter) - ayan)],
    ['jupiter', norm360(planetTropicalLongitude('jupiter', dSchlyter) - ayan)],
    ['venus', norm360(planetTropicalLongitude('venus', dSchlyter) - ayan)],
    ['saturn', norm360(planetTropicalLongitude('saturn', dSchlyter) - ayan)],
    ['rahu', norm360(rahuTropicalLongitude(daysJ2000, 'mean') - ayan)],
  ];
  raw.push(['ketu', norm360(raw[7][1] + 180)]);

  const nakSize = 360 / 27;
  const planets: DatePlanetSnapshot[] = raw.map(([key, lon]) => {
    const rasiIndex = Math.floor(lon / 30);
    const degreeInRasi = lon % 30;
    const nakshatraIndex = Math.floor(lon / nakSize) % 27;
    const pada = Math.floor((lon % nakSize) / (nakSize / 4)) + 1;
    return { key, rasiIndex, degreeInRasi, nakshatraIndex, pada };
  });

  return { ayanamsaDeg: ayan, planets };
}

