"""Offline city atlas search and historical IANA timezone resolution (TR / EN / FR).

Parses Astrolog 8.00's `data/atlas.as` (33,702 cities worldwide) and converts
Astrolog's longitude convention (West=positive, East=negative) to standard
East-positive degrees required by `schemas.py` and Swiss Ephemeris.
"""

from __future__ import annotations

import re
import threading
import unicodedata
from dataclasses import dataclass
from datetime import datetime
from functools import lru_cache
from math import atan2, cos, radians, sin, sqrt
from pathlib import Path
from typing import Dict, FrozenSet, List, Optional, Tuple
from zoneinfo import ZoneInfo

from backend.paths import BUNDLE_DIR
from backend.schemas import CityMatch, TimezoneResolutionResponse

ATLAS_PATH = BUNDLE_DIR / "data" / "atlas.as"

_SUPPORTED_LANGS = ("tr", "en", "fr")

_TR_CHAR_MAP = str.maketrans(
    {
        "İ": "i",
        "I": "i",
        "ı": "i",
        "Ş": "s",
        "ş": "s",
        "Ğ": "g",
        "ğ": "g",
        "Ü": "u",
        "ü": "u",
        "Ö": "o",
        "ö": "o",
        "Ç": "c",
        "ç": "c",
    }
)

_PUNCT_RE = re.compile(r"[-'’`.,/()]+")
_WHITESPACE_RE = re.compile(r"\s+")
_ST_TOKEN_RE = re.compile(r"\bst\b")

_MONTHS_SHORT: Dict[str, Dict[int, str]] = {
    "tr": {
        1: "Oca", 2: "Şub", 3: "Mar", 4: "Nis", 5: "May", 6: "Haz",
        7: "Tem", 8: "Ağu", 9: "Eyl", 10: "Eki", 11: "Kas", 12: "Ara",
    },
    "en": {
        1: "Jan", 2: "Feb", 3: "Mar", 4: "Apr", 5: "May", 6: "Jun",
        7: "Jul", 8: "Aug", 9: "Sep", 10: "Oct", 11: "Nov", 12: "Dec",
    },
    "fr": {
        1: "janv.", 2: "févr.", 3: "mars", 4: "avr.", 5: "mai", 6: "juin",
        7: "juil.", 8: "août", 9: "sept.", 10: "oct.", 11: "nov.", 12: "déc.",
    },
}

COUNTRY_NAMES_TR: Dict[str, str] = {
    "AD": "Andorra", "AE": "Birleşik Arap Emirlikleri", "AF": "Afganistan",
    "AG": "Antigua ve Barbuda", "AI": "Anguilla", "AL": "Arnavutluk",
    "AM": "Ermenistan", "AO": "Angola", "AR": "Arjantin", "AS": "Amerikan Samoası",
    "AT": "Avusturya", "AU": "Avustralya", "AW": "Aruba", "AX": "Åland Adaları",
    "AZ": "Azerbaycan", "BA": "Bosna-Hersek", "BB": "Barbados", "BD": "Bangladeş",
    "BE": "Belçika", "BF": "Burkina Faso", "BG": "Bulgaristan", "BH": "Bahreyn",
    "BI": "Burundi", "BJ": "Benin", "BL": "Saint Barthélemy", "BM": "Bermuda",
    "BN": "Brunei", "BO": "Bolivya", "BQ": "Karayip Hollandası", "BR": "Brezilya",
    "BS": "Bahamalar", "BT": "Butan", "BW": "Botsvana", "BY": "Belarus",
    "BZ": "Belize", "CC": "Cocos Adaları", "CD": "Kongo Demokratik Cumhuriyeti",
    "CF": "Orta Afrika Cumhuriyeti", "CG": "Kongo Cumhuriyeti", "CH": "İsviçre",
    "CI": "Fildişi Sahili", "CK": "Cook Adaları", "CL": "Şili", "CM": "Kamerun",
    "CN": "Çin", "CO": "Kolombiya", "CR": "Kosta Rika", "CU": "Küba",
    "CV": "Yeşil Burun Adaları", "CW": "Curaçao", "CX": "Christmas Adası",
    "CY": "Kıbrıs", "CZ": "Çekya", "DE": "Almanya", "DJ": "Cibuti",
    "DK": "Danimarka", "DM": "Dominika", "DO": "Dominik Cumhuriyeti",
    "DZ": "Cezayir", "EC": "Ekvador", "EE": "Estonya", "EG": "Mısır",
    "EH": "Batı Sahra", "ER": "Eritre", "ES": "İspanya", "ET": "Etiyopya",
    "FI": "Finlandiya", "FJ": "Fiji", "FK": "Falkland Adaları", "FM": "Mikronezya",
    "FO": "Faroe Adaları", "FR": "Fransa", "GA": "Gabon", "GB": "Birleşik Krallık",
    "GD": "Grenada", "GE": "Gürcistan", "GF": "Fransız Guyanası", "GG": "Guernsey",
    "GH": "Gana", "GI": "Cebelitarık", "GL": "Grönland", "GM": "Gambiya",
    "GN": "Gine", "GP": "Guadeloupe", "GQ": "Ekvator Ginesi", "GR": "Yunanistan",
    "GS": "Güney Georgia ve Güney Sandwich Adaları", "GT": "Guatemala", "GU": "Guam",
    "GW": "Gine-Bissau", "GY": "Guyana", "HK": "Hong Kong", "HN": "Honduras",
    "HR": "Hırvatistan", "HT": "Haiti", "HU": "Macaristan", "ID": "Endonezya",
    "IE": "İrlanda", "IL": "İsrail", "IM": "Man Adası", "IN": "Hindistan",
    "IQ": "Irak", "IR": "İran", "IS": "İzlanda", "IT": "İtalya", "JE": "Jersey",
    "JM": "Jamaika", "JO": "Ürdün", "JP": "Japonya", "KE": "Kenya",
    "KG": "Kırgızistan", "KH": "Kamboçya", "KI": "Kiribati", "KM": "Komorlar",
    "KN": "Saint Kitts ve Nevis", "KP": "Kuzey Kore", "KR": "Güney Kore",
    "KW": "Kuveyt", "KY": "Cayman Adaları", "KZ": "Kazakistan", "LA": "Laos",
    "LB": "Lübnan", "LC": "Saint Lucia", "LI": "Lihtenştayn", "LK": "Sri Lanka",
    "LR": "Liberya", "LS": "Lesotho", "LT": "Litvanya", "LU": "Lüksemburg",
    "LV": "Letonya", "LY": "Libya", "MA": "Fas", "MC": "Monako", "MD": "Moldova",
    "ME": "Karadağ", "MF": "Saint Martin", "MG": "Madagaskar",
    "MH": "Marshall Adaları", "MK": "Kuzey Makedonya", "ML": "Mali",
    "MM": "Myanmar", "MN": "Moğolistan", "MO": "Makao",
    "MP": "Kuzey Mariana Adaları", "MQ": "Martinik", "MR": "Moritanya",
    "MS": "Montserrat", "MT": "Malta", "MU": "Mauritius", "MV": "Maldivler",
    "MW": "Malavi", "MX": "Meksika", "MY": "Malezya", "MZ": "Mozambik",
    "NA": "Namibya", "NC": "Yeni Kaledonya", "NE": "Nijer", "NF": "Norfolk Adası",
    "NG": "Nijerya", "NI": "Nikaragua", "NL": "Hollanda", "NO": "Norveç",
    "NP": "Nepal", "NR": "Nauru", "NU": "Niue", "NZ": "Yeni Zelanda",
    "OM": "Umman", "PA": "Panama", "PE": "Peru", "PF": "Fransız Polinezyası",
    "PG": "Papua Yeni Gine", "PH": "Filipinler", "PK": "Pakistan", "PL": "Polonya",
    "PM": "Saint Pierre ve Miquelon", "PN": "Pitcairn Adaları", "PR": "Porto Riko",
    "PS": "Filistin", "PT": "Portekiz", "PW": "Palau", "PY": "Paraguay",
    "QA": "Katar", "RE": "Réunion", "RO": "Romanya", "RS": "Sırbistan",
    "RU": "Rusya", "RW": "Ruanda", "SA": "Suudi Arabistan", "SB": "Solomon Adaları",
    "SC": "Seyşeller", "SD": "Sudan", "SE": "İsveç", "SG": "Singapur",
    "SH": "Saint Helena", "SI": "Slovenya", "SJ": "Svalbard ve Jan Mayen",
    "SK": "Slovakya", "SL": "Sierra Leone", "SM": "San Marino", "SN": "Senegal",
    "SO": "Somali", "SR": "Surinam", "SS": "Güney Sudan",
    "ST": "São Tomé ve Príncipe", "SV": "El Salvador", "SX": "Sint Maarten",
    "SY": "Suriye", "SZ": "Esvatini", "TC": "Turks ve Caicos Adaları",
    "TD": "Çad", "TF": "Fransız Güney Toprakları", "TG": "Togo", "TH": "Tayland",
    "TJ": "Tacikistan", "TL": "Doğu Timor", "TM": "Türkmenistan", "TN": "Tunus",
    "TO": "Tonga", "TR": "Türkiye", "TT": "Trinidad ve Tobago", "TV": "Tuvalu",
    "TW": "Tayvan", "TZ": "Tanzanya", "UA": "Ukrayna", "UG": "Uganda",
    "UY": "Uruguay", "UZ": "Özbekistan", "VA": "Vatikan",
    "VC": "Saint Vincent ve Grenadinler", "VE": "Venezuela",
    "VG": "Britanya Virjin Adaları", "VI": "ABD Virjin Adaları", "VN": "Vietnam",
    "VU": "Vanuatu", "WF": "Wallis ve Futuna", "WS": "Samoa", "XK": "Kosova",
    "YE": "Yemen", "YT": "Mayotte", "ZA": "Güney Afrika", "ZM": "Zambiya",
    "ZW": "Zimbabve",
}

COUNTRY_NAMES_EN: Dict[str, str] = {
    "AD": "Andorra", "AE": "United Arab Emirates", "AF": "Afghanistan",
    "AG": "Antigua and Barbuda", "AI": "Anguilla", "AL": "Albania",
    "AM": "Armenia", "AO": "Angola", "AR": "Argentina", "AS": "American Samoa",
    "AT": "Austria", "AU": "Australia", "AW": "Aruba", "AX": "Åland Islands",
    "AZ": "Azerbaijan", "BA": "Bosnia and Herzegovina", "BB": "Barbados",
    "BD": "Bangladesh", "BE": "Belgium", "BF": "Burkina Faso", "BG": "Bulgaria",
    "BH": "Bahrain", "BI": "Burundi", "BJ": "Benin", "BL": "Saint Barthélemy",
    "BM": "Bermuda", "BN": "Brunei", "BO": "Bolivia", "BQ": "Caribbean Netherlands",
    "BR": "Brazil", "BS": "Bahamas", "BT": "Bhutan", "BW": "Botswana",
    "BY": "Belarus", "BZ": "Belize", "CC": "Cocos Islands",
    "CD": "Democratic Republic of the Congo", "CF": "Central African Republic",
    "CG": "Republic of the Congo", "CH": "Switzerland", "CI": "Ivory Coast",
    "CK": "Cook Islands", "CL": "Chile", "CM": "Cameroon", "CN": "China",
    "CO": "Colombia", "CR": "Costa Rica", "CU": "Cuba", "CV": "Cape Verde",
    "CW": "Curaçao", "CX": "Christmas Island", "CY": "Cyprus", "CZ": "Czechia",
    "DE": "Germany", "DJ": "Djibouti", "DK": "Denmark", "DM": "Dominica",
    "DO": "Dominican Republic", "DZ": "Algeria", "EC": "Ecuador", "EE": "Estonia",
    "EG": "Egypt", "EH": "Western Sahara", "ER": "Eritrea", "ES": "Spain",
    "ET": "Ethiopia", "FI": "Finland", "FJ": "Fiji", "FK": "Falkland Islands",
    "FM": "Micronesia", "FO": "Faroe Islands", "FR": "France", "GA": "Gabon",
    "GB": "United Kingdom", "GD": "Grenada", "GE": "Georgia",
    "GF": "French Guiana", "GG": "Guernsey", "GH": "Ghana", "GI": "Gibraltar",
    "GL": "Greenland", "GM": "Gambia", "GN": "Guinea", "GP": "Guadeloupe",
    "GQ": "Equatorial Guinea", "GR": "Greece",
    "GS": "South Georgia and the South Sandwich Islands", "GT": "Guatemala",
    "GU": "Guam", "GW": "Guinea-Bissau", "GY": "Guyana", "HK": "Hong Kong",
    "HN": "Honduras", "HR": "Croatia", "HT": "Haiti", "HU": "Hungary",
    "ID": "Indonesia", "IE": "Ireland", "IL": "Israel", "IM": "Isle of Man",
    "IN": "India", "IQ": "Iraq", "IR": "Iran", "IS": "Iceland", "IT": "Italy",
    "JE": "Jersey", "JM": "Jamaica", "JO": "Jordan", "JP": "Japan", "KE": "Kenya",
    "KG": "Kyrgyzstan", "KH": "Cambodia", "KI": "Kiribati", "KM": "Comoros",
    "KN": "Saint Kitts and Nevis", "KP": "North Korea", "KR": "South Korea",
    "KW": "Kuwait", "KY": "Cayman Islands", "KZ": "Kazakhstan", "LA": "Laos",
    "LB": "Lebanon", "LC": "Saint Lucia", "LI": "Liechtenstein", "LK": "Sri Lanka",
    "LR": "Liberia", "LS": "Lesotho", "LT": "Lithuania", "LU": "Luxembourg",
    "LV": "Latvia", "LY": "Libya", "MA": "Morocco", "MC": "Monaco",
    "MD": "Moldova", "ME": "Montenegro", "MF": "Saint Martin", "MG": "Madagascar",
    "MH": "Marshall Islands", "MK": "North Macedonia", "ML": "Mali",
    "MM": "Myanmar", "MN": "Mongolia", "MO": "Macao",
    "MP": "Northern Mariana Islands", "MQ": "Martinique", "MR": "Mauritania",
    "MS": "Montserrat", "MT": "Malta", "MU": "Mauritius", "MV": "Maldives",
    "MW": "Malawi", "MX": "Mexico", "MY": "Malaysia", "MZ": "Mozambique",
    "NA": "Namibia", "NC": "New Caledonia", "NE": "Niger", "NF": "Norfolk Island",
    "NG": "Nigeria", "NI": "Nicaragua", "NL": "Netherlands", "NO": "Norway",
    "NP": "Nepal", "NR": "Nauru", "NU": "Niue", "NZ": "New Zealand", "OM": "Oman",
    "PA": "Panama", "PE": "Peru", "PF": "French Polynesia",
    "PG": "Papua New Guinea", "PH": "Philippines", "PK": "Pakistan", "PL": "Poland",
    "PM": "Saint Pierre and Miquelon", "PN": "Pitcairn Islands",
    "PR": "Puerto Rico", "PS": "Palestine", "PT": "Portugal", "PW": "Palau",
    "PY": "Paraguay", "QA": "Qatar", "RE": "Réunion", "RO": "Romania",
    "RS": "Serbia", "RU": "Russia", "RW": "Rwanda", "SA": "Saudi Arabia",
    "SB": "Solomon Islands", "SC": "Seychelles", "SD": "Sudan", "SE": "Sweden",
    "SG": "Singapore", "SH": "Saint Helena", "SI": "Slovenia",
    "SJ": "Svalbard and Jan Mayen", "SK": "Slovakia", "SL": "Sierra Leone",
    "SM": "San Marino", "SN": "Senegal", "SO": "Somalia", "SR": "Suriname",
    "SS": "South Sudan", "ST": "São Tomé and Príncipe", "SV": "El Salvador",
    "SX": "Sint Maarten", "SY": "Syria", "SZ": "Eswatini",
    "TC": "Turks and Caicos Islands", "TD": "Chad",
    "TF": "French Southern Territories", "TG": "Togo", "TH": "Thailand",
    "TJ": "Tajikistan", "TL": "Timor-Leste", "TM": "Turkmenistan", "TN": "Tunisia",
    "TO": "Tonga", "TR": "Turkey", "TT": "Trinidad and Tobago", "TV": "Tuvalu",
    "TW": "Taiwan", "TZ": "Tanzania", "UA": "Ukraine", "UG": "Uganda",
    "UY": "Uruguay", "UZ": "Uzbekistan", "VA": "Vatican City",
    "VC": "Saint Vincent and the Grenadines", "VE": "Venezuela",
    "VG": "British Virgin Islands", "VI": "U.S. Virgin Islands", "VN": "Vietnam",
    "VU": "Vanuatu", "WF": "Wallis and Futuna", "WS": "Samoa", "XK": "Kosovo",
    "YE": "Yemen", "YT": "Mayotte", "ZA": "South Africa", "ZM": "Zambia",
    "ZW": "Zimbabwe",
}

COUNTRY_NAMES_FR: Dict[str, str] = {
    "AD": "Andorre", "AE": "Émirats arabes unis", "AF": "Afghanistan",
    "AG": "Antigua-et-Barbuda", "AI": "Anguilla", "AL": "Albanie",
    "AM": "Arménie", "AO": "Angola", "AR": "Argentine", "AS": "Samoa américaines",
    "AT": "Autriche", "AU": "Australie", "AW": "Aruba", "AX": "Îles Åland",
    "AZ": "Azerbaïdjan", "BA": "Bosnie-Herzégovine", "BB": "Barbade",
    "BD": "Bangladesh", "BE": "Belgique", "BF": "Burkina Faso", "BG": "Bulgarie",
    "BH": "Bahreïn", "BI": "Burundi", "BJ": "Bénin", "BL": "Saint-Barthélemy",
    "BM": "Bermudes", "BN": "Brunei", "BO": "Bolivie",
    "BQ": "Pays-Bas caribéens", "BR": "Brésil", "BS": "Bahamas", "BT": "Bhoutan",
    "BW": "Botswana", "BY": "Biélorussie", "BZ": "Belize", "CC": "Îles Cocos",
    "CD": "République démocratique du Congo", "CF": "République centrafricaine",
    "CG": "République du Congo", "CH": "Suisse", "CI": "Côte d'Ivoire",
    "CK": "Îles Cook", "CL": "Chili", "CM": "Cameroun", "CN": "Chine",
    "CO": "Colombie", "CR": "Costa Rica", "CU": "Cuba", "CV": "Cap-Vert",
    "CW": "Curaçao", "CX": "Île Christmas", "CY": "Chypre", "CZ": "Tchéquie",
    "DE": "Allemagne", "DJ": "Djibouti", "DK": "Danemark", "DM": "Dominique",
    "DO": "République dominicaine", "DZ": "Algérie", "EC": "Équateur",
    "EE": "Estonie", "EG": "Égypte", "EH": "Sahara occidental", "ER": "Érythrée",
    "ES": "Espagne", "ET": "Éthiopie", "FI": "Finlande", "FJ": "Fidji",
    "FK": "Îles Malouines", "FM": "Micronésie", "FO": "Îles Féroé",
    "FR": "France", "GA": "Gabon", "GB": "Royaume-Uni", "GD": "Grenade",
    "GE": "Géorgie", "GF": "Guyane française", "GG": "Guernesey", "GH": "Ghana",
    "GI": "Gibraltar", "GL": "Groenland", "GM": "Gambie", "GN": "Guinée",
    "GP": "Guadeloupe", "GQ": "Guinée équatoriale", "GR": "Grèce",
    "GS": "Géorgie du Sud-et-les Îles Sandwich du Sud", "GT": "Guatemala",
    "GU": "Guam", "GW": "Guinée-Bissau", "GY": "Guyana", "HK": "Hong Kong",
    "HN": "Honduras", "HR": "Croatie", "HT": "Haïti", "HU": "Hongrie",
    "ID": "Indonésie", "IE": "Irlande", "IL": "Israël", "IM": "Île de Man",
    "IN": "Inde", "IQ": "Irak", "IR": "Iran", "IS": "Islande", "IT": "Italie",
    "JE": "Jersey", "JM": "Jamaïque", "JO": "Jordanie", "JP": "Japon",
    "KE": "Kenya", "KG": "Kirghizistan", "KH": "Cambodge", "KI": "Kiribati",
    "KM": "Comores", "KN": "Saint-Christophe-et-Niévès", "KP": "Corée du Nord",
    "KR": "Corée du Sud", "KW": "Koweït", "KY": "Îles Caïmans",
    "KZ": "Kazakhstan", "LA": "Laos", "LB": "Liban", "LC": "Sainte-Lucie",
    "LI": "Liechtenstein", "LK": "Sri Lanka", "LR": "Liberia", "LS": "Lesotho",
    "LT": "Lituanie", "LU": "Luxembourg", "LV": "Lettonie", "LY": "Libye",
    "MA": "Maroc", "MC": "Monaco", "MD": "Moldavie", "ME": "Monténégro",
    "MF": "Saint-Martin", "MG": "Madagascar", "MH": "Îles Marshall",
    "MK": "Macédoine du Nord", "ML": "Mali", "MM": "Myanmar", "MN": "Mongolie",
    "MO": "Macao", "MP": "Îles Mariannes du Nord", "MQ": "Martinique",
    "MR": "Mauritanie", "MS": "Montserrat", "MT": "Malte", "MU": "Maurice",
    "MV": "Maldives", "MW": "Malawi", "MX": "Mexique", "MY": "Malaisie",
    "MZ": "Mozambique", "NA": "Namibie", "NC": "Nouvelle-Calédonie",
    "NE": "Niger", "NF": "Île Norfolk", "NG": "Nigeria", "NI": "Nicaragua",
    "NL": "Pays-Bas", "NO": "Norvège", "NP": "Népal", "NR": "Nauru", "NU": "Niue",
    "NZ": "Nouvelle-Zélande", "OM": "Oman", "PA": "Panama", "PE": "Pérou",
    "PF": "Polynésie française", "PG": "Papouasie-Nouvelle-Guinée",
    "PH": "Philippines", "PK": "Pakistan", "PL": "Pologne",
    "PM": "Saint-Pierre-et-Miquelon", "PN": "Îles Pitcairn", "PR": "Porto Rico",
    "PS": "Palestine", "PT": "Portugal", "PW": "Palaos", "PY": "Paraguay",
    "QA": "Qatar", "RE": "La Réunion", "RO": "Roumanie", "RS": "Serbie",
    "RU": "Russie", "RW": "Rwanda", "SA": "Arabie saoudite", "SB": "Îles Salomon",
    "SC": "Seychelles", "SD": "Soudan", "SE": "Suède", "SG": "Singapour",
    "SH": "Sainte-Hélène", "SI": "Slovénie", "SJ": "Svalbard et Jan Mayen",
    "SK": "Slovaquie", "SL": "Sierra Leone", "SM": "Saint-Marin",
    "SN": "Sénégal", "SO": "Somalie", "SR": "Suriname", "SS": "Soudan du Sud",
    "ST": "Sao Tomé-et-Principe", "SV": "Salvador", "SX": "Saint-Martin",
    "SY": "Syrie", "SZ": "Eswatini", "TC": "Îles Turques-et-Caïques",
    "TD": "Tchad", "TF": "Terres australes françaises", "TG": "Togo",
    "TH": "Thaïlande", "TJ": "Tadjikistan", "TL": "Timor oriental",
    "TM": "Turkménistan", "TN": "Tunisie", "TO": "Tonga", "TR": "Turquie",
    "TT": "Trinité-et-Tobago", "TV": "Tuvalu", "TW": "Taïwan", "TZ": "Tanzanie",
    "UA": "Ukraine", "UG": "Ouganda", "UY": "Uruguay", "UZ": "Ouzbékistan",
    "VA": "Vatican", "VC": "Saint-Vincent-et-les-Grenadines", "VE": "Venezuela",
    "VG": "Îles Vierges britanniques", "VI": "Îles Vierges américaines",
    "VN": "Viêt Nam", "VU": "Vanuatu", "WF": "Wallis-et-Futuna", "WS": "Samoa",
    "XK": "Kosovo", "YE": "Yémen", "YT": "Mayotte", "ZA": "Afrique du Sud",
    "ZM": "Zambie", "ZW": "Zimbabwe",
}

US_STATE_NAMES: Dict[str, str] = {
    "ak": "Alaska", "al": "Alabama", "ar": "Arkansas", "az": "Arizona",
    "ca": "California", "co": "Colorado", "ct": "Connecticut",
    "dc": "Washington D.C.", "de": "Delaware", "fl": "Florida", "ga": "Georgia",
    "hi": "Hawaii", "ia": "Iowa", "id": "Idaho", "il": "Illinois", "in": "Indiana",
    "ks": "Kansas", "ky": "Kentucky", "la": "Louisiana", "ma": "Massachusetts",
    "md": "Maryland", "me": "Maine", "mi": "Michigan", "mn": "Minnesota",
    "mo": "Missouri", "ms": "Mississippi", "mt": "Montana", "nc": "North Carolina",
    "nd": "North Dakota", "ne": "Nebraska", "nh": "New Hampshire",
    "nj": "New Jersey", "nm": "New Mexico", "nv": "Nevada", "ny": "New York",
    "oh": "Ohio", "ok": "Oklahoma", "or": "Oregon", "pa": "Pennsylvania",
    "ri": "Rhode Island", "sc": "South Carolina", "sd": "South Dakota",
    "tn": "Tennessee", "tx": "Texas", "ut": "Utah", "va": "Virginia",
    "vt": "Vermont", "wa": "Washington", "wi": "Wisconsin", "wv": "West Virginia",
    "wy": "Wyoming",
}

US_STATE_NAMES_FR: Dict[str, str] = {
    "ca": "Californie", "fl": "Floride", "ga": "Géorgie", "hi": "Hawaï",
    "la": "Louisiane", "nc": "Caroline du Nord", "nd": "Dakota du Nord",
    "nm": "Nouveau-Mexique", "pa": "Pennsylvanie", "sc": "Caroline du Sud",
    "sd": "Dakota du Sud", "va": "Virginie", "wv": "Virginie-Occidentale",
}

CA_PROVINCE_NAMES_TR: Dict[str, str] = {
    "ab": "Alberta", "bc": "British Columbia", "mb": "Manitoba",
    "nb": "New Brunswick", "nl": "Newfoundland ve Labrador", "ns": "Nova Scotia",
    "nt": "Kuzeybatı Toprakları", "nu": "Nunavut", "on": "Ontario",
    "pe": "Prince Edward Island", "qc": "Quebec", "sk": "Saskatchewan", "yt": "Yukon",
}

CA_PROVINCE_NAMES_EN: Dict[str, str] = {
    "ab": "Alberta", "bc": "British Columbia", "mb": "Manitoba",
    "nb": "New Brunswick", "nl": "Newfoundland and Labrador", "ns": "Nova Scotia",
    "nt": "Northwest Territories", "nu": "Nunavut", "on": "Ontario",
    "pe": "Prince Edward Island", "qc": "Quebec", "sk": "Saskatchewan", "yt": "Yukon",
}

CA_PROVINCE_NAMES_FR: Dict[str, str] = {
    "ab": "Alberta", "bc": "Colombie-Britannique", "mb": "Manitoba",
    "nb": "Nouveau-Brunswick", "nl": "Terre-Neuve-et-Labrador",
    "ns": "Nouvelle-Écosse", "nt": "Territoires du Nord-Ouest", "nu": "Nunavut",
    "on": "Ontario", "pe": "Île-du-Prince-Édouard", "qc": "Québec",
    "sk": "Saskatchewan", "yt": "Yukon",
}


def _normalize_lang(lang: Optional[str]) -> str:
    if lang in _SUPPORTED_LANGS:
        return lang
    return "tr"


@dataclass(frozen=True, slots=True)
class _AtlasEntry:
    name: str
    country_code: str
    country_names: Tuple[str, str, str]  # (tr, en, fr)
    display_names: Tuple[str, str, str]  # (tr, en, fr)
    latitude: float
    longitude: float
    timezone: str
    norm_name: str
    norm_name_alias: str
    norm_country_tokens: FrozenSet[str]
    norm_code: str
    norm_full: str


def normalize_text(text: str) -> str:
    """Normalize text for accent-, Turkish-, hyphen-, and punctuation-insensitive search."""
    if not text:
        return ""
    mapped = text.translate(_TR_CHAR_MAP).lower()
    decomposed = unicodedata.normalize("NFKD", mapped)
    stripped = "".join(ch for ch in decomposed if unicodedata.category(ch) != "Mn")
    cleaned = _PUNCT_RE.sub(" ", stripped)
    return _WHITESPACE_RE.sub(" ", cleaned).strip()


def _expand_st_alias(norm: str) -> str:
    """Expand standalone 'st' token to 'saint' so 'St. Louis' matches 'saint louis'."""
    return _ST_TOKEN_RE.sub("saint", norm)


def resolve_country_label(code: str, lang: str = "tr") -> Tuple[str, str]:
    """Return `(country_name, display_suffix)` for an atlas.as region/country code in `lang`."""
    eff_lang = _normalize_lang(lang)
    if code.isupper():
        mapping = (
            COUNTRY_NAMES_TR
            if eff_lang == "tr"
            else COUNTRY_NAMES_EN
            if eff_lang == "en"
            else COUNTRY_NAMES_FR
        )
        country_name = mapping.get(code, code)
        return country_name, f"{country_name} ({code})"

    lower = code.lower()
    if lower in US_STATE_NAMES:
        if eff_lang == "fr":
            state = US_STATE_NAMES_FR.get(lower, US_STATE_NAMES[lower])
            label = f"États-Unis ({state})"
        elif eff_lang == "en":
            state = US_STATE_NAMES[lower]
            label = f"USA ({state})"
        else:
            state = US_STATE_NAMES[lower]
            label = f"ABD ({state})"
        return label, label

    if lower in CA_PROVINCE_NAMES_TR:
        if eff_lang == "fr":
            prov = CA_PROVINCE_NAMES_FR[lower]
            label = f"Canada ({prov})"
        elif eff_lang == "en":
            prov = CA_PROVINCE_NAMES_EN[lower]
            label = f"Canada ({prov})"
        else:
            prov = CA_PROVINCE_NAMES_TR[lower]
            label = f"Kanada ({prov})"
        return label, label

    return code, code


_ATLAS_LOCK = threading.Lock()


@lru_cache(maxsize=1)
def _load_atlas_entries() -> Tuple[_AtlasEntry, ...]:
    """Lazily load and index all cities from `data/atlas.as` once."""
    if not ATLAS_PATH.exists():
        raise FileNotFoundError(f"Atlas file not found at: {ATLAS_PATH}")

    entries: List[_AtlasEntry] = []
    current_tz = "UTC"

    with ATLAS_PATH.open("r", encoding="utf-8", errors="replace") as f:
        for raw_line in f:
            line = raw_line.strip()
            if not line or line.startswith((";", "@", "-Y")):
                continue
            parts = line.split("\t")
            if len(parts) < 4:
                continue

            # Astrolog atlas.as: Col 1 = West-positive longitude, Col 2 = North-positive latitude.
            try:
                atlas_lon = float(parts[0])
                lat = float(parts[1])
            except ValueError:
                continue

            lon_east = -atlas_lon
            code = parts[2].strip()
            name = parts[3].strip()
            if len(parts) >= 5 and parts[4].strip():
                current_tz = parts[4].strip()

            c_tr, s_tr = resolve_country_label(code, "tr")
            c_en, s_en = resolve_country_label(code, "en")
            c_fr, s_fr = resolve_country_label(code, "fr")

            norm_name = normalize_text(name)
            norm_name_alias = _expand_st_alias(norm_name)
            norm_code = normalize_text(code)

            country_norm_parts = [normalize_text(c_tr), normalize_text(c_en), normalize_text(c_fr)]
            if code.lower() in US_STATE_NAMES:
                country_norm_parts.extend(["usa", "us", "united states", "abd", "etats unis"])
            elif code.lower() in CA_PROVINCE_NAMES_TR:
                country_norm_parts.extend(["canada", "kanada"])

            country_tokens = frozenset(
                tok for part in country_norm_parts for tok in part.split() if tok
            )
            norm_country_all = " ".join(country_norm_parts)
            norm_full = f"{norm_name_alias} {norm_country_all} {norm_code}"

            entries.append(
                _AtlasEntry(
                    name=name,
                    country_code=code,
                    country_names=(c_tr, c_en, c_fr),
                    display_names=(f"{name}, {s_tr}", f"{name}, {s_en}", f"{name}, {s_fr}"),
                    latitude=lat,
                    longitude=lon_east,
                    timezone=current_tz,
                    norm_name=norm_name,
                    norm_name_alias=norm_name_alias,
                    norm_country_tokens=country_tokens,
                    norm_code=norm_code,
                    norm_full=norm_full,
                )
            )

    return tuple(entries)


def _ensure_loaded() -> Tuple[_AtlasEntry, ...]:
    with _ATLAS_LOCK:
        return _load_atlas_entries()


def _to_city_match(entry: _AtlasEntry, lang: str = "tr") -> CityMatch:
    idx = _SUPPORTED_LANGS.index(_normalize_lang(lang))
    return CityMatch(
        name=entry.name,
        country_code=entry.country_code,
        country_name=entry.country_names[idx],
        display_name=entry.display_names[idx],
        latitude=entry.latitude,
        longitude=entry.longitude,
        timezone=entry.timezone,
    )


def _score_entry(
    entry: _AtlasEntry,
    norm_query: str,
    alias_query: str,
    query_tokens: List[str],
) -> Optional[float]:
    """Score a candidate atlas entry against a normalized query; return None if not a match."""
    if not all(tok in entry.norm_full for tok in query_tokens):
        return None

    score = 0.0
    city_name = entry.norm_name
    city_alias = entry.norm_name_alias

    if city_name == norm_query:
        score = 1000.0
    elif city_alias == alias_query:
        score = 980.0
    elif city_name.startswith(norm_query):
        score = 880.0 - min(len(city_name) - len(norm_query), 60) * 0.5
    elif city_alias.startswith(alias_query):
        score = 860.0 - min(len(city_alias) - len(alias_query), 60) * 0.5
    elif norm_query in city_name:
        score = 760.0 - min(len(city_name) - len(norm_query), 60) * 0.5
    elif alias_query in city_alias:
        score = 740.0 - min(len(city_alias) - len(alias_query), 60) * 0.5
    else:
        city_hits = sum(1 for tok in query_tokens if tok in city_alias)
        if city_hits == 0:
            return None

        country_hits = sum(
            1 for tok in query_tokens if tok == entry.norm_code or tok in entry.norm_country_tokens
        )
        city_only_tokens = [
            tok
            for tok in query_tokens
            if tok != entry.norm_code and tok not in entry.norm_country_tokens
        ]
        city_subquery = " ".join(city_only_tokens)

        score = 520.0 + city_hits * 60.0 + country_hits * 90.0
        if city_subquery:
            if city_name == city_subquery or city_alias == city_subquery:
                score += 320.0
            elif city_alias.startswith(city_subquery):
                score += 200.0
            elif city_subquery in city_alias:
                score += 120.0

    score -= len(city_name) * 0.1
    return score


def search_cities(query: str, limit: int = 20, lang: str = "tr") -> List[CityMatch]:
    """Search the offline 33,702-city atlas with fuzzy multilingual matching."""
    norm_query = normalize_text(query)
    if not norm_query or limit <= 0:
        return []

    eff_lang = _normalize_lang(lang)
    lang_idx = _SUPPORTED_LANGS.index(eff_lang)
    alias_query = _expand_st_alias(norm_query)
    query_tokens = alias_query.split()
    entries = _ensure_loaded()

    scored: List[Tuple[float, str, _AtlasEntry]] = []
    for entry in entries:
        score = _score_entry(entry, norm_query, alias_query, query_tokens)
        if score is not None:
            scored.append((score, entry.display_names[lang_idx], entry))

    scored.sort(key=lambda item: (-item[0], item[1]))
    return [_to_city_match(item[2], eff_lang) for item in scored[:limit]]


def find_nearest_city(
    latitude: float,
    longitude: float,
    location_hint: Optional[str] = None,
    max_distance_km: float = 150.0,
    lang: str = "tr",
) -> Optional[CityMatch]:
    """Find the best matching city in `atlas.as` by hint and/or coordinate proximity."""
    entries = _ensure_loaded()

    if location_hint:
        hint_matches = search_cities(location_hint, limit=10, lang=lang)
        if hint_matches:
            best_hint = min(
                hint_matches,
                key=lambda c: _haversine_km(latitude, longitude, c.latitude, c.longitude),
            )
            if _haversine_km(latitude, longitude, best_hint.latitude, best_hint.longitude) <= max_distance_km:
                return best_hint

    best_entry: Optional[_AtlasEntry] = None
    best_dist = max_distance_km
    for entry in entries:
        if abs(entry.latitude - latitude) > 1.5 or abs(entry.longitude - longitude) > 2.0:
            continue
        dist = _haversine_km(latitude, longitude, entry.latitude, entry.longitude)
        if dist < best_dist:
            best_dist = dist
            best_entry = entry

    return _to_city_match(best_entry, lang=lang) if best_entry is not None else None


def _haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    r = 6371.0
    d_lat = radians(lat2 - lat1)
    d_lon = radians(lon2 - lon1)
    a = (
        sin(d_lat / 2.0) ** 2
        + cos(radians(lat1)) * cos(radians(lat2)) * sin(d_lon / 2.0) ** 2
    )
    return 2.0 * r * atan2(sqrt(a), sqrt(1.0 - a))


def format_utc_offset(offset_hours: float) -> str:
    """Format an East-positive hour offset as e.g. `UTC+0`, `UTC+3`, `UTC-5`, `UTC+5:30`."""
    if abs(offset_hours) < 1e-9:
        return "UTC+0"
    sign = "+" if offset_hours > 0 else "-"
    total_minutes = int(round(abs(offset_hours) * 60))
    hours, minutes = divmod(total_minutes, 60)
    if minutes == 0:
        return f"UTC{sign}{hours}"
    return f"UTC{sign}{hours}:{minutes:02d}"


def _format_dst_hours(hours: float, lang: str) -> str:
    if abs(hours - round(hours)) < 1e-6:
        whole = int(round(hours))
        return f"{whole}s" if lang == "tr" else f"{whole}h"
    total_minutes = int(round(abs(hours) * 60))
    h, m = divmod(total_minutes, 60)
    if lang == "tr":
        return f"{h}s {m}dk"
    return f"{h}h {m}m"


def resolve_timezone(
    date_str: str,
    time_str: str,
    timezone_name: str,
    lang: str = "tr",
) -> TimezoneResolutionResponse:
    """Resolve historical UTC offset and DST status for a date/time in an IANA timezone."""
    eff_lang = _normalize_lang(lang)
    try:
        year, month, day = (int(part) for part in date_str.strip().split("-"))
    except Exception as exc:
        raise ValueError(f"Invalid date format (expected YYYY-MM-DD): {date_str}") from exc

    time_parts = time_str.strip().split(":")
    if len(time_parts) not in (2, 3):
        raise ValueError(f"Invalid time format (expected HH:MM): {time_str}")
    try:
        hour = int(time_parts[0])
        minute = int(time_parts[1])
        second = int(time_parts[2]) if len(time_parts) == 3 else 0
    except ValueError as exc:
        raise ValueError(f"Invalid time value: {time_str}") from exc

    try:
        tz = ZoneInfo(timezone_name)
    except Exception as exc:
        raise ValueError(f"Invalid IANA timezone: {timezone_name}") from exc

    local_dt = datetime(year, month, day, hour, minute, second, tzinfo=tz)
    raw_offset = local_dt.utcoffset()
    raw_dst = local_dt.dst()

    utc_offset_hours = (raw_offset.total_seconds() / 3600.0) if raw_offset is not None else 0.0
    dst_offset_hours = (raw_dst.total_seconds() / 3600.0) if raw_dst is not None else 0.0
    std_offset_hours = utc_offset_hours - dst_offset_hours
    is_dst = dst_offset_hours > 1e-6

    formatted_offset = format_utc_offset(utc_offset_hours)
    month_label = _MONTHS_SHORT[eff_lang][month]
    date_label = f"{day} {month_label} {year}"

    if is_dst:
        std_label = format_utc_offset(std_offset_hours)
        dst_label = _format_dst_hours(dst_offset_hours, eff_lang)
        if eff_lang == "en":
            summary = f"{date_label} • {formatted_offset} (Standard {std_label} + {dst_label} DST active)"
        elif eff_lang == "fr":
            summary = f"{date_label} • {formatted_offset} (Standard {std_label} + {dst_label} Heure d'été active)"
        else:
            summary = f"{date_label} • {formatted_offset} (Standart {std_label} + {dst_label} Yaz Saati aktif)"
    else:
        if eff_lang == "en":
            summary = f"{date_label} • {formatted_offset} (Standard Time, No DST)"
        elif eff_lang == "fr":
            summary = f"{date_label} • {formatted_offset} (Heure standard, pas d'heure d'été)"
        else:
            summary = f"{date_label} • {formatted_offset} (Standart Saat, Yaz saati yok)"

    return TimezoneResolutionResponse(
        timezone=timezone_name,
        utc_offset_hours=round(utc_offset_hours, 4),
        std_offset_hours=round(std_offset_hours, 4),
        dst_offset_hours=round(dst_offset_hours, 4),
        is_dst=is_dst,
        formatted_offset=formatted_offset,
        summary_tr=summary,
    )
