@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo === Astrologer (Riffs ^& Rivets) — GitHub Senkronizasyonu ===
echo Hedef Repo: https://github.com/canerdat-max/Astrologer.git
echo.
git status --porcelain > "%TEMP%\astro_git_status.txt"
for %%A in ("%TEMP%\astro_git_status.txt") do if %%~zA GTR 0 (
    echo Yeni degisiklikler bulundu, commit olusturuluyor...
    git add .
    git commit -m "chore: update Astrologer"
)
del "%TEMP%\astro_git_status.txt" >nul 2>&1
echo.
echo GitHub'a gonderiliyor (ilk seferde tarayici ile giris penceresi acilabilir)...
git push -u origin main
echo.
if %ERRORLEVEL% EQU 0 (
    echo BASARILI! Tum dosyalar GitHub deponuza yuklendi.
) else (
    echo HATA: Gonderim basarisiz oldu. Yukaridaki mesaji kontrol edin.
)
echo.
pause
