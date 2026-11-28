import type { BirthDataInput, FocusMode, LanguageCode } from '../../types/astrology';
import { TRANSLATIONS } from '../../i18n/translations';

export const DEFAULT_BIRTH_DATA: BirthDataInput = {
  name: 'Clara Bennett',
  date: '1994-05-15',
  time: '14:30',
  location_name: 'London, United Kingdom',
  latitude: 51.5085,
  longitude: -0.1257,
  timezone: 'Europe/London',
  manual_utc_offset_hours: null,
  manual_std_offset_hours: null,
  manual_dst_hours: null,
  house_system: 'P',
  true_node: false,
  lang: 'en',
};

export const DEFAULT_PARTNER_DATA: BirthDataInput = {
  name: 'Ethan Walker',
  date: '1992-10-21',
  time: '09:15',
  location_name: 'New York, NY, USA',
  latitude: 40.7143,
  longitude: -74.006,
  timezone: 'America/New_York',
  manual_utc_offset_hours: null,
  manual_std_offset_hours: null,
  manual_dst_hours: null,
  house_system: 'P',
  true_node: false,
  lang: 'en',
};

export const HOUSE_SYSTEM_CODES = ['P', 'W', 'K', 'E', 'R', 'C'] as const;

export const FOCUS_MODE_CODES: FocusMode[] = [
  'general',
  'transit_forecast',
  'career_purpose',
  'karmic_stars_parts',
  'psychological',
  'synastry',
];

const PLANET_TOOLTIPS_BY_LANG: Record<LanguageCode, Record<string, string>> = {
  tr: {
    sun: 'Güneş: Öz kimliğiniz, yaşam enerjiniz, iradeniz ve parlamak istediğiniz alan.',
    moon: 'Ay: Duygusal dünyanız, içgüdüleriniz, güven ihtiyacınız ve alışkanlıklarınız.',
    mercury: 'Merkür: Düşünce yapınız, iletişim tarzınız, öğrenme ve analiz biçiminiz.',
    venus: 'Venüs: Sevgi diliniz, ilişkileriniz, estetik zevkiniz ve değer verdikleriniz.',
    mars: 'Mars: Harekete geçme gücünüz, tutkunuz, mücadele ve enerji kullanımınız.',
    jupiter: 'Jüpiter: Büyüme, şans, iyimserlik, inançlar ve hayatı genişleten fırsatlar.',
    saturn: 'Satürn: Sorumluluk, disiplin, sınırlar, sabır ve zamanla kazanılan ustalık.',
    uranus: 'Uranüs: Özgünlük, ani değişimler, özgürleşme ve yenilikçi fikirler.',
    neptune: 'Neptün: Hayal gücü, sezgi, ruhsallık, sanat ve sınırların çözülmesi.',
    pluto: 'Plüton: Derin dönüşüm, güç dinamikleri, krizlerden yeniden doğuş.',
    northnode: 'Kuzey Ay Düğümü: Bu yaşamda gelişmeye ve deneyimlemeye çağrıldığınız yön.',
    southnode: 'Güney Ay Düğümü: Doğuştan getirdiğiniz alışkanlıklar ve konfor alanı.',
    chiron: 'Şiron (Kiron): Hassas yaranız ve başkalarına şifa verebildiğiniz bilgelik alanı.',
    lilith: 'Kara Ay Lilith: Bastırılmamış içgüdüler, bağımsızlık ve gölge çekim alanınız.',
    partoffortune: 'Şans Noktası: Hayatın size kolaylıkla aktığı, bereket ve neşe getiren alan.',
    vertex: 'Vertex: Kaderesel karşılaşmalar ve dış dünyadan gelen beklenmedik dönüm noktaları.',
    asc: 'Yükselen (ASC): Dış dünyaya ilk izleniminiz, hayata yaklaşım maskeniz ve bedeniniz.',
    mc: 'Tepe Noktası (MC): Kariyer, toplumsal statü, hedefler ve dünyadaki görünürlüğünüz.',
  },
  en: {
    sun: 'Sun: Your core identity, vitality, conscious willpower, and where you seek to shine.',
    moon: 'Moon: Your emotional landscape, instincts, sense of safety, and subconscious habits.',
    mercury: 'Mercury: How you think, communicate, learn, analyze, and connect ideas.',
    venus: 'Venus: Your love language, attraction style, aesthetics, harmony, and personal values.',
    mars: 'Mars: Drive, initiative, passion, courage, and how you assert energy.',
    jupiter: 'Jupiter: Growth, optimism, wisdom, luck, and opportunities that expand horizons.',
    saturn: 'Saturn: Responsibility, structure, boundaries, patience, and mastery earned over time.',
    uranus: 'Uranus: Originality, sudden breakthroughs, independence, and innovative insight.',
    neptune: 'Neptune: Imagination, intuition, spirituality, artistry, and dissolving boundaries.',
    pluto: 'Pluto: Deep transformation, power dynamics, intensity, and rebirth through crisis.',
    northnode: 'North Node: The evolutionary path and unfamiliar qualities you are called to grow into.',
    southnode: 'South Node: Innate familiarity, past habits, and your natural comfort zone.',
    chiron: 'Chiron: Your tender core wound and the wisdom through which you help heal others.',
    lilith: 'Black Moon Lilith: Untamed instincts, fierce autonomy, and raw magnetic honesty.',
    partoffortune: 'Part of Fortune: Where ease, natural flow, joy, and tangible support find you.',
    vertex: 'Vertex: Fateful encounters and pivotal turning points brought through others.',
    asc: 'Ascendant (ASC): Your first impression, physical presence, and doorway to life experience.',
    mc: 'Midheaven (MC): Career direction, public reputation, ambitions, and visible achievements.',
  },
  fr: {
    sun: 'Soleil : Votre identité profonde, vitalité, volonté consciente et rayonnement personnel.',
    moon: 'Lune : Votre monde émotionnel, vos instincts, votre besoin de sécurité et vos habitudes.',
    mercury: 'Mercure : Votre façon de penser, communiquer, apprendre et analyser.',
    venus: 'Vénus : Votre langage amoureux, attirance, sens esthétique, harmonie et valeurs.',
    mars: 'Mars : Votre élan d’action, passion, courage et manière d’affirmer votre énergie.',
    jupiter: 'Jupiter : Expansion, chance, optimisme, sagesse et opportunités d’ouverture.',
    saturn: 'Saturne : Responsabilité, structure, limites, patience et maîtrise acquise avec le temps.',
    uranus: 'Uranus : Originalité, bouleversements soudains, liberté et idées novatrices.',
    neptune: 'Neptune : Imagination, intuition, spiritualité, art et dissolution des frontières.',
    pluto: 'Pluton : Transformation profonde, enjeux de pouvoir, intensité et renaissance.',
    northnode: 'Nœud Nord : La direction évolutive vers laquelle cette vie vous invite à grandir.',
    southnode: 'Nœud Sud : Vos acquis naturels, automatismes et zone de confort innée.',
    chiron: 'Chiron : Votre blessure sensible et la sagesse guérisseuse que vous partagez.',
    lilith: 'Lune Noire Lilith : Instincts bruts, autonomie farouche et vérité magnétique.',
    partoffortune: 'Part de Fortune : Là où la fluidité, la joie et le soutien concret vous trouvent.',
    vertex: 'Vertex : Rencontres marquantes et tournants imprévus du destin.',
    asc: 'Ascendant (ASC) : Votre première impression, posture physique et porte d’entrée dans le monde.',
    mc: 'Milieu du Ciel (MC) : Carrière, statut social, vocation et visibilité publique.',
  },
};

const HOUSE_TOOLTIPS_BY_LANG: Record<LanguageCode, Record<number, string>> = {
  tr: {
    1: '1. Ev: Benlik, dış görünüş, ilk izlenim ve hayata başlangıç enerjisi.',
    2: '2. Ev: Maddi kaynaklar, kazanç biçimi, öz değer ve sahip olduklarınız.',
    3: '3. Ev: Yakın çevre, kardeşler, iletişim, kısa yolculuklar ve temel eğitim.',
    4: '4. Ev: Ev, aile, kökler, özel yaşam ve içsel güven temeli.',
    5: '5. Ev: Yaratıcılık, aşk, keyif, hobiler, sahne ve çocuklar.',
    6: '6. Ev: Günlük rutinler, çalışma hayatı, hizmet ve sağlık alışkanlıkları.',
    7: '7. Ev: İkili ilişkiler, evlilik, ortaklıklar ve açık anlaşmalar.',
    8: '8. Ev: Ortak finans, psikolojik derinlik, krizler ve dönüşüm.',
    9: '9. Ev: Yüksek öğrenim, dünya görüşü, inançlar, uzun yolculuklar ve yayınlar.',
    10: '10. Ev: Kariyer, unvan, toplumsal rol, otorite ve yaşam hedefleri.',
    11: '11. Ev: Arkadaşlıklar, topluluklar, gelecek hayalleri ve sosyal ağlar.',
    12: '12. Ev: Bilinçaltı, içe çekilme, rüyalar, gizli destekler ve ruhsal arınma.',
  },
  en: {
    1: '1st House: Selfhood, outward appearance, first impressions, and vitality.',
    2: '2nd House: Material resources, income style, self-worth, and possessions.',
    3: '3rd House: Immediate environment, siblings, communication, short trips, and early learning.',
    4: '4th House: Home, family, roots, private life, and emotional foundation.',
    5: '5th House: Creativity, romance, joy, hobbies, self-expression, and children.',
    6: '6th House: Daily routines, work habits, service, and physical well-being.',
    7: '7th House: One-to-one relationships, marriage, partnerships, and open commitments.',
    8: '8th House: Shared finances, psychological depth, intimacy, and transformation.',
    9: '9th House: Higher education, philosophy, beliefs, long journeys, and publishing.',
    10: '10th House: Career, public standing, authority, vocation, and life ambitions.',
    11: '11th House: Friendships, communities, collective ideals, and future hopes.',
    12: '12th House: Subconscious, solitude, dreams, hidden support, and spiritual renewal.',
  },
  fr: {
    1: 'Maison 1 : Identité, apparence, première impression et élan vital.',
    2: 'Maison 2 : Ressources matérielles, revenus, estime de soi et possessions.',
    3: 'Maison 3 : Entourage proche, fratrie, communication, courts déplacements et études.',
    4: 'Maison 4 : Foyer, famille, racines, vie privée et sécurité intérieure.',
    5: 'Maison 5 : Créativité, amour, plaisir, loisirs, expression de soi et enfants.',
    6: 'Maison 6 : Quotidien, travail, service, organisation et hygiène de vie.',
    7: 'Maison 7 : Relations à deux, mariage, partenariats et contrats ouverts.',
    8: 'Maison 8 : Finances partagées, profondeur psychologique, intimité et métamorphose.',
    9: 'Maison 9 : Études supérieures, philosophie, croyances, grands voyages et édition.',
    10: 'Maison 10 : Carrière, statut public, vocation, autorité et accomplissement.',
    11: 'Maison 11 : Amitiés, réseaux, projets collectifs et idéaux d’avenir.',
    12: 'Maison 12 : Inconscient, retrait, rêves, soutiens cachés et éveil spirituel.',
  },
};

const ASPECT_TOOLTIPS_BY_LANG: Record<LanguageCode, Record<string, string>> = {
  tr: {
    conjunction: 'Kavuşum (0°): İki enerji tek noktada birleşir; yoğun ve doğrudan bir odak yaratır.',
    sextile: 'Altmışlık (60°): Değerlendirildiğinde akıcı fırsat ve yaratıcı iş birliği sunar.',
    square: 'Kare (90°): Hareket ve çözüm talep eden dinamik gerilim; büyüme motorudur.',
    trine: 'Üçgen (120°): Doğal uyum, kolay akış ve zahmetsiz yetenek göstergesi.',
    opposition: 'Karşıt (180°): İki uç arasında denge kurma, farkındalık ve ilişki aynalaması.',
    quincunx: 'Yüzellilik (150°): Farklı doğadaki enerjiler arasında ince ayar ve uyumlanma gerektirir.',
    semisextile: 'Yarım Altmışlık (30°): İnce, arka planda işleyen küçük farkındalık bağlantısı.',
    semisquare: 'Yarım Kare (45°): Hafif sürtünme ve içsel kıpırdanma yaratan ikincil açı.',
    sesquiquadrate: 'Birbuçuk Kare (135°): Harekete geçirici küçük gerilim ve düzeltme dürtüsü.',
  },
  en: {
    conjunction: 'Conjunction (0°): Two energies merge into one focal point, creating intense concentration.',
    sextile: 'Sextile (60°): Offers constructive opportunity and creative cooperation when engaged.',
    square: 'Square (90°): Dynamic tension demanding action and growth through problem-solving.',
    trine: 'Trine (120°): Natural harmony, smooth flow, and effortless innate talent.',
    opposition: 'Opposition (180°): Polarity seeking balance, awareness, and mirroring through others.',
    quincunx: 'Quincunx (150°): Requires fine-tuning and conscious adjustment between dissimilar energies.',
    semisextile: 'Semi-Sextile (30°): Subtle background link nudging quiet awareness.',
    semisquare: 'Semi-Square (45°): Minor friction sparking internal restlessness and action.',
    sesquiquadrate: 'Sesquiquadrate (135°): Secondary tension encouraging course-correction.',
  },
  fr: {
    conjunction: 'Conjonction (0°) : Deux énergies fusionnent en un seul point, créant une focalisation intense.',
    sextile: 'Sextile (60°) : Offre une belle opportunité et une coopération créative active.',
    square: 'Carré (90°) : Tension dynamique exigeant action, dépassement et croissance.',
    trine: 'Trigone (120°) : Harmonie naturelle, fluidité et talent inné sans effort.',
    opposition: 'Opposition (180°) : Polarité invitant à l’équilibre, à la conscience et au miroir relationnel.',
    quincunx: 'Quinconce (150°) : Demande un ajustement subtil entre deux énergies de nature différente.',
    semisextile: 'Semi-sextile (30°) : Lien discret opérant en arrière-plan.',
    semisquare: 'Semi-carré (45°) : Légère friction stimulant une prise d’initiative.',
    sesquiquadrate: 'Sesqui-carré (135°) : Tension secondaire incitant à affiner son cap.',
  },
};

export const MAJOR_ASPECT_TYPES = new Set([
  'conjunction',
  'sextile',
  'square',
  'trine',
  'opposition',
]);

export interface BalanceMetaItem {
  id: 'fire' | 'earth' | 'air' | 'water' | 'cardinal' | 'fixed' | 'mutable';
  keys: string[];
  color: string;
}

export const ELEMENT_META: Array<{
  id: 'fire' | 'earth' | 'air' | 'water';
  keys: string[];
  color: string;
}> = [
  { id: 'fire', keys: ['Ateş', 'Fire', 'Feu', 'fire', 'ates', 'feu'], color: 'var(--el-fire)' },
  { id: 'earth', keys: ['Toprak', 'Earth', 'Terre', 'earth', 'toprak', 'terre'], color: 'var(--el-earth)' },
  { id: 'air', keys: ['Hava', 'Air', 'hava', 'air'], color: 'var(--el-air)' },
  { id: 'water', keys: ['Su', 'Water', 'Eau', 'su', 'water', 'eau'], color: 'var(--el-water)' },
];

export const MODALITY_META: Array<{
  id: 'cardinal' | 'fixed' | 'mutable';
  keys: string[];
  color: string;
}> = [
  { id: 'cardinal', keys: ['Öncü', 'Cardinal', 'oncu', 'cardinal'], color: 'var(--mod-cardinal)' },
  { id: 'fixed', keys: ['Sabit', 'Fixed', 'Fixe', 'sabit', 'fixed', 'fixe'], color: 'var(--mod-fixed)' },
  { id: 'mutable', keys: ['Değişken', 'Mutable', 'degisken', 'mutable'], color: 'var(--mod-mutable)' },
];

export function resolveLookupCount(
  map: Record<string, number>,
  keys: string[],
): number {
  for (const k of keys) {
    if (typeof map[k] === 'number') {
      return map[k];
    }
  }
  return 0;
}

export function normalizeElementLabel(raw: string, lang: LanguageCode): string {
  const lower = raw.trim().toLowerCase();
  for (const item of ELEMENT_META) {
    if (item.keys.some((k) => k.toLowerCase() === lower)) {
      return TRANSLATIONS[lang].elements[item.id].label;
    }
  }
  return raw;
}

export function normalizeModalityLabel(raw: string, lang: LanguageCode): string {
  const lower = raw.trim().toLowerCase();
  for (const item of MODALITY_META) {
    if (item.keys.some((k) => k.toLowerCase() === lower)) {
      return TRANSLATIONS[lang].modalities[item.id].label;
    }
  }
  return raw;
}

export function getPlanetTooltip(id: string, lang: LanguageCode = 'tr'): string {
  const fallback: Record<LanguageCode, string> = {
    tr: 'Haritadaki bu gök cismi veya nokta, yerleştiği burç ve ev üzerinden ifade bulur.',
    en: 'This celestial body or chart point expresses itself through its zodiac sign and house.',
    fr: 'Ce point céleste s’exprime à travers le signe et la maison qu’il occupe.',
  };
  const key = id.toLowerCase().replace(/[^a-z]/g, '');
  return PLANET_TOOLTIPS_BY_LANG[lang][key] || fallback[lang];
}

export function getHouseTooltip(house: number, lang: LanguageCode = 'tr'): string {
  const fallback: Record<LanguageCode, string> = {
    tr: `${house}. Ev yerleşimi.`,
    en: `House ${house} placement.`,
    fr: `Placement en Maison ${house}.`,
  };
  return HOUSE_TOOLTIPS_BY_LANG[lang][house] || fallback[lang];
}

export function getAspectTooltip(aspectType: string, lang: LanguageCode = 'tr'): string {
  const fallback: Record<LanguageCode, string> = {
    tr: 'İki gökyüzü noktası arasındaki geometrik enerji bağlantısı.',
    en: 'Geometric angular connection between two celestial points.',
    fr: 'Connexion angulaire géométrique entre deux points célestes.',
  };
  return ASPECT_TOOLTIPS_BY_LANG[lang][aspectType.toLowerCase()] || fallback[lang];
}

export function formatLocalToday(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatLocalNowTime(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function addMonthsToIsoDate(isoDate: string, months: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return formatLocalToday();
  const dt = new Date(y, m - 1 + months, d);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function addYearsToIsoDate(isoDate: string, years: number): string {
  return addMonthsToIsoDate(isoDate, years * 12);
}

export function getBrowserUtcOffsetHours(): number {
  return -new Date().getTimezoneOffset() / 60;
}

export function formatUtcOffset(hours: number): string {
  const sign = hours >= 0 ? '+' : '-';
  const abs = Math.abs(hours);
  const whole = Math.floor(abs);
  const mins = Math.round((abs - whole) * 60);
  if (mins === 0) {
    return `UTC${sign}${whole}`;
  }
  return `UTC${sign}${whole}:${String(mins).padStart(2, '0')}`;
}

export function triggerTextDownload(
  filename: string,
  content: string,
  mime = 'text/plain;charset=utf-8',
): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
