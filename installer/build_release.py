"""Automated Windows Portable + Setup Installer Release Builder for Astrologer v2.0 (Riffs & Rivets)."""

from __future__ import annotations

import shutil
import subprocess
import sys
import zipfile
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
INSTALLER_DIR = ROOT_DIR / "installer"
BUILD_DIR = ROOT_DIR / "build"
DIST_DIR = ROOT_DIR / "dist"
RELEASE_DIR = ROOT_DIR / "release"
ICON_ICO = ROOT_DIR / "data" / "astrologer.ico"
ICON_PNG = ROOT_DIR / "data" / "astrologer-icon.png"
CSC_EXE = Path(r"C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe")

VERSION_FILE_TEXT = """# UTF-8
VSVersionInfo(
  ffi=FixedFileInfo(
    filevers=(2, 0, 0, 0),
    prodvers=(2, 0, 0, 0),
    mask=0x3f,
    flags=0x0,
    OS=0x40004,
    fileType=0x1,
    subtype=0x0,
    date=(0, 0)
  ),
  kids=[
    StringFileInfo(
      [
      StringTable(
        u'040904B0',
        [StringStruct(u'CompanyName', u'Riffs & Rivets'),
        StringStruct(u'FileDescription', u'Astrologer — Precision Astrology Studio'),
        StringStruct(u'FileVersion', u'2.0.0.0'),
        StringStruct(u'InternalName', u'Astrologer'),
        StringStruct(u'LegalCopyright', u'Copyright (C) Riffs & Rivets — Inspired by People, Made for Solutions'),
        StringStruct(u'OriginalFilename', u'Astrologer.exe'),
        StringStruct(u'ProductName', u'Astrologer'),
        StringStruct(u'ProductVersion', u'2.0.0.0')])
      ]),
    VarFileInfo([VarStruct(u'Translation', [1033, 1200])])
  ]
)
"""


def run_step(cmd: list[str], cwd: Path = ROOT_DIR) -> None:
    print(f"\n>>> Running: {' '.join(cmd)}", flush=True)
    subprocess.run(cmd, cwd=str(cwd), check=True)


def zip_directory(source_dir: Path, zip_path: Path, wrap_root_name: str | None = None) -> None:
    if zip_path.exists():
        zip_path.unlink()
    with zipfile.ZipFile(zip_path, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=6) as zf:
        for item in sorted(source_dir.rglob("*")):
            rel = item.relative_to(source_dir)
            arcname = f"{wrap_root_name}/{rel.as_posix()}" if wrap_root_name else rel.as_posix()
            if item.is_file():
                zf.write(item, arcname=arcname)


def main() -> None:
    print("=== Astrologer v2.0 (Riffs & Rivets) Release Builder ===", flush=True)
    assert ICON_ICO.is_file(), f"Missing icon: {ICON_ICO}"
    assert CSC_EXE.is_file(), f"Missing C# compiler: {CSC_EXE}"

    # 1. Clean old release/dist directories
    for d in (BUILD_DIR, DIST_DIR, RELEASE_DIR):
        if d.exists():
            shutil.rmtree(d)
    RELEASE_DIR.mkdir(parents=True, exist_ok=True)
    BUILD_DIR.mkdir(parents=True, exist_ok=True)

    # 2. Write Windows PE Version Resource
    version_file = BUILD_DIR / "version_info.txt"
    version_file.write_text(VERSION_FILE_TEXT, encoding="utf-8")

    # 3. Compile standalone Astrologer.exe via PyInstaller
    pyinstaller_exe = ROOT_DIR / ".venv" / "Scripts" / "pyinstaller.exe"
    pyinstaller_cmd = [
        str(pyinstaller_exe),
        "--noconfirm",
        "--clean",
        "--onedir",
        "--windowed",
        "--name", "Astrologer",
        "--icon", str(ICON_ICO),
        "--version-file", str(version_file),
        "--add-data", "frontend/dist;frontend/dist",
        "--add-data", "data/ephem;data/ephem",
        "--add-data", "data/sample_charts;data/sample_charts",
        "--add-data", "data/atlas.as;data",
        "--add-data", "data/timezone.as;data",
        "--add-data", "data/astrologer.ico;data",
        "--add-data", "data/astrologer-icon.png;data",
        "--add-data", "data/riffs-and-rivets-logo.png;data",
        "--collect-all", "webview",
        "--collect-all", "pythonnet",
        "--collect-all", "clr_loader",
        "--collect-data", "tzdata",
        "--hidden-import", "swisseph",
        "--hidden-import", "uvicorn.logging",
        "--hidden-import", "uvicorn.loops.auto",
        "--hidden-import", "uvicorn.protocols.http.auto",
        "--hidden-import", "uvicorn.protocols.websockets.auto",
        "--hidden-import", "uvicorn.lifespan.on",
        "--hidden-import", "multipart",
        "run_desktop.py",
    ]
    run_step(pyinstaller_cmd)

    frozen_dir = DIST_DIR / "Astrologer"
    frozen_exe = frozen_dir / "Astrologer.exe"
    assert frozen_exe.is_file(), "Astrologer.exe was not produced by PyInstaller!"

    # Copy visible sample_charts (.as files) right next to Astrologer.exe for both Portable and Setup builds
    shutil.copytree(ROOT_DIR / "data" / "sample_charts", frozen_dir / "sample_charts", dirs_exist_ok=True)

    # 4. Run Automated Self-Test on the compiled standalone Astrologer.exe!
    print("\n>>> Running headless self-test on compiled Astrologer.exe...", flush=True)
    selftest_report = BUILD_DIR / "selftest_report.txt"
    run_step([str(frozen_exe), "--self-test", str(selftest_report)], cwd=frozen_dir)
    report_txt = selftest_report.read_text(encoding="utf-8")
    print(f"    Self-test result: {report_txt}", flush=True)
    assert report_txt.startswith("SELF_TEST_OK"), f"Self-test failed: {report_txt}"

    # 5. Build Deliverable #1: Portable Folder + Portable ZIP
    print("\n>>> Packaging Portable Release...", flush=True)
    portable_dir = RELEASE_DIR / "Astrologer-Portable-v2.0"
    shutil.copytree(frozen_dir, portable_dir)
    (portable_dir / "portable.mode").write_text(
        "Astrologer Portable Mode — user profiles, archive, and browser session are stored in ./user_data\n",
        encoding="utf-8",
    )
    (portable_dir / "README_PORTABLE.txt").write_text(
        "Astrologer v2.0 — Portable Edition\n"
        "Riffs & Rivets Studio — \"Inspired by People, Made for Solutions\"\n\n"
        "No installation required! Double-click `Astrologer.exe` to launch.\n"
        "Languages included: English (default), Turkish (TR), and French (FR).\n"
        "Your saved chart profiles and AI reading archive are stored locally inside `./user_data`.\n"
        "Sample Astrolog (.as) charts are included inside `./sample_charts`.\n",
        encoding="utf-8",
    )
    portable_zip = RELEASE_DIR / "Astrologer-Portable-v2.0-win64.zip"
    zip_directory(portable_dir, portable_zip, wrap_root_name="Astrologer-Portable-v2.0")

    # 6. Compile Uninstall_Astrologer.exe and Astrologer_Setup_v2.0.exe
    print("\n>>> Compiling Uninstall_Astrologer.exe & Astrologer_Setup_v2.0.exe...", flush=True)
    uninstaller_exe = frozen_dir / "Uninstall_Astrologer.exe"
    run_step([
        str(CSC_EXE),
        "/nologo",
        "/target:winexe",
        "/optimize+",
        f"/win32icon:{ICON_ICO}",
        f"/out:{uninstaller_exe}",
        str(INSTALLER_DIR / "Uninstaller.cs"),
    ])

    payload_zip = BUILD_DIR / "AstrologerPayload.zip"
    zip_directory(frozen_dir, payload_zip, wrap_root_name=None)

    setup_exe = RELEASE_DIR / "Astrologer_Setup_v2.0.exe"
    run_step([
        str(CSC_EXE),
        "/nologo",
        "/target:winexe",
        "/optimize+",
        "/r:System.IO.Compression.dll",
        "/r:System.IO.Compression.FileSystem.dll",
        "/r:Microsoft.CSharp.dll",
        f"/win32icon:{ICON_ICO}",
        f"/resource:{payload_zip},AstrologerPayload.zip",
        f"/resource:{ICON_PNG},AppIcon.png",
        f"/out:{setup_exe}",
        str(INSTALLER_DIR / "SetupWizard.cs"),
    ])

    port_mb = portable_zip.stat().st_size / (1024 * 1024)
    setup_mb = setup_exe.stat().st_size / (1024 * 1024)
    print("\n========================================================", flush=True)
    print("RELEASE BUILD COMPLETE!", flush=True)
    print(f"1. Portable Folder : {portable_dir}", flush=True)
    print(f"2. Portable ZIP    : {portable_zip} ({port_mb:.1f} MB)", flush=True)
    print(f"3. Setup Installer : {setup_exe} ({setup_mb:.1f} MB)", flush=True)
    print("========================================================", flush=True)


if __name__ == "__main__":
    main()
