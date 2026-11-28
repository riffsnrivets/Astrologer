# Astrologer — by Riffs & Rivets

> *"Inspired by People, Made for Solutions"*

**Riffs & Rivets** stüdyosunun ilk astroloji yazılımı.
**Swiss Ephemeris** (`.se1` ve `sefstars.txt`) tabanlı, üç dilli (**Türkçe / English / Français**) **Doğum Haritası, Transit, İlerletim (Progressed), Sinastri, Harita/Yorum Gezgini (Explorer) ve Yerleşik Gemini Yorum Köprüsü** stüdyosu.

## Hızlı Başlangıç

### 1. Masaüstü Uygulaması Olarak Çalıştırma (Önerilen)
Proje klasöründeki [Astrologer_Baslat.bat](Astrologer_Baslat.bat) dosyasına çift tıklayın veya terminalden çalıştırın:

```powershell
.\.venv\Scripts\python.exe run_desktop.py
```

### 2. Tarayıcı / Web Modunda Çalıştırma
[Web_Modu_Baslat.bat](Web_Modu_Baslat.bat) dosyasına çift tıklayın (`http://127.0.0.1:8765` adresinde açılır).

## Temel Özellikler
- **Canlı Burç Rehberi (`↑ Yükselen • ☉ Güneş • ☽ Ay`):** Doğum tarihi, saati, şehri veya yaz saati (`DST`) bilgisini girerken `< 1 ms` tepki hızıyla anında güncellenir.
- **Bölüm Altı "💡 Bu Sana Ne Diyor?" Özetleri:** Tüm sekmelerde teknik tabloların hemen altında harita verisini günlük hayata çeviren sade insan dili özetleri (`TR` / `EN` / `FR`).
- **Tam 3 Dil Desteği (`TR` / `EN` / `FR`):** Arayüz, başlangıç ipuçları, gezegen/burç/açı isimleri, 44 sabit yıldız notu, 11 Arap noktası ve AI `.md` yorum paketleri seçilen dilde üretilir.
- **Sinastri (İlişki & Uyum Analizi):** İki haritayı çift çarkta (Bi-Wheel) karşılaştırma, çift yönlü ev izdüşümleri, öne çıkan ilişki/karmik bağlantılar ve 2° sıkı / 4.5° standart orb seçimi.
- **Harita & Arşiv Explorer (Sol Panel):** Bilgisayardaki `.as` dosyalarını otomatik tarayıp tek tıkla 1. kişi veya Sinastri 2. kişi olarak yükler; kaydedilen Gemini yorumlarını kişi klasörleri altında saklar.
- **Yerleşik Mini-Browser Explorer & "✨ Gemini'ye Sor" Köprüsü (Sağ Panel):** Tek masaüstü penceresinde yan yana (`SplitContainer`) veya tam ekran çalışan gerçek WebView2 tarayıcı (`gemini.google.com/app`, `chatgpt.com`, `claude.ai`).

---
*Crafted by **Riffs & Rivets***
