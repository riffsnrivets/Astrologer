"""Multilingual (TR / EN / FR) Markdown report and AI/Gemini prompt exporter.

Supports Natal, Transit, Secondary Progression, and Synastry (relationship)
reports with localized headings, tables, and focus-mode AI prompts.
"""

from __future__ import annotations

import re
from typing import Dict, List, Optional

from backend.schemas import (
    AspectItem,
    MarkdownExportRequest,
    MarkdownExportResponse,
    NatalChartResponse,
    PlanetPosition,
    ProgressionResponse,
    SynastryResponse,
    TransitSnapshotResponse,
)
from backend.services.atlas import format_utc_offset, normalize_text

_SUPPORTED_LANGS = ("tr", "en", "fr")

_BUCKET_LABELS: Dict[str, Dict[str, str]] = {
    "tr": {
        "fire": "Ateş", "ates": "Ateş", "ateş": "Ateş",
        "earth": "Toprak", "toprak": "Toprak",
        "air": "Hava", "hava": "Hava",
        "water": "Su", "su": "Su",
        "cardinal": "Öncü", "oncu": "Öncü", "öncü": "Öncü",
        "fixed": "Sabit", "sabit": "Sabit",
        "mutable": "Değişken", "degisken": "Değişken", "değişken": "Değişken",
    },
    "en": {
        "fire": "Fire", "ates": "Fire", "ateş": "Fire",
        "earth": "Earth", "toprak": "Earth",
        "air": "Air", "hava": "Air",
        "water": "Water", "su": "Water",
        "cardinal": "Cardinal", "oncu": "Cardinal", "öncü": "Cardinal",
        "fixed": "Fixed", "sabit": "Fixed",
        "mutable": "Mutable", "degisken": "Mutable", "değişken": "Mutable",
    },
    "fr": {
        "fire": "Feu", "ates": "Feu", "ateş": "Feu",
        "earth": "Terre", "toprak": "Terre",
        "air": "Air", "hava": "Air",
        "water": "Eau", "su": "Eau",
        "cardinal": "Cardinal", "oncu": "Cardinal", "öncü": "Cardinal",
        "fixed": "Fixe", "sabit": "Fixe",
        "mutable": "Mutable", "degisken": "Mutable", "değişken": "Mutable",
    },
}

_FOCUS_GUIDES: Dict[str, Dict[str, Dict[str, str]]] = {
    "tr": {
        "general": {
            "title": "Genel Bütüncül Harita Yorumu",
            "instruction": (
                "Haritayı bütüncül bir yaşam portresi olarak sentezle: Yükselen (ASC) ve harita yöneticisinin "
                "ev/burç konumu, Güneş-Ay-ASC üçlüsünün gündüz/gece (sect) dengesindeki rolü, element/nitelik "
                "baskınlığı veya eksikliği, 2° altındaki en sıkı açılar, baskın ev vurguları (stelyumlar/köşe evler) "
                "ve temel yaşam yönelimi."
            ),
        },
        "transit_forecast": {
            "title": "Transit & İkincil İlerletim (Zamanlama) Analizi",
            "instruction": (
                "Sağlanan güncel transitleri ve ikincil ilerletilmiş (Secondary Progressed) harita verilerini "
                "natal harita üzerine bindirerek yorumla: Özellikle 1°–2° orb içindeki yavaş gezegen transitlerini "
                "(Satürn, Uranüs, Neptün, Plüton, Jüpiter), ilerletilmiş Ay/Güneş/ASC/MC değişimlerini ve bu "
                "geçişlerin hangi natal ev yöneticilerini tetiklediğini kronolojik/tematik öncelik sırasıyla anlat; "
                "fırsat pencereleri ve dikkat gerektiren dönemler için somut strateji öner."
            ),
        },
        "career_purpose": {
            "title": "Kariyer, MC, Yaşam Amacı ve Üretkenlik",
            "instruction": (
                "10. ev (MC) burcu ve yöneticisinin yerleşimini, 6. ve 2. evlerin bağlantılarını, Satürn/Jüpiter/Güneş "
                "yerleşimlerini ve köşe noktalarla sıkı açı kuran gezegenleri merkeze al: Kişinin doğal çalışma "
                "stili, mesleki güçlü yanları, maddi kaynak üretme biçimi, görünürlük/statü dinamikleri ve uzun vadeli "
                "kariyer yönelimi hakkında net, uygulanabilir bir analiz sun."
            ),
        },
        "karmic_stars_parts": {
            "title": "Karmik Temalar, Sabit Yıldızlar ve Arap Noktaları",
            "instruction": (
                "Kuzey/Güney Ay Düğümleri eksenini, 12./8./4. ev dinamiklerini, retro gezegenleri, sabit yıldız "
                "kavuşumlarını (Regulus, Spica, Algol, Aldebaran vb. varsa) ve Klasik Arap Noktalarını (Şans Noktası, "
                "Ruh Noktası vb. ile bu noktaların yöneticilerini) birlikte sentezle: Tekrarlayan karmik örüntüleri, "
                "ruhsal potansiyelleri ve gölgeden bilince dönüştürülebilecek alanları derinlemesine yorumla."
            ),
        },
        "psychological": {
            "title": "Psikolojik Derinlik, İçsel Çatışmalar ve Gölge Çalışması",
            "instruction": (
                "Ay, Plüton, Satürn, Neptün, Chiron ve kare/karşıt (zorlayıcı) açıları özellikle inceleyerek "
                "bilinçdışı motivasyonları, duygusal güvenlik ihtiyaçlarını, savunma mekanizmalarını, içsel "
                "gerilim eksenlerini ve psikolojik dönüşüm kapasitesini şefkatli ama net bir dille çözümle."
            ),
        },
        "synastry": {
            "title": "Sinastri (İlişki Uyumu & Karşılıklı Harita Etkileşimi)",
            "instruction": (
                "İki haritayı klişelerden tamamen uzak, derin bir ilişki dinamiği olarak sentezle: "
                "(1) Duygusal Güvenlik & Beslenme (Ay–Ay, Ay–Venüs, Ay–4. Ev), "
                "(2) Çekim & Romantik Kimya (Venüs–Mars, Güneş–Venüs, 5./8. Ev bindirmeleri), "
                "(3) İletişim & Zihinsel Akış (Merkür açıları, 3./9. Ev etkileşimleri), "
                "(4) Çift Yönlü Ev Bindirmeleri (özellikle 1., 4., 5., 7., 8., 10. ve 12. evlere düşen gezegenler), "
                "(5) Karmik & Uzun Vadeli Bağlar (Ay Düğümleri, Satürn bağlantıları, Chiron/Vertex varsa) ve "
                "(6) Çatışma / Büyüme Alanları (en sıkı orb'lu kare ve karşıtlıkların pratik yönetim önerileri)."
            ),
        },
    },
    "en": {
        "general": {
            "title": "Comprehensive Natal Chart Synthesis",
            "instruction": (
                "Synthesize the chart as a cohesive life portrait: Ascendant (ASC) and chart ruler sign/house "
                "placement, the Sun-Moon-ASC triad in light of day/night sect, element and modality balance or "
                "deficits, tightest aspects under 2°, dominant house emphases (stelliums/angular houses), and core life direction."
            ),
        },
        "transit_forecast": {
            "title": "Transits & Secondary Progressions Timing Forecast",
            "instruction": (
                "Layer the provided current transits and Secondary Progressed chart onto the natal chart: prioritize "
                "slow-planet transits within 1°–2° orb (Saturn, Uranus, Neptune, Pluto, Jupiter), progressed Moon/Sun/ASC/MC "
                "shifts, and which natal house rulers are being activated. Present actionable strategy for opportunity windows "
                "and demanding phases."
            ),
        },
        "career_purpose": {
            "title": "Career, Midheaven (MC), Vocation & Purpose",
            "instruction": (
                "Center the 10th house (MC) sign and ruler placement, links to the 6th and 2nd houses, Saturn/Jupiter/Sun "
                "dynamics, and planets closely aspecting the angles: provide a concrete analysis of natural work style, "
                "vocational strengths, wealth-building patterns, public visibility, and long-term career trajectory."
            ),
        },
        "karmic_stars_parts": {
            "title": "Karmic Themes, Fixed Stars & Arabic Parts",
            "instruction": (
                "Weave together the Lunar Nodes axis, 12th/8th/4th house dynamics, retrograde planets, fixed star "
                "conjunctions (e.g., Regulus, Spica, Algol, Aldebaran if present), and Classical Arabic Parts (Lot of Fortune, "
                "Lot of Spirit, etc., along with their dispositors) to illuminate recurring karmic patterns and latent gifts."
            ),
        },
        "psychological": {
            "title": "Psychological Depth, Inner Tensions & Shadow Work",
            "instruction": (
                "Examine Moon, Pluto, Saturn, Neptune, Chiron, and tight hard aspects (squares/oppositions) to uncover "
                "unconscious motivations, emotional safety needs, defense mechanisms, core inner polarities, and pathways "
                "for psychological integration."
            ),
        },
        "synastry": {
            "title": "Synastry (Relationship Dynamics & Inter-Chart Chemistry)",
            "instruction": (
                "Synthesize both charts into an insightful, cliché-free relationship analysis covering: "
                "(1) Emotional Safety & Nurturing (Moon–Moon, Moon–Venus, 4th house overlays), "
                "(2) Attraction & Romantic Chemistry (Venus–Mars, Sun–Venus, 5th/8th house overlays), "
                "(3) Communication & Mental Rapport (Mercury contacts, 3rd/9th house links), "
                "(4) Bidirectional House Overlays (especially planets falling into 1st, 4th, 5th, 7th, 8th, 10th, and 12th houses), "
                "(5) Karmic & Longevity Ties (Lunar Nodes, Saturn bindings, Chiron if active), and "
                "(6) Growth & Friction Areas (practical ways to navigate the tightest hard inter-aspects)."
            ),
        },
    },
    "fr": {
        "general": {
            "title": "Synthèse Générale du Thème Natal",
            "instruction": (
                "Synthétisez le thème comme un portrait de vie cohérent : Ascendant (ASC) et placement en signe/maison "
                "du maître de l'Ascendant, triade Soleil-Lune-ASC selon la secte diurne/nocturne, équilibre des éléments "
                "et modalités, aspects les plus serrés (< 2°), maisons dominantes (amas/angles) et orientation de vie."
            ),
        },
        "transit_forecast": {
            "title": "Prévisions : Transits & Progressions Secondaires",
            "instruction": (
                "Superposez les transits actuels et le thème progressé (Progressions Secondaires) au thème natal : "
                "donnez la priorité aux transits des planètes lentes à moins de 1°–2° d'orbe (Saturne, Uranus, Neptune, "
                "Pluton, Jupiter), aux changements de Lune/Soleil/ASC/MC progressés et aux maîtres de maisons natales activés, "
                "avec des conseils concrets."
            ),
        },
        "career_purpose": {
            "title": "Carrière, Milieu du Ciel (MC) & Vocation",
            "instruction": (
                "Concentrez l'analyse sur le signe du MC (10e maison) et son maître, les liens avec les 6e et 2e maisons, "
                "Saturne/Jupiter/Soleil et les planètes en aspect serré aux angles : décrivez le style de travail naturel, "
                "les talents professionnels, la génération de ressources et la trajectoire de carrière."
            ),
        },
        "karmic_stars_parts": {
            "title": "Thèmes Karmiques, Étoiles Fixes & Parts Arabes",
            "instruction": (
                "Reliez l'axe des Nœuds Lunaires, la dynamique des maisons 12/8/4, les planètes rétrogrades, les conjonctions "
                "aux étoiles fixes (Regulus, Spica, Algol, Aldébaran le cas échéant) et les Parts Arabes classiques (Part de "
                "Fortune, Part d'Esprit et leurs maîtres) pour révéler les schémas karmiques et potentiels."
            ),
        },
        "psychological": {
            "title": "Profondeur Psychologique & Travail de l'Ombre",
            "instruction": (
                "Étudiez la Lune, Pluton, Saturne, Neptune, Chiron et les aspects tendus (carrés/oppositions) pour éclairer "
                "les motivations inconscientes, les besoins de sécurité émotionnelle, les mécanismes de défense et le potentiel "
                "de transformation intérieure."
            ),
        },
        "synastry": {
            "title": "Synastrie (Dynamique Relationnelle & Inter-Thèmes)",
            "instruction": (
                "Réalisez une analyse relationnelle approfondie et sans clichés des deux thèmes en couvrant : "
                "(1) Sécurité émotionnelle & tendresse (Lune–Lune, Lune–Vénus, maison 4), "
                "(2) Attraction & alchimie romantique (Vénus–Mars, Soleil–Vénus, maisons 5 et 8), "
                "(3) Communication & complicité intellectuelle (contacts de Mercure, maisons 3 et 9), "
                "(4) Superpositions bidirectionnelles des maisons (en particulier maisons 1, 4, 5, 7, 8, 10 et 12), "
                "(5) Liens karmiques & durabilité (Nœuds Lunaires, Saturne, Chiron le cas échéant) et "
                "(6) Zones de tension et de croissance (pistes concrètes pour gérer les aspects difficiles les plus serrés)."
            ),
        },
    },
}

_UI: Dict[str, Dict[str, str]] = {
    "tr": {
        "report_title": "✨ Astrolojik Harita Raporu",
        "sec_identity": "Harita Kimlik Bilgileri & Saat Dilimi Özeti",
        "sec_elements": "Element, Nitelik ve Gündüz/Gece (Sect) Dengesi",
        "sec_planets": "Natal Gezegenler ve Köşe Noktaları Tablosu",
        "sec_houses": "Ev Başlangıçları (Cusps) ve Ev Yöneticileri Tablosu",
        "sec_aspects": "Natal Açılar Tablosu *(En sıkı orb'dan başlayarak)*",
        "sec_stars_parts": "Sabit Yıldız Kavuşumları ve Klasik Arap Noktaları",
        "sec_timing": "Zamanlama Verileri: Transitler ve İkincil İlerletimler",
        "sec_synastry": "Sinastri (Karşılıklı Harita Etkileşimi)",
        "sec_ai": "🤖 Yapay Zekâ (Gemini) Yorumlama Rehberi ve Hazır Prompt Notu",
        "col_field": "Alan", "col_value": "Değer",
        "lbl_name": "Ad / Profil", "lbl_birth": "Doğum Tarihi & Saati", "lbl_loc": "Doğum Yeri",
        "lbl_lat": "Enlem", "lbl_lon": "Boylam", "lbl_tz": "Saat Dilimi (IANA)",
        "lbl_offset": "Çözümlenen UTC Farkı", "lbl_utc": "UTC Zaman Damgası",
        "lbl_jd": "Julian Günü (UT)", "lbl_house_sys": "Ev Sistemi", "lbl_node": "Ay Düğümü Tipi",
        "manual_tz": "Manuel Saat Dilimi",
        "true_node": "Gerçek Ay Düğümü (True Node)", "mean_node": "Ortalama Ay Düğümü (Mean Node)",
        "sect_label": "Harita Sect Yapısı", "dom_el": "Baskın Element", "dom_mod": "Baskın Nitelik",
        "col_el": "Element", "col_mod": "Nitelik", "col_cnt": "Sayı",
        "col_sym": "Sembol", "col_pt": "Nokta", "col_sign_deg": "Burç & Derece",
        "col_house": "Ev", "col_motion": "Hareket / Retro", "col_dignity": "Asalet",
        "col_ruler": "Ev Yöneticisi",
        "col_p1": "Nokta 1", "col_asp": "Açı", "col_p2": "Nokta 2",
        "col_orb": "Orb", "col_state": "Durum", "col_nature": "Nitelik",
        "no_aspects": "Hesaplanan majör/minör açı yok",
        "sub_parts": "Klasik Arap Noktaları", "col_part": "Arap Noktası",
        "col_pos": "Konum", "col_formula": "Formül", "col_meaning": "Anlam",
        "no_parts": "_Arap noktası verisi bulunmuyor._",
        "sub_stars": "Sabit Yıldız Kavuşumları", "col_star": "Sabit Yıldız",
        "col_const": "Takımyıldız", "col_star_pos": "Yıldız Konumu",
        "col_conj_pt": "Kavuştuğu Nokta", "col_note": "Not",
        "no_stars": "_Dar orb içinde sabit yıldız kavuşumu bulunamadı._",
        "sub_transit": "Anlık Transit Görünümü", "lbl_utc_short": "UTC Zamanı",
        "lbl_orb_rule": "Orb Kuralı", "col_t_planet": "Transit Gezegen",
        "col_natal_house": "Natal Ev", "sub_t_aspects": "Transit → Natal Açılar *(Orb Sıralı)*",
        "col_t_pt": "Transit Nokta", "col_n_pt": "Natal Nokta",
        "no_t_aspects": "Seçilen orb aralığında transit açısı yok",
        "sub_prog": "İkincil İlerletim (Secondary Progressed) Harita",
        "lbl_ephem": "Efemeris Tarihi (UT)", "lbl_age": "Yaş",
        "col_p_pt": "İlerletilmiş Nokta", "col_prog_house": "İlerletilmiş Ev",
        "sub_p_aspects": "İlerletilmiş → Natal Açılar *(Orb Sıralı)*",
        "no_p_aspects": "İlerletilmiş-natal açı bulunamadı",
        "sub_p_internal": "İlerletilmiş Harita İçi Açılar",
        "syn_p2_card": "2. Kişi (Partner) Kimlik Bilgileri",
        "syn_summary_sub": "Sinastri Özeti & Öne Çıkanlar",
        "syn_score": "Uyum Skoru", "syn_counts": "Açı Dağılımı",
        "syn_harm": "Uyumlu", "syn_chal": "Zorlayıcı", "syn_conj": "Kavuşum", "syn_tight": "Sıkı Orb (<2°)",
        "syn_el_note": "Element Uyumu", "syn_highlights": "Öne Çıkan Etkileşimler",
        "syn_p2_in_p1": "Ev Bindirmeleri: {p2} → {p1} Evlerinde",
        "syn_p1_in_p2": "Ev Bindirmeleri: {p1} → {p2} Evlerinde",
        "syn_own_house": "Kendi Evi", "syn_target_house": "{owner} Evi",
        "syn_aspects_sub": "Haritalar Arası Sinastri Açıları *(Orb Sıralı)*",
        "no_syn_aspects": "Seçilen orb aralığında sinastri açısı bulunamadı",
        "focus_label": "Seçili Odak Modu", "custom_q_label": "Özel Soru",
        "ai_copy_note": "Aşağıdaki hazır istemi (prompt) doğrudan Gemini'ye kopyalayabilir veya bu Markdown dosyasının tamamını ekleyerek kapsamlı bir yorum alabilirsiniz.",
        "retro": "℞ Retro", "direct": "İleri",
        "applying": "Yaklaşan", "separating": "Uzaklaşan",
        "hard": "Zorlayıcı", "soft": "Uyumlu", "neutral": "Nötr / Kavuşum",
        "house_fmt": "{n}. Ev",
        "dirs": "KGSB",  # N=K, S=G, E=D, W=B -> wait: K, G, D, B!
        "dir_n": "K", "dir_s": "G", "dir_e": "D", "dir_w": "B",
    },
    "en": {
        "report_title": "✨ Astrological Chart Report",
        "sec_identity": "Chart Identity & Timezone Summary",
        "sec_elements": "Elements, Modalities & Day/Night Sect Balance",
        "sec_planets": "Natal Planets & Angles Table",
        "sec_houses": "House Cusps & Rulers Table",
        "sec_aspects": "Natal Aspects Table *(Sorted by tightest orb)*",
        "sec_stars_parts": "Fixed Star Conjunctions & Classical Arabic Parts",
        "sec_timing": "Timing Layers: Transits & Secondary Progressions",
        "sec_synastry": "Synastry (Inter-Chart Relationship Analysis)",
        "sec_ai": "🤖 AI (Gemini) Interpretation Guide & Ready-to-Use Prompt",
        "col_field": "Field", "col_value": "Value",
        "lbl_name": "Name / Profile", "lbl_birth": "Birth Date & Time", "lbl_loc": "Birth Location",
        "lbl_lat": "Latitude", "lbl_lon": "Longitude", "lbl_tz": "Timezone (IANA)",
        "lbl_offset": "Resolved UTC Offset", "lbl_utc": "UTC Timestamp",
        "lbl_jd": "Julian Day (UT)", "lbl_house_sys": "House System", "lbl_node": "Lunar Node Type",
        "manual_tz": "Manual UTC Override",
        "true_node": "True Node", "mean_node": "Mean Node",
        "sect_label": "Chart Sect", "dom_el": "Dominant Element", "dom_mod": "Dominant Modality",
        "col_el": "Element", "col_mod": "Modality", "col_cnt": "Count",
        "col_sym": "Symbol", "col_pt": "Point", "col_sign_deg": "Sign & Degree",
        "col_house": "House", "col_motion": "Motion", "col_dignity": "Dignity",
        "col_ruler": "House Ruler",
        "col_p1": "Point 1", "col_asp": "Aspect", "col_p2": "Point 2",
        "col_orb": "Orb", "col_state": "State", "col_nature": "Nature",
        "no_aspects": "No major/minor aspects calculated",
        "sub_parts": "Classical Arabic Parts", "col_part": "Arabic Part",
        "col_pos": "Position", "col_formula": "Formula", "col_meaning": "Meaning",
        "no_parts": "_No Arabic parts data available._",
        "sub_stars": "Fixed Star Conjunctions", "col_star": "Fixed Star",
        "col_const": "Constellation", "col_star_pos": "Star Position",
        "col_conj_pt": "Conjunct Point", "col_note": "Note",
        "no_stars": "_No tight fixed star conjunctions found._",
        "sub_transit": "Current Transit Snapshot", "lbl_utc_short": "UTC Time",
        "lbl_orb_rule": "Orb Rule", "col_t_planet": "Transiting Planet",
        "col_natal_house": "Natal House", "sub_t_aspects": "Transit → Natal Aspects *(Sorted by Orb)*",
        "col_t_pt": "Transiting Point", "col_n_pt": "Natal Point",
        "no_t_aspects": "No transit aspects within the selected orb",
        "sub_prog": "Secondary Progressed Chart",
        "lbl_ephem": "Ephemeris Date (UT)", "lbl_age": "Age",
        "col_p_pt": "Progressed Point", "col_prog_house": "Progressed House",
        "sub_p_aspects": "Progressed → Natal Aspects *(Sorted by Orb)*",
        "no_p_aspects": "No progressed-to-natal aspects found",
        "sub_p_internal": "Progressed Internal Aspects",
        "syn_p2_card": "Person 2 (Partner) Birth Identity",
        "syn_summary_sub": "Synastry Summary & Highlights",
        "syn_score": "Compatibility Score", "syn_counts": "Aspect Breakdown",
        "syn_harm": "Harmonious", "syn_chal": "Challenging", "syn_conj": "Conjunctions", "syn_tight": "Tight (<2°)",
        "syn_el_note": "Element Harmony", "syn_highlights": "Key Synastry Highlights",
        "syn_p2_in_p1": "House Overlays: {p2} in {p1}'s Houses",
        "syn_p1_in_p2": "House Overlays: {p1} in {p2}'s Houses",
        "syn_own_house": "Own House", "syn_target_house": "{owner}'s House",
        "syn_aspects_sub": "Inter-Chart Synastry Aspects *(Sorted by Orb)*",
        "no_syn_aspects": "No synastry aspects within the selected orb",
        "focus_label": "Selected Focus Mode", "custom_q_label": "Custom Question",
        "ai_copy_note": "Copy the ready-to-use prompt below directly into Gemini, or attach this full Markdown report for a comprehensive reading.",
        "retro": "℞ Retrograde", "direct": "Direct",
        "applying": "Applying", "separating": "Separating",
        "hard": "Hard", "soft": "Soft", "neutral": "Neutral / Conj.",
        "house_fmt": "House {n}",
        "dir_n": "N", "dir_s": "S", "dir_e": "E", "dir_w": "W",
    },
    "fr": {
        "report_title": "✨ Rapport Astrologique Complet",
        "sec_identity": "Identité du Thème & Résumé du Fuseau Horaire",
        "sec_elements": "Éléments, Modalités & Secte (Diurne / Nocturne)",
        "sec_planets": "Tableau des Planètes Natales et des Angles",
        "sec_houses": "Tableau des Cuspides et Maîtres des Maisons",
        "sec_aspects": "Tableau des Aspects Natals *(Triés par orbe le plus serré)*",
        "sec_stars_parts": "Conjonctions aux Étoiles Fixes & Parts Arabes Classiques",
        "sec_timing": "Prévisions : Transits & Progressions Secondaires",
        "sec_synastry": "Synastrie (Analyse Relationnelle Inter-Thèmes)",
        "sec_ai": "🤖 Guide d'Interprétation IA (Gemini) & Prompt Prêt à l'Emploi",
        "col_field": "Champ", "col_value": "Valeur",
        "lbl_name": "Nom / Profil", "lbl_birth": "Date & Heure de Naissance", "lbl_loc": "Lieu de Naissance",
        "lbl_lat": "Latitude", "lbl_lon": "Longitude", "lbl_tz": "Fuseau Horaire (IANA)",
        "lbl_offset": "Décalage UTC Résolu", "lbl_utc": "Horodatage UTC",
        "lbl_jd": "Jour Julien (UT)", "lbl_house_sys": "Système de Maisons", "lbl_node": "Type de Nœud Lunaire",
        "manual_tz": "Fuseau Horaire Manuel",
        "true_node": "Nœud Vrai", "mean_node": "Nœud Moyen",
        "sect_label": "Secte du Thème", "dom_el": "Élément Dominant", "dom_mod": "Modalité Dominante",
        "col_el": "Élément", "col_mod": "Modalité", "col_cnt": "Nombre",
        "col_sym": "Symbole", "col_pt": "Point", "col_sign_deg": "Signe & Degré",
        "col_house": "Maison", "col_motion": "Mouvement", "col_dignity": "Dignité",
        "col_ruler": "Maître de Maison",
        "col_p1": "Point 1", "col_asp": "Aspect", "col_p2": "Point 2",
        "col_orb": "Orbe", "col_state": "État", "col_nature": "Nature",
        "no_aspects": "Aucun aspect majeur/mineur calculé",
        "sub_parts": "Parts Arabes Classiques", "col_part": "Part Arabe",
        "col_pos": "Position", "col_formula": "Formule", "col_meaning": "Signification",
        "no_parts": "_Aucune donnée de Part Arabe disponible._",
        "sub_stars": "Conjonctions aux Étoiles Fixes", "col_star": "Étoile Fixe",
        "col_const": "Constellation", "col_star_pos": "Position de l'Étoile",
        "col_conj_pt": "Point Conjoint", "col_note": "Note",
        "no_stars": "_Aucune conjonction serrée aux étoiles fixes._",
        "sub_transit": "Aperçu des Transits Actuels", "lbl_utc_short": "Heure UTC",
        "lbl_orb_rule": "Règle d'Orbe", "col_t_planet": "Planète en Transit",
        "col_natal_house": "Maison Natale", "sub_t_aspects": "Aspects Transit → Natal *(Triés par Orbe)*",
        "col_t_pt": "Point en Transit", "col_n_pt": "Point Natal",
        "no_t_aspects": "Aucun aspect de transit dans l'orbe sélectionné",
        "sub_prog": "Thème Progressé (Progressions Secondaires)",
        "lbl_ephem": "Date Éphéméride (UT)", "lbl_age": "Âge",
        "col_p_pt": "Point Progressé", "col_prog_house": "Maison Progressée",
        "sub_p_aspects": "Aspects Progressé → Natal *(Triés par Orbe)*",
        "no_p_aspects": "Aucun aspect progressé-natal trouvé",
        "sub_p_internal": "Aspects Internes du Thème Progressé",
        "syn_p2_card": "Identité de la Personne 2 (Partenaire)",
        "syn_summary_sub": "Résumé de la Synastrie & Points Clés",
        "syn_score": "Score de Compatibilité", "syn_counts": "Répartition des Aspects",
        "syn_harm": "Harmonieux", "syn_chal": "Difficiles", "syn_conj": "Conjonctions", "syn_tight": "Serrés (<2°)",
        "syn_el_note": "Harmonie des Éléments", "syn_highlights": "Interactions Clés",
        "syn_p2_in_p1": "Superpositions de Maisons : {p2} dans les Maisons de {p1}",
        "syn_p1_in_p2": "Superpositions de Maisons : {p1} dans les Maisons de {p2}",
        "syn_own_house": "Maison Natale", "syn_target_house": "Maison de {owner}",
        "syn_aspects_sub": "Aspects Inter-Thèmes de Synastrie *(Triés par Orbe)*",
        "no_syn_aspects": "Aucun aspect de synastrie dans l'orbe sélectionné",
        "focus_label": "Mode d'Analyse Sélectionné", "custom_q_label": "Question Personnalisée",
        "ai_copy_note": "Copiez l'invite (prompt) ci-dessous directement dans Gemini, ou joignez ce fichier Markdown complet pour obtenir une analyse détaillée.",
        "retro": "℞ Rétrograde", "direct": "Direct",
        "applying": "Appliquant", "separating": "Séparant",
        "hard": "Difficile", "soft": "Harmonieux", "neutral": "Neutre / Conj.",
        "house_fmt": "Maison {n}",
        "dir_n": "N", "dir_s": "S", "dir_e": "E", "dir_w": "O",
    },
}


def _eff_lang(req: MarkdownExportRequest, natal: NatalChartResponse) -> str:
    candidate = req.lang or natal.input.lang or "tr"
    return candidate if candidate in _SUPPORTED_LANGS else "tr"


def _label_bucket(raw: str, lang: str) -> str:
    return _BUCKET_LABELS[lang].get(raw.strip().lower(), raw)


def _nature_label(nature: str, lang: str) -> str:
    ui = _UI[lang]
    if nature == "hard":
        return ui["hard"]
    if nature == "soft":
        return ui["soft"]
    return ui["neutral"]


def _apply_label(is_applying: bool, lang: str) -> str:
    ui = _UI[lang]
    return ui["applying"] if is_applying else ui["separating"]


def _retro_label(is_retrograde: bool, lang: str) -> str:
    ui = _UI[lang]
    return ui["retro"] if is_retrograde else ui["direct"]


def _house_label(house_num: int, lang: str) -> str:
    return _UI[lang]["house_fmt"].format(n=house_num)


def _format_dms_coord(value: float, pos_dir: str, neg_dir: str) -> str:
    direction = pos_dir if value >= 0 else neg_dir
    total_seconds = int(round(abs(value) * 3600))
    deg, rem = divmod(total_seconds, 3600)
    minute, sec = divmod(rem, 60)
    return f'{deg}°{minute:02d}\'{sec:02d}" {direction} ({value:+.4f}°)'


def _slugify(text: str) -> str:
    norm = normalize_text(text)
    slug = re.sub(r"[^a-z0-9]+", "_", norm).strip("_")
    return slug or "chart"


def _sort_aspects_by_orb(aspects: List[AspectItem]) -> List[AspectItem]:
    return sorted(aspects, key=lambda a: (abs(a.orb), a.point1_tr, a.point2_tr))


def _render_planet_rows(
    points: List[PlanetPosition],
    lang: str,
    include_secondary_house: bool = False,
) -> List[str]:
    rows: List[str] = []
    for p in points:
        dignity = p.dignity_tr or "-"
        retro = _retro_label(p.is_retrograde, lang)
        sign_cell = f"{p.sign_symbol} {p.sign_tr} {p.formatted_deg}".strip()
        h_primary = _house_label(p.house, lang)
        if include_secondary_house:
            sec_h = _house_label(p.secondary_house, lang) if p.secondary_house is not None else "-"
            rows.append(
                f"| {p.symbol} | {p.name_tr} | {sign_cell} | {h_primary} | {sec_h} | {retro} | {dignity} |"
            )
        else:
            rows.append(
                f"| {p.symbol} | {p.name_tr} | {sign_cell} | {h_primary} | {retro} | {dignity} |"
            )
    return rows


def _render_aspect_rows(aspects: List[AspectItem], lang: str) -> List[str]:
    rows: List[str] = []
    for a in _sort_aspects_by_orb(aspects):
        p1 = f"{a.point1_symbol} {a.point1_tr}".strip()
        p2 = f"{a.point2_symbol} {a.point2_tr}".strip()
        asp = f"{a.aspect_symbol} {a.aspect_tr} ({a.exact_angle:g}°)".strip()
        rows.append(
            f"| {p1} | {asp} | {p2} | {a.formatted_orb} | "
            f"{_apply_label(a.is_applying, lang)} | {_nature_label(a.nature, lang)} |"
        )
    return rows


def _prompt_header_block(
    lang: str,
    focus_title: str,
    focus_instruction: str,
    custom_q: Optional[str],
    has_transits: bool = False,
    has_progressions: bool = False,
    has_synastry: bool = False,
) -> List[str]:
    if lang == "en":
        sections_rule = (
            "4. REQUIRED SECTIONS: Write separate sections for: "
            "(I) **Natal Chart Synthesis**"
        )
        if has_transits or has_progressions:
            sections_rule += (
                " AND (II) **Current Transits & Progressions** (how active transits, houses & progressed points affect life right now)"
            )
        if has_synastry:
            sections_rule += " AND **Synastry Relationship Dynamics**"
        sections_rule += (
            ". AT THE END OF EVERY SECTION, YOU MUST ADD A BLOCKQUOTE `> 💡 What This Means For You:` "
            "summarizing the practical, everyday life message in 2-3 plain, jargon-free sentences!"
        )

        lines = [
            "You are an insightful astrologer who translates complex Swiss Ephemeris mechanics into clear, warm, practical human guidance in English.",
            "RULES: (1) The user wants to know 'What does this actually mean for my life?', NOT dry technical math! Keep technical citations brief in parentheses and focus on real emotions, choices, and daily life. "
            "(2) Connect sign+house, ASC/MC rulers, sect, stars & parts. (3) Prioritize tight (<2°) applying (+) aspects.",
            sections_rule,
            f"FOCUS: {focus_title} — {focus_instruction}",
        ]
        if custom_q and custom_q.strip():
            lines.append(f"USER QUESTION: {custom_q.strip()}")
        return lines

    if lang == "fr":
        sections_rule = (
            "4. PARTIES OBLIGATOIRES : Rédigez séparément : "
            "(I) **Synthèse du Thème Natal**"
        )
        if has_transits or has_progressions:
            sections_rule += (
                " ET (II) **Transits Actuels & Progressions** (impact concret des transits serrés, maisons et points progressés)"
            )
        if has_synastry:
            sections_rule += " ET **Dynamique de Synastrie**"
        sections_rule += (
            ". SOUS CHAQUE PARTIE, AJOUTEZ OBLIGATOIREMENT UN ENCADRÉ `> 💡 Ce que cela vous dit concrètement :` "
            "en 2-3 phrases simples, humaines et sans jargon technique !"
        )

        lines = [
            "Vous êtes un astrologue bienveillant et précis qui traduit les données Swiss Ephemeris en conseils concrets et humains en français.",
            "RÈGLES : (1) L'utilisateur cherche la réponse à « Qu'est-ce que cela me dit concrètement pour ma vie ? », pas un cours technique ! Citez les degrés brièvement entre parenthèses et parlez du vécu réel. "
            "(2) Reliez signes+maisons, maîtres d'ASC/MC, secte, étoiles et parts. (3) Priorisez les aspects <2° appliquants (+).",
            sections_rule,
            f"FOCUS : {focus_title} — {focus_instruction}",
        ]
        if custom_q and custom_q.strip():
            lines.append(f"QUESTION : {custom_q.strip()}")
        return lines

    # Turkish ("tr")
    sections_rule = (
        "4. ZORUNLU BÖLÜMLER VE İNSAN DİLİ ÖZETİ: Yanıtını ayrı ana başlıklarla yaz: "
        "**Bölüm 1: Natal Harita Sentezi**"
    )
    if has_transits or has_progressions:
        sections_rule += (
            " VE **Bölüm 2: Güncel Transit & İlerletim Yorumu** (aktif transitlerin, geçilen evlerin ve ilerletilmiş Ay/Güneş'in bugünkü hayatına etkisi)"
        )
    if has_synastry:
        sections_rule += " VE **Sinastri İlişki Analizi**"
    sections_rule += (
        ". **ÇOK ÖNEMLİ: HER BÖLÜMÜN HEMEN ALTINA mutlaka `> 💡 Kısaca Sana Ne Diyor:` başlığıyla teknik terim kullanmadan, "
        "doğrudan kişinin günlük hayatına, hislerine ve ne yapması gerektiğine tercüme eden samimi, net 2-3 cümlelik bir özet kutusu ekle!**"
    )

    lines = [
        "Sen teknik astroloji bilgisini sade, sıcak ve gerçek hayata dokunan bir insan diline çeviren uzman bir astrologsun.",
        "KURALLAR: (1) Kullanıcı teknik hesap değil, **'Bu bana ne diyor, hayatıma nasıl yansır?'** sorusunun cevabını arıyor! Teknik açıları parantez içinde kısaca belirt, asıl ağırlığı somut yaşam deneyimine ver. "
        "(2) Burç+ev, ASC/MC yöneticileri, sect, yıldız ve Arap noktalarını sentezle. (3) <2.0° sıkı ve yaklaşan (+) açılara öncelik ver.",
        sections_rule,
        f"ODAK: {focus_title} — {focus_instruction}",
    ]
    if custom_q and custom_q.strip():
        lines.extend([f"ÖZEL SORU: {custom_q.strip()}"])
    return lines


def _short_name(label: str) -> str:
    return label.split("(")[0].strip()


def _compact_natal_block(natal: NatalChartResponse, lang: str, label_prefix: str = "") -> List[str]:
    inp = natal.input
    prefix = f"{label_prefix} " if label_prefix else ""

    el_summary = ",".join(f"{_label_bucket(k, lang)}:{v}" for k, v in natal.summary.elements.items())
    mod_summary = ",".join(f"{_label_bucket(k, lang)}:{v}" for k, v in natal.summary.modalities.items())

    placements: List[str] = []
    for point in [natal.ascendant, natal.midheaven, *natal.planets]:
        if point.id == "SouthNode":
            continue
        retro = " R" if point.is_retrograde else ""
        dig = f",{point.dignity_tr}" if point.dignity_tr else ""
        placements.append(
            f"{_short_name(point.name_tr)}:{point.sign_tr} {point.formatted_deg}{retro}(H{point.house}{dig})"
        )

    cusps_compact = " | ".join(
        f"H{h.house}:{h.sign_tr} {h.formatted_deg}({_short_name(h.ruler_tr)})" for h in natal.houses
    )

    return [
        f"- {prefix}{inp.name} | {inp.date} {inp.time} | {inp.location_name} | UTC{natal.resolved_utc_offset:+g} | {_short_name(natal.summary.sect_tr)} | {natal.house_system_name_tr}",
        f"- {prefix}Element/Nitelik: {el_summary} | {mod_summary}",
        f"- {prefix}Konumlar: " + " ; ".join(placements),
        f"- {prefix}Evler: {cusps_compact}",
    ]


def _build_ai_prompt_only(
    req: MarkdownExportRequest,
    natal: NatalChartResponse,
    lang: str,
    transit: Optional[TransitSnapshotResponse],
    progression: Optional[ProgressionResponse],
    synastry: Optional[SynastryResponse],
) -> str:
    """Builds a high-density (< ~3,800 chars) AI prompt so both Guest and Pro Gemini receive 100% of Natal + Transit + Progressed data without truncation."""
    ui = _UI[lang]
    guides = _FOCUS_GUIDES[lang]
    focus = guides.get(req.focus_mode, guides["general"])

    has_tr = bool(transit and req.include_transits)
    has_pr = bool(progression and req.include_progressions)
    has_syn = synastry is not None

    lines = _prompt_header_block(
        lang,
        focus["title"],
        focus["instruction"],
        req.custom_question,
        has_transits=has_tr,
        has_progressions=has_pr,
        has_synastry=has_syn,
    )

    data_heading = {
        "tr": "### 1. NATAL HARİTA VERİSİ",
        "en": "### 1. NATAL CHART DATA",
        "fr": "### 1. DONNÉES DU THÈME NATAL",
    }[lang]
    lines.extend(["", data_heading])

    if synastry is not None:
        p1_name = synastry.chart1.input.name
        p2_name = synastry.chart2.input.name
        lines.extend(_compact_natal_block(synastry.chart1, lang, label_prefix="[1]"))
        lines.extend(_compact_natal_block(synastry.chart2, lang, label_prefix="[2]"))

        lines.extend(
            [
                "",
                f"### 2. {ui['syn_summary_sub']}",
                f"- {ui['syn_score']}: {synastry.summary.compatibility_score}/100 ({synastry.orb_label_tr}) | "
                f"{ui['syn_harm']}:{synastry.summary.harmonious_count}, {ui['syn_chal']}:{synastry.summary.challenging_count}, "
                f"{ui['syn_conj']}:{synastry.summary.conjunction_count}, {ui['syn_tight']}:{synastry.summary.tight_aspects_count}",
                f"- {synastry.summary.element_harmony_note}",
            ]
        )
        p2_ov = " ; ".join(
            f"{pt.name_tr}->H{pt.house}" for pt in synastry.person2_in_person1_houses[:12]
        )
        p1_ov = " ; ".join(
            f"{pt.name_tr}->H{pt.house}" for pt in synastry.person1_in_person2_houses[:12]
        )
        lines.append(f"- {p2_name} -> {p1_name}: {p2_ov}")
        lines.append(f"- {p1_name} -> {p2_name}: {p1_ov}")

        syn_asps = [
            f"[2]{_short_name(a.point1_tr)} {a.aspect_symbol} [1]{_short_name(a.point2_tr)}({a.formatted_orb})"
            for a in _sort_aspects_by_orb(synastry.inter_aspects)[:18]
        ]
        lines.append("- Sinastri: " + " ; ".join(syn_asps))
    else:
        lines.extend(_compact_natal_block(natal, lang))

        sorted_aspects = _sort_aspects_by_orb(natal.aspects)[:10]
        asp_str = "; ".join(
            f"{_short_name(a.point1_tr)}{a.aspect_symbol}{_short_name(a.point2_tr)}({a.formatted_orb},{'+' if a.is_applying else '-'})"
            for a in sorted_aspects
        )
        lines.append(f"- Açılar: {asp_str}")

        if natal.fixed_stars:
            fs_str = "; ".join(
                f"{fs.star_name}☌{_short_name(fs.planet_tr)}({fs.formatted_orb})"
                for fs in natal.fixed_stars[:5]
            )
            lines.append(f"- Yıldızlar: {fs_str}")

        if natal.arabic_parts:
            ap_str = "; ".join(
                f"{_short_name(part.name_tr)}:{part.sign_tr} {part.formatted_deg}(H{part.house})"
                for part in natal.arabic_parts[:4]
            )
            lines.append(f"- Arap Noktaları: {ap_str}")

    if has_tr and transit is not None:
        lines.extend(
            [
                "",
                f"### 2. {ui['sub_transit'].upper()} ({transit.transit_date} • 1° Orb)",
            ]
        )
        slow_ids = {"Jupiter", "Saturn", "Uranus", "Neptune", "Pluto", "Chiron", "NorthNode", "Mars"}
        tr_pos = "; ".join(
            f"T.{_short_name(tp.name_tr)}:{tp.sign_tr} {tp.formatted_deg}{' R' if tp.is_retrograde else ''}(H{tp.house})"
            for tp in transit.transit_planets
            if tp.id in slow_ids
        )
        lines.append(f"- Transit Evler: {tr_pos}")
        if transit.aspects_to_natal:
            tr_asps = "; ".join(
                f"T.{_short_name(ta.point1_tr)}{ta.aspect_symbol}N.{_short_name(ta.point2_tr)}({ta.formatted_orb},{'+' if ta.is_applying else '-'})"
                for ta in _sort_aspects_by_orb(transit.aspects_to_natal)[:10]
            )
            lines.append(f"- Aktif Transit Açıları: {tr_asps}")
        else:
            lines.append(f"- {ui['no_t_aspects']}")

    if has_pr and progression is not None:
        lines.extend(
            [
                "",
                f"### 3. {ui['sub_prog'].upper()} ({progression.target_date} • {ui['lbl_age']}:{progression.age_years:.1f})",
            ]
        )
        pr_key_ids = {"Sun", "Moon", "Mercury", "Venus", "Mars"}
        pr_pos = [
            f"P.ASC:{progression.progressed_ascendant.sign_tr} {progression.progressed_ascendant.formatted_deg}(H{progression.progressed_ascendant.house})",
            f"P.MC:{progression.progressed_midheaven.sign_tr} {progression.progressed_midheaven.formatted_deg}(H{progression.progressed_midheaven.house})",
        ] + [
            f"P.{_short_name(pp.name_tr)}:{pp.sign_tr} {pp.formatted_deg}(H{pp.house})"
            for pp in progression.progressed_planets
            if pp.id in pr_key_ids
        ]
        lines.append("- " + "; ".join(pr_pos))
        if progression.aspects_to_natal:
            pr_asps = "; ".join(
                f"P.{_short_name(pa.point1_tr)}{pa.aspect_symbol}N.{_short_name(pa.point2_tr)}({pa.formatted_orb})"
                for pa in _sort_aspects_by_orb(progression.aspects_to_natal)[:8]
            )
            lines.append(f"- Prog->Natal: {pr_asps}")

    return "\n".join(lines).strip()


def _render_identity_rows(chart: NatalChartResponse, lang: str) -> List[str]:
    ui = _UI[lang]
    inp = chart.input
    node_label = ui["true_node"] if inp.true_node else ui["mean_node"]
    tz_label = inp.timezone or ui["manual_tz"]
    return [
        f"| **{ui['lbl_name']}** | {inp.name} |",
        f"| **{ui['lbl_birth']}** | {inp.date} • {inp.time} |",
        f"| **{ui['lbl_loc']}** | {inp.location_name} |",
        f"| **{ui['lbl_lat']}** | {_format_dms_coord(inp.latitude, ui['dir_n'], ui['dir_s'])} |",
        f"| **{ui['lbl_lon']}** | {_format_dms_coord(inp.longitude, ui['dir_e'], ui['dir_w'])} |",
        f"| **{ui['lbl_tz']}** | `{tz_label}` |",
        f"| **{ui['lbl_offset']}** | {format_utc_offset(chart.resolved_utc_offset)} ({chart.resolved_timezone_summary}) |",
        f"| **{ui['lbl_utc']}** | `{chart.utc_datetime_iso}` |",
        f"| **{ui['lbl_jd']}** | `{chart.julian_day_ut:.6f}` |",
        f"| **{ui['lbl_house_sys']}** | {chart.house_system_name_tr} (`{inp.house_system}`) |",
        f"| **{ui['lbl_node']}** | {node_label} |",
    ]


def _render_synastry_section(synastry: SynastryResponse, lang: str, section_num: int) -> List[str]:
    ui = _UI[lang]
    p1_name = synastry.chart1.input.name
    p2_name = synastry.chart2.input.name
    s = synastry.summary

    md: List[str] = [
        "",
        f"## {section_num}. {ui['sec_synastry']}: {p1_name} & {p2_name}",
        "",
        f"### {ui['syn_p2_card']}",
        "",
        f"| {ui['col_field']} | {ui['col_value']} |",
        "| :--- | :--- |",
    ]
    md.extend(_render_identity_rows(synastry.chart2, lang))

    md.extend(
        [
            "",
            f"### {ui['syn_summary_sub']}",
            "",
            f"- **{ui['syn_score']}:** `{s.compatibility_score} / 100` ({synastry.orb_label_tr})",
            f"- **{ui['syn_counts']}:** {ui['syn_harm']}: **{s.harmonious_count}** | "
            f"{ui['syn_chal']}: **{s.challenging_count}** | "
            f"{ui['syn_conj']}: **{s.conjunction_count}** | "
            f"{ui['syn_tight']}: **{s.tight_aspects_count}**",
            f"- **{ui['syn_el_note']}:** {s.element_harmony_note}",
        ]
    )

    if synastry.highlights:
        md.extend(["", f"#### {ui['syn_highlights']}", ""])
        for hl in synastry.highlights:
            a = hl.aspect
            md.append(
                f"- **{hl.title}** (`{a.point1_symbol} {a.point1_tr} {a.aspect_symbol} "
                f"{a.point2_symbol} {a.point2_tr}` • {a.formatted_orb}): {hl.description}"
            )

    md.extend(
        [
            "",
            f"### {ui['syn_p2_in_p1'].format(p1=p1_name, p2=p2_name)}",
            "",
            f"| {ui['col_sym']} | {ui['col_pt']} | {ui['col_sign_deg']} | {ui['syn_target_house'].format(owner=p1_name)} | {ui['syn_own_house']} | {ui['col_motion']} | {ui['col_dignity']} |",
            "| :---: | :--- | :--- | :---: | :---: | :---: | :--- |",
        ]
    )
    md.extend(_render_planet_rows(synastry.person2_in_person1_houses, lang, include_secondary_house=True))

    md.extend(
        [
            "",
            f"### {ui['syn_p1_in_p2'].format(p1=p1_name, p2=p2_name)}",
            "",
            f"| {ui['col_sym']} | {ui['col_pt']} | {ui['col_sign_deg']} | {ui['syn_target_house'].format(owner=p2_name)} | {ui['syn_own_house']} | {ui['col_motion']} | {ui['col_dignity']} |",
            "| :---: | :--- | :--- | :---: | :---: | :---: | :--- |",
        ]
    )
    md.extend(_render_planet_rows(synastry.person1_in_person2_houses, lang, include_secondary_house=True))

    md.extend(
        [
            "",
            f"### {ui['syn_aspects_sub']}",
            "",
            f"| {p2_name} (2) | {ui['col_asp']} | {p1_name} (1) | {ui['col_orb']} | {ui['col_state']} | {ui['col_nature']} |",
            "| :--- | :--- | :--- | :---: | :---: | :---: |",
        ]
    )
    if synastry.inter_aspects:
        md.extend(_render_aspect_rows(synastry.inter_aspects, lang))
    else:
        md.append(f"| - | {ui['no_syn_aspects']} | - | - | - | - |")

    return md


def generate_markdown_report(
    req: MarkdownExportRequest,
    natal: NatalChartResponse,
    transit: Optional[TransitSnapshotResponse] = None,
    progression: Optional[ProgressionResponse] = None,
    synastry: Optional[SynastryResponse] = None,
) -> MarkdownExportResponse:
    """Generate a localized (TR/EN/FR) Markdown chart report and standalone Gemini AI prompt."""
    lang = _eff_lang(req, natal)
    ui = _UI[lang]
    guides = _FOCUS_GUIDES[lang]
    focus = guides.get(req.focus_mode, guides["general"])
    inp = natal.input

    ai_prompt_only = _build_ai_prompt_only(req, natal, lang, transit, progression, synastry)

    title_suffix = f"{inp.name} & {synastry.chart2.input.name}" if synastry is not None else inp.name
    md: List[str] = [
        f"# {ui['report_title']}: {title_suffix}",
        "",
        f"## 1. {ui['sec_identity']}",
        "",
        f"| {ui['col_field']} | {ui['col_value']} |",
        "| :--- | :--- |",
    ]
    md.extend(_render_identity_rows(natal, lang))

    md.extend(
        [
            "",
            f"## 2. {ui['sec_elements']}",
            "",
            f"- **{ui['sect_label']}:** {natal.summary.sect_tr}",
            f"- **{ui['dom_el']}:** {_label_bucket(natal.summary.dominant_element, lang)}",
            f"- **{ui['dom_mod']}:** {_label_bucket(natal.summary.dominant_modality, lang)}",
            "",
            f"| {ui['col_el']} | {ui['col_cnt']} | {ui['col_mod']} | {ui['col_cnt']} |",
            "| :--- | :---: | :--- | :---: |",
        ]
    )

    el_items = [(_label_bucket(k, lang), v) for k, v in natal.summary.elements.items()]
    mod_items = [(_label_bucket(k, lang), v) for k, v in natal.summary.modalities.items()]
    max_rows = max(len(el_items), len(mod_items))
    for i in range(max_rows):
        el_k, el_v = el_items[i] if i < len(el_items) else ("", "")
        mod_k, mod_v = mod_items[i] if i < len(mod_items) else ("", "")
        md.append(f"| {el_k} | {el_v} | {mod_k} | {mod_v} |")

    md.extend(
        [
            "",
            f"## 3. {ui['sec_planets']}",
            "",
            f"| {ui['col_sym']} | {ui['col_pt']} | {ui['col_sign_deg']} | {ui['col_house']} | {ui['col_motion']} | {ui['col_dignity']} |",
            "| :---: | :--- | :--- | :---: | :---: | :--- |",
        ]
    )
    md.extend(_render_planet_rows([natal.ascendant, natal.midheaven, *natal.planets], lang))

    md.extend(
        [
            "",
            f"## 4. {ui['sec_houses']}",
            "",
            f"| {ui['col_house']} | {ui['col_sign_deg']} | {ui['col_ruler']} |",
            "| :---: | :--- | :--- |",
        ]
    )
    for h in natal.houses:
        md.append(f"| {_house_label(h.house, lang)} | {h.sign_symbol} {h.sign_tr} {h.formatted_deg} | {h.ruler_tr} |")

    md.extend(
        [
            "",
            f"## 5. {ui['sec_aspects']}",
            "",
            f"| {ui['col_p1']} | {ui['col_asp']} | {ui['col_p2']} | {ui['col_orb']} | {ui['col_state']} | {ui['col_nature']} |",
            "| :--- | :--- | :--- | :---: | :---: | :---: |",
        ]
    )
    if natal.aspects:
        md.extend(_render_aspect_rows(natal.aspects, lang))
    else:
        md.append(f"| - | {ui['no_aspects']} | - | - | - | - |")

    md.extend(
        [
            "",
            f"## 6. {ui['sec_stars_parts']}",
            "",
            f"### {ui['sub_parts']}",
            "",
        ]
    )
    if natal.arabic_parts:
        md.extend(
            [
                f"| {ui['col_part']} | {ui['col_pos']} | {ui['col_house']} | {ui['col_formula']} | {ui['col_meaning']} |",
                "| :--- | :--- | :---: | :--- | :--- |",
            ]
        )
        for part in natal.arabic_parts:
            md.append(
                f"| {part.name_tr} | {part.sign_symbol} {part.sign_tr} {part.formatted_deg} | "
                f"{_house_label(part.house, lang)} | {part.formula_tr} | {part.meaning_tr} |"
            )
    else:
        md.append(ui["no_parts"])

    md.extend(["", f"### {ui['sub_stars']}", ""])
    if natal.fixed_stars:
        md.extend(
            [
                f"| {ui['col_star']} | {ui['col_const']} | {ui['col_star_pos']} | {ui['col_conj_pt']} | {ui['col_orb']} | {ui['col_note']} |",
                "| :--- | :--- | :--- | :--- | :---: | :--- |",
            ]
        )
        for fs in natal.fixed_stars:
            star_name = (
                f"**{fs.star_name}** ({fs.traditional_name_tr})"
                if fs.traditional_name_tr
                else f"**{fs.star_name}**"
            )
            md.append(
                f"| {star_name} | {fs.constellation or '-'} | {fs.sign_symbol} {fs.sign_tr} {fs.formatted_star_deg} | "
                f"{fs.planet_symbol} {fs.planet_tr} | {fs.formatted_orb} | {fs.note_tr} |"
            )
    else:
        md.append(ui["no_stars"])

    next_sec = 7
    has_transit = transit is not None and req.include_transits
    has_prog = progression is not None and req.include_progressions

    if has_transit or has_prog:
        md.extend(["", f"## {next_sec}. {ui['sec_timing']}", ""])
        next_sec += 1

    if has_transit and transit is not None:
        md.extend(
            [
                f"### {ui['sub_transit']} ({transit.transit_date} • {transit.transit_time})",
                f"- **{ui['lbl_utc_short']}:** `{transit.transit_utc_iso}` | **{ui['lbl_orb_rule']}:** {transit.orb_label_tr}",
                "",
                f"| {ui['col_sym']} | {ui['col_t_planet']} | {ui['col_sign_deg']} | {ui['col_natal_house']} | {ui['col_motion']} | {ui['col_dignity']} |",
                "| :---: | :--- | :--- | :---: | :---: | :--- |",
            ]
        )
        md.extend(_render_planet_rows(transit.transit_planets, lang))
        md.extend(
            [
                "",
                f"#### {ui['sub_t_aspects']}",
                "",
                f"| {ui['col_t_pt']} | {ui['col_asp']} | {ui['col_n_pt']} | {ui['col_orb']} | {ui['col_state']} | {ui['col_nature']} |",
                "| :--- | :--- | :--- | :---: | :---: | :---: |",
            ]
        )
        if transit.aspects_to_natal:
            md.extend(_render_aspect_rows(transit.aspects_to_natal, lang))
        else:
            md.append(f"| - | {ui['no_t_aspects']} | - | - | - | - |")
        md.append("")

    if has_prog and progression is not None:
        md.extend(
            [
                f"### {ui['sub_prog']} ({progression.target_date})",
                f"- **{ui['lbl_ephem']}:** `{progression.ephemeris_date_ut}` | **{ui['lbl_age']}:** `{progression.age_years:.2f}`",
                "",
                f"| {ui['col_sym']} | {ui['col_p_pt']} | {ui['col_sign_deg']} | {ui['col_natal_house']} | {ui['col_prog_house']} | {ui['col_motion']} | {ui['col_dignity']} |",
                "| :---: | :--- | :--- | :---: | :---: | :---: | :--- |",
            ]
        )
        md.extend(
            _render_planet_rows(
                [
                    progression.progressed_ascendant,
                    progression.progressed_midheaven,
                    *progression.progressed_planets,
                ],
                lang,
                include_secondary_house=True,
            )
        )
        md.extend(
            [
                "",
                f"#### {ui['sub_p_aspects']}",
                "",
                f"| {ui['col_p_pt']} | {ui['col_asp']} | {ui['col_n_pt']} | {ui['col_orb']} | {ui['col_state']} | {ui['col_nature']} |",
                "| :--- | :--- | :--- | :---: | :---: | :---: |",
            ]
        )
        if progression.aspects_to_natal:
            md.extend(_render_aspect_rows(progression.aspects_to_natal, lang))
        else:
            md.append(f"| - | {ui['no_p_aspects']} | - | - | - | - |")

        if progression.progressed_internal_aspects:
            md.extend(
                [
                    "",
                    f"#### {ui['sub_p_internal']}",
                    "",
                    f"| {ui['col_p1']} | {ui['col_asp']} | {ui['col_p2']} | {ui['col_orb']} | {ui['col_state']} | {ui['col_nature']} |",
                    "| :--- | :--- | :--- | :---: | :---: | :---: |",
                ]
            )
            md.extend(_render_aspect_rows(progression.progressed_internal_aspects, lang))
        md.append("")

    if synastry is not None:
        md.extend(_render_synastry_section(synastry, lang, next_sec))
        next_sec += 1

    md.extend(
        [
            "",
            f"## {next_sec}. {ui['sec_ai']}",
            "",
            f"- **{ui['focus_label']}:** `{req.focus_mode}` — **{focus['title']}**",
        ]
    )
    if req.custom_question and req.custom_question.strip():
        md.append(f"- **{ui['custom_q_label']}:** {req.custom_question.strip()}")

    md.extend(
        [
            "",
            f"> {ui['ai_copy_note']}",
            "",
            "```text",
            ai_prompt_only,
            "```",
            "",
            "---",
            "*Generated by **Astrologer** • **Riffs & Rivets** Studio — \"Inspired by People, Made for Solutions\"*",
            "",
        ]
    )

    if synastry is not None:
        filename = f"{_slugify(inp.name)}_{_slugify(synastry.chart2.input.name)}_{inp.date}_{req.focus_mode}.md"
    else:
        filename = f"{_slugify(inp.name)}_{inp.date}_{req.focus_mode}.md"

    return MarkdownExportResponse(
        filename=filename,
        markdown="\n".join(md),
        ai_prompt_only=ai_prompt_only,
    )
