"""Fixed star conjunction calculations using Swiss Ephemeris sefstars.txt (TR/EN/FR i18n)."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Dict, List, Sequence, Tuple

import swisseph as swe

from backend.core.aspects import angular_distance
from backend.core.constants import (
    ensure_ephe_path,
    format_orb,
    get_planet_name,
    normalize_lang,
    normalize_lon,
    sign_info_from_lon,
)
from backend.schemas import FixedStarMatch, LanguageCode, PlanetPosition


@dataclass(frozen=True)
class FixedStarSpec:
    query_name: str
    display_name: str
    constellation: str
    traditional_names: Dict[LanguageCode, str]
    notes: Dict[LanguageCode, str]


def _star(
    query: str,
    display: str,
    constellation: str,
    name_tr: str,
    name_en: str,
    name_fr: str,
    note_tr: str,
    note_en: str,
    note_fr: str,
) -> FixedStarSpec:
    return FixedStarSpec(
        query_name=query,
        display_name=display,
        constellation=constellation,
        traditional_names={"tr": name_tr, "en": name_en, "fr": name_fr},
        notes={"tr": note_tr, "en": note_en, "fr": note_fr},
    )


CURATED_FIXED_STARS: Tuple[FixedStarSpec, ...] = (
    _star(
        "Alpheratz", "Alpheratz", "Andromeda",
        "Alferaz (Andromeda'nın Başı)", "Alpheratz (Head of Andromeda)", "Alpheratz (Tête d'Andromède)",
        "Bağımsızlık, hız, zihinsel çeviklik ve toplum önünde parlama gücü verir.",
        "Grants independence, speed, mental agility, and power to shine in public life.",
        "Confère indépendance, rapidité, vivacité d'esprit et rayonnement public.",
    ),
    _star(
        "Mirach", "Mirach", "Andromeda",
        "Mirak", "Mirach", "Mirach",
        "Güzellik, sanat sevgisi, şefkat ve ilişkilerde çekim gücü sağlar.",
        "Brings beauty, love of art, tenderness, and magnetic charm in relationships.",
        "Apporte beauté, amour des arts, tendresse et fort magnétisme relationnel.",
    ),
    _star(
        "Hamal", "Hamal", "Aries",
        "Hamal (Koç'un Başı)", "Hamal (Head of the Ram)", "Hamal (Tête du Bélier)",
        "Güçlü irade, bağımsız liderlik ve kararlı girişim enerjisi taşır.",
        "Carries strong willpower, independent leadership, and resolute initiative.",
        "Porte une volonté puissante, un leadership indépendant et une initiative décidée.",
    ),
    _star(
        "Almach", "Almach", "Andromeda",
        "Almak", "Almach", "Almach",
        "Zarafet, neşe, sanatsal başarı ve popülerlik getirir.",
        "Brings grace, cheerfulness, artistic success, and natural popularity.",
        "Apporte élégance, joie, réussite artistique et popularité naturelle.",
    ),
    _star(
        "Algol", "Algol", "Perseus",
        "Algol (Medusa'nın Başı)", "Algol (Head of Medusa)", "Algol (Tête de Méduse)",
        "Yoğun tutku, krizlerden doğan büyük güç ve keskin dönüşüm temaları verir.",
        "Signifies intense passion, formidable strength forged through crises, and deep transformation.",
        "Indique une passion intense, une force née des crises et une profonde transformation.",
    ),
    _star(
        "Alcyone", "Alcyone", "Taurus",
        "Alkyone (Ülker / Pleiades)", "Alcyone (The Pleiades)", "Alcyone (Les Pléiades)",
        "Derin sezgi, sanatsal duyarlılık ve mistik vizyon kazandırır.",
        "Bestows deep intuition, artistic sensitivity, and mystical vision.",
        "Confère une intuition profonde, une sensibilité artistique et une vision mystique.",
    ),
    _star(
        "Mirfak", "Mirfak", "Perseus",
        "Mirfak", "Mirfak", "Mirfak",
        "Cesaret, kahramanlık dürtüsü ve zorluklar karşısında sağlam duruş verir.",
        "Gives courage, a heroic drive, and steady resolve in the face of adversity.",
        "Donne du courage, un élan héroïque et une grande fermeté face aux épreuves.",
    ),
    _star(
        "Aldebaran", "Aldebaran", "Taurus",
        "Aldebaran (Doğu Kraliyet Yıldızı)", "Aldebaran (Royal Star of the East)", "Aldébaran (Étoile Royale de l'Est)",
        "Dürüstlük ve ahlaki bütünlükle kazanılan büyük başarı ve liderliği simgeler.",
        "Symbolizes great success and leadership won through integrity and moral honor.",
        "Symbolise une grande réussite et un leadership acquis par l'intégrité morale.",
    ),
    _star(
        "Rigel", "Rigel", "Orion",
        "Rigel", "Rigel", "Rigel",
        "Öğreticilik, teknik ustalık, yükseliş ve koruyucu otorite verir.",
        "Grants teaching ability, technical mastery, advancement, and protective authority.",
        "Apporte talent pédagogique, maîtrise technique, élévation et autorité protectrice.",
    ),
    _star(
        "Bellatrix", "Bellatrix", "Orion",
        "Bellatrix (Kadın Savaşçı)", "Bellatrix (Female Warrior)", "Bellatrix (L'Amazone)",
        "Hızlı karar alma, stratejik zeka ve mücadele yoluyla gelen başarıyı gösterir.",
        "Indicates swift decision-making, strategic intellect, and success earned through struggle.",
        "Indique une prise de décision rapide, un esprit stratégique et le succès par l'effort.",
    ),
    _star(
        "Capella", "Capella", "Auriga",
        "Kapella", "Capella", "Capella",
        "Merak, öğrenme aşkı, özgür ruh ve entelektüel saygınlık kazandırır.",
        "Inspires curiosity, love of learning, an independent spirit, and intellectual esteem.",
        "Suscite curiosité, amour du savoir, esprit libre et reconnaissance intellectuelle.",
    ),
    _star(
        "Alnilam", "Alnilam", "Orion",
        "Alnilam (Orion Kemeri)", "Alnilam (Belt of Orion)", "Alnilam (Baudrier d'Orion)",
        "Kalıcı şöhret, büyük ölçekli vizyon ve kamuoyu önünde görünürlük verir.",
        "Bestows lasting renown, grand-scale vision, and high public visibility.",
        "Confère une renommée durable, une grande vision et une forte visibilité publique.",
    ),
    _star(
        "Betelgeuse", "Betelgeuse", "Orion",
        "Betelgeuse (Avcının Omzu)", "Betelgeuse (Shoulder of Orion)", "Bételgeuse (Épaule d'Orion)",
        "Büyük talih, yönetici başarı ve engelsiz ilerleme potansiyeli taşır.",
        "Carries great fortune, executive success, and strong potential for unhindered progress.",
        "Porte une grande fortune, un succès dirigeant et un potentiel d'avancée sans entrave.",
    ),
    _star(
        "Polaris", "Polaris", "Ursa Minor",
        "Kutup Yıldızı (Polaris)", "Polaris (The North Star)", "Polaris (Étoile Polaire)",
        "Yön bulma, rehberlik, sarsılmaz amaç ve manevi pusula işlevi görür.",
        "Acts as a spiritual compass, offering guidance, direction, and unwavering purpose.",
        "Joue le rôle de boussole spirituelle, offrant direction, repères et cap inébranlable.",
    ),
    _star(
        "Alhena", "Alhena", "Gemini",
        "Alhena", "Alhena", "Alhéna",
        "Sanat, diplomasi, yaratıcı ifade ve kalıcı eserler üretme yeteneği verir.",
        "Grants artistry, diplomacy, creative expression, and a gift for enduring works.",
        "Apporte sens artistique, diplomatie, expression créative et œuvres durables.",
    ),
    _star(
        "Sirius", "Sirius", "Canis Major",
        "Sirius (Akyıldız)", "Sirius (The Dog Star)", "Sirius (L'Étoile du Chien)",
        "Olağanüstü parlaklık, büyük onur, tutku ve sıradan çabaları aşan ün getirir.",
        "Brings extraordinary brilliance, high honor, passion, and fame beyond ordinary effort.",
        "Apporte un éclat extraordinaire, de grands honneurs, de la passion et une renommée rare.",
    ),
    _star(
        "Canopus", "Canopus", "Carina",
        "Kanopus", "Canopus", "Canopus",
        "Uzak yolculuklar, bilgelik, rehberlik ve geniş ufuklu liderlik verir.",
        "Favors distant voyages, wisdom, mentorship, and broad-horizoned leadership.",
        "Favorise les grands voyages, la sagesse, l'accompagnement et un leadership éclairé.",
    ),
    _star(
        "Castor", "Castor", "Gemini",
        "Kastor", "Castor", "Castor",
        "Keskin zeka, yazarlık, hitabet ve analitik başarı sağlar.",
        "Gives sharp intellect, talent for writing and oratory, and analytical success.",
        "Donne un esprit vif, des dons d'écriture et d'éloquence, et une réussite analytique.",
    ),
    _star(
        "Pollux", "Pollux", "Gemini",
        "Polluks", "Pollux", "Pollux",
        "Cesur mücadele gücü, rekabette dayanıklılık ve kararlılık verir.",
        "Confers fearless fighting spirit, resilience in competition, and firm determination.",
        "Confère une combativité audacieuse, une endurance compétitive et une ferme résolution.",
    ),
    _star(
        "Procyon", "Procyon", "Canis Minor",
        "Prokyon", "Procyon", "Procyon",
        "Hızlı yükseliş, pratik zeka ve anlık fırsatları değerlendirme becerisi sunar.",
        "Offers rapid rise, practical wit, and knack for seizing timely opportunities.",
        "Offre une ascension rapide, un esprit pratique et l'art de saisir les opportunités.",
    ),
    _star(
        "Alphard", "Alphard", "Hydra",
        "Alfard (Su Yılanının Kalbi)", "Alphard (Heart of the Hydra)", "Alphard (Cœur de l'Hydre)",
        "Güçlü tutkular, sanatsal derinlik ve yoğun duygusal odaklanma getirir.",
        "Brings powerful passions, artistic depth, and intense emotional focus.",
        "Apporte des passions puissantes, une profondeur artistique et une intensité émotionnelle.",
    ),
    _star(
        "Regulus", "Regulus", "Leo",
        "Regulus (Kuzey Kraliyet Yıldızı)", "Regulus (Royal Star of the North)", "Régulus (Étoile Royale du Nord)",
        "Asalet, büyük liderlik ve onur verir; intikamdan uzak durulduğunda zirveye taşır.",
        "Bestows nobility, great leadership, and honor—lifting one to the summit if revenge is avoided.",
        "Confère noblesse, grand leadership et honneur, menant au sommet loin de la vengeance.",
    ),
    _star(
        "Denebola", "Denebola", "Leo",
        "Denebola (Aslan'ın Kuyruğu)", "Denebola (Tail of the Lion)", "Dénébola (Queue du Lion)",
        "Özgün fikirler, toplumdan farklı düşünme ve hızlı yaşam dönüşümleri verir.",
        "Grants original ideas, independent thinking, and swift turning points in life.",
        "Donne des idées originales, une pensée anticonformiste et des tournants rapides.",
    ),
    _star(
        "Vindemiatrix", "Vindemiatrix", "Virgo",
        "Vindemiatrix", "Vindemiatrix", "Vindémiatrix",
        "Hasat, analiz, eleştirel zeka ve bilgi toplama ustalığını simgeler.",
        "Symbolizes the gatherer, analytical acuity, critical discernment, and synthesis of knowledge.",
        "Symbolise la moisson, l'acuité analytique, le discernement et la maîtrise du savoir.",
    ),
    _star(
        "Algorab", "Algorab", "Corvus",
        "Algorab", "Algorab", "Algorab",
        "Stratejik zeka, keskin gözlem gücü ve araştırmacı ruhu destekler.",
        "Supports strategic intelligence, keen observation, and an investigative mindset.",
        "Soutient l'intelligence stratégique, l'observation aiguë et l'esprit d'investigation.",
    ),
    _star(
        "Spica", "Spica", "Virgo",
        "Spika (Başak'ın Başağı)", "Spica (The Ear of Wheat)", "Spica (L'Épi de la Vierge)",
        "En şanslı yıldızlardan biridir; yetenek, zarafet, koruma ve parlak başarı verir.",
        "One of the most fortunate stars; grants talent, grace, protection, and brilliant success.",
        "L'une des étoiles les plus fastes ; apporte talent, grâce, protection et brillant succès.",
    ),
    _star(
        "Arcturus", "Arcturus", "Bootes",
        "Arkturus (Çoban Yıldızı)", "Arcturus (Guardian of the Bear)", "Arcturus (Gardien de l'Ourse)",
        "Öncülük, yenilikçi yol açıcılık, bilgelik ve kendi çabasıyla gelen refahı simgeler.",
        "Signifies pioneering spirit, trailblazing wisdom, and prosperity earned by one's own effort.",
        "Signifie esprit pionnier, sagesse novatrice et prospérité gagnée par son propre mérite.",
    ),
    _star(
        "Zubenelgenubi", "Zubenelgenubi", "Libra",
        "Zubenelcenubi (Güney Kefesi)", "Zubenelgenubi (Southern Scale)", "Zubenelgenubi (Plateau Sud)",
        "Toplumsal adalet bilinci, reformcu bakış açısı ve bedel ödenen sorumluluklar verir.",
        "Brings social justice awareness, reformist vision, and weighty civic responsibilities.",
        "Apporte conscience de justice sociale, vision réformatrice et responsabilités exigeantes.",
    ),
    _star(
        "Zubeneschamali", "Zubeneschamali", "Libra",
        "Zubenelşamali (Kuzey Kefesi)", "Zubeneschamali (Northern Scale)", "Zubeneschamali (Plateau Nord)",
        "Yüksek idealler, sosyal şans, onur ve dürüstlükten doğan başarı sağlar.",
        "Grants high ideals, social good fortune, honor, and success rooted in fairness.",
        "Apporte idéaux élevés, chance sociale, honneur et succès fondé sur l'équité.",
    ),
    _star(
        "Unukalhai", "Unukalhai", "Serpens",
        "Unukalhay (Yılanın Boynu)", "Unukalhai (Neck of the Serpent)", "Unukalhai (Cou du Serpent)",
        "Derin psikolojik kavrayış, şifacılık ve krizleri dönüştürme gücü verir.",
        "Bestows deep psychological insight, healing skill, and power to transform crises.",
        "Confère une profonde psychologie, des dons de guérison et la maîtrise des crises.",
    ),
    _star(
        "Agena", "Agena", "Centaurus",
        "Agena (Hadar)", "Agena (Hadar)", "Agéna (Hadar)",
        "Yüksek eğitim, şifa, nezaket ve saygın dostluklarla gelen ilerleme sunar.",
        "Offers higher learning, healing, refinement, and advancement through respected allies.",
        "Offre hautes études, guérison, raffinement et progrès grâce à de nobles appuis.",
    ),
    _star(
        "Rigil Kentaurus", "Rigil Kentaurus", "Centaurus",
        "Toliman / Rigil Kentaurus", "Toliman / Rigil Kentaurus", "Toliman / Rigil Kentaurus",
        "Bilgelik, öğretmenlik, onur ve zorlu süreçlerden başarıyla çıkma gücü verir.",
        "Gives wisdom, mentorship, honor, and strength to emerge victorious from tough trials.",
        "Donne sagesse, enseignement, honneur et force pour triompher des épreuves.",
    ),
    _star(
        "Acrab", "Acrab", "Scorpio",
        "Akrab (Graffias)", "Acrab (Graffias)", "Acrab (Graffias)",
        "Araştırmacılık, sırları çözme yeteneği ve dayanıklı irade kazandırır.",
        "Develops investigative depth, ability to uncover secrets, and enduring willpower.",
        "Développe l'esprit de recherche, le flair pour les secrets et une volonté tenace.",
    ),
    _star(
        "Antares", "Antares", "Scorpio",
        "Antares (Batı Kraliyet Yıldızı)", "Antares (Royal Star of the West)", "Antarès (Étoile Royale de l'Ouest)",
        "Büyük cesaret, tutku ve vizyon verir; aşırılıklardan kaçınıldığında zafer getirir.",
        "Grants immense courage, passion, and vision—bringing triumph when excess is tempered.",
        "Apporte grand courage, passion et vision, assurant la victoire loin des excès.",
    ),
    _star(
        "Rasalhague", "Rasalhague", "Ophiuchus",
        "Rasalhague (Yılancının Başı)", "Rasalhague (Head of the Serpent Bearer)", "Rasalhague (Tête du Serpentaire)",
        "Şifacılık, derin bilgelik, psikoloji ve yaraları iyileştirme yeteneği verir.",
        "Bestows healing gifts, deep wisdom, psychological mastery, and restoration.",
        "Confère dons de guérison, profonde sagesse, psychologie et capacité de réparation.",
    ),
    _star(
        "Vega", "Vega", "Lyra",
        "Vega", "Vega", "Véga",
        "Sanatsal karizma, müzik/estetik deha, idealizm ve rafine çekicilik kazandırır.",
        "Grants artistic charisma, musical or aesthetic genius, idealism, and refined allure.",
        "Donne charisme artistique, génie musical ou esthétique, idéalisme et charme raffiné.",
    ),
    _star(
        "Altair", "Altair", "Aquila",
        "Altair (Kartal Yıldızı)", "Altair (The Flying Eagle)", "Altaïr (L'Aigle)",
        "Cesaret, atılganlık, yüksek hedefler ve hızlı kararlılıkla gelen başarıyı simgeler.",
        "Symbolizes boldness, high ambition, and success won through swift, decisive action.",
        "Symbolise audace, grandes ambitions et succès obtenu par une action rapide et décisive.",
    ),
    _star(
        "Sadalsuud", "Sadalsuud", "Aquarius",
        "Sadalsuud (Şansların En Şanslısı)", "Sadalsuud (Luckiest of the Lucky)", "Sadalsuud (La Plus Chanceuse)",
        "Beklenmedik talih, vizyonerlik ve topluma faydalı büyük atılımlar getirir.",
        "Brings unexpected fortune, visionary insight, and breakthroughs benefiting society.",
        "Apporte chance inattendue, vision d'avenir et avancées bénéfiques pour le collectif.",
    ),
    _star(
        "Sadalmelik", "Sadalmelik", "Aquarius",
        "Sadalmelik (Kralın Şansı)", "Sadalmelik (Lucky Star of the King)", "Sadalmelik (Chance du Roi)",
        "Yönetim gücü, büyük fırsatlar ve akılcı vizyonla gelen refahı gösterir.",
        "Indicates executive capability, major opportunities, and prosperity via clear vision.",
        "Indique capacité dirigeante, grandes opportunités et prospérité par la clairvoyance.",
    ),
    _star(
        "Fomalhaut", "Fomalhaut", "Piscis Austrinus",
        "Fomalhaut (Güney Kraliyet Yıldızı)", "Fomalhaut (Royal Star of the South)", "Fomalhaut (Étoile Royale du Sud)",
        "Yüksek idealler, sanatsal/manevi ilham ve saf niyetle gelen kalıcı başarı verir.",
        "Grants lofty ideals, artistic or spiritual inspiration, and lasting success via pure intent.",
        "Apporte idéaux élevés, inspiration artistique ou spirituelle et succès durable par droiture.",
    ),
    _star(
        "Deneb Adige", "Deneb Adige", "Cygnus",
        "Deneb Adige (Kuğu Yıldızı)", "Deneb Adige (Tail of the Swan)", "Deneb Adige (Queue du Cygne)",
        "Yüksek zeka, sanatsal ilham, özgürlük ve idealist yaratıcılık kazandırır.",
        "Inspires keen intelligence, artistic elevation, freedom, and idealistic creativity.",
        "Suscite haute intelligence, inspiration artistique, liberté et créativité idéaliste.",
    ),
    _star(
        "Achernar", "Achernar", "Eridanus",
        "Ahernar (Irmağın Sonu)", "Achernar (End of the River)", "Achernar (Embouchure du Fleuve)",
        "Yüksek ahlaki duruş, krizlerde koruma ve manevi/felsefi yükseliş verir.",
        "Bestows high moral standing, protection in crisis, and spiritual or philosophical ascent.",
        "Confère haute tenue morale, protection dans les crises et élévation philosophique.",
    ),
    _star(
        "Markab", "Markab", "Pegasus",
        "Markab", "Markab", "Markab",
        "Zihinsel uyanıklık, seyahatler, onur ve yüksek ideallere bağlılık sağlar.",
        "Gives mental alertness, rewarding journeys, honor, and devotion to high ideals.",
        "Donne vigilance intellectuelle, voyages enrichissants, honneur et fidélité aux idéaux.",
    ),
    _star(
        "Scheat", "Scheat", "Pegasus",
        "Şeat", "Scheat", "Schéat",
        "Derin yaratıcı deha, bağımsız düşünce ve sıradışı sezgisel kavrayış verir.",
        "Grants deep creative genius, independent thought, and extraordinary intuitive grasp.",
        "Confère un génie créatif profond, une pensée libre et une intuition hors du commun.",
    ),
)


def calculate_fixed_star_conjunctions(
    jd_ut: float,
    natal_points: Sequence[PlanetPosition],
    max_orb: float = 1.2,
    lang: LanguageCode = "tr",
) -> List[FixedStarMatch]:
    """Find localized fixed star conjunctions to natal planets + ASC + MC within max_orb degrees."""
    ensure_ephe_path()
    norm_lang = normalize_lang(lang)
    matches: List[FixedStarMatch] = []

    for star in CURATED_FIXED_STARS:
        try:
            res, _, _ = swe.fixstar2_ut(star.query_name, jd_ut)
            mag, _ = swe.fixstar2_mag(star.query_name)
        except swe.Error:
            continue

        star_lon = normalize_lon(float(res[0]))
        sign_info, _, formatted_star_deg = sign_info_from_lon(star_lon, lang=norm_lang)

        for point in natal_points:
            orb = angular_distance(star_lon, point.longitude)
            if orb <= max_orb:
                matches.append(
                    FixedStarMatch(
                        star_name=star.display_name,
                        traditional_name_tr=star.traditional_names[norm_lang],
                        constellation=star.constellation,
                        magnitude=round(float(mag), 2),
                        star_longitude=round(star_lon, 6),
                        sign_tr=sign_info["sign_tr"],
                        sign_symbol=sign_info["sign_symbol"],
                        formatted_star_deg=formatted_star_deg,
                        planet_id=point.id,
                        planet_tr=get_planet_name(point.id, norm_lang),
                        planet_symbol=point.symbol,
                        orb=round(orb, 4),
                        formatted_orb=format_orb(orb),
                        note_tr=star.notes[norm_lang],
                    )
                )

    matches.sort(key=lambda m: m.orb)
    return matches
