@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo === Astrologer (Riffs ^& Rivets) — Ilk Kurulum ===
if not exist ".venv" (
    echo [1/3] Python sanal ortami (.venv) olusturuluyor...
    python -m venv .venv
)
echo [2/3] Python paketleri yukleniyor...
"%~dp0.venv\Scripts\pip.exe" install -r requirements.txt
echo [3/3] On yuz bagimliliklari yukleniyor ve derleniyor...
cd /d "%~dp0frontend"
call npm install
call npm run build
cd /d "%~dp0"
echo.
echo Kurulum tamamlandi! Astrologer_Baslat.bat ile uygulamayi acabilirsiniz.
pause
