import type {
  AspectItem,
  LanguageCode,
  NatalChartResponse,
  PlanetPosition,
  ProgressionResponse,
  SynastryResponse,
  TransitScanResponse,
  TransitSnapshotResponse,
} from '../../types/astrology';
import {
  ELEMENT_META,
  MODALITY_META,
  normalizeElementLabel,
  normalizeModalityLabel,
  resolveLookupCount,
} from './astroTooltips';

export interface HumanSummaryResult {
  title: string;
  lead?: string;
  bullets: string[];
  accent?: 'warm' | 'cosmic' | 'emerald';
}

interface SignTraits {
  asc: string;
  sun: string;
  moon: string;
}

const SIGN_TRAITS: Record<LanguageCode, Record<number, SignTraits>> = {
  tr: {
    0: {
      asc: 'doğrudan, cesur, hızlı harekete geçen ve net duruşlu',
      sun: 'inisiyatif alarak, öncülük ederek ve cesur adımlar atarak',
      moon: 'hareket halinde olup kendi kararlarını özgürce alabildiğinde',
    },
    1: {
      asc: 'sakin, güven veren, sabırlı ve estetiğe önem veren',
      sun: 'kalıcı değerler inşa ederek, sabırla ve somut sonuçlar üreterek',
      moon: 'düzen, fiziksel konfor, huzurlu bir ortam ve sadakat bulduğunda',
    },
    2: {
      asc: 'meraklı, hızlı düşünen, konuşkan ve uyumlu',
      sun: 'öğrenerek, fikir paylaşarak ve insanlar arasında köprü kurarak',
      moon: 'duygularını konuşabildiğinde, zihinsel olarak uyarıldığında ve çeşitlilik gördüğünde',
    },
    3: {
      asc: 'duyarlı, koruyucu, sezgisel ve sıcakkanlı',
      sun: 'sevdiklerini koruyarak, besleyerek ve aidiyet kurarak',
      moon: 'güvenli bir yuva hissi, şefkat ve duygusal yakınlık yaşadığında',
    },
    4: {
      asc: 'özgüvenli, sıcak, dikkat çekici ve cömert',
      sun: 'yaratıcılığını ortaya koyarak, ilham vererek ve kalpten liderlik ederek',
      moon: 'takdir edildiğinde, sevildiğini hissettiğinde ve içtenlikle ifade bulduğunda',
    },
    5: {
      asc: 'gözlemci, düzenli, özenli ve çözüm odaklı',
      sun: 'detayları iyileştirerek, fayda üreterek ve ustalık geliştirerek',
      moon: 'hayatında düzen, netlik ve işe yarar olma hissi yakaladığında',
    },
    6: {
      asc: 'zarif, dengeli, diplomatik ve uyumu gözeten',
      sun: 'adalet, estetik ve dengeli iş birlikleri kurarak',
      moon: 'ilişkilerinde huzur, karşılıklı anlayış ve nezaket gördüğünde',
    },
    7: {
      asc: 'derin, sezgisel, kararlı ve gözünden kolay kolay bir şey kaçmayan',
      sun: 'yüzeyin altına inerek, krizleri dönüştürerek ve tutkularına sadık kalarak',
      moon: 'tam bir güven, dürüstlük ve derin duygusal bağ kurabildiğinde',
    },
    8: {
      asc: 'açık fikirli, iyimser, özgürlüğüne düşkün ve ufku geniş',
      sun: 'yeni ufuklar keşfederek, anlam arayarak ve bilgisini paylaşarak',
      moon: 'kısıtlanmadığında, umut ve yeni deneyimler için alan bulduğunda',
    },
    9: {
      asc: 'ağırbaşlı, sorumluluk sahibi, planlı ve saygın',
      sun: 'uzun vadeli hedefler belirleyip disiplinle zirveye tırmanarak',
      moon: 'kontrol elinde olduğunda, somut bir güvence ve saygı gördüğünde',
    },
    10: {
      asc: 'özgün, bağımsız, yenilikçi ve kalıpların dışında',
      sun: 'farklı fikirler üreterek, topluluklara katkı sunarak ve özgür kalarak',
      moon: 'kendi alanına saygı duyulduğunda ve zihinsel özgürlük yaşadığında',
    },
    11: {
      asc: 'empatik, hayal gücü güçlü, yumuşak ve sezgisel',
      sun: 'ilhamla, merhametle ve sanatsal/ruhsal duyarlılıkla',
      moon: 'yargısız kabul, sessizlik, sanat veya ruhsal dinginlik bulduğunda',
    },
  },
  en: {
    0: {
      asc: 'direct, courageous, decisive, and quick to take initiative',
      sun: 'by taking the lead, acting boldly, and pioneering new paths',
      moon: 'when you have room to move freely and act on your instincts',
    },
    1: {
      asc: 'calm, grounded, steady, and appreciative of tangible beauty',
      sun: 'by building lasting value with patience and practical consistency',
      moon: 'when life feels stable, peaceful, sensory, and predictable',
    },
    2: {
      asc: 'curious, articulate, quick-witted, and adaptable',
      sun: 'by learning, exchanging ideas, and connecting different worlds',
      moon: 'when you can talk things through and stay mentally engaged',
    },
    3: {
      asc: 'warm, protective, intuitive, and emotionally perceptive',
      sun: 'by nurturing what you love and creating genuine belonging',
      moon: 'when you feel emotionally safe, cherished, and at home',
    },
    4: {
      asc: 'confident, radiant, warm-hearted, and naturally expressive',
      sun: 'by creating boldly, inspiring others, and leading from the heart',
      moon: 'when you feel appreciated, respected, and free to express joy',
    },
    5: {
      asc: 'observant, thoughtful, practical, and attentive to detail',
      sun: 'by refining systems, solving real problems, and being genuinely useful',
      moon: 'when daily life is organized, clear, and purposeful',
    },
    6: {
      asc: 'graceful, diplomatic, fair-minded, and relationship-aware',
      sun: 'by cultivating balance, harmony, beauty, and fair partnerships',
      moon: 'when relationships feel peaceful, reciprocal, and respectful',
    },
    7: {
      asc: 'composed, perceptive, magnetic, and emotionally deep',
      sun: 'by looking beneath the surface, transforming challenges, and committing fully',
      moon: 'when there is deep trust, honesty, and emotional authenticity',
    },
    8: {
      asc: 'open-minded, optimistic, candid, and freedom-loving',
      sun: 'by exploring broader horizons, seeking meaning, and sharing wisdom',
      moon: 'when you feel unrestricted, hopeful, and inspired by possibility',
    },
    9: {
      asc: 'composed, capable, strategic, and quietly authoritative',
      sun: 'by setting long-term goals and earning mastery step by step',
      moon: 'when things feel structured, earned, and reliably under control',
    },
    10: {
      asc: 'original, independent, observant, and forward-thinking',
      sun: 'by innovating, staying true to your individuality, and contributing to communities',
      moon: 'when your personal freedom and mental space are respected',
    },
    11: {
      asc: 'empathetic, gentle, imaginative, and deeply intuitive',
      sun: 'through compassion, imagination, artistry, and spiritual sensitivity',
      moon: 'when you find quiet sanctuary, empathy, and creative flow',
    },
  },
  fr: {
    0: {
      asc: 'direct, courageux, spontané et prompt à prendre l’initiative',
      sun: 'en prenant des initiatives franches et en ouvrant de nouvelles voies',
      moon: 'lorsque vous gardez votre liberté de mouvement et d’action',
    },
    1: {
      asc: 'calme, rassurant, constant et sensible au beau concret',
      sun: 'en bâtissant des résultats durables avec patience et solidité',
      moon: 'dans un cadre stable, confortable, paisible et fidèle',
    },
    2: {
      asc: 'curieux, vif d’esprit, communicatif et adaptable',
      sun: 'en apprenant, en échangeant des idées et en reliant les gens',
      moon: 'lorsque vous pouvez dialoguer et stimuler votre curiosité',
    },
    3: {
      asc: 'sensible, protecteur, intuitif et chaleureux',
      sun: 'en prenant soin de vos proches et en créant un vrai sentiment d’appartenance',
      moon: 'lorsque vous vous sentez en sécurité affective et entouré de tendresse',
    },
    4: {
      asc: 'rayonnant, confiant, généreux et expressif',
      sun: 'en créant avec cœur, en inspirant et en assumant votre lumière',
      moon: 'lorsque vous êtes reconnu, apprécié et libre d’exprimer votre cœur',
    },
    5: {
      asc: 'observateur, soigneux, pragmatique et orienté solutions',
      sun: 'en améliorant les détails concrets et en vous rendant utile avec maîtrise',
      moon: 'lorsque votre quotidien est clair, structuré et serein',
    },
    6: {
      asc: 'élégant, diplomate, juste et attentif à l’harmonie',
      sun: 'en cultivant l’équilibre, l’esthétique et des alliances justes',
      moon: 'dans des relations apaisées, respectueuses et équilibrées',
    },
    7: {
      asc: 'intense, lucide, magnétique et déterminé',
      sun: 'en allant au fond des choses et en transformant les épreuves en force',
      moon: 'lorsqu’il existe une confiance absolue et une vraie profondeur émotionnelle',
    },
    8: {
      asc: 'ouvert d’esprit, optimiste, franc et épris de liberté',
      sun: 'en explorant de nouveaux horizons et en donnant du sens à la vie',
      moon: 'lorsque vous respirez librement et nourrissez votre optimisme',
    },
    9: {
      asc: 'posé, responsable, structuré et digne de confiance',
      sun: 'en visant des objectifs durables avec discipline et persévérance',
      moon: 'lorsque la situation est solide, claire et maîtrisée',
    },
    10: {
      asc: 'original, indépendant, visionnaire et anticonformiste',
      sun: 'en innovant, en restant libre et en contribuant au collectif',
      moon: 'lorsque votre espace mental et votre indépendance sont respectés',
    },
    11: {
      asc: 'empathique, doux, imaginatif et très intuitif',
      sun: 'par la compassion, l’inspiration artistique et la sensibilité intérieure',
      moon: 'dans le calme, la bienveillance et l’évasion créative ou spirituelle',
    },
  },
};

const HOUSE_DOMAINS: Record<LanguageCode, Record<number, string>> = {
  tr: {
    1: 'duruşun, kişisel imajın ve yeni başlangıçların',
    2: 'kazancın, maddi güvenliğin ve özdeğerin',
    3: 'iletişimin, yakın çevren, kardeşlerin ve öğrenme alanın',
    4: 'evin, ailen, köklerin ve iç huzurun',
    5: 'aşk hayatın, yaratıcılığın, keyif aldığın işler ve çocukların',
    6: 'günlük iş düzenin, çalışma tempon ve sağlığın',
    7: 'ikili ilişkilerin, evliliğin ve birebir ortaklıkların',
    8: 'ortak paylaşımların, finansal bağların ve derin dönüşüm süreçlerin',
    9: 'eğitim, uzak yolculuklar, inançların ve hayat felsefen',
    10: 'kariyerin, toplumsal unvanın ve büyük hedeflerin',
    11: 'arkadaş çevren, toplulukların ve gelecek hayallerin',
    12: 'iç dünyan, dinlenme ihtiyacın, sezgilerin ve perde arkası hazırlıkların',
  },
  en: {
    1: 'your personal presence, self-image, and new beginnings',
    2: 'your income, financial security, and self-worth',
    3: 'your communication, daily mindset, siblings, and local environment',
    4: 'your home, family roots, and inner peace',
    5: 'romance, creativity, joy, hobbies, and children',
    6: 'your daily routines, work rhythm, and physical well-being',
    7: 'your committed partnerships, marriage, and close collaborations',
    8: 'shared resources, intimacy, and deep personal transformation',
    9: 'higher learning, travel, worldview, and big-picture beliefs',
    10: 'your career, public reputation, and long-term ambitions',
    11: 'your friendships, communities, and future visions',
    12: 'your inner sanctuary, rest, intuition, and behind-the-scenes renewal',
  },
  fr: {
    1: 'votre posture personnelle, votre image et vos nouveaux départs',
    2: 'vos revenus, votre sécurité matérielle et votre estime personnelle',
    3: 'votre communication, votre entourage proche et vos apprentissages',
    4: 'votre foyer, votre famille, vos racines et votre paix intérieure',
    5: 'votre vie amoureuse, votre créativité, vos loisirs et les enfants',
    6: 'votre organisation quotidienne, votre travail et votre santé',
    7: 'vos relations de couple, votre mariage et vos partenariats',
    8: 'les ressources partagées, l’intimité et vos transformations profondes',
    9: 'les études, les voyages, vos convictions et votre vision du monde',
    10: 'votre carrière, votre place sociale et vos grandes ambitions',
    11: 'vos amitiés, vos réseaux et vos projets d’avenir',
    12: 'votre monde intérieur, votre besoin de repos et votre intuition',
  },
};

const PLANET_EVERYDAY: Record<LanguageCode, Record<string, string>> = {
  tr: {
    sun: 'öz kimliğin ve yaşam enerjin',
    moon: 'duyguların ve iç dünyan',
    mercury: 'düşünme ve konuşma biçimin',
    venus: 'sevgi anlayışın ve zevklerin',
    mars: 'harekete geçme ve mücadele gücün',
    jupiter: 'büyüme ve şans arayışın',
    saturn: 'sorumluluk ve disiplin duygun',
    uranus: 'özgürlük ve yenilik arayışın',
    neptune: 'hayal gücün ve sezgilerin',
    pluto: 'derin dönüşüm ve kontrol gücün',
    northnode: 'gelişim yönün',
    southnode: 'alışkanlık alanın',
    chiron: 'hassas noktan ve şifa gücün',
    lilith: 'içgüdüsel özgürlük alanın',
    partoffortune: 'akış ve şans kapın',
    vertex: 'kadersel dönüm noktan',
    asc: 'dış dünyaya duruşun',
    mc: 'kariyer ve hayat hedefin',
  },
  en: {
    sun: 'your core vitality and identity',
    moon: 'your emotions and instincts',
    mercury: 'your thinking and communication style',
    venus: 'how you love and value things',
    mars: 'your drive and assertiveness',
    jupiter: 'your urge for growth and optimism',
    saturn: 'your sense of duty and structure',
    uranus: 'your need for freedom and originality',
    neptune: 'your imagination and intuition',
    pluto: 'your depth and transformative power',
    northnode: 'your growth direction',
    southnode: 'your comfort zone',
    chiron: 'your tender wisdom and healing',
    lilith: 'your untamed autonomy and instinct',
    partoffortune: 'your natural flow and fortune',
    vertex: 'your fateful turning points',
    asc: 'your outward approach',
    mc: 'your career and public direction',
  },
  fr: {
    sun: 'votre énergie vitale et identité',
    moon: 'vos émotions et besoins profonds',
    mercury: 'votre façon de penser et d’échanger',
    venus: 'votre manière d’aimer et d’apprécier',
    mars: 'votre élan d’action et courage',
    jupiter: 'votre besoin d’expansion et d’optimisme',
    saturn: 'votre sens des responsabilités',
    uranus: 'votre besoin de liberté et d’innovation',
    neptune: 'votre imagination et intuition',
    pluto: 'votre profondeur et pouvoir de transformation',
    northnode: 'votre axe d’évolution',
    southnode: 'vos acquis familiers',
    chiron: 'votre sensibilité et sagesse guérisseuse',
    lilith: 'votre autonomie instinctive',
    partoffortune: 'votre fluidité et chance naturelle',
    vertex: 'vos tournants du destin',
    asc: 'votre attitude extérieure',
    mc: 'votre cap professionnel',
  },
};

function cardTitle(lang: LanguageCode): string {
  if (lang === 'en') return '💡 What This Means For You';
  if (lang === 'fr') return '💡 Ce Que Cela Vous Dit';
  return '💡 Bu Sana Ne Diyor?';
}

function getSignTraits(signIndex: number, lang: LanguageCode): SignTraits {
  return SIGN_TRAITS[lang][signIndex] ?? SIGN_TRAITS[lang][0];
}

function getHouseDomain(house: number, lang: LanguageCode): string {
  return HOUSE_DOMAINS[lang][house] ?? `${house}`;
}

function normalizeId(id: string): string {
  return id.toLowerCase().replace(/[^a-z]/g, '');
}

function getPlanetEveryday(id: string, lang: LanguageCode): string {
  return PLANET_EVERYDAY[lang][normalizeId(id)] ?? id;
}

function formatHouseShort(house: number, lang: LanguageCode): string {
  if (lang === 'en') return `House ${house}`;
  if (lang === 'fr') return `Maison ${house}`;
  return `${house}. Ev`;
}

// ============================================================================
// 1. Natal: Big Three & Core Identity
// ============================================================================
export function buildNatalIdentitySummary(
  chart: NatalChartResponse,
  lang: LanguageCode,
): HumanSummaryResult {
  const sun = chart.planets.find((p) => p.id.toLowerCase() === 'sun');
  const moon = chart.planets.find((p) => p.id.toLowerCase() === 'moon');
  const ascTraits = getSignTraits(chart.ascendant.sign_index, lang);
  const bullets: string[] = [];

  if (lang === 'tr') {
    bullets.push(
      `Dışarıya verdiğin ilk izlenim (${chart.ascendant.sign_tr} Yükselen): İnsanlar seni ilk tanıdığında ${ascTraits.asc} bir enerji hisseder.`,
    );
    if (sun) {
      const sunTraits = getSignTraits(sun.sign_index, lang);
      const sunHouse = getHouseDomain(sun.house, lang);
      bullets.push(
        `Hayat enerjin ve parlama alanın (${sun.sign_tr} Güneş, ${sun.house}. Ev): Kendini en çok ${sunTraits.sun} iyi hissedersin; enerjin ağırlıklı olarak ${sunHouse} alanında görünür olur.`,
      );
    }
    if (moon) {
      const moonTraits = getSignTraits(moon.sign_index, lang);
      const moonHouse = getHouseDomain(moon.house, lang);
      bullets.push(
        `Duygusal huzur ihtiyacın (${moon.sign_tr} Ay, ${moon.house}. Ev): İçten içe kendini en güvende ${moonTraits.moon} hissedersin ve duygusal nabzın ${moonHouse} üzerinden atar.`,
      );
    }
    bullets.push(
      chart.is_day_chart
        ? 'Gündüz haritasına sahipsin: Dışa dönük hedeflerin, görünür başarıların ve net kararların sana doğal bir enerji verir.'
        : 'Gece haritasına sahipsin: İçgüdülerin, duygusal bağların ve perde arkasındaki sezgisel gözlemlerin sana rehberlik eder.',
    );
  } else if (lang === 'en') {
    bullets.push(
      `Your first impression (${chart.ascendant.sign_tr} Rising): People naturally experience you as ${ascTraits.asc}.`,
    );
    if (sun) {
      const sunTraits = getSignTraits(sun.sign_index, lang);
      const sunHouse = getHouseDomain(sun.house, lang);
      bullets.push(
        `Where you shine (${sun.sign_tr} Sun, House ${sun.house}): You thrive ${sunTraits.sun}, channeling much of your life energy into ${sunHouse}.`,
      );
    }
    if (moon) {
      const moonTraits = getSignTraits(moon.sign_index, lang);
      const moonHouse = getHouseDomain(moon.house, lang);
      bullets.push(
        `What brings emotional peace (${moon.sign_tr} Moon, House ${moon.house}): You feel most nourished ${moonTraits.moon}, especially around ${moonHouse}.`,
      );
    }
    bullets.push(
      chart.is_day_chart
        ? 'You have a Day Chart: visible goals, clear structure, and outward expression tend to energize you.'
        : 'You have a Night Chart: intuition, emotional authenticity, and reflective insight serve as your strongest compass.',
    );
  } else {
    bullets.push(
      `Votre première impression (Ascendant ${chart.ascendant.sign_tr}) : On perçoit d’emblée une présence ${ascTraits.asc}.`,
    );
    if (sun) {
      const sunTraits = getSignTraits(sun.sign_index, lang);
      const sunHouse = getHouseDomain(sun.house, lang);
      bullets.push(
        `Votre élan vital (Soleil en ${sun.sign_tr}, Maison ${sun.house}) : Vous rayonnez ${sunTraits.sun}, en investissant particulièrement ${sunHouse}.`,
      );
    }
    if (moon) {
      const moonTraits = getSignTraits(moon.sign_index, lang);
      const moonHouse = getHouseDomain(moon.house, lang);
      bullets.push(
        `Votre besoin de sérénité (Lune en ${moon.sign_tr}, Maison ${moon.house}) : Vous vous sentez apaisé ${moonTraits.moon}, notamment dans ${sunHouseOr(moonHouse)}.`,
      );
    }
    bullets.push(
      chart.is_day_chart
        ? 'Vous avez un Thème Diurne : l’action visible, les objectifs clairs et le rayonnement extérieur vous stimulent naturellement.'
        : 'Vous avez un Thème Nocturne : votre intuition, votre monde émotionnel et votre écoute intérieure sont vos meilleurs guides.',
    );
  }

  return {
    title: cardTitle(lang),
    bullets,
    accent: 'warm',
  };
}

function sunHouseOr(val: string): string {
  return val;
}

// ============================================================================
// 2. Natal: Element & Modality Balance
// ============================================================================
export function buildNatalBalanceSummary(
  chart: NatalChartResponse,
  lang: LanguageCode,
): HumanSummaryResult {
  const domEl = normalizeElementLabel(chart.summary.dominant_element, lang);
  const domMod = normalizeModalityLabel(chart.summary.dominant_modality, lang);

  const elCounts = ELEMENT_META.map((el) => ({
    id: el.id,
    count: resolveLookupCount(chart.summary.elements, el.keys),
  }));
  const lowEls = elCounts.filter((e) => e.count <= 1);
  const dominantElId =
    elCounts.slice().sort((a, b) => b.count - a.count)[0]?.id ?? 'fire';

  const modCounts = MODALITY_META.map((m) => ({
    id: m.id,
    count: resolveLookupCount(chart.summary.modalities, m.keys),
  }));
  const dominantModId =
    modCounts.slice().sort((a, b) => b.count - a.count)[0]?.id ?? 'cardinal';

  const bullets: string[] = [];

  if (lang === 'tr') {
    const elAdvice: Record<'fire' | 'earth' | 'air' | 'water', string> = {
      fire: `Baskın elementin ${domEl}: Karar alırken heyecan, ilham ve harekete geçme isteği seni besler; rutin işlerde bile seni motive edecek bir hedefe ihtiyaç duyarsın.`,
      earth: `Baskın elementin ${domEl}: Ayakların yere sağlam basar; soyut sözlerden çok somut adımlara, güvene ve istikrarlı sonuçlara değer verirsin.`,
      air: `Baskın elementin ${domEl}: Olayları önce zihninde tartıp konuşarak çözersin; iletişim, yeni fikirler ve sosyal alışveriş senin yakıtındır.`,
      water: `Baskın elementin ${domEl}: Ortamların duygusunu ve insanların niyetini sezgiyle hemen yakalarsın; kararlarında kalbinin sesi belirleyicidir.`,
    };
    const modAdvice: Record<'cardinal' | 'fixed' | 'mutable', string> = {
      cardinal: `Baskın niteliğin ${domMod}: Beklemek yerine ilk adımı atmayı ve yön vermeyi seversin; başlattığın işlerde istikrarı korumak sana ekstra güç katar.`,
      fixed: `Baskın niteliğin ${domMod}: Bir şeye bağlandığında kolay vazgeçmez, sonuna kadar sahip çıkarsın; zaman zaman değişime esnek alan açmak işini kolaylaştırır.`,
      mutable: `Baskın niteliğin ${domMod}: Değişen koşullara hızla uyum sağlar, farklı çözümler üretirsin; önceliklerini net tutmak dağılmanı önler.`,
    };
    bullets.push(elAdvice[dominantElId], modAdvice[dominantModId]);

    if (lowEls.length > 0) {
      const lowNotes: Record<'fire' | 'earth' | 'air' | 'water', string> = {
        fire: 'Ateş elementin az (0–1): Aceleci davranmazsın; ancak enerjin düştüğünde sana cesaret ve hareket katacak küçük tutkulara bilinçli yer açmalısın.',
        earth: 'Toprak elementin az (0–1): Hayal ve fikir üretmekte özgürsün; bütçe, uyku ve günlük rutin gibi somut çerçeveler kurmak seni çok rahatlatır.',
        air: 'Hava elementin az (0–1): Durumları derinlemesine veya somut yaşarsın; arada bir adım geri çekilip olaya dışarıdan bakmak bakış açını hafifletir.',
        water: 'Su elementin az (0–1): Kriz anlarında soğukkanlı ve nesnel kalabilirsin; ancak kendi yorgunluğunu ve duygusal dinlenme ihtiyacını ertelememeye dikkat et.',
      };
      bullets.push(lowNotes[lowEls[0].id]);
    }
  } else if (lang === 'en') {
    const elAdvice: Record<'fire' | 'earth' | 'air' | 'water', string> = {
      fire: `Dominant element ${domEl}: You thrive on inspiration, movement, and enthusiasm; you need projects that genuinely spark your excitement.`,
      earth: `Dominant element ${domEl}: You trust tangible reality, patience, and steady results over empty promises.`,
      air: `Dominant element ${domEl}: You process life through ideas, conversation, and fresh perspectives.`,
      water: `Dominant element ${domEl}: You read emotional undercurrents naturally and make your wisest choices when your intuition is honored.`,
    };
    const modAdvice: Record<'cardinal' | 'fixed' | 'mutable', string> = {
      cardinal: `Dominant modality ${domMod}: You prefer initiating action and taking the wheel rather than waiting around.`,
      fixed: `Dominant modality ${domMod}: You bring remarkable loyalty and staying power; staying open to small pivots keeps things flowing.`,
      mutable: `Dominant modality ${domMod}: You adapt smoothly to shifting plans; choosing clear priorities helps avoid spreading yourself thin.`,
    };
    bullets.push(elAdvice[dominantElId], modAdvice[dominantModId]);

    if (lowEls.length > 0) {
      const lowNotes: Record<'fire' | 'earth' | 'air' | 'water', string> = {
        fire: 'Low Fire (0–1): You rarely rush blindly, though scheduling energizing hobbies or physical movement helps keep your spark lit.',
        earth: 'Low Earth (0–1): You are rich in ideas or feelings; simple grounding habits like routines and clear budgets will anchor you.',
        air: 'Low Air (0–1): You experience life viscerally rather than purely intellectually; stepping back for an objective breather can help.',
        water: 'Low Water (0–1): You stay remarkably steady and objective in tough moments—just remember to schedule real emotional rest.',
      };
      bullets.push(lowNotes[lowEls[0].id]);
    }
  } else {
    const elAdvice: Record<'fire' | 'earth' | 'air' | 'water', string> = {
      fire: `Élément dominant ${domEl} : Vous avancez grâce à l’enthousiasme, l’élan et l’inspiration concrète.`,
      earth: `Élément dominant ${domEl} : Vous privilégiez le concret, la fiabilité et les résultats durables.`,
      air: `Élément dominant ${domEl} : Vous comprenez le monde par les idées, le dialogue et la prise de recul.`,
      water: `Élément dominant ${domEl} : Vous captez intuitivement les ambiances et écoutez beaucoup votre ressenti.`,
    };
    const modAdvice: Record<'cardinal' | 'fixed' | 'mutable', string> = {
      cardinal: `Modalité dominante ${domMod} : Vous aimez initier, décider et donner l’impulsion de départ.`,
      fixed: `Modalité dominante ${domMod} : Votre persévérance et fidélité sont fortes ; accepter de légers ajustements fluidifie votre parcours.`,
      mutable: `Modalité dominante ${domMod} : Vous vous adaptez avec souplesse aux imprévus ; garder un cap clair vous évite la dispersion.`,
    };
    bullets.push(elAdvice[dominantElId], modAdvice[dominantModId]);

    if (lowEls.length > 0) {
      const lowNotes: Record<'fire' | 'earth' | 'air' | 'water', string> = {
        fire: 'Peu de Feu (0–1) : Vous évitez la précipitation, mais pensez à nourrir des activités qui ravivent votre enthousiasme.',
        earth: 'Peu de Terre (0–1) : Des routines simples et des repères concrets vous aident à ancrer vos idées.',
        air: 'Peu d’Air (0–1) : Vous vivez les situations de l’intérieur ; prendre de la hauteur par l’échange vous allège.',
        water: 'Peu d’Eau (0–1) : Vous gardez votre sang-froid dans les moments tendus ; veillez toutefois à vous accorder un vrai repos émotionnel.',
      };
      bullets.push(lowNotes[lowEls[0].id]);
    }
  }

  return {
    title: cardTitle(lang),
    bullets,
    accent: 'emerald',
  };
}

// ============================================================================
// 3. Natal: Tightest Aspects Everyday Character
// ============================================================================
function describeAspectPair(asp: AspectItem, lang: LanguageCode): string {
  const p1 = getPlanetEveryday(asp.point1_id, lang);
  const p2 = getPlanetEveryday(asp.point2_id, lang);

  if (lang === 'tr') {
    if (asp.nature === 'soft') {
      return `${asp.point1_tr} ${asp.aspect_symbol} ${asp.point2_tr} (${asp.formatted_orb}): ${p1} ile ${p2} birbirini doğal biçimde destekler; bu alanda zorlanmadan akan bir yeteneğin var.`;
    }
    if (asp.nature === 'hard') {
      return `${asp.point1_tr} ${asp.aspect_symbol} ${asp.point2_tr} (${asp.formatted_orb}): ${p1} ile ${p2} arasında seni harekete geçiren dinamik bir gerilim bulunur; başlarda zorlasa da en büyük ustalığını buradan kazanırsın.`;
    }
    return `${asp.point1_tr} ${asp.aspect_symbol} ${asp.point2_tr} (${asp.formatted_orb}): ${p1} ile ${p2} tek bir odak noktasında birleşir; bu iki tema hayatında birbirinden ayrılmaz biçimde güçlü çalışır.`;
  }

  if (lang === 'en') {
    if (asp.nature === 'soft') {
      return `${asp.point1_tr} ${asp.aspect_symbol} ${asp.point2_tr} (${asp.formatted_orb}): ${p1} and ${p2} support each other naturally, giving you an effortless flow here.`;
    }
    if (asp.nature === 'hard') {
      return `${asp.point1_tr} ${asp.aspect_symbol} ${asp.point2_tr} (${asp.formatted_orb}): A dynamic tension between ${p1} and ${p2} pushes you out of comfort zones and fuels major personal growth.`;
    }
    return `${asp.point1_tr} ${asp.aspect_symbol} ${asp.point2_tr} (${asp.formatted_orb}): ${p1} and ${p2} fuse into a single intense spotlight in your personality.`;
  }

  if (asp.nature === 'soft') {
    return `${asp.point1_tr} ${asp.aspect_symbol} ${asp.point2_tr} (${asp.formatted_orb}) : ${p1} et ${p2} s’harmonisent naturellement, créant un atout fluide.`;
  }
  if (asp.nature === 'hard') {
    return `${asp.point1_tr} ${asp.aspect_symbol} ${asp.point2_tr} (${asp.formatted_orb}) : Une tension stimulante entre ${p1} et ${p2} vous pousse à agir et à développer une vraie maîtrise.`;
  }
  return `${asp.point1_tr} ${asp.aspect_symbol} ${asp.point2_tr} (${asp.formatted_orb}) : ${p1} et ${p2} fusionnent en un point focal puissant dans votre caractère.`;
}

export function buildNatalAspectsSummary(
  chart: NatalChartResponse,
  lang: LanguageCode,
): HumanSummaryResult {
  const sorted = [...chart.aspects].sort((a, b) => a.orb - b.orb);
  const tight = sorted.filter((a) => a.orb < 2.5).slice(0, 3);
  const picked = tight.length > 0 ? tight : sorted.slice(0, 2);

  const bullets = picked.map((asp) => describeAspectPair(asp, lang));
  if (bullets.length === 0) {
    bullets.push(
      lang === 'tr'
        ? 'Haritanda gezegenlerin birbirinden bağımsız alanlarda kendi ritmiyle çalıştığı dengeli bir dağılım görülüyor.'
        : lang === 'en'
          ? 'Your planets operate relatively independently, giving distinct room to each area of life.'
          : 'Vos planètes agissent de manière relativement indépendante, laissant un espace distinct à chaque domaine.',
    );
  }

  return {
    title: cardTitle(lang),
    bullets,
    accent: 'cosmic',
  };
}

// ============================================================================
// 4. Transits: Snapshot Summary
// ============================================================================
export function buildTransitSnapshotSummary(
  snapshot: TransitSnapshotResponse,
  lang: LanguageCode,
): HumanSummaryResult {
  const saturn = snapshot.transit_planets.find(
    (p) => p.id.toLowerCase() === 'saturn',
  );
  const jupiter = snapshot.transit_planets.find(
    (p) => p.id.toLowerCase() === 'jupiter',
  );
  const topAspects = [...snapshot.aspects_to_natal]
    .sort((a, b) => a.orb - b.orb)
    .slice(0, 3);

  const bullets: string[] = [];

  if (lang === 'tr') {
    if (saturn) {
      bullets.push(
        `Sorumluluk ve inşa alanı (Transit Satürn ${saturn.house}. Evde): Şu dönemde ${getHouseDomain(saturn.house, lang)} konusunda daha ciddi, sabırlı ve planlı olman bekleniyor.`,
      );
    }
    if (jupiter) {
      bullets.push(
        `Fırsat ve genişleme alanı (Transit Jüpiter ${jupiter.house}. Evde): Şansın, öğrenme iştahın ve destek gördüğün kapılar özellikle ${getHouseDomain(jupiter.house, lang)} üzerinden açılıyor.`,
      );
    }
    for (const asp of topAspects) {
      const natalTheme = getPlanetEveryday(asp.point2_id, lang);
      if (asp.nature === 'soft') {
        bullets.push(
          `Destekleyici akış (${asp.point1_tr} ${asp.aspect_symbol} Natal ${asp.point2_tr}, ${asp.formatted_orb}): ${natalTheme} konusunda işleri kolaylaştıran bir fırsat penceresi açık; adım atmaktan çekinme.`,
        );
      } else if (asp.nature === 'hard') {
        bullets.push(
          `Dikkat ve karar eşiği (${asp.point1_tr} ${asp.aspect_symbol} Natal ${asp.point2_tr}, ${asp.formatted_orb}): ${natalTheme} alanında bir test veya netleşme ihtiyacı var; acele tepki yerine yapıcı düzenleme yap.`,
        );
      } else {
        bullets.push(
          `Yoğun odak (${asp.point1_tr} ${asp.aspect_symbol} Natal ${asp.point2_tr}, ${asp.formatted_orb}): ${natalTheme} teması bugünlerde sahnenin tam merkezinde; yeni bir sayfa başlatma enerjisi taşıyor.`,
        );
      }
    }
    if (topAspects.length === 0) {
      bullets.push(
        'Bugünlerde doğum haritana çok keskin bir gökyüzü teması yok; daha sakin bir hazırlık ve günlük işlerini oturtma dönemindesin.',
      );
    }
  } else if (lang === 'en') {
    if (saturn) {
      bullets.push(
        `Where discipline pays off (Transit Saturn in House ${saturn.house}): Life asks for patience and steady structure around ${getHouseDomain(saturn.house, lang)}.`,
      );
    }
    if (jupiter) {
      bullets.push(
        `Where doors open (Transit Jupiter in House ${jupiter.house}): Growth, optimism, and supportive opportunities center on ${getHouseDomain(jupiter.house, lang)}.`,
      );
    }
    for (const asp of topAspects) {
      const natalTheme = getPlanetEveryday(asp.point2_id, lang);
      if (asp.nature === 'soft') {
        bullets.push(
          `Green light (${asp.point1_tr} ${asp.aspect_symbol} Natal ${asp.point2_tr}, ${asp.formatted_orb}): A supportive window around ${natalTheme} rewards taking constructive action.`,
        );
      } else if (asp.nature === 'hard') {
        bullets.push(
          `Decision point (${asp.point1_tr} ${asp.aspect_symbol} Natal ${asp.point2_tr}, ${asp.formatted_orb}): ${natalTheme} is being tested for clarity—respond thoughtfully rather than impulsively.`,
        );
      } else {
        bullets.push(
          `Main spotlight (${asp.point1_tr} ${asp.aspect_symbol} Natal ${asp.point2_tr}, ${asp.formatted_orb}): ${natalTheme} is right at center stage, bringing a fresh chapter or reset.`,
        );
      }
    }
    if (topAspects.length === 0) {
      bullets.push(
        'No razor-tight transit hits today—this is a quieter stretch suited for consolidation and steady everyday progress.',
      );
    }
  } else {
    if (saturn) {
      bullets.push(
        `Domaine de responsabilité (Saturne en transit en Maison ${saturn.house}) : La période demande rigueur et patience autour de ${getHouseDomain(saturn.house, lang)}.`,
      );
    }
    if (jupiter) {
      bullets.push(
        `Domaine d’opportunité (Jupiter en transit en Maison ${jupiter.house}) : L’élan et les ouvertures concernent surtout ${getHouseDomain(jupiter.house, lang)}.`,
      );
    }
    for (const asp of topAspects) {
      const natalTheme = getPlanetEveryday(asp.point2_id, lang);
      if (asp.nature === 'soft') {
        bullets.push(
          `Flux favorable (${asp.point1_tr} ${asp.aspect_symbol} ${asp.point2_tr} natal, ${asp.formatted_orb}) : Une belle fluidité soutient ${natalTheme}.`,
        );
      } else if (asp.nature === 'hard') {
        bullets.push(
          `Point de clarification (${asp.point1_tr} ${asp.aspect_symbol} ${asp.point2_tr} natal, ${asp.formatted_orb}) : ${natalTheme} demande ajustement et sang-froid.`,
        );
      } else {
        bullets.push(
          `Forte focalisation (${asp.point1_tr} ${asp.aspect_symbol} ${asp.point2_tr} natal, ${asp.formatted_orb}) : ${natalTheme} est au premier plan avec un élan de renouveau.`,
        );
      }
    }
    if (topAspects.length === 0) {
      bullets.push(
        'Peu de contacts très serrés actuellement : une phase plus calme idéale pour consolider vos acquis.',
      );
    }
  }

  return {
    title: cardTitle(lang),
    bullets,
    accent: 'warm',
  };
}

// ============================================================================
// 5. Transits: Date-Range Scan Summary
// ============================================================================
export function buildTransitScanSummary(
  scanResult: TransitScanResponse,
  lang: LanguageCode,
): HumanSummaryResult {
  const hits = scanResult.hits;
  const bullets: string[] = [];

  if (hits.length === 0) {
    return {
      title: cardTitle(lang),
      bullets: [
        lang === 'tr'
          ? 'Bu tarih aralığında ağır gezegenlerin haritana tam 0° kesin bir teması yok; büyük dönüm noktalarından ziyade günlük tempoya odaklanabileceğin sakin bir süreç.'
          : lang === 'en'
            ? 'No exact slow-planet hits occur in this window, signaling a steadier stretch without abrupt external turning points.'
            : 'Aucun contact exact de planète lente sur cette période : une phase plus stable sans virage brutal.',
      ],
      accent: 'cosmic',
    };
  }

  // Count busiest month & dominant transiting planet & nature balance
  const monthCounts = new Map<string, number>();
  const planetCounts = new Map<string, { name: string; count: number }>();
  let softCount = 0;
  let hardCount = 0;

  for (const h of hits) {
    const ym = h.exact_datetime_local.slice(0, 7);
    monthCounts.set(ym, (monthCounts.get(ym) ?? 0) + 1);

    const prev = planetCounts.get(h.transiting_id);
    planetCounts.set(h.transiting_id, {
      name: h.transiting_tr,
      count: (prev?.count ?? 0) + 1,
    });

    if (h.nature === 'soft') softCount += 1;
    else if (h.nature === 'hard') hardCount += 1;
  }

  const busiestMonth = [...monthCounts.entries()].sort((a, b) => b[1] - a[1])[0];
  const topPlanet = [...planetCounts.values()].sort((a, b) => b.count - a.count)[0];
  const firstHit = hits[0];

  if (lang === 'tr') {
    bullets.push(
      `Toplam ${hits.length} kesin temas arasında en yoğun dönem ${busiestMonth?.[0] ?? scanResult.start_date} (${busiestMonth?.[1] ?? 1} temas) olarak öne çıkıyor; bu tarihler civarında kararlar hızlanabilir.`,
    );
    if (topPlanet) {
      bullets.push(
        `Dönemin başrolünde ${topPlanet.name} var (${topPlanet.count} temas). İlk yakın tarihli kırılma noktası ${firstHit.exact_date_display} tarihinde (${firstHit.transiting_tr} ${firstHit.aspect_symbol} Natal ${firstHit.natal_tr}).`,
      );
    }
    bullets.push(
      softCount >= hardCount
        ? `Genel hava destekleyici (${softCount} uyumlu / ${hardCount} zorlayıcı temas): İş birliği ve büyüme adımları için elverişli bir takvim.`
        : `Genel hava dönüştürücü (${hardCount} zorlayıcı / ${softCount} uyumlu temas): Eski kalıpları yenileyip kararlı adımlar atmanı isteyen bir dönem.`,
    );
  } else if (lang === 'en') {
    bullets.push(
      `Out of ${hits.length} exact hits, the busiest concentration falls around ${busiestMonth?.[0] ?? scanResult.start_date} (${busiestMonth?.[1] ?? 1} hits)—expect heightened momentum then.`,
    );
    if (topPlanet) {
      bullets.push(
        `${topPlanet.name} leads this period (${topPlanet.count} hits). The first exact milestone arrives on ${firstHit.exact_date_display} (${firstHit.transiting_tr} ${firstHit.aspect_symbol} Natal ${firstHit.natal_tr}).`,
      );
    }
    bullets.push(
      softCount >= hardCount
        ? `Overall tone leans supportive (${softCount} harmonious vs ${hardCount} challenging hits), favoring constructive openings.`
        : `Overall tone leans catalytic (${hardCount} challenging vs ${softCount} harmonious hits), prompting decisive restructuring and growth.`,
    );
  } else {
    bullets.push(
      `Sur ${hits.length} contacts exacts, la période la plus dense se situe vers ${busiestMonth?.[0] ?? scanResult.start_date} (${busiestMonth?.[1] ?? 1} contacts).`,
    );
    if (topPlanet) {
      bullets.push(
        `${topPlanet.name} domine la séquence (${topPlanet.count} contacts). Le premier jalon exact arrive le ${firstHit.exact_date_display} (${firstHit.transiting_tr} ${firstHit.aspect_symbol} ${firstHit.natal_tr} natal).`,
      );
    }
    bullets.push(
      softCount >= hardCount
        ? `Le climat global est porteur (${softCount} harmoniques / ${hardCount} tendus), propice aux initiatives.`
        : `Le climat global est exigeant et transformateur (${hardCount} tendus / ${softCount} harmoniques), invitant à des choix clairs.`,
    );
  }

  return {
    title: cardTitle(lang),
    bullets,
    accent: 'cosmic',
  };
}

// ============================================================================
// 6. Secondary Progressions Summary
// ============================================================================
export function buildProgressionSummary(
  progression: ProgressionResponse,
  lang: LanguageCode,
): HumanSummaryResult {
  const progMoon = progression.progressed_planets.find(
    (p) => p.id.toLowerCase() === 'moon',
  );
  const progSun = progression.progressed_planets.find(
    (p) => p.id.toLowerCase() === 'sun',
  );
  const tightestAspect = [...progression.aspects_to_natal].sort(
    (a, b) => a.orb - b.orb,
  )[0];
  const ageStr = progression.age_years.toFixed(1);

  const bullets: string[] = [];

  if (lang === 'tr') {
    if (progMoon) {
      const moonTraits = getSignTraits(progMoon.sign_index, lang);
      bullets.push(
        `Şu anki ~2.5 yıllık duygusal mevsimin (İlerletilmiş Ay ${progMoon.sign_tr}, ${progMoon.house}. Natal Ev): ${ageStr} yaşında kalbinin önceliği ${getHouseDomain(progMoon.house, lang)} alanına kayıyor; ruhun artık ${moonTraits.moon} huzur buluyor.`,
      );
    }
    if (progSun) {
      const sunTraits = getSignTraits(progSun.sign_index, lang);
      bullets.push(
        `Olgunlaşan yaşam yönün (İlerletilmiş Güneş ${progSun.sign_tr}, ${progSun.house}. Natal Ev): İçsel olarak kendini ${sunTraits.sun} ifade etmeye ve ${getHouseDomain(progSun.house, lang)} alanını büyütmeye odaklanıyorsun.`,
      );
    }
    if (tightestAspect) {
      bullets.push(
        `En belirgin içsel dönüşüm (${tightestAspect.point1_tr} ${tightestAspect.aspect_symbol} Natal ${tightestAspect.point2_tr}, ${tightestAspect.formatted_orb}): Bu dönem, ${getPlanetEveryday(tightestAspect.point2_id, lang)} ile ilgili içsel bir farkındalığın olgunlaşıp hayatına yansıdığı bir eşik.`,
      );
    }
  } else if (lang === 'en') {
    if (progMoon) {
      const moonTraits = getSignTraits(progMoon.sign_index, lang);
      bullets.push(
        `Your current ~2.5-year emotional season (Progressed Moon in ${progMoon.sign_tr}, Natal House ${progMoon.house}): At age ${ageStr}, your heart prioritizes ${getHouseDomain(progMoon.house, lang)}, feeling most at ease ${moonTraits.moon}.`,
      );
    }
    if (progSun) {
      const sunTraits = getSignTraits(progSun.sign_index, lang);
      bullets.push(
        `Evolving life focus (Progressed Sun in ${progSun.sign_tr}, Natal House ${progSun.house}): Inner identity has matured toward ${sunTraits.sun}, spotlighting ${getHouseDomain(progSun.house, lang)}.`,
      );
    }
    if (tightestAspect) {
      bullets.push(
        `Key inner shift (${tightestAspect.point1_tr} ${tightestAspect.aspect_symbol} Natal ${tightestAspect.point2_tr}, ${tightestAspect.formatted_orb}): An internal evolution around ${getPlanetEveryday(tightestAspect.point2_id, lang)} is ready to surface.`,
      );
    }
  } else {
    if (progMoon) {
      const moonTraits = getSignTraits(progMoon.sign_index, lang);
      bullets.push(
        `Votre saison émotionnelle actuelle (~2,5 ans — Lune progressée en ${progMoon.sign_tr}, Maison ${progMoon.house}) : À ${ageStr} ans, vos priorités intérieures se tournent vers ${getHouseDomain(progMoon.house, lang)}, avec un besoin de sérénité ${moonTraits.moon}.`,
      );
    }
    if (progSun) {
      const sunTraits = getSignTraits(progSun.sign_index, lang);
      bullets.push(
        `Maturation de votre cap (Soleil progressé en ${progSun.sign_tr}, Maison ${progSun.house}) : Votre identité évolue ${sunTraits.sun}, en mettant l’accent sur ${getHouseDomain(progSun.house, lang)}.`,
      );
    }
    if (tightestAspect) {
      bullets.push(
        `Tournant intérieur clé (${tightestAspect.point1_tr} ${tightestAspect.aspect_symbol} ${tightestAspect.point2_tr} natal, ${tightestAspect.formatted_orb}) : Une prise de conscience mûrit autour de ${getPlanetEveryday(tightestAspect.point2_id, lang)}.`,
      );
    }
  }

  return {
    title: cardTitle(lang),
    bullets,
    accent: 'emerald',
  };
}

// ============================================================================
// 7. Synastry: Compatibility & Highlights Summary
// ============================================================================
export function buildSynastryCompatibilitySummary(
  synastry: SynastryResponse,
  lang: LanguageCode,
): HumanSummaryResult {
  const { summary, highlights } = synastry;
  const p1 = synastry.chart1.input.name;
  const p2 = synastry.chart2.input.name;
  const bullets: string[] = [];

  if (lang === 'tr') {
    const tone =
      summary.compatibility_score >= 72
        ? 'Doğal bir akış ve birbirini kolayca anlayan güçlü bir rezonans var'
        : summary.compatibility_score >= 52
          ? 'Hem sıcak bir çekim hem de birbirinizi geliştiren canlı bir dinamizm bir arada'
          : 'Alışkanlıkları zorlayan ama derin farkındalık ve dönüşüm getiren öğretici bir bağ var';
    bullets.push(
      `Genel ilişki ritmi (${Math.round(summary.compatibility_score)}/100): ${p1} ile ${p2} arasında ${tone}.`,
    );
    bullets.push(
      summary.harmonious_count >= summary.challenging_count
        ? `Uyum ve kıvılcım dengesi: ${summary.harmonious_count} uyumlu açı birbirinize güven ve destek verirken, ${summary.challenging_count} zorlayıcı açı ilişkinin tekdüzeleşmesini önleyen bir çekim yaratıyor.`
        : `Uyum ve kıvılcım dengesi: ${summary.challenging_count} dinamik açı güçlü bir merak ve büyüme dürtüsü yaratıyor; ${summary.harmonious_count} uyumlu açı ise empati kurduğunuzda arayı yumuşatıyor.`,
    );
    if (highlights[0]) {
      bullets.push(
        `İlişkinin imza teması: ${highlights[0].title} — ${highlights[0].description}`,
      );
    }
  } else if (lang === 'en') {
    const tone =
      summary.compatibility_score >= 72
        ? 'natural ease and strong mutual resonance'
        : summary.compatibility_score >= 52
          ? 'a lively blend of warmth, attraction, and growth-oriented friction'
          : 'a potent, growth-focused bond that challenges comfort zones and sparks transformation';
    bullets.push(
      `Overall relationship rhythm (${Math.round(summary.compatibility_score)}/100): ${p1} and ${p2} share ${tone}.`,
    );
    bullets.push(
      summary.harmonious_count >= summary.challenging_count
        ? `Flow vs spark: ${summary.harmonious_count} harmonious aspects foster ease and trust, while ${summary.challenging_count} challenging links keep the connection dynamic.`
        : `Flow vs spark: ${summary.challenging_count} dynamic aspects generate intense magnetism and growth, cushioned by ${summary.harmonious_count} supportive ties.`,
    );
    if (highlights[0]) {
      bullets.push(
        `Signature theme: ${highlights[0].title} — ${highlights[0].description}`,
      );
    }
  } else {
    const tone =
      summary.compatibility_score >= 72
        ? 'une belle fluidité naturelle et une forte résonance'
        : summary.compatibility_score >= 52
          ? 'un mélange vivant d’attirance chaleureuse et de défis stimulants'
          : 'un lien intense et transformateur qui pousse chacun à évoluer';
    bullets.push(
      `Rythme global du duo (${Math.round(summary.compatibility_score)}/100) : ${p1} et ${p2} partagent ${tone}.`,
    );
    bullets.push(
      summary.harmonious_count >= summary.challenging_count
        ? `Harmonie et étincelle : ${summary.harmonious_count} aspects harmoniques soutiennent la confiance, tandis que ${summary.challenging_count} aspects tendus entretiennent l’élan.`
        : `Harmonie et étincelle : ${summary.challenging_count} aspects dynamiques créent une forte intensité, adoucie par ${summary.harmonious_count} appuis harmoniques.`,
    );
    if (highlights[0]) {
      bullets.push(
        `Thème phare : ${highlights[0].title} — ${highlights[0].description}`,
      );
    }
  }

  return {
    title: cardTitle(lang),
    bullets,
    accent: 'warm',
  };
}

// ============================================================================
// 8. Synastry: Bidirectional House Overlays Summary
// ============================================================================
function pickTopActivatedHouses(planets: PlanetPosition[]): number[] {
  const weights = new Map<number, number>();
  const priorityIds = new Set(['sun', 'moon', 'venus', 'mars', 'mercury']);
  for (const p of planets) {
    const w = priorityIds.has(p.id.toLowerCase()) ? 2 : 1;
    weights.set(p.house, (weights.get(p.house) ?? 0) + w);
  }
  return [...weights.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([h]) => h);
}

export function buildSynastryOverlaysSummary(
  synastry: SynastryResponse,
  lang: LanguageCode,
): HumanSummaryResult {
  const p1 = synastry.chart1.input.name;
  const p2 = synastry.chart2.input.name;
  const p2InP1Houses = pickTopActivatedHouses(synastry.person2_in_person1_houses);
  const p1InP2Houses = pickTopActivatedHouses(synastry.person1_in_person2_houses);

  const joinDomains = (houses: number[]) =>
    houses.map((h) => `${getHouseDomain(h, lang)} (${formatHouseShort(h, lang)})`).join(' & ');

  const bullets: string[] = [];
  if (lang === 'tr') {
    if (p2InP1Houses.length > 0) {
      bullets.push(
        `${p2}, ${p1}’in hayatında en çok şu alanları canlandırıyor: ${joinDomains(p2InP1Houses)}.`,
      );
    }
    if (p1InP2Houses.length > 0) {
      bullets.push(
        `${p1} ise ${p2}’in hayatında özellikle şu alanlara dokunuyor: ${joinDomains(p1InP2Houses)}.`,
      );
    }
  } else if (lang === 'en') {
    if (p2InP1Houses.length > 0) {
      bullets.push(
        `${p2} most strongly activates ${p1}’s life around ${joinDomains(p2InP1Houses)}.`,
      );
    }
    if (p1InP2Houses.length > 0) {
      bullets.push(
        `In return, ${p1} lights up ${p2}’s world around ${joinDomains(p1InP2Houses)}.`,
      );
    }
  } else {
    if (p2InP1Houses.length > 0) {
      bullets.push(
        `${p2} active surtout la vie de ${p1} autour de : ${joinDomains(p2InP1Houses)}.`,
      );
    }
    if (p1InP2Houses.length > 0) {
      bullets.push(
        `En retour, ${p1} touche particulièrement ${p2} dans : ${joinDomains(p1InP2Houses)}.`,
      );
    }
  }

  return {
    title: cardTitle(lang),
    bullets,
    accent: 'cosmic',
  };
}

// ============================================================================
// 9. Fixed Stars Summary
// ============================================================================
export function buildFixedStarsSummary(
  chart: NatalChartResponse,
  lang: LanguageCode,
): HumanSummaryResult {
  const sorted = [...chart.fixed_stars].sort((a, b) => a.orb - b.orb);
  const tightStars = sorted.filter((s) => s.orb < 1.2);
  const bullets: string[] = [];

  if (tightStars.length === 0) {
    if (sorted[0]) {
      const s = sorted[0];
      bullets.push(
        lang === 'tr'
          ? `1.2° çok dar orb içinde kesin bir sabit yıldız kavuşumun yok; en yakın eşleşme ${s.star_name} (${s.planet_tr} ile ${s.formatted_orb}) olup hayat hikâyende daha yumuşak bir arka plan rengi olarak çalışır.`
          : lang === 'en'
            ? `No fixed stars sit within a razor-tight 1.2° orb; your closest match is ${s.star_name} with ${s.planet_tr} (${s.formatted_orb}), acting as a subtle background nuance rather than a dominant theme.`
            : `Aucune étoile fixe ne se trouve sous 1,2° d’orbe serré ; la plus proche est ${s.star_name} avec ${s.planet_tr} (${s.formatted_orb}), agissant en arrière-plan.`,
      );
    } else {
      bullets.push(
        lang === 'tr'
          ? 'Haritanda 1.2° dar orb içinde öne çıkan sabit yıldız kavuşumu yok; bu, kişisel gezegenlerinin kendi doğal akışında daha sade ve net çalıştığı anlamına gelir.'
          : lang === 'en'
            ? 'No tight fixed star conjunctions (< 1.2°) appear here, meaning your natal planets express themselves cleanly without intense stellar overlays.'
            : 'Aucune conjonction serrée (< 1,2°) aux étoiles fixes : vos planètes s’expriment directement sans surcharge stellaire.',
      );
    }
  } else {
    for (const star of tightStars.slice(0, 2)) {
      const planetRole = getPlanetEveryday(star.planet_id, lang);
      if (lang === 'tr') {
        bullets.push(
          `${star.star_name} (${star.traditional_name_tr}) + ${star.planet_tr} (${star.formatted_orb}): Bu nadir yakınlık, ${planetRole} alanına güçlü bir iz ve kendine özgü bir parıltı ekler. ${star.note_tr}`,
        );
      } else if (lang === 'en') {
        bullets.push(
          `${star.star_name} (${star.traditional_name_tr}) + ${star.planet_tr} (${star.formatted_orb}): This tight alignment amplifies ${planetRole} with a distinct signature. ${star.note_tr}`,
        );
      } else {
        bullets.push(
          `${star.star_name} (${star.traditional_name_tr}) + ${star.planet_tr} (${star.formatted_orb}) : Cet alignement rare amplifie ${planetRole}. ${star.note_tr}`,
        );
      }
    }
  }

  return {
    title: cardTitle(lang),
    bullets,
    accent: 'warm',
  };
}

// ============================================================================
// 10. Classical Arabic Parts Summary (Fortune & Spirit)
// ============================================================================
export function buildArabicPartsSummary(
  chart: NatalChartResponse,
  lang: LanguageCode,
): HumanSummaryResult {
  const fortune = chart.arabic_parts.find(
    (p) => normalizeId(p.id) === 'partoffortune',
  );
  const spirit = chart.arabic_parts.find(
    (p) => normalizeId(p.id) === 'partofspirit',
  );
  const bullets: string[] = [];

  if (lang === 'tr') {
    if (fortune) {
      bullets.push(
        `Akış, sevinç ve bereket kapın (${fortune.name_tr} — ${fortune.sign_tr}, ${fortune.house}. Ev): Zorlamadan, keyif ve doğal destek bulduğun alan ${getHouseDomain(fortune.house, lang)}.`,
      );
    }
    if (spirit) {
      bullets.push(
        `İrade ve tatmin yönün (${spirit.name_tr} — ${spirit.sign_tr}, ${spirit.house}. Ev): Bilinçli kararlarını ve emeğini ${getHouseDomain(spirit.house, lang)} alanına verdiğinde gerçek anlam ve iç tatmin hissedersin.`,
      );
    }
  } else if (lang === 'en') {
    if (fortune) {
      bullets.push(
        `Where luck and natural flow find you (${fortune.name_tr} — ${fortune.sign_tr}, House ${fortune.house}): Joy, tangible support, and ease come most readily through ${getHouseDomain(fortune.house, lang)}.`,
      );
    }
    if (spirit) {
      bullets.push(
        `Where conscious effort brings fulfillment (${spirit.name_tr} — ${spirit.sign_tr}, House ${spirit.house}): Directing your deliberate will toward ${getHouseDomain(spirit.house, lang)} brings lasting purpose.`,
      );
    }
  } else {
    if (fortune) {
      bullets.push(
        `Là où la chance et la fluidité vous soutiennent (${fortune.name_tr} — ${fortune.sign_tr}, Maison ${fortune.house}) : La joie et les appuis concrets circulent naturellement via ${getHouseDomain(fortune.house, lang)}.`,
      );
    }
    if (spirit) {
      bullets.push(
        `Là où votre volonté s’épanouit (${spirit.name_tr} — ${spirit.sign_tr}, Maison ${spirit.house}) : Investir vos choix conscients dans ${getHouseDomain(spirit.house, lang)} vous apporte un profond sentiment de sens.`,
      );
    }
  }

  return {
    title: cardTitle(lang),
    bullets,
    accent: 'emerald',
  };
}
