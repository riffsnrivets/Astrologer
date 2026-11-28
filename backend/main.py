"""FastAPI application server for Astrologer Lite (v2.0: Explorer + Embedded Gemini Bridge).

Serves both:
1. `/api/*` REST endpoints backed by Swiss Ephemeris (`backend/core`), Atlas/Archive (`backend/services`),
   and the Dual-WebView2 Desktop Bridge (`backend/desktop_bridge`).
2. Compiled React/TypeScript SPA from `frontend/dist` for standalone Desktop and Web deployment.
"""

from __future__ import annotations

from datetime import date
from pathlib import Path
from typing import List, Optional

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from backend.desktop_bridge import AI_TARGET_URLS, desktop_bridge
from backend.schemas import (
    AskGeminiDesktopRequest,
    AskGeminiDesktopResponse,
    BirthDataInput,
    BrowserControlRequest,
    CityMatch,
    DesktopStateResponse,
    ExternalFolderScanRequest,
    ExternalFolderScanResponse,
    LanguageCode,
    MarkdownExportRequest,
    MarkdownExportResponse,
    NatalChartResponse,
    ProgressionRequest,
    ProgressionResponse,
    QuickPreviewResponse,
    SavedProfile,
    SavedReadingDetail,
    SavedReadingItem,
    SaveReadingRequest,
    SynastryRequest,
    SynastryResponse,
    TimezoneResolutionRequest,
    TimezoneResolutionResponse,
    TransitScanRequest,
    TransitScanResponse,
    TransitSnapshotRequest,
    TransitSnapshotResponse,
)
from backend.core.ephemeris import (
    calculate_natal_chart,
    calculate_progressions,
    calculate_quick_preview,
    calculate_synastry,
    calculate_transit_snapshot,
    scan_transits,
)
from backend.services.atlas import resolve_timezone, search_cities
from backend.services.astro_file_io import (
    export_astrolog_as_content,
    parse_astrolog_as_content,
)
from backend.services.explorer import (
    delete_reading,
    get_saved_reading,
    list_saved_readings,
    save_reading,
    scan_external_chart_folder,
)
from backend.paths import BUNDLE_DIR
from backend.services.markdown_exporter import generate_markdown_report
from backend.services.profiles import delete_profile, list_profiles, save_profile

ROOT_DIR = BUNDLE_DIR
FRONTEND_DIST = BUNDLE_DIR / "frontend" / "dist"

app = FastAPI(
    title="Astrologer API — Riffs & Rivets",
    version="2.0.0",
    description="Riffs & Rivets stüdyosunun Swiss Ephemeris tabanlı Natal, Transit, İlerletim, Sinastri, Explorer ve Entegre Gemini Yorum Köprüsü servisi.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ProfileSavePayload(BaseModel):
    birth_data: BirthDataInput
    notes: str = ""
    id: Optional[str] = None


class AstrologImportPayload(BaseModel):
    content: str


class AstrologExportResponse(BaseModel):
    filename: str
    content: str


def _resolve_birth_offsets(birth: BirthDataInput, lang: LanguageCode = "tr") -> tuple[float, float, float, str]:
    """Determines (utc_offset, std_offset, dst_offset, summary_str) for a BirthDataInput."""
    eff_lang: LanguageCode = lang or birth.lang or "tr"

    if birth.manual_utc_offset_hours is not None:
        utc_off = float(birth.manual_utc_offset_hours)
        dst_off = float(birth.manual_dst_hours) if birth.manual_dst_hours is not None else 0.0
        std_off = (
            float(birth.manual_std_offset_hours)
            if birth.manual_std_offset_hours is not None
            else (utc_off - dst_off)
        )
        sign = "+" if utc_off >= 0 else ""
        if eff_lang == "en":
            dst_txt = f"DST +{dst_off:g}h" if dst_off else "Standard time"
            summary = f"Manual Timezone • UTC{sign}{utc_off:g} ({dst_txt})"
        elif eff_lang == "fr":
            dst_txt = f"Heure d'été +{dst_off:g}h" if dst_off else "Heure standard"
            summary = f"Fuseau manuel • UTC{sign}{utc_off:g} ({dst_txt})"
        else:
            dst_txt = f"Yaz saati +{dst_off:g}s" if dst_off else "Standart saat"
            summary = f"Manuel Saat Dilimi • UTC{sign}{utc_off:g} ({dst_txt})"
        return utc_off, std_off, dst_off, summary

    if birth.timezone:
        try:
            tz_res = resolve_timezone(birth.date, birth.time, birth.timezone, lang=eff_lang)
            return (
                tz_res.utc_offset_hours,
                tz_res.std_offset_hours,
                tz_res.dst_offset_hours,
                tz_res.summary_tr,
            )
        except Exception:
            pass

    approx_off = float(round(birth.longitude / 15.0))
    sign = "+" if approx_off >= 0 else ""
    if eff_lang == "en":
        msg = f"Estimated timezone by longitude • UTC{sign}{approx_off:g}"
    elif eff_lang == "fr":
        msg = f"Fuseau estimé par longitude • UTC{sign}{approx_off:g}"
    else:
        msg = f"Boylama göre tahmini saat dilimi • UTC{sign}{approx_off:g}"
    return approx_off, approx_off, 0.0, msg


def _compute_natal_with_lang(birth: BirthDataInput, lang: LanguageCode) -> NatalChartResponse:
    birth_localized = birth.model_copy(update={"lang": lang})
    utc_off, std_off, dst_off, summary = _resolve_birth_offsets(birth_localized, lang=lang)
    return calculate_natal_chart(
        birth=birth_localized,
        resolved_utc_offset=utc_off,
        resolved_std_offset=std_off,
        resolved_dst_offset=dst_off,
        resolved_timezone_summary=summary,
    )


def _build_markdown_bundle(req: MarkdownExportRequest) -> MarkdownExportResponse:
    lang = req.lang or req.natal.lang or "tr"
    natal = _compute_natal_with_lang(req.natal, lang)

    today_iso = date.today().isoformat()
    transit_res = None
    if req.include_transits:
        t_req = TransitSnapshotRequest(
            natal=req.natal.model_copy(update={"lang": lang}),
            transit_date=req.transit_date or today_iso,
            transit_time="12:00",
            transit_utc_offset_hours=3.0,
            orb_mode="tight_1deg",
            slow_planets_only=False,
            lang=lang,
        )
        transit_res = calculate_transit_snapshot(t_req, natal)

    prog_res = None
    if req.include_progressions:
        p_req = ProgressionRequest(
            natal=req.natal.model_copy(update={"lang": lang}),
            target_date=req.progression_date or today_iso,
            lang=lang,
        )
        prog_res = calculate_progressions(p_req, natal)

    synastry_res = None
    if (req.include_synastry or req.focus_mode == "synastry") and req.partner is not None:
        chart2 = _compute_natal_with_lang(req.partner, lang)
        s_req = SynastryRequest(
            person1=req.natal.model_copy(update={"lang": lang}),
            person2=req.partner.model_copy(update={"lang": lang}),
            orb_mode="standard",
            include_minor_aspects=False,
            lang=lang,
        )
        synastry_res = calculate_synastry(s_req, natal, chart2)

    req_localized = req.model_copy(update={"lang": lang})
    return generate_markdown_report(
        req=req_localized,
        natal=natal,
        transit=transit_res,
        progression=prog_res,
        synastry=synastry_res,
    )


@app.get("/api/health")
def health_check():
    return {"status": "ok", "app": "Astrologer", "studio": "Riffs & Rivets", "version": "2.0.0"}


@app.get("/api/cities", response_model=List[CityMatch])
def api_search_cities(
    q: str = Query(default="", description="City or country query"),
    limit: int = Query(default=20, ge=1, le=50),
    lang: LanguageCode = Query(default="tr", description="Language code: tr, en, fr"),
):
    if not q or not q.strip():
        return []
    return search_cities(q.strip(), limit=limit, lang=lang)


@app.post("/api/timezone/resolve", response_model=TimezoneResolutionResponse)
def api_resolve_timezone(req: TimezoneResolutionRequest):
    try:
        return resolve_timezone(req.date, req.time, req.timezone, lang=req.lang)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Timezone resolution failed: {exc}") from exc


@app.post("/api/chart/preview", response_model=QuickPreviewResponse)
def api_calculate_preview(birth: BirthDataInput):
    try:
        lang = birth.lang or "tr"
        utc_off, _, _, summary = _resolve_birth_offsets(birth, lang=lang)
        return calculate_quick_preview(
            birth=birth,
            resolved_utc_offset=utc_off,
            resolved_timezone_summary=summary,
        )
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Preview calculation error: {exc}") from exc


@app.post("/api/chart/natal", response_model=NatalChartResponse)
def api_calculate_natal(birth: BirthDataInput):
    try:
        desktop_bridge.set_context(birth.name, lang=birth.lang or "tr")
        return _compute_natal_with_lang(birth, birth.lang)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Natal chart calculation error: {exc}") from exc


@app.post("/api/chart/transits/snapshot", response_model=TransitSnapshotResponse)
def api_transit_snapshot(req: TransitSnapshotRequest):
    try:
        natal = _compute_natal_with_lang(req.natal, req.lang)
        return calculate_transit_snapshot(req, natal)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Transit snapshot error: {exc}") from exc


@app.post("/api/chart/transits/scan", response_model=TransitScanResponse)
def api_transit_scan(req: TransitScanRequest):
    try:
        natal = _compute_natal_with_lang(req.natal, req.lang)
        return scan_transits(req, natal)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Transit scan error: {exc}") from exc


@app.post("/api/chart/progressions", response_model=ProgressionResponse)
def api_progressions(req: ProgressionRequest):
    try:
        natal = _compute_natal_with_lang(req.natal, req.lang)
        return calculate_progressions(req, natal)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Progressions error: {exc}") from exc


@app.post("/api/chart/synastry", response_model=SynastryResponse)
def api_synastry(req: SynastryRequest):
    try:
        chart1 = _compute_natal_with_lang(req.person1, req.lang)
        chart2 = _compute_natal_with_lang(req.person2, req.lang)
        return calculate_synastry(req, chart1, chart2)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Synastry calculation error: {exc}") from exc


@app.post("/api/export/markdown", response_model=MarkdownExportResponse)
def api_export_markdown(req: MarkdownExportRequest):
    try:
        return _build_markdown_bundle(req)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Markdown export error: {exc}") from exc


# --- Phase 2: Explorer Endpoints (.as Folder Scanner & Saved AI Readings Archive) ---


@app.post("/api/explorer/scan-folder", response_model=ExternalFolderScanResponse)
def api_scan_folder(req: ExternalFolderScanRequest):
    try:
        return scan_external_chart_folder(req.folder_path)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Folder scan failed: {exc}") from exc


@app.get("/api/explorer/readings", response_model=List[SavedReadingItem])
def api_list_readings(profile_name: Optional[str] = Query(default=None)):
    return list_saved_readings(profile_name=profile_name)


@app.get("/api/explorer/readings/{reading_id}", response_model=SavedReadingDetail)
def api_get_reading(reading_id: str):
    detail = get_saved_reading(reading_id)
    if detail is None:
        raise HTTPException(status_code=404, detail="Reading not found.")
    return detail


@app.post("/api/explorer/readings", response_model=SavedReadingDetail)
def api_save_reading(req: SaveReadingRequest):
    return save_reading(req)


@app.delete("/api/explorer/readings/{reading_id}")
def api_delete_reading(reading_id: str):
    deleted = delete_reading(reading_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Reading not found.")
    return {"ok": True}


# --- Phase 2: Desktop Embedded Gemini Browser Bridge Endpoints ---


@app.get("/api/desktop/state", response_model=DesktopStateResponse)
def api_desktop_state():
    return DesktopStateResponse(**desktop_bridge.get_state_dict())


@app.post("/api/desktop/ask-gemini", response_model=AskGeminiDesktopResponse)
def api_ask_gemini_desktop(req: AskGeminiDesktopRequest):
    try:
        md_req = MarkdownExportRequest(
            natal=req.natal,
            focus_mode=req.focus_mode,
            include_transits=req.include_transits,
            transit_date=req.transit_date,
            include_progressions=req.include_progressions,
            progression_date=req.progression_date,
            include_synastry=req.include_synastry,
            partner=req.partner,
            custom_question=req.custom_question,
            lang=req.lang,
        )
        bundle = _build_markdown_bundle(md_req)
        target_url = AI_TARGET_URLS.get(req.target_ai, AI_TARGET_URLS["gemini"])

        desktop_bridge.set_context(
            profile_name=req.natal.name,
            focus_mode=req.focus_mode,
            lang=req.lang,
            prompt_used=bundle.ai_prompt_only,
        )

        dispatched = False
        if desktop_bridge.desktop_mode:
            desktop_bridge.update_ui_state(
                browser_visible=True,
                layout_mode="split" if desktop_bridge.layout_mode == "app_only" else desktop_bridge.layout_mode,
            )
            desktop_bridge.enqueue(
                "inject_prompt",
                prompt=bundle.ai_prompt_only,
                auto_send=req.auto_send,
                target_url=target_url,
                target_ai=req.target_ai,
                profile_name=req.natal.name,
                focus_mode=req.focus_mode,
                lang=req.lang,
            )
            dispatched = True

        return AskGeminiDesktopResponse(
            dispatched_to_embedded_browser=dispatched,
            target_url=target_url,
            prompt_text=bundle.ai_prompt_only,
            markdown_full=bundle.markdown,
            filename=bundle.filename,
        )
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Ask Gemini bridge error: {exc}") from exc


@app.post("/api/desktop/browser", response_model=DesktopStateResponse)
def api_control_desktop_browser(req: BrowserControlRequest):
    if req.profile_name:
        desktop_bridge.set_context(
            profile_name=req.profile_name,
            focus_mode=req.focus_mode,
            lang=req.lang,
        )
    if desktop_bridge.desktop_mode:
        if req.action == "show_split":
            desktop_bridge.update_ui_state(browser_visible=True, layout_mode="split")
        elif req.action == "show_full":
            desktop_bridge.update_ui_state(browser_visible=True, layout_mode="browser_full")
        elif req.action == "hide":
            desktop_bridge.update_ui_state(browser_visible=False, layout_mode="app_only")
        elif req.action == "toggle":
            next_vis = not desktop_bridge.browser_visible
            desktop_bridge.update_ui_state(
                browser_visible=next_vis,
                layout_mode="split" if next_vis else "app_only",
            )
        desktop_bridge.enqueue(
            req.action,
            url=req.url,
            profile_name=req.profile_name,
            title=req.title,
            focus_mode=req.focus_mode,
            lang=req.lang,
        )
    return DesktopStateResponse(**desktop_bridge.get_state_dict())


# --- Profiles & Astrolog .as File Endpoints ---


@app.get("/api/profiles", response_model=List[SavedProfile])
def api_list_profiles():
    return list_profiles()


@app.post("/api/profiles", response_model=SavedProfile)
def api_save_profile(payload: ProfileSavePayload):
    return save_profile(
        birth_data=payload.birth_data,
        notes=payload.notes,
        profile_id=payload.id,
    )


@app.delete("/api/profiles/{profile_id}")
def api_delete_profile(profile_id: str):
    deleted = delete_profile(profile_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Profile not found.")
    return {"ok": True}


@app.post("/api/astrolog/import", response_model=BirthDataInput)
def api_import_astrolog(payload: AstrologImportPayload):
    try:
        return parse_astrolog_as_content(payload.content)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Invalid Astrolog (.as) file: {exc}") from exc


@app.post("/api/astrolog/export", response_model=AstrologExportResponse)
def api_export_astrolog(birth: BirthDataInput):
    try:
        _, std_off, dst_off, _ = _resolve_birth_offsets(birth, lang=birth.lang)
        content = export_astrolog_as_content(birth, std_off, dst_off)
        safe_name = "".join(ch if ch.isalnum() or ch in ("-", "_") else "_" for ch in birth.name).strip("_") or "chart"
        return AstrologExportResponse(filename=f"{safe_name}.as", content=content)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Astrolog (.as) export failed: {exc}") from exc


# Serve compiled frontend SPA when `frontend/dist` exists
if (FRONTEND_DIST / "assets").exists():
    app.mount("/assets", StaticFiles(directory=str(FRONTEND_DIST / "assets")), name="assets")


@app.get("/{full_path:path}")
def serve_spa(full_path: str):
    if full_path.startswith("api/"):
        raise HTTPException(status_code=404, detail="API endpoint not found.")
    candidate = FRONTEND_DIST / full_path
    if full_path and candidate.is_file():
        return FileResponse(str(candidate))
    index_file = FRONTEND_DIST / "index.html"
    if index_file.is_file():
        return FileResponse(str(index_file))
    return {
        "message": "Astrologer Lite API v2.0 running. Frontend dist not built yet.",
        "docs": "/docs",
    }
