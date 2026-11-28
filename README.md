# Astrologer — by Riffs & Rivets

> *"Inspired by People, Made for Solutions"*

**Astrologer** is the flagship desktop & web astrology studio crafted by **Riffs & Rivets**.
Powered by **Swiss Ephemeris** (`.se1` & `sefstars.txt`) with an offline **33,702-city world atlas** and historical IANA DST database, it launches in **English (`EN`)** by default with instant 1-click **English / Türkçe / Français (`EN | TR | FR`)** switching.

---

## Key Features

- **Live Big-Three Guide (`↑ Ascendant • ☉ Sun • ☽ Moon`):** Updates in `< 1 ms` as you adjust birth date, time, city, or DST.
- **Plain-Language `"💡 What This Means For You"` Cards:** Translates technical planetary positions, houses, transits, progressions, synastry, fixed stars, and Arabic parts into everyday human language across `EN`, `TR`, and `FR`.
- **Single & Bi-Wheel SVG Zodiac Chart:** Interactive dark/light vector wheel with collision-free planet spokes, aspect lines, tooltips, and 1-click PNG/SVG export.
- **Transits, Progressions & Synastry:**
  - Snapshot Transits (`1°` tight / `3°` standard orb) + exact Date-Range Transit Scanner.
  - Secondary Progressions (day-for-a-year) with Progressed-to-Natal aspects.
  - Bi-Wheel Synastry with bidirectional house overlays, compatibility highlights, and `2°` tight / `4.5°` standard orbs.
- **Chart & Reading Explorer + Bundled Fictional `.as` Samples:**
  - Ships with two ready-to-explore fictional Astrolog `.as` charts in [`data/sample_charts/`](data/sample_charts): **`Clara_Bennett.as`** (London, UK) and **`Ethan_Walker.as`** (New York, USA).
  - Scans any local folder of `.as` files and archives captured AI readings per person.
- **Embedded Mini-Browser Explorer & `"✨ Ask Gemini"` Bridge:**
  - Native Windows `SplitContainer` + dual `Edge WebView2` studio window running the chart workspace on the left and a persistent-session AI browser (`gemini.google.com/app`, `chatgpt.com`, `claude.ai`) on the right—with automatic prompt injection and 1-click Markdown reading capture.

---

## Quick Start (Development)

### 1. Run Desktop Studio (Recommended)
```powershell
.\.venv\Scripts\python.exe run_desktop.py
```

### 2. Run in Web Browser Mode
```powershell
.\.venv\Scripts\python.exe run_app.py
```
Opens at `http://127.0.0.1:8765`.

### 3. Build Portable `.zip` & Windows Setup `.exe`
```powershell
cd frontend
npm run build
cd ..
.\.venv\Scripts\python.exe installer\build_release.py
```
Outputs both:
- `release/Astrologer-Portable-v2.0-win64.zip` (100% portable, stores data in `./user_data`)
- `release/Astrologer_Setup_v2.0.exe` (self-contained Windows Setup Wizard with Desktop & Start Menu shortcuts + uninstaller)

---

## Türkçe Kısa Özet

**Riffs & Rivets** tarafından geliştirilen **Astrologer v2.0**, varsayılan olarak **İngilizce (`EN`)** açılır ve sağ üstteki **`EN | TR | FR`** seçicisiyle tek tıkla **Türkçe** veya **Fransızca** olarak kullanılabilir. İçerisinde örnek olarak iki kurgusal `.as` haritası (**`Clara_Bennett.as`** ve **`Ethan_Walker.as`**) hazır gelir.

---
*Crafted by **Riffs & Rivets***
