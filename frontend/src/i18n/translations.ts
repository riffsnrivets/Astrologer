import type { FocusMode, LanguageCode, SynastryCategory } from '../types/astrology';

export interface TranslationDict {
  app: {
    title: string;
    subtitle: string;
    openBirthMenu: string;
    collapseSidebar: string;
    expandSidebar: string;
    editBirthTooltip: string;
    selectChartBtn: string;
    daylightMode: string;
    nightMode: string;
    switchToLight: string;
    switchToDark: string;
    langSwitcherLabel: string;
    updating: string;
    calculatingNatal: string;
    preparingData: string;
    retry: string;
    toastPngOk: string;
    toastPngFail: string;
    toastSvgOk: string;
    toastSvgFail: string;
    toastProfileLoaded: string;
    toastProfileSaved: string;
    toastProfileSaveErr: string;
    toastProfileDeleted: string;
    toastProfileDeleteErr: string;
    genericNatalError: string;
    genericTransitError: string;
    genericProgressionError: string;
    genericSynastryError: string;
  };
  tabs: {
    natal: string;
    natalShort: string;
    transits: string;
    transitsShort: string;
    progressions: string;
    progressionsShort: string;
    synastry: string;
    synastryShort: string;
    starsParts: string;
    starsPartsShort: string;
    aiExport: string;
    aiExportShort: string;
  };
  wheel: {
    ringNatal: string;
    ringTransit: string;
    ringProgression: string;
    ringSynastry: string;
    outerTransitLabel: string;
    outerProgressionLabel: string;
    showMinorAspects: string;
    downloadPng: string;
    downloadSvg: string;
    downloadPngTitle: string;
    downloadSvgTitle: string;
  };
  birthForm: {
    sectionTitle: string;
    closePanel: string;
    nameLabel: string;
    namePlaceholder: string;
    dateLabel: string;
    timeLabel: string;
    locationLabel: string;
    locationPlaceholder: string;
    searchingCities: string;
    noCitiesFound: string;
    citySearchError: string;
    editCoords: string;
    hideCoords: string;
    latLabel: string;
    lonLabel: string;
    ianaTzLabel: string;
    northDir: string;
    southDir: string;
    eastDir: string;
    westDir: string;
    tzManualLocked: string;
    tzResetAuto: string;
    tzManualSub: string;
    tzChecking: string;
    tzErrorFallback: string;
    tzDstActive: string;
    tzTotal: string;
    tzNoDst: string;
    tzPromptSelect: string;
    tzLockToggle: string;
    manualUtcLabel: string;
    manualDstMark: string;
    houseSystemLabel: string;
    nodeLabel: string;
    nodeMean: string;
    nodeTrue: string;
    nodeMeanTitle: string;
    nodeTrueTitle: string;
    calculatingBtn: string;
    calculateBtn: string;
    importAs: string;
    exportAs: string;
    importAsSuccess: string;
    importAsErr: string;
    exportAsSuccess: string;
    exportAsErr: string;
    savedChartsTitle: string;
    hide: string;
    show: string;
    notePlaceholder: string;
    saveBtn: string;
    noSavedCharts: string;
    deleteChartLabel: string;
    liveGuideTitle: string;
    liveAsc: string;
    liveSun: string;
    liveMoon: string;
    liveUpdating: string;
    liveHousePrefix: string;
  };
  natal: {
    ascLabel: string;
    ascSub: string;
    sunLabel: string;
    sunSubSuffix: string;
    moonLabel: string;
    moonSubSuffix: string;
    mcLabel: string;
    mcSub: string;
    houseShort: string;
    dayChart: string;
    nightChart: string;
    houseSystemPrefix: string;
    balanceTitle: string;
    dominantPrefix: string;
    elementsSubtitle: string;
    modalitiesSubtitle: string;
    planetsTitle: string;
    planetsSub: string;
    clearSelection: string;
    colPlanet: string;
    colSignDeg: string;
    colHouse: string;
    colStatusDignity: string;
    colTip: string;
    retroBadge: string;
    directLabel: string;
    tipBtnTitle: string;
    housesTitle: string;
    rulerPrefix: string;
    aspectsTitle: string;
    aspectsSub: string;
    filterMajor: string;
    filterAll: string;
    filterOnlySelected: string;
    noMatchingAspects: string;
    colPoint1: string;
    colAspect: string;
    colPoint2: string;
    colOrb: string;
    colNature: string;
    applyingShort: string;
    separatingShort: string;
    natureSoft: string;
    natureHard: string;
    natureNeutral: string;
  };
  transits: {
    modeSnapshot: string;
    modeScan: string;
    snapshotTitle: string;
    snapshotSub: string;
    nowBtn: string;
    dateLabel: string;
    timeLabel: string;
    utcOffsetLabel: string;
    updateBtn: string;
    tightOrbBtn: string;
    standardOrbBtn: string;
    slowOnlyLabel: string;
    loadingSnapshot: string;
    activeAspectsTitle: string;
    noAspectsInOrb: string;
    colTransitPlanet: string;
    colNatalPoint: string;
    planetsHouseTitle: string;
    natalHouseSuffix: string;
    colMotion: string;
    scanTitle: string;
    scanSub: string;
    quick3m: string;
    quick6m: string;
    quick1y: string;
    scanStartLabel: string;
    scanEndLabel: string;
    scanningBtn: string;
    scanBtn: string;
    majorOnlyLabel: string;
    scanErrorFallback: string;
    scanResultsTitle: string;
    scanEmptyResults: string;
    scanInitialHint: string;
    natalPrefix: string;
  };
  progressions: {
    title: string;
    subtitle: string;
    minus1y: string;
    todayBtn: string;
    plus1y: string;
    targetDateLabel: string;
    calculateBtn: string;
    ageLabel: string;
    yearsUnit: string;
    ephemerisDateLabel: string;
    loading: string;
    progMoonTitle: string;
    progSunTitle: string;
    progAscTitle: string;
    progMcTitle: string;
    natalHouseLabel: string;
    progHouseShort: string;
    currApproachSub: string;
    currCareerSub: string;
    progMoonTip: string;
    aspectsTitle: string;
    aspectsSub: string;
    scopeToNatal: string;
    scopeInternal: string;
    noAspects: string;
    colProgressed: string;
    colProgPoint1: string;
    colProgPoint2: string;
    planetsTitle: string;
    colProgHouse: string;
    housesTitle: string;
  };
  synastry: {
    title: string;
    subtitle: string;
    partnerSectionTitle: string;
    loadFromProfileLabel: string;
    selectProfilePlaceholder: string;
    importPartnerAs: string;
    importPartnerSuccess: string;
    editPartnerToggle: string;
    hidePartnerToggle: string;
    orbStandardBtn: string;
    orbTightBtn: string;
    includeMinorLabel: string;
    recalcBtn: string;
    calculating: string;
    scoreLabel: string;
    scoreOutOf100: string;
    harmoniousLabel: string;
    challengingLabel: string;
    conjunctionLabel: string;
    tightCountLabel: string;
    highlightsTitle: string;
    highlightsEmpty: string;
    overlaysTitle: string;
    overlaysSub: string;
    overlayP2InP1: string;
    overlayP1InP2: string;
    colPartnerHouse: string;
    aspectsTitle: string;
    aspectsSub: string;
    filterAll: string;
    filterSoft: string;
    filterHard: string;
    filterTight: string;
    noAspects: string;
    categories: Record<SynastryCategory, string>;
  };
  starsParts: {
    starsTitle: string;
    starsSub: string;
    starsEmpty: string;
    magLabel: string;
    magTitle: string;
    conjunctSuffix: string;
    orbPrefix: string;
    partsTitle: string;
    partsSub: string;
    dayFormulaActive: string;
    nightFormulaActive: string;
    partsEmpty: string;
  };
  aiExport: {
    title: string;
    subtitle: string;
    refreshBtn: string;
    includeTransits: string;
    includeProgressions: string;
    includeSynastry: string;
    customQuestionLabel: string;
    customQuestionPlaceholder: string;
    copyAllBtn: string;
    copiedAllBtn: string;
    copyPromptBtn: string;
    copiedPromptBtn: string;
    downloadMdBtn: string;
    copyAllLabel: string;
    copyPromptLabel: string;
    clipboardBlocked: string;
    mdDownloaded: string;
    phase2Title: string;
    phase2Badge: string;
    phase2Desc: string;
    phase2Btn: string;
    phase2Toast: string;
    previewTitle: string;
    charsUnit: string;
    loading: string;
    errorFallback: string;
  };
  focusModes: Record<FocusMode, { label: string; desc: string }>;
  houseSystems: Record<string, { label: string; hint: string }>;
  elements: {
    fire: { label: string; desc: string };
    earth: { label: string; desc: string };
    air: { label: string; desc: string };
    water: { label: string; desc: string };
  };
  modalities: {
    cardinal: { label: string; desc: string };
    fixed: { label: string; desc: string };
    mutable: { label: string; desc: string };
  };
  sidebar: {
    birthTab: string;
    explorerTab: string;
  };
  explorer: {
    searchPlaceholder: string;
    externalFolderTitle: string;
    editFolderPath: string;
    hideFolderPath: string;
    folderPathPlaceholder: string;
    refreshFolder: string;
    scanningFolder: string;
    folderNotFound: string;
    folderEmpty: string;
    loadAsPerson1Hint: string;
    loadAsPartnerBtn: string;
    loadedPartnerToast: string;
    loadedPerson1Toast: string;
    profilesTreeTitle: string;
    addReadingBtn: string;
    otherGeneralGroup: string;
    noReadingsInFolder: string;
    noMatchesFilter: string;
    addReadingTitle: string;
    readingTitleLabel: string;
    readingTitlePlaceholder: string;
    readingProfileLabel: string;
    readingSourceAiLabel: string;
    readingContentLabel: string;
    readingContentPlaceholder: string;
    saveReadingBtn: string;
    cancelBtn: string;
    readingSavedToast: string;
    readingDeletedToast: string;
    readingLoadErr: string;
    viewerCopyBtn: string;
    viewerCopiedBtn: string;
    viewerDownloadBtn: string;
    viewerDeleteBtn: string;
    viewerCloseBtn: string;
    viewerPromptUsed: string;
    viewerFocusPrefix: string;
  };
  geminiBridge: {
    askButton: string;
    desktopSplitBtn: string;
    desktopFullBtn: string;
    desktopHideBtn: string;
    desktopSaveRespBtn: string;
    archiveUpdatedToast: string;
    responseSavedToast: string;
    responseSaveErr: string;
    modalTitle: string;
    modalSubtitle: string;
    presetQuestionsLabel: string;
    presets: string[];
    customQuestionLabel: string;
    customQuestionPlaceholder: string;
    targetAiLabel: string;
    autoSendLabel: string;
    sendBtn: string;
    sendingBtn: string;
    dispatchedToast: string;
    openedWebToast: string;
    activeBridgeTitle: string;
    activeBridgeBadge: string;
    activeBridgeDescDesktop: string;
    activeBridgeDescWeb: string;
    sendToExplorerBtn: string;
    sendToWebBtn: string;
    captureResponseBtn: string;
  };
  about: {
    aboutBtn: string;
    modalTitle: string;
    versionBadge: string;
    studioHeadline: string;
    mottoQuote: string;
    mottoLocalizedSub: string;
    popoverDesc: string;
    moreDetailsBtn: string;
    storyTitle: string;
    storyBody: string;
    cards: {
      engine: { title: string; desc: string };
      modules: { title: string; desc: string };
      humanFirst: { title: string; desc: string };
      multilingual: { title: string; desc: string };
    };
    footerText: string;
    closeBtn: string;
  };
}

export const TRANSLATIONS: Record<LanguageCode, TranslationDict> = {
  tr: {
    app: {
      title: 'Astrologer',
      subtitle: 'Hassas Efemeris & Çok Dilli Astroloji Stüdyosu',
      openBirthMenu: 'Doğum Bilgileri ve Profilleri Aç',
      collapseSidebar: 'Sol Paneli Daralt',
      expandSidebar: 'Sol Paneli Genişlet',
      editBirthTooltip: 'Doğum bilgilerini düzenlemek için tıklayın',
      selectChartBtn: 'Harita Seç',
      daylightMode: 'Gündüz',
      nightMode: 'Gece',
      switchToLight: 'Gündüz temasına geç',
      switchToDark: 'Gece temasına geç',
      langSwitcherLabel: 'Uygulama Dili',
      updating: 'Güncelleniyor...',
      calculatingNatal: 'Doğum haritası hesaplanıyor...',
      preparingData: 'Harita verileri hazırlanıyor...',
      retry: 'Tekrar Dene',
      toastPngOk: 'Harita PNG görseli indirildi.',
      toastPngFail: 'PNG dışa aktarımı başarısız oldu.',
      toastSvgOk: 'Harita SVG vektörü indirildi.',
      toastSvgFail: 'SVG dışa aktarımı başarısız oldu.',
      toastProfileLoaded: '"{name}" haritası yüklendi.',
      toastProfileSaved: '"{name}" profili kaydedildi.',
      toastProfileSaveErr: 'Profil kaydedilemedi.',
      toastProfileDeleted: 'Kayıtlı harita silindi.',
      toastProfileDeleteErr: 'Profil silinemedi.',
      genericNatalError: 'Doğum haritası hesaplanırken bir hata oluştu.',
      genericTransitError: 'Transitler hesaplanamadı.',
      genericProgressionError: 'İlerletim hesaplanamadı.',
      genericSynastryError: 'Sinastri analizi hesaplanamadı.',
    },
    tabs: {
      natal: 'Natal Harita',
      natalShort: 'Natal',
      transits: 'Transitler',
      transitsShort: 'Transit',
      progressions: 'İlerletim',
      progressionsShort: 'İlerletim',
      synastry: 'Sinastri',
      synastryShort: 'Sinastri',
      starsParts: 'Yıldızlar & Arap N.',
      starsPartsShort: 'Yıldızlar',
      aiExport: 'AI Yorum (.md)',
      aiExportShort: 'AI .md',
    },
    wheel: {
      ringNatal: 'Natal Tek Çark',
      ringTransit: 'Natal + Transit Çift Çark',
      ringProgression: 'Natal + İlerletim Çift Çark',
      ringSynastry: 'Sinastri Çift Çark',
      outerTransitLabel: 'Transit',
      outerProgressionLabel: 'İlerletim (Progressed)',
      showMinorAspects: 'Minör Açıları Göster',
      downloadPng: 'PNG İndir',
      downloadSvg: 'SVG İndir',
      downloadPngTitle: 'Çarkı yüksek çözünürlüklü PNG görseli olarak indir',
      downloadSvgTitle: 'Çarkı vektörel SVG dosyası olarak indir',
    },
    birthForm: {
      sectionTitle: 'Doğum Bilgileri',
      closePanel: 'Paneli Kapat',
      nameLabel: 'Harita Adı / Kişi',
      namePlaceholder: 'Örn. Clara Bennett',
      dateLabel: 'Doğum Tarihi',
      timeLabel: 'Doğum Saati',
      locationLabel: 'Doğum Yeri (Çevrimdışı Şehir Arama)',
      locationPlaceholder: 'Şehir yazın (örn. İstanbul, Dakar, Berlin)...',
      searchingCities: 'Şehirler aranıyor...',
      noCitiesFound: 'Eşleşen şehir bulunamadı.',
      citySearchError: 'Şehir araması başarısız.',
      editCoords: 'Koordinat Düzenle',
      hideCoords: 'Koordinatı Gizle',
      latLabel: 'Enlem (+K / -G)',
      lonLabel: 'Boylam (+D / -B)',
      ianaTzLabel: 'IANA Saat Dilimi',
      northDir: 'K',
      southDir: 'G',
      eastDir: 'D',
      westDir: 'B',
      tzManualLocked: 'Saat Dilimi Elle Kilitli',
      tzResetAuto: 'Otomatiğe Dön',
      tzManualSub:
        'Otomatik tarihsel yaz saati (DST) kontrolü devre dışı; elle girilen saat farkı uygulanıyor.',
      tzChecking: 'Tarihsel saat dilimi ve yaz saati (DST) kontrol ediliyor...',
      tzErrorFallback: 'Saat dilimi doğrulanamadı.',
      tzDstActive: 'Yaz Saati Aktif',
      tzTotal: 'Toplam',
      tzNoDst: 'Yaz saati yok',
      tzPromptSelect: 'Saat dilimi doğrulaması için şehir ve tarih seçin.',
      tzLockToggle: 'Saat Dilimini Elle Kilitle',
      manualUtcLabel: 'Toplam UTC Farkı (Saat)',
      manualDstMark: 'Yaz Saati (DT) İşaretle',
      houseSystemLabel: 'Ev Sistemi',
      nodeLabel: 'Ay Düğümü',
      nodeMean: 'Ortalama',
      nodeTrue: 'Gerçek',
      nodeMeanTitle: 'Ortalama Ay Düğümü (Mean Node)',
      nodeTrueTitle: 'Gerçek Ay Düğümü (True Node)',
      calculatingBtn: 'Harita Hesaplanıyor...',
      calculateBtn: 'Haritayı Hesapla',
      importAs: '.as İçe Aktar',
      exportAs: '.as Dışa Aktar',
      importAsSuccess: '"{file}" içe aktarıldı ve harita hesaplandı.',
      importAsErr: '.as dosyası içe aktarılamadı.',
      exportAsSuccess: '"{file}" indirildi.',
      exportAsErr: '.as dosyası dışa aktarılamadı.',
      savedChartsTitle: 'Kayıtlı Haritalar',
      hide: 'Gizle',
      show: 'Göster',
      notePlaceholder: 'Kısa not (isteğe bağlı)...',
      saveBtn: 'Kaydet',
      noSavedCharts:
        'Henüz kayıtlı harita yok. Yukarıdan mevcut haritayı kaydedebilirsiniz.',
      deleteChartLabel: 'Haritayı Sil',
      liveGuideTitle: 'Canlı Burç Rehberi',
      liveAsc: 'Yükselen (ASC)',
      liveSun: 'Güneş',
      liveMoon: 'Ay',
      liveUpdating: 'Güncelleniyor...',
      liveHousePrefix: 'E',
    },
    natal: {
      ascLabel: 'Yükselen (ASC)',
      ascSub: 'Dış dünyaya açılan kapı',
      sunLabel: 'Güneş Burcu',
      sunSubSuffix: 'Öz kimlik',
      moonLabel: 'Ay Burcu',
      moonSubSuffix: 'İçsel dünya',
      mcLabel: 'Tepe Noktası (MC)',
      mcSub: 'Kariyer & yönelim',
      houseShort: 'Ev',
      dayChart: 'Gündüz Haritası',
      nightChart: 'Gece Haritası',
      houseSystemPrefix: 'Ev Sistemi',
      balanceTitle: 'Element ve Nitelik Dengesi',
      dominantPrefix: 'Baskın',
      elementsSubtitle: 'Element Dağılımı',
      modalitiesSubtitle: 'Nitelik Dağılımı',
      planetsTitle: 'Gezegenler ve Noktalar',
      planetsSub:
        'Çark üzerinde vurgulamak için satıra tıklayın; anlamını görmek için ? simgesine dokunun.',
      clearSelection: 'Seçimi Temizle',
      colPlanet: 'Gezegen',
      colSignDeg: 'Burç ve Derece',
      colHouse: 'Ev',
      colStatusDignity: 'Durum / Asalet',
      colTip: 'İpucu',
      retroBadge: '℞ Retro',
      directLabel: 'Düz',
      tipBtnTitle: 'Yeni başlayanlar için sade açıklama',
      housesTitle: 'Ev Başlangıçları ve Yöneticileri',
      rulerPrefix: 'Yönetici',
      aspectsTitle: 'Natal Açılar',
      aspectsSub: 'Gezegenlerin birbirleriyle kurduğu geometrik etkileşimler.',
      filterMajor: 'Majör',
      filterAll: 'Tümü',
      filterOnlySelected: 'Sadece',
      noMatchingAspects: 'Seçili filtrelere uygun açı bulunamadı.',
      colPoint1: 'Nokta 1',
      colAspect: 'Açı',
      colPoint2: 'Nokta 2',
      colOrb: 'Orb',
      colNature: 'Nitelik',
      applyingShort: '↗ Uyg.',
      separatingShort: '↘ Ayr.',
      natureSoft: 'Uyumlu',
      natureHard: 'Zorlayıcı',
      natureNeutral: 'Kavuşum / Nötr',
    },
    transits: {
      modeSnapshot: 'Anlık Transit Görünümü',
      modeScan: 'Tarih Aralığı Kesin Temas Taraması',
      snapshotTitle: 'Anlık Gökyüzü & Çift Çark Senkronu',
      snapshotSub:
        'Seçtiğiniz tarih ve saatteki gezegenler haritanızın dış halkasında otomatik görüntülenir.',
      nowBtn: 'Şu An',
      dateLabel: 'Transit Tarihi',
      timeLabel: 'Saat',
      utcOffsetLabel: 'Saat Dilimi (UTC)',
      updateBtn: 'Güncelle',
      tightOrbBtn: 'Sıkı 1° Orb (Net Etki)',
      standardOrbBtn: 'Standart 3° Orb',
      slowOnlyLabel: 'Sadece Yavaş Gezegenler (Jüpiter–Plüton)',
      loadingSnapshot: 'Anlık transitler hesaplanıyor...',
      activeAspectsTitle: 'Aktif Transit Açıları',
      noAspectsInOrb:
        'Bu hassasiyet ayarında aktif transit açısı bulunmuyor. Standart 3° Orb modunu deneyebilirsiniz.',
      colTransitPlanet: 'Transit Gezegen',
      colNatalPoint: 'Natal Nokta',
      planetsHouseTitle: 'Transit Gezegenlerin Natal Ev Yerleşimleri',
      natalHouseSuffix: 'Natal Ev',
      colMotion: 'Hareket',
      scanTitle: 'Kesin Temas Zaman Çizelgesi Tarayıcısı',
      scanSub:
        "Yavaş gezegenlerin doğum haritanızdaki noktalara tam (0°00' orb) açı yaptığı kesin tarih ve saatleri bulur.",
      quick3m: 'Önümüzdeki 3 Ay',
      quick6m: 'Önümüzdeki 6 Ay',
      quick1y: 'Önümüzdeki 1 Yıl',
      scanStartLabel: 'Başlangıç Tarihi',
      scanEndLabel: 'Bitiş Tarihi',
      scanningBtn: 'Taranıyor...',
      scanBtn: 'Takvimi Tara',
      majorOnlyLabel: 'Sadece Majör Açılar (0°, 60°, 90°, 120°, 180°)',
      scanErrorFallback: 'Transit taraması başarısız oldu.',
      scanResultsTitle: 'Bulunan Kesin Temaslar',
      scanEmptyResults:
        'Seçilen tarih aralığında kriterlere uyan kesin temas bulunamadı.',
      scanInitialHint:
        'Tarih aralığı seçip Takvimi Tara butonuna basarak önemli gezegen temaslarının kesin tarihlerini listeleyin.',
      natalPrefix: 'Natal',
    },
    progressions: {
      title: 'İkincil İlerletim (Secondary Progressions)',
      subtitle:
        'Klasik "1 Gün = 1 Yıl" yöntemiyle içsel olgunlaşma ve duygusal evreleri gösterir; dış halkada çarkla senkronlanır.',
      minus1y: '-1 Yıl',
      todayBtn: 'Bugün',
      plus1y: '+1 Yıl',
      targetDateLabel: 'Hedef Tarih',
      calculateBtn: 'İlerletimi Hesapla',
      ageLabel: 'Yaş',
      yearsUnit: 'yıl',
      ephemerisDateLabel: 'Karşılık Gelen Efemeris Tarihi',
      loading: 'İkincil ilerletim hesaplanıyor...',
      progMoonTitle: 'İlerletilmiş Ay (2.5 Yılda Bir Değişir)',
      progSunTitle: 'İlerletilmiş Güneş',
      progAscTitle: 'İlerletilmiş Yükselen (ASC)',
      progMcTitle: 'İlerletilmiş MC',
      natalHouseLabel: 'Natal Ev',
      progHouseShort: 'İler. Ev',
      currApproachSub: 'Güncel dış yaklaşım',
      currCareerSub: 'Gelişen kariyer odağı',
      progMoonTip:
        'İlerletilmiş Ay yaklaşık her 28 ayda bir burç değiştirir ve o dönemdeki duygusal önceliklerinizi, nereye odaklanmak istediğinizi gösterir.',
      aspectsTitle: 'İlerletim Açıları',
      aspectsSub:
        '1.5° hassas orb ile doğum haritanıza veya kendi içindeki açılara odaklanır.',
      scopeToNatal: 'İlerletim → Natal',
      scopeInternal: 'Kendi İçi',
      noAspects:
        'Bu tarih için 1.5° hassas orb aralığında aktif açı bulunmuyor.',
      colProgressed: 'İlerletilmiş',
      colProgPoint1: 'İler. Nokta 1',
      colProgPoint2: 'İler. Nokta 2',
      planetsTitle: 'İlerletilmiş Gezegen Konumları',
      colProgHouse: 'İler. Ev',
      housesTitle: 'İlerletilmiş Ev Başlangıçları',
    },
    synastry: {
      title: 'Sinastri (İlişki Uyumu & Karşılaştırma)',
      subtitle:
        'İki doğum haritası arasındaki çekim, duygusal rezonans, ev izdüşümleri ve büyüme temalarını inceler.',
      partnerSectionTitle: '2. Kişi (Partner) Bilgileri',
      loadFromProfileLabel: 'Kayıtlı Profilden Doldur',
      selectProfilePlaceholder: 'Kayıtlı harita seçin...',
      importPartnerAs: 'Partner .as İçe Aktar',
      importPartnerSuccess: '"{file}" partner verisi olarak yüklendi.',
      editPartnerToggle: 'Bilgileri Düzenle',
      hidePartnerToggle: 'Formu Daralt',
      orbStandardBtn: 'Standart 4.5° Orb',
      orbTightBtn: 'Sıkı 2.0° Orb',
      includeMinorLabel: 'Minör Açıları Dahil Et',
      recalcBtn: 'Sinastriyi Hesapla',
      calculating: 'Sinastri hesaplanıyor...',
      scoreLabel: 'Uyum Rezonansı',
      scoreOutOf100: '/ 100',
      harmoniousLabel: 'Uyumlu Açı',
      challengingLabel: 'Dinamik / Zorlayıcı',
      conjunctionLabel: 'Kavuşum',
      tightCountLabel: 'Sıkı Temas (≤2°)',
      highlightsTitle: 'Öne Çıkan İlişki Temaları',
      highlightsEmpty:
        'Seçili orb ayarında öne çıkan kategori vurgusu bulunmadı.',
      overlaysTitle: 'Karşılıklı Ev İzdüşümleri',
      overlaysSub:
        'Gezegenlerin karşı tarafın haritasında hangi yaşam alanlarını tetiklediğini görün.',
      overlayP2InP1: '{p2} → {p1} Evlerinde',
      overlayP1InP2: '{p1} → {p2} Evlerinde',
      colPartnerHouse: 'Karşı Ev',
      aspectsTitle: 'Haritalar Arası Açılar',
      aspectsSub:
        'Çift çark üzerinde vurgulamak için herhangi bir açı satırına tıklayın.',
      filterAll: 'Tümü',
      filterSoft: 'Uyumlu',
      filterHard: 'Zorlayıcı',
      filterTight: 'Sıkı (≤2°)',
      noAspects: 'Bu filtreye uygun sinastri açısı bulunamadı.',
      categories: {
        romance_attraction: 'Romantizm & Çekim',
        emotional_harmony: 'Duygusal Uyum',
        soul_karmic: 'Ruhsal & Karmik Bağ',
        communication_mind: 'İletişim & Zihin',
        growth_challenge: 'Gelişim & Sınav',
      },
    },
    starsParts: {
      starsTitle: 'Sabit Yıldız Kavuşumları',
      starsSub:
        'Klasik astrolojide sabit yıldızlar yalnızca dar orb (≤ 1.5°) ile gezegen ve köşe noktalarla kavuştuğunda güçlü etki gösterir.',
      starsEmpty:
        'Bu haritada 1.5° dar orb içinde öne çıkan bir sabit yıldız kavuşumu bulunmadı.',
      magLabel: 'Kadir',
      magTitle:
        'Görünür parlaklık kadiri (küçük değer daha parlak yıldız demektir)',
      conjunctSuffix: 'ile Kavuşum',
      orbPrefix: 'Orb',
      partsTitle: 'Klasik Arap Noktaları',
      partsSub:
        'Güneşin ufuk çizgisinin üstünde veya altında olmasına göre klasik Gündüz / Gece formülleri otomatik seçilir.',
      dayFormulaActive: 'Gündüz Haritası Formülü Aktif',
      nightFormulaActive: 'Gece Haritası Formülü Aktif',
      partsEmpty: 'Arap noktası hesaplanamadı.',
    },
    aiExport: {
      title: 'AI Yorum Paketi Oluşturucu (.md)',
      subtitle:
        'Tüm astronomik hesaplamalarınızı Gemini, Claude veya ChatGPT gibi yapay zeka modellerinin hatasız okuyabileceği yapılandırılmış Markdown paketine dönüştürür.',
      refreshBtn: 'Paketi Yenile',
      includeTransits: 'Anlık Transitleri Dahil Et',
      includeProgressions: 'İkincil İlerletimi Dahil Et',
      includeSynastry: 'Sinastri (Partner) Analizini Dahil Et',
      customQuestionLabel: 'Özel Sorunuz (İsteğe Bağlı)',
      customQuestionPlaceholder:
        'Örn. Önümüzdeki 6 ayda iş değişikliği, ilişki dinamikleri veya eğitim açısından hangi temalar öne çıkıyor?',
      copyAllBtn: 'Tüm .md Paketi Kopyala',
      copiedAllBtn: 'Kopyalandı ✓',
      copyPromptBtn: 'Sadece AI Promptunu Kopyala',
      copiedPromptBtn: 'Prompt Kopyalandı ✓',
      downloadMdBtn: '.md Dosyası Olarak İndir',
      copyAllLabel: 'Tüm .md paketi',
      copyPromptLabel: 'AI Promptu',
      clipboardBlocked:
        'Panoya kopyalama tarayıcı tarafından engellendi; lütfen metni elle kopyalayın.',
      mdDownloaded: '"{file}" indirildi.',
      phase2Title: 'Gemini Entegre Tarayıcı Paneli',
      phase2Badge: 'Faz 2 Hazır Altyapı',
      phase2Desc:
        'Faz 2 güncellemesinde uygulama içi yerleşik Google / Gemini oturumu açan yan tarayıcıya bu .md veri paketi tek tıkla otomatik aktarılacaktır. Şimdilik aşağıdaki kısayolla paketi kopyalayıp Gemini’yi doğrudan açabilirsiniz.',
      phase2Btn: 'Paketi Kopyala ve Gemini’yi Aç',
      phase2Toast:
        'Tam .md paketi panoya kopyalandı! Gemini sekmesine yapıştırabilirsiniz.',
      previewTitle: 'Canlı Markdown (.md) Önizleme',
      charsUnit: 'karakter',
      loading: 'Markdown yorum paketi hazırlanıyor...',
      errorFallback: 'Markdown paketi oluşturulamadı.',
    },
    focusModes: {
      general: {
        label: 'Genel Doğum Haritası Analizi',
        desc: 'Güneş, Ay, Yükselen, element dengesi ve ana yaşam temalarının bütüncül yorumu.',
      },
      transit_forecast: {
        label: 'Dönemsel Transit & İlerletim Öngörüsü',
        desc: 'Aktif gökyüzü transitleri ve ikincil ilerletimin getirdiği güncel zamanlama analizi.',
      },
      career_purpose: {
        label: 'Kariyer & Yaşam Yolu',
        desc: 'MC, 10. ve 6. evler, Satürn, Jüpiter ve Ay Düğümleri ekseninde meslek ve potansiyel.',
      },
      karmic_stars_parts: {
        label: 'Sabit Yıldızlar & Karmik Noktalar',
        desc: 'Ay Düğümleri, Şiron, klasik Arap Noktaları ve sabit yıldız kavuşumlarına odaklanır.',
      },
      psychological: {
        label: 'Derin Psikolojik Sentez',
        desc: 'İçsel motivasyonlar, gölge temalar, 4/8/12. evler ve dönüşüm dinamikleri.',
      },
      synastry: {
        label: 'Sinastri & İlişki Uyumu',
        desc: 'İki harita arasındaki çekim, ev izdüşümleri, duygusal uyum ve ilişki dinamiklerini sentezler.',
      },
    },
    houseSystems: {
      P: {
        label: 'Placidus',
        hint: 'En yaygın modern ev sistemi; enleme göre ev boyutları değişir.',
      },
      W: {
        label: 'Whole Sign (Tam Burç)',
        hint: 'Geleneksel Helenistik sistem; yükselen burcun tamamı 1. ev sayılır.',
      },
      K: {
        label: 'Koch',
        hint: 'Doğum anındaki hareketi esas alan dinamik zaman bazlı sistem.',
      },
      E: {
        label: 'Eşit Ev (Equal)',
        hint: 'Yükselen derecesinden itibaren her ev tam 30° kabul edilir.',
      },
      R: {
        label: 'Regiomontanus',
        hint: 'Klasik soru ve saat astrolojisinde sık kullanılan küresel sistem.',
      },
      C: {
        label: 'Campanus',
        hint: 'Uzaysal ufuk ve başucu düzlemini temel alan klasik sistem.',
      },
    },
    elements: {
      fire: { label: 'Ateş', desc: 'Tutku, cesaret, girişim' },
      earth: { label: 'Toprak', desc: 'Somutluk, sabır, inşa' },
      air: { label: 'Hava', desc: 'Zihin, iletişim, sosyallik' },
      water: { label: 'Su', desc: 'Duygu, sezgi, empati' },
    },
    modalities: {
      cardinal: { label: 'Öncü', desc: 'Başlatma ve yön verme' },
      fixed: { label: 'Sabit', desc: 'Sürdürme ve derinleşme' },
      mutable: { label: 'Değişken', desc: 'Uyum ve esneklik' },
    },
    sidebar: {
      birthTab: 'Doğum Girişi',
      explorerTab: 'Explorer',
    },
    explorer: {
      searchPlaceholder: 'Klasördeki haritalar ve AI yorumlarında ara...',
      externalFolderTitle: 'Astro Klasörü (.as)',
      editFolderPath: 'Klasör Yolu',
      hideFolderPath: 'Yolu Gizle',
      folderPathPlaceholder: 'C:\\Users\\caner\\Desktop\\Astro',
      refreshFolder: 'Yenile',
      scanningFolder: 'Klasör taranıyor...',
      folderNotFound: 'Belirtilen klasör bulunamadı.',
      folderEmpty: 'Bu klasörde .as harita dosyası bulunamadı.',
      loadAsPerson1Hint: '1. Kişi (Ana Harita) olarak yüklemek için tıklayın',
      loadAsPartnerBtn: '♥ 2. Kişi',
      loadedPartnerToast: '"{name}" Sinastri partneri (2. kişi) olarak yüklendi.',
      loadedPerson1Toast: '"{name}" ana harita olarak yüklendi.',
      profilesTreeTitle: 'Profiller & Gemini Arşivi',
      addReadingBtn: '+ Yorum Ekle / Yapıştır',
      otherGeneralGroup: 'Diğer / Genel Haritalar',
      noReadingsInFolder: 'Henüz kayıtlı AI yorumu yok.',
      noMatchesFilter: 'Aramanızla eşleşen harita veya yorum bulunamadı.',
      addReadingTitle: 'AI Yorumu veya Not Kaydet',
      readingTitleLabel: 'Yorum Başlığı',
      readingTitlePlaceholder: 'Örn. 2026 Transit ve Kariyer Yorumu',
      readingProfileLabel: 'Kişi / Harita Adı',
      readingSourceAiLabel: 'Kaynak AI',
      readingContentLabel: 'Yorum İçeriği (Markdown)',
      readingContentPlaceholder: 'Gemini veya başka bir AI yanıtını buraya yapıştırın...',
      saveReadingBtn: 'Arşive Kaydet',
      cancelBtn: 'İptal',
      readingSavedToast: '"{title}" arşive kaydedildi.',
      readingDeletedToast: 'Kayıtlı yorum silindi.',
      readingLoadErr: 'Yorum içeriği yüklenemedi.',
      viewerCopyBtn: 'Markdown Kopyala',
      viewerCopiedBtn: 'Kopyalandı ✓',
      viewerDownloadBtn: '.md İndir',
      viewerDeleteBtn: 'Sil',
      viewerCloseBtn: 'Kapat',
      viewerPromptUsed: 'Kullanılan Prompt',
      viewerFocusPrefix: 'Odak',
    },
    geminiBridge: {
      askButton: "Gemini'ye Sor",
      desktopSplitBtn: 'Yan Yana',
      desktopFullBtn: 'Tam Tarayıcı',
      desktopHideBtn: 'Gizle',
      desktopSaveRespBtn: 'Yanıtı Kaydet',
      archiveUpdatedToast: 'Gemini yanıtı kişi arşivine kaydedildi!',
      responseSavedToast: 'Son AI yanıtı arşive kaydedildi.',
      responseSaveErr: 'Yanıt yakalanamadı veya kaydedilemedi.',
      modalTitle: "✨ Yapay Zekaya Sor (Gemini Köprüsü)",
      modalSubtitle:
        'Harita veriniz seçtiğiniz soruyla birlikte yapılandırılmış prompta dönüştürülüp doğrudan aktarılır.',
      presetQuestionsLabel: 'Hazır Örnek Sorular (Tıklayarak Ekleyin)',
      presets: [
        'Bu haritanın temel karakter dinamiklerini, güçlü yönlerini ve yaşam derslerini sade ve derinlikli özetle.',
        'Önümüzdeki 6 aydaki önemli transitler ve ikincil ilerletim etkileri kariyer ve kararlar açısından ne getiriyor?',
        'İlişki dinamiklerim, sevgi dilim ve bu haritadaki uyumlu/zorlayıcı bağlar neler?',
        'Kariyer, meslek potansiyeli ve finansal büyüme açısından öne çıkan göstergeleri yorumla.',
        'Sabit yıldızlar, Şiron ve Ay Düğümleri ekseninde karmik/psikolojik temaları analiz et.',
      ],
      customQuestionLabel: 'Özel Sorunuz',
      customQuestionPlaceholder:
        'Sorunuzu yazın veya yukarıdan bir hazır soru seçin...',
      targetAiLabel: 'Hedef Yapay Zeka',
      autoSendLabel: 'Otomatik Gönder (Auto-Send)',
      sendBtn: "🚀 {ai}'ye Gönder",
      sendingBtn: 'Gönderiliyor...',
      dispatchedToast: 'Harita ve soru sağdaki Gemini Explorer paneline aktarıldı!',
      openedWebToast: 'Prompt panoya kopyalandı, {ai} sekmesi açıldı!',
      activeBridgeTitle: 'Gemini Explorer Köprüsü — Faz 2 Aktif',
      activeBridgeBadge: 'Canlı Köprü',
      activeBridgeDescDesktop:
        'Bu paketi tek tıkla sağdaki yerleşik Gemini Explorer tarayıcısına gönderin ve aldığınız yanıtı doğrudan kişi arşivine kaydedin.',
      activeBridgeDescWeb:
        'Bu paketi seçtiğiniz AI sekmesine otomatik kopyalayıp açın veya aldığınız yanıtı Explorer sekmesinden arşive kaydedin.',
      sendToExplorerBtn: "🚀 Sağdaki Gemini Explorer'a Gönder",
      sendToWebBtn: "🚀 {ai} Sekmesinde Aç",
      captureResponseBtn: '💾 Son Gemini Yanıtını Kişi Arşivine Kaydet',
    },
    about: {
      aboutBtn: 'Hakkında',
      modalTitle: 'Astrologer & Riffs & Rivets',
      versionBadge: 'Sürüm 2.0',
      studioHeadline: 'Riffs & Rivets Stüdyosunun İlk Astroloji Yazılımı',
      mottoQuote: 'Inspired by People, Made for Solutions',
      mottoLocalizedSub: 'İnsanlardan ilham alındı, gerçek çözümler için üretildi.',
      popoverDesc:
        'Riffs & Rivets stüdyosunun Swiss Ephemeris tabanlı, çok dilli ilk astroloji yazılımı. Gökyüzü hassasiyetini "Bu Sana Ne Diyor?" sade özetleri ve yerleşik Gemini AI stüdyosuyla buluşturur.',
      moreDetailsBtn: 'Detaylı Bilgi',
      storyTitle: 'Vizyonumuz ve Yaklaşımımız',
      storyBody:
        'Astrologer, gökyüzü hesaplamalarındaki bilimsel titizliği herkesin anlayabileceği sıcak bir dille buluşturmak için tasarlandı. Swiss Ephemeris (.se1 ve sefstars.txt) hassasiyeti, 33.702 şehirlik çevrimdışı dünya atlası, tarihsel IANA yaz saati (DST) doğrulaması ve Astrolog (.as) tam uyumluluğu; "Bu Sana Ne Diyor?" sade özetleri, <1 ms Canlı Burç Rehberi, Sinastri, Explorer arşivi ve yerleşik Gemini AI stüdyosu ile bir araya geliyor.',
      cards: {
        engine: {
          title: 'Swiss Ephemeris Motoru',
          desc: 'Yüksek hassasiyetli gezegen konumları (.se1), 33.702 şehirlik offline atlas, tarihsel DST tespiti ve tam .as dosya uyumluluğu.',
        },
        modules: {
          title: 'Kapsamlı Astroloji Modülleri',
          desc: 'Natal Harita, Anlık & Tarayıcılı Transitler, İkincil İlerletim, Sinastri uyumu, Sabit Yıldızlar ve Gündüz/Gece Arap Noktaları.',
        },
        humanFirst: {
          title: 'İnsan Odaklı Netlik + Gemini Köprüsü',
          desc: 'Her bölümün altında "Bu Sana Ne Diyor?" özetleri, anlık ASC/Güneş/Ay rehberi, Explorer arşivi ve tek tıkla Gemini analizi.',
        },
        multilingual: {
          title: 'Çok Dilli & Çapraz Platform',
          desc: 'Türkçe, İngilizce ve Fransızca (TR • EN • FR) tam arayüz ve yorum desteği; masaüstü, web ve mobil uyumlu tasarım.',
        },
      },
      footerText: '© Riffs & Rivets Studio — Inspired by People, Made for Solutions',
      closeBtn: 'Kapat',
    },
  },

  en: {
    app: {
      title: 'Astrologer',
      subtitle: 'Precision Ephemeris & Multilingual Astrology Studio',
      openBirthMenu: 'Open Birth Data & Profiles',
      collapseSidebar: 'Collapse Left Panel',
      expandSidebar: 'Expand Left Panel',
      editBirthTooltip: 'Click to edit birth details',
      selectChartBtn: 'Select Chart',
      daylightMode: 'Daylight',
      nightMode: 'Night',
      switchToLight: 'Switch to Daylight theme',
      switchToDark: 'Switch to Midnight theme',
      langSwitcherLabel: 'Application Language',
      updating: 'Updating...',
      calculatingNatal: 'Calculating natal chart...',
      preparingData: 'Preparing chart data...',
      retry: 'Retry',
      toastPngOk: 'Chart PNG image downloaded.',
      toastPngFail: 'PNG export failed.',
      toastSvgOk: 'Chart SVG vector downloaded.',
      toastSvgFail: 'SVG export failed.',
      toastProfileLoaded: 'Loaded "{name}" chart.',
      toastProfileSaved: 'Saved "{name}" profile.',
      toastProfileSaveErr: 'Could not save profile.',
      toastProfileDeleted: 'Saved chart deleted.',
      toastProfileDeleteErr: 'Could not delete profile.',
      genericNatalError: 'An error occurred while calculating the natal chart.',
      genericTransitError: 'Could not calculate transits.',
      genericProgressionError: 'Could not calculate progressions.',
      genericSynastryError: 'Could not calculate synastry analysis.',
    },
    tabs: {
      natal: 'Natal Chart',
      natalShort: 'Natal',
      transits: 'Transits',
      transitsShort: 'Transits',
      progressions: 'Progressions',
      progressionsShort: 'Progressed',
      synastry: 'Synastry',
      synastryShort: 'Synastry',
      starsParts: 'Stars & Parts',
      starsPartsShort: 'Stars',
      aiExport: 'AI Report (.md)',
      aiExportShort: 'AI .md',
    },
    wheel: {
      ringNatal: 'Natal Single Wheel',
      ringTransit: 'Natal + Transit Bi-Wheel',
      ringProgression: 'Natal + Progressed Bi-Wheel',
      ringSynastry: 'Synastry Bi-Wheel',
      outerTransitLabel: 'Transit',
      outerProgressionLabel: 'Progressed',
      showMinorAspects: 'Show Minor Aspects',
      downloadPng: 'Download PNG',
      downloadSvg: 'Download SVG',
      downloadPngTitle: 'Download high-DPI PNG image of the chart',
      downloadSvgTitle: 'Download vector SVG file of the chart',
    },
    birthForm: {
      sectionTitle: 'Birth Details',
      closePanel: 'Close Panel',
      nameLabel: 'Chart Name / Person',
      namePlaceholder: 'e.g. Clara Bennett',
      dateLabel: 'Birth Date',
      timeLabel: 'Birth Time',
      locationLabel: 'Birth Place (Offline City Search)',
      locationPlaceholder: 'Type a city (e.g. Istanbul, Dakar, Paris)...',
      searchingCities: 'Searching cities...',
      noCitiesFound: 'No matching cities found.',
      citySearchError: 'City search failed.',
      editCoords: 'Edit Coordinates',
      hideCoords: 'Hide Coordinates',
      latLabel: 'Latitude (+N / -S)',
      lonLabel: 'Longitude (+E / -W)',
      ianaTzLabel: 'IANA Timezone',
      northDir: 'N',
      southDir: 'S',
      eastDir: 'E',
      westDir: 'W',
      tzManualLocked: 'Timezone Manually Locked',
      tzResetAuto: 'Back to Auto',
      tzManualSub:
        'Automatic historical DST detection is bypassed; manual UTC offset is applied.',
      tzChecking: 'Verifying historical timezone and DST...',
      tzErrorFallback: 'Could not verify timezone.',
      tzDstActive: 'DST Active',
      tzTotal: 'Total',
      tzNoDst: 'No DST',
      tzPromptSelect: 'Select a city and date to verify historical timezone.',
      tzLockToggle: 'Manually Lock Timezone',
      manualUtcLabel: 'Total UTC Offset (Hours)',
      manualDstMark: 'Mark Daylight Saving (DT)',
      houseSystemLabel: 'House System',
      nodeLabel: 'Lunar Node',
      nodeMean: 'Mean',
      nodeTrue: 'True',
      nodeMeanTitle: 'Mean Lunar Node',
      nodeTrueTitle: 'True Lunar Node',
      calculatingBtn: 'Calculating...',
      calculateBtn: 'Calculate Chart',
      importAs: 'Import .as',
      exportAs: 'Export .as',
      importAsSuccess: 'Imported "{file}" and calculated chart.',
      importAsErr: 'Failed to import .as file.',
      exportAsSuccess: 'Downloaded "{file}".',
      exportAsErr: 'Failed to export .as file.',
      savedChartsTitle: 'Saved Charts',
      hide: 'Hide',
      show: 'Show',
      notePlaceholder: 'Short note (optional)...',
      saveBtn: 'Save',
      noSavedCharts: 'No saved charts yet. Save the current chart above.',
      deleteChartLabel: 'Delete Chart',
      liveGuideTitle: 'Live Big-Three Guide',
      liveAsc: 'Ascendant (ASC)',
      liveSun: 'Sun',
      liveMoon: 'Moon',
      liveUpdating: 'Updating...',
      liveHousePrefix: 'H',
    },
    natal: {
      ascLabel: 'Ascendant (ASC)',
      ascSub: 'Outer approach & persona',
      sunLabel: 'Sun Sign',
      sunSubSuffix: 'Core identity',
      moonLabel: 'Moon Sign',
      moonSubSuffix: 'Inner emotional world',
      mcLabel: 'Midheaven (MC)',
      mcSub: 'Career & public path',
      houseShort: 'House',
      dayChart: 'Day Chart',
      nightChart: 'Night Chart',
      houseSystemPrefix: 'House System',
      balanceTitle: 'Element & Modality Balance',
      dominantPrefix: 'Dominant',
      elementsSubtitle: 'Elements',
      modalitiesSubtitle: 'Modalities',
      planetsTitle: 'Planets & Points',
      planetsSub:
        'Click any row to highlight on the wheel; tap ? for a plain-language guide.',
      clearSelection: 'Clear Selection',
      colPlanet: 'Planet',
      colSignDeg: 'Sign & Degree',
      colHouse: 'House',
      colStatusDignity: 'Motion / Dignity',
      colTip: 'Guide',
      retroBadge: '℞ Retro',
      directLabel: 'Direct',
      tipBtnTitle: 'Beginner-friendly explanation',
      housesTitle: 'House Cusps & Rulers',
      rulerPrefix: 'Ruler',
      aspectsTitle: 'Natal Aspects',
      aspectsSub: 'Geometric angular relationships between natal points.',
      filterMajor: 'Major',
      filterAll: 'All',
      filterOnlySelected: 'Only',
      noMatchingAspects: 'No aspects match the current filters.',
      colPoint1: 'Point 1',
      colAspect: 'Aspect',
      colPoint2: 'Point 2',
      colOrb: 'Orb',
      colNature: 'Nature',
      applyingShort: '↗ App.',
      separatingShort: '↘ Sep.',
      natureSoft: 'Harmonious',
      natureHard: 'Challenging',
      natureNeutral: 'Conjunction / Neutral',
    },
    transits: {
      modeSnapshot: 'Snapshot Transit View',
      modeScan: 'Date-Range Exact Hit Scanner',
      snapshotTitle: 'Current Sky & Bi-Wheel Sync',
      snapshotSub:
        'Planets for your chosen date & time automatically display on the outer ring.',
      nowBtn: 'Now',
      dateLabel: 'Transit Date',
      timeLabel: 'Time',
      utcOffsetLabel: 'Timezone (UTC)',
      updateBtn: 'Update',
      tightOrbBtn: 'Tight 1° Orb (Exact Focus)',
      standardOrbBtn: 'Standard 3° Orb',
      slowOnlyLabel: 'Slow Planets Only (Jupiter–Pluto)',
      loadingSnapshot: 'Calculating snapshot transits...',
      activeAspectsTitle: 'Active Transit Aspects',
      noAspectsInOrb:
        'No active transit aspects within this orb setting. Try Standard 3° Orb.',
      colTransitPlanet: 'Transit Planet',
      colNatalPoint: 'Natal Point',
      planetsHouseTitle: 'Transit Planets in Natal Houses',
      natalHouseSuffix: 'Natal House',
      colMotion: 'Motion',
      scanTitle: 'Exact Transit Calendar Scanner',
      scanSub:
        "Finds exact dates and times when slow planets form 0°00' aspects to your natal points.",
      quick3m: 'Next 3 Months',
      quick6m: 'Next 6 Months',
      quick1y: 'Next 1 Year',
      scanStartLabel: 'Start Date',
      scanEndLabel: 'End Date',
      scanningBtn: 'Scanning...',
      scanBtn: 'Scan Calendar',
      majorOnlyLabel: 'Major Aspects Only (0°, 60°, 90°, 120°, 180°)',
      scanErrorFallback: 'Transit scan failed.',
      scanResultsTitle: 'Exact Transit Hits Found',
      scanEmptyResults:
        'No exact hits matching your criteria in the selected range.',
      scanInitialHint:
        'Pick a date range and click Scan Calendar to list exact planetary hit dates.',
      natalPrefix: 'Natal',
    },
    progressions: {
      title: 'Secondary Progressions',
      subtitle:
        'Uses the classic "1 Day = 1 Year" symbolic method to track inner maturation; synced with the outer wheel.',
      minus1y: '-1 Year',
      todayBtn: 'Today',
      plus1y: '+1 Year',
      targetDateLabel: 'Target Date',
      calculateBtn: 'Calculate Progressions',
      ageLabel: 'Age',
      yearsUnit: 'yrs',
      ephemerisDateLabel: 'Corresponding Ephemeris Date',
      loading: 'Calculating secondary progressions...',
      progMoonTitle: 'Progressed Moon (Changes Every ~2.5 Years)',
      progSunTitle: 'Progressed Sun',
      progAscTitle: 'Progressed Ascendant (ASC)',
      progMcTitle: 'Progressed Midheaven (MC)',
      natalHouseLabel: 'Natal House',
      progHouseShort: 'Prog. House',
      currApproachSub: 'Evolving outer approach',
      currCareerSub: 'Developing career focus',
      progMoonTip:
        'The Progressed Moon changes signs roughly every 28 months, spotlighting your emotional priorities and where you feel called to focus.',
      aspectsTitle: 'Progressed Aspects',
      aspectsSub:
        'Uses a tight 1.5° orb to highlight active natal or internal progressed alignments.',
      scopeToNatal: 'Progressed → Natal',
      scopeInternal: 'Internal',
      noAspects: 'No active aspects within 1.5° orb for this target date.',
      colProgressed: 'Progressed',
      colProgPoint1: 'Prog. Point 1',
      colProgPoint2: 'Prog. Point 2',
      planetsTitle: 'Progressed Planet Positions',
      colProgHouse: 'Prog. House',
      housesTitle: 'Progressed House Cusps',
    },
    synastry: {
      title: 'Synastry (Relationship Compatibility & Comparison)',
      subtitle:
        'Explores attraction, emotional resonance, mutual house overlays, and growth dynamics between two charts.',
      partnerSectionTitle: 'Person 2 (Partner) Birth Data',
      loadFromProfileLabel: 'Fill from Saved Profile',
      selectProfilePlaceholder: 'Choose a saved chart...',
      importPartnerAs: 'Import Partner .as',
      importPartnerSuccess: 'Loaded "{file}" as partner chart.',
      editPartnerToggle: 'Edit Partner Form',
      hidePartnerToggle: 'Collapse Form',
      orbStandardBtn: 'Standard 4.5° Orb',
      orbTightBtn: 'Tight 2.0° Orb',
      includeMinorLabel: 'Include Minor Aspects',
      recalcBtn: 'Calculate Synastry',
      calculating: 'Calculating synastry...',
      scoreLabel: 'Compatibility Resonance',
      scoreOutOf100: '/ 100',
      harmoniousLabel: 'Harmonious',
      challengingLabel: 'Dynamic / Challenging',
      conjunctionLabel: 'Conjunctions',
      tightCountLabel: 'Tight Hits (≤2°)',
      highlightsTitle: 'Key Relationship Highlights',
      highlightsEmpty:
        'No category highlights found within the selected orb setting.',
      overlaysTitle: 'Bidirectional House Overlays',
      overlaysSub:
        "See which life areas each person's planets activate in the other's chart.",
      overlayP2InP1: "{p2} in {p1}'s Houses",
      overlayP1InP2: "{p1} in {p2}'s Houses",
      colPartnerHouse: 'Partner House',
      aspectsTitle: 'Inter-Chart Synastry Aspects',
      aspectsSub: 'Click any aspect row to highlight it on the Bi-Wheel.',
      filterAll: 'All',
      filterSoft: 'Harmonious',
      filterHard: 'Challenging',
      filterTight: 'Tight (≤2°)',
      noAspects: 'No synastry aspects match this filter.',
      categories: {
        romance_attraction: 'Romance & Attraction',
        emotional_harmony: 'Emotional Harmony',
        soul_karmic: 'Soul & Karmic Bond',
        communication_mind: 'Communication & Mind',
        growth_challenge: 'Growth & Challenge',
      },
    },
    starsParts: {
      starsTitle: 'Fixed Star Conjunctions',
      starsSub:
        'In classical astrology, fixed stars exert strong influence only when tightly conjunct (≤ 1.5°) a planet or angle.',
      starsEmpty:
        'No prominent fixed star conjunctions within a tight 1.5° orb in this chart.',
      magLabel: 'Mag',
      magTitle: 'Apparent visual magnitude (lower means brighter)',
      conjunctSuffix: 'Conjunction',
      orbPrefix: 'Orb',
      partsTitle: 'Classical Arabic Parts',
      partsSub:
        'Day or Night sect formulas are automatically selected based on whether the Sun is above or below the horizon.',
      dayFormulaActive: 'Day Chart Formula Active',
      nightFormulaActive: 'Night Chart Formula Active',
      partsEmpty: 'Could not calculate Arabic Parts.',
    },
    aiExport: {
      title: 'AI Interpretation Pack (.md)',
      subtitle:
        'Generates a structured Markdown dossier ready for Gemini, Claude, or ChatGPT with zero astronomical guesswork.',
      refreshBtn: 'Refresh Pack',
      includeTransits: 'Include Snapshot Transits',
      includeProgressions: 'Include Secondary Progressions',
      includeSynastry: 'Include Synastry (Partner) Analysis',
      customQuestionLabel: 'Custom Question (Optional)',
      customQuestionPlaceholder:
        'e.g. What themes stand out over the next 6 months for career shifts and relationships?',
      copyAllBtn: 'Copy Full .md Pack',
      copiedAllBtn: 'Copied ✓',
      copyPromptBtn: 'Copy AI Prompt Only',
      copiedPromptBtn: 'Prompt Copied ✓',
      downloadMdBtn: 'Download .md File',
      copyAllLabel: 'Full .md pack',
      copyPromptLabel: 'AI Prompt',
      clipboardBlocked:
        'Clipboard access was blocked by the browser; please copy the text manually.',
      mdDownloaded: 'Downloaded "{file}".',
      phase2Title: 'Gemini Integrated Browser Bridge',
      phase2Badge: 'Phase 2 Ready Infrastructure',
      phase2Desc:
        'In Phase 2, this .md package will stream directly into an embedded Google / Gemini side-panel browser inside the app with one click. For now, use the shortcut to copy and launch Gemini.',
      phase2Btn: 'Copy Pack & Open Gemini',
      phase2Toast:
        'Full .md pack copied to clipboard! Paste it into the Gemini tab.',
      previewTitle: 'Live Markdown (.md) Preview',
      charsUnit: 'chars',
      loading: 'Generating Markdown interpretation pack...',
      errorFallback: 'Failed to generate Markdown pack.',
    },
    focusModes: {
      general: {
        label: 'General Natal Chart Analysis',
        desc: 'Holistic synthesis of Sun, Moon, Ascendant, element balance, and core life themes.',
      },
      transit_forecast: {
        label: 'Seasonal Transit & Progression Forecast',
        desc: 'Current timing analysis combining active sky transits and secondary progressions.',
      },
      career_purpose: {
        label: 'Career & Life Purpose',
        desc: 'Focuses on MC, 10th & 6th houses, Saturn, Jupiter, and the Lunar Nodes.',
      },
      karmic_stars_parts: {
        label: 'Fixed Stars & Karmic Points',
        desc: 'Centers on Lunar Nodes, Chiron, classical Arabic Parts, and fixed star conjunctions.',
      },
      psychological: {
        label: 'Deep Psychological Synthesis',
        desc: 'Explores inner drives, shadow themes, 4th/8th/12th houses, and transformation dynamics.',
      },
      synastry: {
        label: 'Synastry & Relationship Compatibility',
        desc: 'Synthesizes attraction, house overlays, emotional harmony, and growth themes between two charts.',
      },
    },
    houseSystems: {
      P: {
        label: 'Placidus',
        hint: 'Most widely used modern house system; house sizes vary by latitude.',
      },
      W: {
        label: 'Whole Sign',
        hint: 'Traditional Hellenistic system; the entire rising sign becomes the 1st house.',
      },
      K: {
        label: 'Koch',
        hint: 'Time-based dynamic quadrant system anchored to the birth moment.',
      },
      E: {
        label: 'Equal House',
        hint: 'Each house spans exactly 30° measured from the Ascendant degree.',
      },
      R: {
        label: 'Regiomontanus',
        hint: 'Classical spatial system widely used in horary and traditional astrology.',
      },
      C: {
        label: 'Campanus',
        hint: 'Classical system dividing the prime vertical into equal arcs.',
      },
    },
    elements: {
      fire: { label: 'Fire', desc: 'Passion, courage, initiative' },
      earth: { label: 'Earth', desc: 'Practicality, patience, structure' },
      air: { label: 'Air', desc: 'Intellect, communication, connection' },
      water: { label: 'Water', desc: 'Emotion, intuition, empathy' },
    },
    modalities: {
      cardinal: { label: 'Cardinal', desc: 'Initiating & leading' },
      fixed: { label: 'Fixed', desc: 'Sustaining & deepening' },
      mutable: { label: 'Mutable', desc: 'Adapting & flexing' },
    },
    sidebar: {
      birthTab: 'Birth Input',
      explorerTab: 'Explorer',
    },
    explorer: {
      searchPlaceholder: 'Search folder charts & saved AI readings...',
      externalFolderTitle: 'Astro Folder (.as)',
      editFolderPath: 'Folder Path',
      hideFolderPath: 'Hide Path',
      folderPathPlaceholder: 'C:\\Users\\caner\\Desktop\\Astro',
      refreshFolder: 'Refresh',
      scanningFolder: 'Scanning folder...',
      folderNotFound: 'Specified folder was not found.',
      folderEmpty: 'No .as chart files found in this folder.',
      loadAsPerson1Hint: 'Click to load as Person 1 (Primary Chart)',
      loadAsPartnerBtn: '♥ Person 2',
      loadedPartnerToast: 'Loaded "{name}" as Synastry partner (Person 2).',
      loadedPerson1Toast: 'Loaded "{name}" as primary chart.',
      profilesTreeTitle: 'Profiles & Gemini Archive',
      addReadingBtn: '+ Add / Paste Reading',
      otherGeneralGroup: 'Other / General Charts',
      noReadingsInFolder: 'No saved AI readings yet.',
      noMatchesFilter: 'No charts or readings match your search.',
      addReadingTitle: 'Save AI Reading or Note',
      readingTitleLabel: 'Reading Title',
      readingTitlePlaceholder: 'e.g. 2026 Transit & Career Reading',
      readingProfileLabel: 'Person / Chart Name',
      readingSourceAiLabel: 'Source AI',
      readingContentLabel: 'Reading Content (Markdown)',
      readingContentPlaceholder: 'Paste a Gemini or AI response here...',
      saveReadingBtn: 'Save to Archive',
      cancelBtn: 'Cancel',
      readingSavedToast: 'Saved "{title}" to archive.',
      readingDeletedToast: 'Saved reading deleted.',
      readingLoadErr: 'Could not load reading content.',
      viewerCopyBtn: 'Copy Markdown',
      viewerCopiedBtn: 'Copied ✓',
      viewerDownloadBtn: 'Download .md',
      viewerDeleteBtn: 'Delete',
      viewerCloseBtn: 'Close',
      viewerPromptUsed: 'Prompt Used',
      viewerFocusPrefix: 'Focus',
    },
    geminiBridge: {
      askButton: 'Ask Gemini',
      desktopSplitBtn: 'Split View',
      desktopFullBtn: 'Full Browser',
      desktopHideBtn: 'Hide',
      desktopSaveRespBtn: 'Save Response',
      archiveUpdatedToast: 'Gemini response saved to person archive!',
      responseSavedToast: 'Latest AI response saved to archive.',
      responseSaveErr: 'Could not capture or save the response.',
      modalTitle: '✨ Ask AI (Gemini Bridge)',
      modalSubtitle:
        'Your chart calculations and question are packaged into a precision prompt and dispatched immediately.',
      presetQuestionsLabel: 'Quick Preset Questions (Click to Insert)',
      presets: [
        'Summarize the core personality dynamics, strengths, and key life lessons of this chart clearly and deeply.',
        'What do upcoming 6-month transits and secondary progressions highlight for career and major decisions?',
        'Analyze relationship dynamics, love language, and harmonious vs. challenging synastry patterns.',
        'Interpret the strongest indicators for career vocation, purpose, and financial growth.',
        'Explore karmic and psychological themes around the Lunar Nodes, Chiron, and fixed stars.',
      ],
      customQuestionLabel: 'Custom Question',
      customQuestionPlaceholder:
        'Write your question or pick a preset above...',
      targetAiLabel: 'Target AI',
      autoSendLabel: 'Auto-Send Prompt',
      sendBtn: '🚀 Send to {ai}',
      sendingBtn: 'Sending...',
      dispatchedToast:
        'Chart and question dispatched to the Gemini Explorer side panel!',
      openedWebToast: 'Prompt copied to clipboard and {ai} tab opened!',
      activeBridgeTitle: 'Gemini Explorer Bridge — Phase 2 Active',
      activeBridgeBadge: 'Live Bridge',
      activeBridgeDescDesktop:
        'Send this package straight to the embedded Gemini Explorer browser on the right and save replies directly into the person archive.',
      activeBridgeDescWeb:
        'Copy and launch this package in your chosen AI tab, or paste responses into the Explorer archive.',
      sendToExplorerBtn: '🚀 Send to Gemini Explorer',
      sendToWebBtn: '🚀 Open in {ai} Tab',
      captureResponseBtn: '💾 Save Last Gemini Reply to Archive',
    },
    about: {
      aboutBtn: 'About',
      modalTitle: 'About Astrologer & Riffs & Rivets',
      versionBadge: 'Version 2.0',
      studioHeadline: 'The First Astrology Software by Riffs & Rivets Studio',
      mottoQuote: 'Inspired by People, Made for Solutions',
      mottoLocalizedSub: 'Crafted from real human needs, engineered for clarity.',
      popoverDesc:
        'The first astrology software by Riffs & Rivets Studio. Powered by Swiss Ephemeris precision, plain-language "What This Means For You" insights, and an integrated Gemini AI workspace.',
      moreDetailsBtn: 'Full Overview',
      storyTitle: 'Our Story & Philosophy',
      storyBody:
        'Astrologer brings together astronomical precision and everyday human clarity. Beneath its serene interface runs the Swiss Ephemeris (.se1 & sefstars.txt), a 33,702-city offline world atlas, historical IANA DST verification, and full Astrolog (.as) compatibility—paired seamlessly with "What This Means For You" plain-language summaries, a <1 ms Live Big-Three Guide, Synastry, Explorer archives, and the integrated Gemini AI workspace.',
      cards: {
        engine: {
          title: 'Swiss Ephemeris Core',
          desc: 'Astronomical precision (.se1), 33,702-city offline atlas, historical DST detection, and seamless .as import/export.',
        },
        modules: {
          title: 'Complete Chart Suite',
          desc: 'Natal Chart, Snapshot & Calendar Transits, Secondary Progressions, Synastry compatibility, Fixed Stars, and Arabic Parts.',
        },
        humanFirst: {
          title: 'Human Clarity + Gemini Studio',
          desc: '"What This Means For You" takeaways under every section, <1 ms Big-Three live guide, Explorer archive, and 1-click Gemini bridge.',
        },
        multilingual: {
          title: 'Trilingual & Adaptive',
          desc: 'Native Turkish, English, and French (TR • EN • FR) UI & interpretations across desktop, web, and mobile screens.',
        },
      },
      footerText: '© Riffs & Rivets Studio — Inspired by People, Made for Solutions',
      closeBtn: 'Close',
    },
  },

  fr: {
    app: {
      title: 'Astrologer',
      subtitle: 'Éphémérides de Précision & Studio Astrologique Multilingue',
      openBirthMenu: 'Ouvrir les données de naissance et profils',
      collapseSidebar: 'Réduire le panneau gauche',
      expandSidebar: 'Déplier le panneau gauche',
      editBirthTooltip: 'Cliquer pour modifier les données de naissance',
      selectChartBtn: 'Choisir Thème',
      daylightMode: 'Jour',
      nightMode: 'Nuit',
      switchToLight: 'Passer au thème Jour',
      switchToDark: 'Passer au thème Nuit cosmique',
      langSwitcherLabel: "Langue de l'application",
      updating: 'Mise à jour...',
      calculatingNatal: 'Calcul du thème natal...',
      preparingData: 'Préparation des données du thème...',
      retry: 'Réessayer',
      toastPngOk: 'Image PNG du thème téléchargée.',
      toastPngFail: "Échec de l'export PNG.",
      toastSvgOk: 'Vecteur SVG du thème téléchargé.',
      toastSvgFail: "Échec de l'export SVG.",
      toastProfileLoaded: 'Thème « {name} » chargé.',
      toastProfileSaved: 'Profil « {name} » enregistré.',
      toastProfileSaveErr: "Impossible d'enregistrer le profil.",
      toastProfileDeleted: 'Thème enregistré supprimé.',
      toastProfileDeleteErr: 'Impossible de supprimer le profil.',
      genericNatalError: 'Erreur lors du calcul du thème natal.',
      genericTransitError: 'Impossible de calculer les transits.',
      genericProgressionError: 'Impossible de calculer les progressions.',
      genericSynastryError: 'Impossible de calculer la synastrie.',
    },
    tabs: {
      natal: 'Thème Natal',
      natalShort: 'Natal',
      transits: 'Transits',
      transitsShort: 'Transits',
      progressions: 'Progressions',
      progressionsShort: 'Progressé',
      synastry: 'Synastrie',
      synastryShort: 'Synastrie',
      starsParts: 'Étoiles & Parts',
      starsPartsShort: 'Étoiles',
      aiExport: 'Rapport IA (.md)',
      aiExportShort: 'IA .md',
    },
    wheel: {
      ringNatal: 'Roue Natale',
      ringTransit: 'Bi-Roue Natal + Transit',
      ringProgression: 'Bi-Roue Natal + Progressé',
      ringSynastry: 'Bi-Roue Synastrie',
      outerTransitLabel: 'Transit',
      outerProgressionLabel: 'Progressé',
      showMinorAspects: 'Afficher les aspects mineurs',
      downloadPng: 'Télécharger PNG',
      downloadSvg: 'Télécharger SVG',
      downloadPngTitle: 'Télécharger le thème en PNG haute résolution',
      downloadSvgTitle: 'Télécharger le thème en vecteur SVG',
    },
    birthForm: {
      sectionTitle: 'Données de Naissance',
      closePanel: 'Fermer le panneau',
      nameLabel: 'Nom du thème / Personne',
      namePlaceholder: 'Ex. Clara Bennett',
      dateLabel: 'Date de naissance',
      timeLabel: 'Heure de naissance',
      locationLabel: 'Lieu de naissance (Recherche hors ligne)',
      locationPlaceholder: 'Saisir une ville (ex. Dakar, Paris, Istanbul)...',
      searchingCities: 'Recherche de villes...',
      noCitiesFound: 'Aucune ville correspondante.',
      citySearchError: 'Échec de la recherche de ville.',
      editCoords: 'Modifier les coordonnées',
      hideCoords: 'Masquer les coordonnées',
      latLabel: 'Latitude (+N / -S)',
      lonLabel: 'Longitude (+E / -O)',
      ianaTzLabel: 'Fuseau IANA',
      northDir: 'N',
      southDir: 'S',
      eastDir: 'E',
      westDir: 'O',
      tzManualLocked: 'Fuseau horaire verrouillé manuellement',
      tzResetAuto: 'Mode auto',
      tzManualSub:
        "La détection historique automatique de l'heure d'été est désactivée ; décalage manuel appliqué.",
      tzChecking: "Vérification du fuseau historique et de l'heure d'été...",
      tzErrorFallback: 'Impossible de vérifier le fuseau horaire.',
      tzDstActive: "Heure d'été active",
      tzTotal: 'Total',
      tzNoDst: "Pas d'heure d'été",
      tzPromptSelect: 'Choisissez une ville et une date pour vérifier le fuseau.',
      tzLockToggle: 'Verrouiller le fuseau manuellement',
      manualUtcLabel: 'Décalage UTC total (heures)',
      manualDstMark: "Marquer l'heure d'été (DT)",
      houseSystemLabel: 'Système de maisons',
      nodeLabel: 'Nœud Lunaire',
      nodeMean: 'Moyen',
      nodeTrue: 'Vrai',
      nodeMeanTitle: 'Nœud Lunaire Moyen',
      nodeTrueTitle: 'Nœud Lunaire Vrai',
      calculatingBtn: 'Calcul en cours...',
      calculateBtn: 'Calculer le Thème',
      importAs: 'Importer .as',
      exportAs: 'Exporter .as',
      importAsSuccess: '« {file} » importé et thème calculé.',
      importAsErr: "Impossible d'importer le fichier .as.",
      exportAsSuccess: '« {file} » téléchargé.',
      exportAsErr: "Impossible d'exporter le fichier .as.",
      savedChartsTitle: 'Thèmes Enregistrés',
      hide: 'Masquer',
      show: 'Afficher',
      notePlaceholder: 'Note courte (facultatif)...',
      saveBtn: 'Enregistrer',
      noSavedCharts:
        'Aucun thème enregistré. Vous pouvez sauvegarder le thème actuel ci-dessus.',
      deleteChartLabel: 'Supprimer le thème',
      liveGuideTitle: 'Aperçu Astrologique en Direct',
      liveAsc: 'Ascendant (ASC)',
      liveSun: 'Soleil',
      liveMoon: 'Lune',
      liveUpdating: 'Calcul...',
      liveHousePrefix: 'M',
    },
    natal: {
      ascLabel: 'Ascendant (ASC)',
      ascSub: 'Approche extérieure & image',
      sunLabel: 'Signe Solaire',
      sunSubSuffix: 'Identité profonde',
      moonLabel: 'Signe Lunaire',
      moonSubSuffix: 'Monde émotionnel',
      mcLabel: 'Milieu du Ciel (MC)',
      mcSub: 'Carrière & vocation',
      houseShort: 'Maison',
      dayChart: 'Thème Diurne',
      nightChart: 'Thème Nocturne',
      houseSystemPrefix: 'Maisons',
      balanceTitle: 'Équilibre des Éléments & Modalités',
      dominantPrefix: 'Dominant',
      elementsSubtitle: 'Éléments',
      modalitiesSubtitle: 'Modalités',
      planetsTitle: 'Planètes & Points',
      planetsSub:
        'Cliquez sur une ligne pour la mettre en valeur sur la roue ; touchez ? pour une explication simple.',
      clearSelection: 'Effacer la sélection',
      colPlanet: 'Planète',
      colSignDeg: 'Signe & Degré',
      colHouse: 'Maison',
      colStatusDignity: 'Mouvement / Dignité',
      colTip: 'Aide',
      retroBadge: '℞ Rétro',
      directLabel: 'Direct',
      tipBtnTitle: 'Explication simple pour débutants',
      housesTitle: 'Cuspides & Maîtres des Maisons',
      rulerPrefix: 'Maître',
      aspectsTitle: 'Aspects Nataux',
      aspectsSub: 'Relations géométriques entre les points du thème natal.',
      filterMajor: 'Majeurs',
      filterAll: 'Tous',
      filterOnlySelected: 'Seulement',
      noMatchingAspects: 'Aucun aspect ne correspond aux filtres.',
      colPoint1: 'Point 1',
      colAspect: 'Aspect',
      colPoint2: 'Point 2',
      colOrb: 'Orbe',
      colNature: 'Nature',
      applyingShort: '↗ App.',
      separatingShort: '↘ Sép.',
      natureSoft: 'Harmonique',
      natureHard: 'Tendu',
      natureNeutral: 'Conjonction / Neutre',
    },
    transits: {
      modeSnapshot: 'Transits Instantanés',
      modeScan: 'Calendrier des Contacts Exacts',
      snapshotTitle: 'Ciel du Moment & Synchro Bi-Roue',
      snapshotSub:
        "Les planètes à la date et l'heure choisies s'affichent sur l'anneau extérieur.",
      nowBtn: 'Maintenant',
      dateLabel: 'Date du transit',
      timeLabel: 'Heure',
      utcOffsetLabel: 'Fuseau (UTC)',
      updateBtn: 'Actualiser',
      tightOrbBtn: 'Orbe serré 1° (Effet net)',
      standardOrbBtn: 'Orbe standard 3°',
      slowOnlyLabel: 'Planètes lentes uniquement (Jupiter–Pluton)',
      loadingSnapshot: 'Calcul des transits instantanés...',
      activeAspectsTitle: 'Aspects de Transit Actifs',
      noAspectsInOrb:
        "Aucun aspect de transit actif avec cet orbe. Essayez l'orbe standard 3°.",
      colTransitPlanet: 'Planète en transit',
      colNatalPoint: 'Point natal',
      planetsHouseTitle: 'Planètes en Transit dans les Maisons Natales',
      natalHouseSuffix: 'Maison Natale',
      colMotion: 'Mouvement',
      scanTitle: 'Scanner des Contacts Exacts',
      scanSub:
        "Identifie les dates et heures exactes (orbe 0°00') où les planètes lentes forment un aspect exact à votre thème.",
      quick3m: '3 Prochains Mois',
      quick6m: '6 Prochains Mois',
      quick1y: '1 Prochaine Année',
      scanStartLabel: 'Date de début',
      scanEndLabel: 'Date de fin',
      scanningBtn: 'Analyse...',
      scanBtn: 'Scanner le Calendrier',
      majorOnlyLabel: 'Aspects majeurs uniquement (0°, 60°, 90°, 120°, 180°)',
      scanErrorFallback: 'Échec du scan des transits.',
      scanResultsTitle: 'Contacts Exacts Trouvés',
      scanEmptyResults:
        'Aucun contact exact ne correspond aux critères sur cette période.',
      scanInitialHint:
        'Choisissez une plage de dates et cliquez sur Scanner le Calendrier pour lister les contacts exacts.',
      natalPrefix: 'Natal',
    },
    progressions: {
      title: 'Progressions Secondaires',
      subtitle:
        'Méthode classique « 1 Jour = 1 An » reflétant la maturation intérieure ; synchronisée avec la bi-roue.',
      minus1y: '-1 An',
      todayBtn: "Aujourd'hui",
      plus1y: '+1 An',
      targetDateLabel: 'Date cible',
      calculateBtn: 'Calculer les Progressions',
      ageLabel: 'Âge',
      yearsUnit: 'ans',
      ephemerisDateLabel: "Date d'éphéméride correspondante",
      loading: 'Calcul des progressions secondaires...',
      progMoonTitle: 'Lune Progressée (Change tous les ~2,5 ans)',
      progSunTitle: 'Soleil Progressé',
      progAscTitle: 'Ascendant Progressé (ASC)',
      progMcTitle: 'Milieu du Ciel Progressé (MC)',
      natalHouseLabel: 'Maison Natale',
      progHouseShort: 'Maison Prog.',
      currApproachSub: 'Approche extérieure évolutive',
      currCareerSub: 'Orientation professionnelle',
      progMoonTip:
        'La Lune progressée change de signe environ tous les 28 mois, mettant en lumière vos priorités émotionnelles actuelles.',
      aspectsTitle: 'Aspects Progressés',
      aspectsSub:
        'Orbe précis de 1,5° vers le thème natal ou entre planètes progressées.',
      scopeToNatal: 'Progressé → Natal',
      scopeInternal: 'Internes',
      noAspects: 'Aucun aspect actif sous 1,5° pour cette date cible.',
      colProgressed: 'Progressé',
      colProgPoint1: 'Point Prog. 1',
      colProgPoint2: 'Point Prog. 2',
      planetsTitle: 'Positions des Planètes Progressées',
      colProgHouse: 'Maison Prog.',
      housesTitle: 'Cuspides des Maisons Progressées',
    },
    synastry: {
      title: 'Synastrie (Compatibilité & Comparaison)',
      subtitle:
        'Analyse l’attirance, la résonance émotionnelle, les superpositions de maisons et les dynamiques entre deux thèmes.',
      partnerSectionTitle: 'Données de la 2e Personne (Partenaire)',
      loadFromProfileLabel: 'Charger depuis un profil enregistré',
      selectProfilePlaceholder: 'Choisir un thème enregistré...',
      importPartnerAs: 'Importer .as Partenaire',
      importPartnerSuccess: '« {file} » chargé comme thème partenaire.',
      editPartnerToggle: 'Modifier les données',
      hidePartnerToggle: 'Réduire le formulaire',
      orbStandardBtn: 'Orbe standard 4,5°',
      orbTightBtn: 'Orbe serré 2,0°',
      includeMinorLabel: 'Inclure les aspects mineurs',
      recalcBtn: 'Calculer la Synastrie',
      calculating: 'Calcul de la synastrie...',
      scoreLabel: 'Résonance de Compatibilité',
      scoreOutOf100: '/ 100',
      harmoniousLabel: 'Harmoniques',
      challengingLabel: 'Dynamiques / Tendus',
      conjunctionLabel: 'Conjonctions',
      tightCountLabel: 'Aspects serrés (≤2°)',
      highlightsTitle: 'Points Clés de la Relation',
      highlightsEmpty:
        'Aucun point fort catégorisé pour ce réglage d’orbe.',
      overlaysTitle: 'Superpositions Bidirectionnelles des Maisons',
      overlaysSub:
        'Découvrez quels domaines de vie les planètes activent chez l’autre personne.',
      overlayP2InP1: '{p2} → Maisons de {p1}',
      overlayP1InP2: '{p1} → Maisons de {p2}',
      colPartnerHouse: 'Maison Partenaire',
      aspectsTitle: 'Aspects Inter-Thèmes',
      aspectsSub:
        'Cliquez sur une ligne pour la mettre en évidence sur la bi-roue.',
      filterAll: 'Tous',
      filterSoft: 'Harmoniques',
      filterHard: 'Tendus',
      filterTight: 'Serrés (≤2°)',
      noAspects: 'Aucun aspect de synastrie ne correspond à ce filtre.',
      categories: {
        romance_attraction: 'Romance & Attirance',
        emotional_harmony: 'Harmonie Émotionnelle',
        soul_karmic: 'Lien d’Âme & Karmique',
        communication_mind: 'Communication & Esprit',
        growth_challenge: 'Croissance & Défis',
      },
    },
    starsParts: {
      starsTitle: 'Conjonctions aux Étoiles Fixes',
      starsSub:
        "En astrologie classique, les étoiles fixes agissent fortement uniquement en conjonction étroite (≤ 1,5°) avec une planète ou un angle.",
      starsEmpty:
        'Aucune conjonction majeure à une étoile fixe sous 1,5° dans ce thème.',
      magLabel: 'Mag',
      magTitle: 'Magnitude apparente (plus la valeur est basse, plus elle brille)',
      conjunctSuffix: 'Conjonction',
      orbPrefix: 'Orbe',
      partsTitle: 'Parts Arabes Classiques',
      partsSub:
        "Les formules diurnes ou nocturnes sont automatiquement choisies selon la position du Soleil au-dessus ou au-dessous de l'horizon.",
      dayFormulaActive: 'Formule Diurne Active',
      nightFormulaActive: 'Formule Nocturne Active',
      partsEmpty: 'Impossible de calculer les Parts Arabes.',
    },
    aiExport: {
      title: 'Générateur de Dossier IA (.md)',
      subtitle:
        'Produit un dossier Markdown structuré prêt pour Gemini, Claude ou ChatGPT sans erreur astronomique.',
      refreshBtn: 'Actualiser',
      includeTransits: 'Inclure les Transits Instantanés',
      includeProgressions: 'Inclure les Progressions Secondaires',
      includeSynastry: 'Inclure l’Analyse de Synastrie (Partenaire)',
      customQuestionLabel: 'Question Personnalisée (Facultatif)',
      customQuestionPlaceholder:
        'Ex. Quels thèmes ressortent pour les 6 prochains mois concernant la carrière et la vie relationnelle ?',
      copyAllBtn: 'Copier le dossier .md complet',
      copiedAllBtn: 'Copié ✓',
      copyPromptBtn: 'Copier le Prompt IA uniquement',
      copiedPromptBtn: 'Prompt copié ✓',
      downloadMdBtn: 'Télécharger en .md',
      copyAllLabel: 'Dossier .md complet',
      copyPromptLabel: 'Prompt IA',
      clipboardBlocked:
        'Accès au presse-papiers bloqué par le navigateur ; veuillez copier manuellement.',
      mdDownloaded: '« {file} » téléchargé.',
      phase2Title: 'Passerelle Navigateur Intégrée Gemini',
      phase2Badge: 'Infrastructure Phase 2 Prête',
      phase2Desc:
        'En Phase 2, ce dossier .md sera transféré en un clic vers un panneau navigateur Google / Gemini intégré à l’application. Pour l’instant, copiez-le et ouvrez Gemini directement.',
      phase2Btn: 'Copier le dossier et ouvrir Gemini',
      phase2Toast:
        'Dossier .md complet copié ! Collez-le dans l’onglet Gemini.',
      previewTitle: 'Aperçu Markdown (.md) en Direct',
      charsUnit: 'caractères',
      loading: 'Génération du dossier Markdown en cours...',
      errorFallback: 'Échec de la génération du dossier Markdown.',
    },
    focusModes: {
      general: {
        label: 'Analyse Générale du Thème Natal',
        desc: 'Synthèse globale du Soleil, de la Lune, de l’Ascendant, des éléments et des grands thèmes de vie.',
      },
      transit_forecast: {
        label: 'Prévisions Saisonnières (Transits & Progressions)',
        desc: 'Analyse temporelle combinant les transits du moment et les progressions secondaires.',
      },
      career_purpose: {
        label: 'Carrière & Vocation',
        desc: 'Met l’accent sur le MC, les maisons 10 et 6, Saturne, Jupiter et les Nœuds Lunaires.',
      },
      karmic_stars_parts: {
        label: 'Étoiles Fixes & Points Karmiques',
        desc: 'Cible les Nœuds Lunaires, Chiron, les Parts Arabes et les conjonctions aux étoiles fixes.',
      },
      psychological: {
        label: 'Synthèse Psychologique Profonde',
        desc: 'Explore les motivations intérieures, les maisons 4/8/12 et les dynamiques de transformation.',
      },
      synastry: {
        label: 'Synastrie & Compatibilité Relationnelle',
        desc: 'Synthétise l’attirance, les superpositions de maisons, l’harmonie émotionnelle et les défis du duo.',
      },
    },
    houseSystems: {
      P: {
        label: 'Placidus',
        hint: 'Système moderne le plus répandu ; la taille des maisons varie selon la latitude.',
      },
      W: {
        label: 'Whole Sign (Signes Entiers)',
        hint: "Système hellénistique traditionnel ; tout le signe de l'Ascendant forme la maison 1.",
      },
      K: {
        label: 'Koch',
        hint: 'Système dynamique basé sur le temps de naissance.',
      },
      E: {
        label: 'Maisons Égales',
        hint: "Chaque maison mesure exactement 30° à partir du degré de l'Ascendant.",
      },
      R: {
        label: 'Regiomontanus',
        hint: 'Système sphérique classique très utilisé en astrologie horaire.',
      },
      C: {
        label: 'Campanus',
        hint: 'Système classique divisant le premier vertical en arcs égaux.',
      },
    },
    elements: {
      fire: { label: 'Feu', desc: 'Passion, courage, élan' },
      earth: { label: 'Terre', desc: 'Concret, patience, construction' },
      air: { label: 'Air', desc: 'Esprit, communication, échange' },
      water: { label: 'Eau', desc: 'Émotion, intuition, empathie' },
    },
    modalities: {
      cardinal: { label: 'Cardinal', desc: 'Initier et diriger' },
      fixed: { label: 'Fixe', desc: 'Maintenir et approfondir' },
      mutable: { label: 'Mutable', desc: 'Adapter et assouplir' },
    },
    sidebar: {
      birthTab: 'Saisie',
      explorerTab: 'Explorateur',
    },
    explorer: {
      searchPlaceholder: 'Rechercher thèmes et lectures IA...',
      externalFolderTitle: 'Dossier Astro (.as)',
      editFolderPath: 'Chemin du dossier',
      hideFolderPath: 'Masquer le chemin',
      folderPathPlaceholder: 'C:\\Users\\caner\\Desktop\\Astro',
      refreshFolder: 'Actualiser',
      scanningFolder: 'Analyse du dossier...',
      folderNotFound: 'Le dossier indiqué est introuvable.',
      folderEmpty: 'Aucun fichier .as trouvé dans ce dossier.',
      loadAsPerson1Hint: 'Cliquer pour charger comme 1re Personne',
      loadAsPartnerBtn: '♥ 2e Pers.',
      loadedPartnerToast: '« {name} » chargé en partenaire de synastrie.',
      loadedPerson1Toast: '« {name} » chargé comme thème principal.',
      profilesTreeTitle: 'Profils & Archive Gemini',
      addReadingBtn: '+ Ajouter / Coller',
      otherGeneralGroup: 'Autres / Thèmes Généraux',
      noReadingsInFolder: 'Aucune lecture IA enregistrée.',
      noMatchesFilter: 'Aucun résultat ne correspond à votre recherche.',
      addReadingTitle: 'Enregistrer une lecture ou note IA',
      readingTitleLabel: 'Titre de la lecture',
      readingTitlePlaceholder: 'Ex. Transits et Carrière 2026',
      readingProfileLabel: 'Nom de la personne / thème',
      readingSourceAiLabel: 'IA Source',
      readingContentLabel: 'Contenu (Markdown)',
      readingContentPlaceholder: 'Collez une réponse Gemini ou IA ici...',
      saveReadingBtn: "Enregistrer dans l'archive",
      cancelBtn: 'Annuler',
      readingSavedToast: '« {title} » enregistré dans l’archive.',
      readingDeletedToast: 'Lecture supprimée.',
      readingLoadErr: 'Impossible de charger la lecture.',
      viewerCopyBtn: 'Copier Markdown',
      viewerCopiedBtn: 'Copié ✓',
      viewerDownloadBtn: 'Télécharger .md',
      viewerDeleteBtn: 'Supprimer',
      viewerCloseBtn: 'Fermer',
      viewerPromptUsed: 'Prompt utilisé',
      viewerFocusPrefix: 'Axe',
    },
    geminiBridge: {
      askButton: 'Demander à Gemini',
      desktopSplitBtn: 'Côte à côte',
      desktopFullBtn: 'Plein écran',
      desktopHideBtn: 'Masquer',
      desktopSaveRespBtn: 'Enregistrer',
      archiveUpdatedToast: 'Réponse Gemini enregistrée dans l’archive !',
      responseSavedToast: 'Dernière réponse IA enregistrée.',
      responseSaveErr: 'Impossible de capturer ou d’enregistrer la réponse.',
      modalTitle: '✨ Demander à l’IA (Passerelle Gemini)',
      modalSubtitle:
        'Vos calculs astrologiques et votre question sont assemblés en un prompt structuré prêt à l’envoi.',
      presetQuestionsLabel: 'Questions suggérées (Cliquer pour insérer)',
      presets: [
        'Résume avec clarté et profondeur les dynamiques clés, forces et leçons de vie de ce thème.',
        'Qu’annoncent les transits des 6 prochains mois et les progressions pour la carrière et les choix majeurs ?',
        'Analyse les dynamiques relationnelles, le langage amoureux et les aspects de synastrie.',
        'Interprète les indicateurs majeurs pour la vocation professionnelle et l’expansion financière.',
        'Explore les thèmes karmiques et psychologiques autour des Nœuds Lunaires, de Chiron et des étoiles fixes.',
      ],
      customQuestionLabel: 'Votre question',
      customQuestionPlaceholder:
        'Saisissez votre question ou choisissez une suggestion ci-dessus...',
      targetAiLabel: 'IA Cible',
      autoSendLabel: 'Envoi automatique (Auto-Send)',
      sendBtn: '🚀 Envoyer à {ai}',
      sendingBtn: 'Envoi...',
      dispatchedToast:
        'Thème et question transmis au panneau Gemini Explorer !',
      openedWebToast: 'Prompt copié et onglet {ai} ouvert !',
      activeBridgeTitle: 'Passerelle Gemini Explorer — Phase 2 Active',
      activeBridgeBadge: 'Pont Actif',
      activeBridgeDescDesktop:
        'Envoyez ce dossier en un clic vers le navigateur Gemini Explorer intégré et archivez les réponses par personne.',
      activeBridgeDescWeb:
        'Copiez et ouvrez ce dossier dans votre onglet IA, ou archivez les réponses dans l’Explorateur.',
      sendToExplorerBtn: '🚀 Envoyer à Gemini Explorer',
      sendToWebBtn: '🚀 Ouvrir dans {ai}',
      captureResponseBtn: '💾 Enregistrer la dernière réponse Gemini',
    },
    about: {
      aboutBtn: 'À propos',
      modalTitle: 'À propos d’Astrologer & Riffs & Rivets',
      versionBadge: 'Version 2.0',
      studioHeadline: 'Le Premier Logiciel d’Astrologie du Studio Riffs & Rivets',
      mottoQuote: 'Inspired by People, Made for Solutions',
      mottoLocalizedSub: 'Inspiré par l’humain, conçu pour des solutions concrètes.',
      popoverDesc:
        'Le premier logiciel d’astrologie du studio Riffs & Rivets. Précision Swiss Ephemeris, synthèses humaines « Ce Que Cela Vous Dit » et passerelle Gemini AI intégrée.',
      moreDetailsBtn: 'En savoir plus',
      storyTitle: 'Notre Vision & Approche',
      storyBody:
        'Astrologer réunit la rigueur astronomique et une clarté chaleureuse accessible à tous. Propulsé par Swiss Ephemeris (.se1 et sefstars.txt), un atlas hors ligne de 33 702 villes, la détection historique IANA de l’heure d’été et la compatibilité Astrolog (.as), il intègre les synthèses « Ce Que Cela Vous Dit », l’aperçu en direct <1 ms, la Synastrie, l’Explorateur et la passerelle Gemini.',
      cards: {
        engine: {
          title: 'Moteur Swiss Ephemeris',
          desc: 'Éphémérides de haute précision (.se1), atlas hors ligne de 33 702 villes, heure d’été historique et import/export .as.',
        },
        modules: {
          title: 'Modules Astrologiques Complets',
          desc: 'Thème Natal, Transits instantanés et calendrier, Progressions secondaires, Synastrie, Étoiles fixes et Parts Arabes.',
        },
        humanFirst: {
          title: 'Clarté Humaine + Pont Gemini',
          desc: 'Synthèses « Ce Que Cela Vous Dit » sous chaque section, guide en direct ASC/Soleil/Lune, archive Explorateur et envoi Gemini.',
        },
        multilingual: {
          title: 'Trilingue & Adaptatif',
          desc: 'Interface et lectures natives en Turc, Anglais et Français (TR • EN • FR) sur ordinateur, web et mobile.',
        },
      },
      footerText: '© Riffs & Rivets Studio — Inspired by People, Made for Solutions',
      closeBtn: 'Fermer',
    },
  },
};

export function interpolate(
  template: string,
  vars: Record<string, string | number>,
): string {
  let out = template;
  for (const [k, v] of Object.entries(vars)) {
    out = out.replaceAll(`{${k}}`, String(v));
  }
  return out;
}
