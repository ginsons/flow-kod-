import { AddonCategory, BasePackageId } from '../data/catalog';

export type Language = 'lv' | 'en' | 'ru';

export const SUPPORTED_LANGUAGES: Array<{ code: Language; label: string; name: string }> = [
  { code: 'lv', label: 'LV', name: 'Latviešu' },
  { code: 'en', label: 'EN', name: 'English' },
  { code: 'ru', label: 'RU', name: 'Русский' },
];

export function detectInitialLanguage(): Language {
  if (typeof window === 'undefined') return 'lv';

  try {
    const params = new URLSearchParams(window.location.search);
    const queryLang = params.get('lang')?.toLowerCase().trim();
    if (queryLang === 'lv' || queryLang === 'en' || queryLang === 'ru') {
      return queryLang;
    }
  } catch {
    // Ignore URL parsing errors
  }

  try {
    const saved = window.localStorage.getItem('nordkods_lang');
    if (saved === 'lv' || saved === 'en' || saved === 'ru') {
      return saved;
    }
  } catch {
    // Ignore storage errors
  }

  const browserLangs =
    Array.isArray(navigator.languages) && navigator.languages.length > 0
      ? navigator.languages
      : [navigator.language || 'lv'];

  for (const raw of browserLangs) {
    const normalized = raw.toLowerCase().trim();
    if (normalized.startsWith('lv')) return 'lv';
    if (normalized.startsWith('ru')) return 'ru';
    if (normalized.startsWith('en')) return 'en';
  }

  // Primary default language is always LV
  return 'lv';
}

export interface TranslationBundle {
  meta: {
    title: string;
    description: string;
  };
  nav: {
    services: string;
    automation: string;
    projects: string;
    brief: string;
    cta: string;
    openMenu: string;
    closeMenu: string;
    languageLabel: string;
  };
  hero: {
    kicker: string;
    headline: string;
    leadPre: string;
    leadMid: string;
    leadPost: string;
    primaryCta: string;
    secondaryCta: string;
    trustItems: [string, string, string];
    strip: {
      landingLabel: string;
      landingSub: string;
      ecomLabel: string;
      ecomSub: string;
      customLabel: string;
      customPrice: string;
      customSub: string;
      autoLabel: string;
      autoSub: string;
    };
    imageAlt: string;
    imageFallback: string;
  };
  services: {
    kicker: string;
    heading: string;
    lead: string;
    basePriceLabel: string;
    chooseLandingCta: string;
    chooseEcomCta: string;
    ecomFooterNote: string;
    autoKicker: string;
    autoHeading: string;
    autoLead: string;
    autoIntegrationsNote: string;
    autoCta: string;
    autoImageAlt: string;
    autoImageFallback: string;
    customCta: string;
  };
  packages: Record<
    BasePackageId,
    {
      title: string;
      subtitle: string;
      priceDisplay: string;
      deliveryEstimate: string;
      description: string;
      includedFeatures: string[];
    }
  >;
  automationPillars: Array<{
    index: string;
    title: string;
    description: string;
  }>;
  addonCategories: Record<AddonCategory, string>;
  addons: Record<
    string,
    {
      title: string;
      description: string;
      unitLabel?: string;
    }
  >;
  cases: {
    kicker: string;
    heading: string;
    lead: string;
    items: Array<{
      id: string;
      title: string;
      category: string;
      location: string;
      duration: string;
      metricValue: string;
      metricContext: string;
      summary: string;
      quote: string;
      author: string;
      authorRole: string;
      imageAlt: string;
    }>;
  };
  form: {
    kicker: string;
    heading: string;
    lead: string;
    step1Title: string;
    step1Subtitle: string;
    step2Title: string;
    step2Subtitle: string;
    filterAll: string;
    includedBadge: string;
    selectedCountPrefix: string;
    selectedUnit: string;
    defaultUnitPrefix: string;
    defaultUnitFallback: string;
    addedBtn: string;
    addBtnPrefix: string;
    step3Title: string;
    step3Subtitle: string;
    fields: {
      contactNameLabel: string;
      contactNamePlaceholder: string;
      companyNameLabel: string;
      companyNamePlaceholder: string;
      emailLabel: string;
      emailPlaceholder: string;
      phoneLabel: string;
      phonePlaceholder: string;
      industryLabel: string;
      websiteLabel: string;
      websitePlaceholder: string;
      designStyleLabel: string;
      timelineLabel: string;
      descriptionLabel: string;
      descriptionPlaceholder: string;
    };
    industries: string[];
    designStyles: string[];
    timelines: string[];
    errors: {
      contactName: string;
      email: string;
      phone: string;
      projectDescription: string;
      serverGeneric: string;
      networkError: string;
    };
    summary: {
      title: string;
      baseLabel: string;
      termLabel: string;
      addonsLabel: string;
      noAddons: string;
      removeAddonAria: string;
      totalLabel: string;
      depositLabel: string;
      depositValue: string;
      balanceLabel: string;
      balanceCustomText: string;
      customPriceText: string;
      customAddonsPrefix: string;
      disclaimer: string;
      submitBtn: string;
      submittingBtn: string;
    };
    receipt: {
      registeredLabel: string;
      titlePrefix: string;
      titleSuffix: string;
      introPre: string;
      introOr: string;
      emailSentNote: string;
      baseLabel: string;
      addonsLabel: string;
      totalLabel: string;
      invoiceHeading: string;
      invoiceNumberLabel: string;
      issueDateLabel: string;
      dueDateLabel: string;
      depositDueLabel: string;
      balanceDueLabel: string;
      paymentPurposeLabel: string;
      sellerLabel: string;
      ibanLabel: string;
      pendingBankNote: string;
      payOnlineBtn: string;
      printInvoiceBtn: string;
      industryLabel: string;
      styleLabel: string;
      timelineLabel: string;
      copyBtn: string;
      copiedBtn: string;
      newBtn: string;
      paymentStatusUnpaid: string;
      paymentStatusPending: string;
      confirmTransferBtn: string;
      confirmTransferSending: string;
      confirmTransferDone: string;
      copyLines: {
        ref: string;
        invoice: string;
        base: string;
        total: string;
        deposit: string;
        balance: string;
        client: string;
        email: string;
        phone: string;
      };
    };
  };
  footer: {
    tagline: string;
    copyright: string;
    cookieSettingsBtn: string;
  };
  cookies: {
    title: string;
    description: string;
    acceptAllBtn: string;
    necessaryOnlyBtn: string;
    customizeBtn: string;
    savePrefsBtn: string;
    necessaryLabel: string;
    necessaryDesc: string;
    analyticsLabel: string;
    analyticsDesc: string;
    marketingLabel: string;
    marketingDesc: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationBundle> = {
  lv: {
    meta: {
      title: 'Kodsflow — Mājaslapu izstrāde, interneta veikali un biznesa automatizācija',
      description:
        'Mājaslapu izstrāde no €390, profesionāli interneta veikali no €1 290 un biznesa procesu automatizācijas sistēmas ar interaktīvu cenu kalkulatoru un projekta pieteikuma anketu.',
    },
    nav: {
      services: 'Pakalpojumi',
      automation: 'Automatizācija',
      projects: 'Projekti',
      brief: 'Cenas un Anketa',
      cta: 'Aizpildīt anketu',
      openMenu: 'Atvērt izvēlni',
      closeMenu: 'Aizvērt izvēlni',
      languageLabel: 'Valodas izvēle',
    },
    hero: {
      kicker: 'Mājaslapas · Interneta veikali · Automatizācija · Rīga',
      headline: 'Mūsdienīgas mājaslapas ar skaidru cenu jau pirmajā minūtē',
      leadPre: 'Izveidojam ātras vienas lapas vietnes no ',
      leadMid: ', gatavus interneta veikalus par ',
      leadPost:
        ' un viedas sistēmas, kas ietaupa jūsu laiku. Atzīmējiet vajadzīgās iespējas kalkulatorā, rezervējiet darba sākumu ar €99 un saņemiet gatavu lapu bez liekas gaidīšanas.',
      primaryCta: 'Aprēķināt cenu un pasūtīt',
      secondaryCta: 'Apskatīt risinājumus',
      trustItems: [
        'Fiksēta cena bez slēptām maksām',
        'Darba uzsākšana ar €99',
        'Atlikums tikai pēc gatava darba',
      ],
      strip: {
        landingLabel: 'Vienas lapas mājaslapa',
        landingSub: 'Gatava 3–5 dienās · viss iekļauts startam',
        ecomLabel: 'Pilns interneta veikals',
        ecomSub: 'Maksājumi un pakomāti · 7–10 dienās',
        customLabel: 'Individuālas sistēmas',
        customPrice: 'Pēc vienošanās',
        customSub: 'Klientu portāli un nestandarta projekti',
        autoLabel: 'Ikdienas darbu automatizācija',
        autoSub: 'Automātiski rēķini, pieteikumi un AI čats',
      },
      imageAlt: 'Kodsflow mājaslapu izstrādes un dizaina studija Rīgā',
      imageFallback: 'Kodsflow — Mājaslapu izstrādes studija',
    },
    services: {
      kicker: 'Skaidri risinājumi un godīgas cenas',
      heading: 'Izvēlieties sev piemērotāko pamatu — pārējo pielāgosim',
      lead: 'Nekādu sarežģītu terminu vai nedēļām ilgas tāmēšanas. Katram risinājumam ir fiksēta bāzes cena, kurai zemāk kalkulatorā varat ar vienu klikšķi pievienot papildu lapas, dizainu vai automatizāciju.',
      basePriceLabel: 'Fiksēta cena',
      chooseLandingCta: 'Izvēlēties par €390',
      chooseEcomCta: 'Izvēlēties veikalu (€1 290)',
      ecomFooterNote: 'Jau iekļauti karšu maksājumi un Omniva/DPD',
      autoKicker: 'Biznesa procesu automatizācija',
      autoHeading: 'Lai mājaslapa strādā jūsu vietā 24/7',
      autoLead:
        'Aizmirstiet par pieteikumu pārrakstīšanu ar roku un rēķinu sūtīšanu vakaros. Saslēdzam mājaslapu tā, lai jaunie klienti, rēķini un paziņojumi apstrādājas paši.',
      autoIntegrationsNote: 'Sasinhronizējam ar jūsu e-pastu, WhatsApp/Telegram, CRM un grāmatvedību',
      autoCta: 'Pievienot automatizāciju',
      autoImageAlt: 'Biznesa procesu automatizācijas vizuālā shēma',
      autoImageFallback: 'Biznesa automatizācija',
      customCta: 'Pieteikt savu ideju',
    },
    packages: {
      landing: {
        title: 'Vienas lapas mājaslapa',
        subtitle: 'Ātrs starts biznesam',
        priceDisplay: '€390',
        deliveryEstimate: 'Gatava 3–5 dienās',
        description:
          'Stilīga, ātra un pārliecinoša vienas lapas vietne pakalpojumu sniedzējiem vai uzņēmumiem, lai klienti varētu ērti uzzināt par jums un atstāt pieteikumu gan datorā, gan telefonā.',
        includedFeatures: [
          'Mūsdienīgs dizains, kas ideāli izskatās telefonā un datorā',
          'Ērta pieteikuma forma ar tūlītēju ziņu uz jūsu e-pastu',
          'Drošības sertifikāts (SSL) un zibenīga lapas ielāde',
          'Uzstādīšana uz jūsu domēna un pamatlīmeņa Google redzamība (SEO)',
        ],
      },
      ecommerce: {
        title: 'Profesionāls Interneta Veikals',
        subtitle: 'Gatavs pārdošanai uzreiz',
        priceDisplay: '€1 290',
        deliveryEstimate: 'Gatavs 7–10 dienās',
        description:
          'Pilnībā nokomplektēts interneta veikals, kurā pircēji var ērti izvēlēties preces, samaksāt ar bankas karti vai internetbanku un saņemt sūtījumu tuvākajā pakomātā.',
        includedFeatures: [
          'Ērts preču katalogs ar kategorijām, izmēriem un meklēšanu',
          'Pieņemiet maksājumus uzreiz (Klix, Stripe, Apple Pay, internetbankas)',
          'Automātiska Omniva, DPD un Venipak pakomātu izvēle pie pirkuma',
          'Vienkāršs vadības panelis preču, cenu un pasūtījumu pārvaldībai',
        ],
      },
      custom: {
        title: 'Nestandarta un Lielāki Projekti',
        subtitle: 'Individuāls risinājums',
        priceDisplay: 'Pēc vienošanās',
        deliveryEstimate: 'Termiņš pēc apjoma',
        description:
          'Ja jums ir specifiska biznesa ideja, klientu pašapkalpošanās portāls, rezervāciju platforma vai sistēma, kas jāsavieno ar jūsu uzņēmuma iekšējām programmām.',
        includedFeatures: [
          'Pilnībā jūsu biznesa loģikai pielāgota sistēma no nulles',
          'Lietotāju profili, klientu kabineti un individuāli kalkulatori',
          'Tiešs savienojums ar noliktavas un grāmatvedības sistēmām',
          'Ilgtermiņa uzturēšana, drošība un tehniskais atbalsts',
        ],
      },
    },
    automationPillars: [
      {
        index: '01',
        title: 'Pieteikumi uzreiz telefonā un sistēmā',
        description:
          'Tiklīdz klients aizpilda anketu, jūs saņemat ziņu savā telefonā (e-pastā, WhatsApp vai Telegram), un klienta kontakti automātiski saglabājas jūsu tabulā vai CRM.',
      },
      {
        index: '02',
        title: 'Automātiski rēķini bez roku darba',
        description:
          'Sistēma pati sagatavo un nosūta klientam glītu avansa vai pirkuma rēķinu uzreiz pēc pasūtījuma — tieši tāpat, kā tas strādā šajā lapā.',
      },
      {
        index: '03',
        title: 'Pakomāti un noliktava vienā plūsmā',
        description:
          'Pirkuma dati automātiski sagatavo Omniva/DPD sūtījuma kartīti un atjauno preču atlikumus, lai jums nekas nav jāpārraksta manuāli.',
      },
      {
        index: '04',
        title: 'Gudrs AI asistents klientiem 24/7',
        description:
          'Virtuālais konsultants mājaslapā atbild uz klientu biežākajiem jautājumiem LV / EN / RU valodā arī vakaros un brīvdienās un palīdz pieteikties pakalpojumam.',
      },
    ],
    addonCategories: {
      design: 'Dizains un Saturs',
      functionality: 'Ērtības un Maksājumi',
      automation: 'Automatizācija',
    },
    addons: {
      extra_page: {
        title: 'Papildu sadaļa vai atsevišķa lapa',
        description: 'Piemēram: Par mums, Pakalpojumu apraksts, Darbu galerija vai Biežākie jautājumi.',
        unitLabel: 'par lapu',
      },
      custom_ux_design: {
        title: 'Ekskluzīvs individuāls dizains',
        description: 'Īpaši jūsu zīmolam zīmēts vizuālais stils, kas izcels jūs starp konkurentiem.',
      },
      multilingual: {
        title: 'Vairākas valodas (LV / EN / RU)',
        description: 'Ērts valodu pārslēgs, lai jūs varētu uzrunāt klientus vairākās valodās.',
      },
      copywriting_seo: {
        title: 'Pārliecinoši teksti un Google SEO',
        description: 'Skaidri uzrakstīti pārdošanas teksti un iestatījumi, lai klienti jūs vieglāk atrod Google.',
      },
      booking_system: {
        title: 'Tiešsaistes pieraksts un kalendārs',
        description: 'Klienti paši var izvēlēties brīvo laiku vizītei vai konsultācijai un saņemt atgādinājumu.',
      },
      payment_gateway: {
        title: 'Tiešsaistes karšu un banku maksājumi',
        description: 'Iespēja klientiem samaksāt uzreiz lapā ar karti, Apple Pay, Revolut vai internetbanku.',
      },
      courier_delivery: {
        title: 'Omniva / DPD / Venipak pakomāti',
        description: 'Ērta tuvākā pakomāta izvēle pasūtījuma brīdī un ātra sūtījumu sagatavošana.',
      },
      analytics_pixel: {
        title: 'Apmeklētāju un reklāmu uzskaite (Google / Meta)',
        description: 'Redziet, cik cilvēku apmeklē lapu un kuras reklāmas atnes reālus pieteikumus.',
      },
      crm_invoicing_auto: {
        title: 'Automātiska rēķinu izsūtīšana klientiem',
        description: 'Pēc pieteikuma saņemšanas sistēma pati izveido un nosūta klientam PDF/e-pasta rēķinu.',
      },
      workflow_automation: {
        title: 'Savienojums ar tabulām un tālruni (Make / n8n)',
        description: 'Visi pieteikumi automātiski sakārtojas Google Sheets vai CRM ar paziņojumu telefonā.',
      },
      ai_assistant_bot: {
        title: 'Gudrs AI čata konsultants 24/7',
        description: 'Atbild uz klientu jautājumiem jebkurā diennakts laikā un palīdz noformēt pieteikumu.',
      },
      warehouse_erp_sync: {
        title: 'Savienojums ar grāmatvedību vai noliktavu',
        description: 'Automātiska preču atlikumu un rēķinu apmaiņa ar Jumis, Horizon vai citu sistēmu.',
      },
    },
    cases: {
      kicker: 'Mūsu darbi un klientu ieguvumi',
      heading: 'Reāli rezultāti Latvijas uzņēmumiem',
      lead: 'Mūsu mērķis nav tikai skaista bilde ekrānā — mēs veidojam lapas, kas atnes jaunus klientus un ietaupa jūsu ikdienas laiku.',
      items: [
        {
          id: 'veikals-hem',
          title: 'Interjera preču interneta veikals ar automātisku sūtījumu apstrādi',
          category: 'Interneta veikals',
          location: 'Rīga',
          duration: '18 dienas',
          metricValue: '€48 400+',
          metricContext: 'apgrozījums pirmajos 2 mēnešos pēc atvēršanas',
          summary:
            'Izveidots pārskatāms veikals ar tūlītējiem karšu un Apple Pay maksājumiem, Omniva pakomātiem un automātisku rēķinu nosūtīšanu pircējiem.',
          quote:
            'Agrāk pasūtījumu apstrāde paņēma divas stundas vakarā, tagad viss notiek automātiski un aizņem 3 minūtes.',
          author: 'Laura Bērziņa',
          authorRole: 'Līdzdibinātāja, SIA Ziemeļu Forma',
          imageAlt: 'Minimālistisks skandināvu interjera preču interneta veikals uz portatīvā datora',
        },
        {
          id: 'arhitekturas-landing',
          title: 'Moderna vienas lapas vietne ar tiešsaistes pierakstu arhitektu birojam',
          category: 'Vienas lapas vietne + Kalendārs',
          location: 'Sigulda',
          duration: '6 dienas',
          metricValue: '+185%',
          metricContext: 'vairāk pieteikumu uz konsultācijām 3 mēnešu laikā',
          summary:
            'Skaidra un vizuāli tīra lapa ar darbu galeriju, ērtu konsultāciju laika izvēli kalendārā un tūlītēju ziņu vadītājam telefonā.',
          quote:
            'Viss bija skaidrs no pirmās dienas — zinājām precīzu cenu, un jau pēc nedēļas klienti sāka pierakstīties paši.',
          author: 'Mārtiņš Ozols',
          authorRole: 'Vadošais arhitekts',
          imageAlt: 'Arhitektūras biroja vienas lapas mājaslapa uz studijas monitora',
        },
        {
          id: 'logistika-auto',
          title: 'Pieteikumu un cenu piedāvājumu automatizācija loģistikas uzņēmumam',
          category: 'Ikdienas darbu automatizācija',
          location: 'Liepāja',
          duration: '12 dienas',
          metricValue: '14 h / ned.',
          metricContext: 'ietaupīts darbinieku laiks uz manuālu datu ievadi',
          summary:
            'Mājaslapas anketa saslēgta ar klientu sistēmu tā, lai katrs pieteikums automātiski sagatavo piedāvājumu un paziņo atbildīgajam menedžerim.',
          quote:
            'Neviena klienta vēstule vairs nepazūd e-pastos — sistēma visu izdara sekundes laikā.',
          author: 'Edgars Kalniņš',
          authorRole: 'Operāciju vadītājs, Baltic Cargo Dispatch',
          imageAlt: 'Automatizēts pasūtījumu un piegāžu vadības panelis uz planšetdatora',
        },
      ],
    },
    form: {
      kicker: 'Cenu kalkulators un pasūtījuma pieteikums',
      heading: 'Salieciet savu projektu 1 minūtē un redziet precīzu cenu',
      lead: '1. Izvēlieties pamatu → 2. Atzīmējiet papildu iespējas → 3. Aizpildiet kontaktus. Jūs uzreiz saņemsiet €99 rezervācijas rēķinu darba uzsākšanai, bet atlikumu maksāsiet tikai tad, kad lapa būs gatava.',
      step1Title: '1. Kāds risinājums jums ir nepieciešams?',
      step1Subtitle: 'Izvēlieties pamatu',
      step2Title: '2. Ko vēl vēlaties pievienot? (pēc izvēles)',
      step2Subtitle: 'Varat atstāt tikai bāzes versiju vai pievienot jebkuru papildu iespēju.',
      filterAll: 'Visi',
      includedBadge: 'Jau iekļauts €1 290',
      selectedCountPrefix: 'Izvēlēts:',
      selectedUnit: 'gab.',
      defaultUnitPrefix: 'Cena',
      defaultUnitFallback: 'par vienību',
      addedBtn: 'Pievienots projektam',
      addBtnPrefix: 'Pievienot',
      step3Title: '3. Jūsu kontakti un īss projekta apraksts',
      step3Subtitle:
        'Aizpildiet kontaktus, lai varam ar jums sazināties un nosūtīt pasūtījuma apstiprinājumu.',
      fields: {
        contactNameLabel: 'Vārds, Uzvārds *',
        contactNamePlaceholder: 'piem., Jānis Bērziņš',
        companyNameLabel: 'Uzņēmums vai zīmols',
        companyNamePlaceholder: 'piem., SIA Ziemeļu Studija',
        emailLabel: 'E-pasta adrese *',
        emailPlaceholder: 'janis@uznemums.lv',
        phoneLabel: 'Tālruņa numurs *',
        phonePlaceholder: '+371 20 000 000',
        industryLabel: 'Uzņēmuma darbības nozare',
        websiteLabel: 'Esošā mājaslapa vai piemērs (ja ir)',
        websitePlaceholder: 'https://...',
        designStyleLabel: 'Vēlamais dizaina virziens',
        timelineLabel: 'Vēlamais izpildes termiņš',
        descriptionLabel: 'Aprakstiet projektu, mērķus un nepieciešamās automatizācijas *',
        descriptionPlaceholder:
          'Pastāstiet, ko pārdodat vai piedāvājat, kādas sistēmas jāsaista (piem., rēķini, CRM, Omniva, kalendārs) un kāds ir galvenais mājaslapas mērķis...',
      },
      industries: [
        'Pakalpojumi un konsultācijas',
        'Mazumtirdzniecība / E-komercija',
        'Būvniecība un nekustamais īpašums',
        'Skaistumkopšana un veselība',
        'Ražošana un B2B',
        'Transports un loģistika',
        'Ēdināšana un viesmīlība',
        'Cita nozare',
      ],
      designStyles: [
        'Moderns minimālisms',
        'Stingrs korporatīvs',
        'Drosmīgs un izteiksmīgs',
        'Tumšais režīms',
      ],
      timelines: [
        'Ātrais termiņš (3–5 dienas)',
        'Standarta (7–10 dienas)',
        'Elastīgs termiņš',
      ],
      errors: {
        contactName: 'Lūdzu, norādiet savu vārdu un uzvārdu.',
        email: 'Lūdzu, ievadiet derīgu e-pasta adresi.',
        phone: 'Lūdzu, ievadiet derīgu tālruņa numuru (vismaz 7 cipari).',
        projectDescription: 'Lūdzu, īsi aprakstiet savu projektu vai vēlmes (vismaz 10 simboli).',
        serverGeneric: 'Neizdevās nosūtīt pieteikumu. Lūdzu, pārbaudiet laukus.',
        networkError: 'Radās savienojuma kļūda. Lūdzu, mēģiniet vēlreiz.',
      },
      summary: {
        title: 'Projekta tāmes kopsavilkums',
        baseLabel: 'Bāzes risinājums',
        termLabel: 'Termiņš:',
        addonsLabel: 'Papildu pakalpojumi',
        noAddons: 'Papildu moduļi nav izvēlēti. Varat tos pievienot kreisajā pusē.',
        removeAddonAria: 'Noņemt',
        totalLabel: 'Kopējā prognozētā cena',
        depositLabel: 'Projekta uzsākšanas maksa (avanss)',
        depositValue: '€99',
        balanceLabel: 'Atlikums pie nodošanas',
        balanceCustomText: 'Pēc tāmes apstiprināšanas',
        customPriceText: 'Pēc vienošanās',
        customAddonsPrefix: 'Izvēlēto papildu moduļu vērtība:',
        disclaimer:
          'Pēc iesniegšanas uz jūsu e-pastu automātiski tiek sagatavots apstiprinājums un €99 uzsākšanas rēķins. Atlikumu maksājat tikai pēc gatavā projekta nodošanas.',
        submitBtn: 'Pasūtīt un saņemt €99 rēķinu',
        submittingBtn: 'Sagatavo rēķinu un nosūta...',
      },
      receipt: {
        registeredLabel: 'Pasūtījums reģistrēts · Nr.',
        titlePrefix: 'Paldies, ',
        titleSuffix: '! Jūsu pasūtījums un €99 uzsākšanas rēķins ir sagatavots.',
        introPre:
          'Mūsu komanda jau saņēma jūsu pieteikumu un tuvākajā laikā sazināsies ar jums uz',
        introOr: 'vai',
        emailSentNote: 'Apstiprinājums un avansa rēķins nosūtīts uz jūsu e-pastu.',
        baseLabel: 'Izvēlētais pamatrisinājums',
        addonsLabel: 'Papildu pakalpojumi un automatizācijas',
        totalLabel: 'Kopējā projekta tāme',
        invoiceHeading: 'Automātiskais avansa rēķins',
        invoiceNumberLabel: 'Rēķina Nr.',
        issueDateLabel: 'Izrakstīts',
        dueDateLabel: 'Apmaksas termiņš',
        depositDueLabel: 'Uzsākšanas maksa (apmaksai tagad)',
        balanceDueLabel: 'Atlikums pie gatava projekta nodošanas',
        paymentPurposeLabel: 'Maksājuma mērķis',
        sellerLabel: 'Saņēmējs',
        ibanLabel: 'Konts (IBAN)',
        pendingBankNote: 'Rekvizīti pārskaitījumam tiek nosūtīti saziņas vēstulē.',
        payOnlineBtn: 'Apmaksāt €99 uzreiz (Revolut / Karte)',
        printInvoiceBtn: 'Saglabāt / Drukāt rēķinu (PDF)',
        industryLabel: 'Nozare',
        styleLabel: 'Dizaina virziens',
        timelineLabel: 'Termiņš',
        copyBtn: 'Kopēt kopsavilkumu',
        copiedBtn: 'Kopsavilkums nokopēts',
        newBtn: 'Aizpildīt jaunu anketu',
        paymentStatusUnpaid: 'Statuss: Gaida €99 uzsākšanas avansa apmaksu',
        paymentStatusPending: 'Pārskaitījums pieteikts — studija pārbauda maksājumu',
        confirmTransferBtn: 'Es jau veicu pārskaitījumu',
        confirmTransferSending: 'Paziņo studijai...',
        confirmTransferDone: 'Paldies! Studija saņēma ziņu par jūsu veikto pārskaitījumu.',
        copyLines: {
          ref: 'Pasūtījums',
          invoice: 'Avansa rēķins',
          base: 'Bāzes pakete',
          total: 'Kopējā tāme',
          deposit: 'Uzsākšanas maksa',
          balance: 'Atlikums pie nodošanas',
          client: 'Klients',
          email: 'E-pasts',
          phone: 'Tālrunis',
        },
      },
    },
    footer: {
      tagline: 'Mājaslapu izstrāde, interneta veikali un biznesa automatizācija · Rīga, Latvija',
      copyright: '© 2026 Kodsflow. Visas tiesības aizsargātas.',
      cookieSettingsBtn: 'Sīkdatņu iestatījumi',
    },
    cookies: {
      title: 'Sīkdatņu un privātuma iestatījumi',
      description:
        'Izmantojam būtiskās sīkdatnes lapas darbībai, kā arī Google analītiku un mārketinga pikseļus konversiju uzskaitei tikai ar jūsu piekrišanu.',
      acceptAllBtn: 'Pieņemt visas',
      necessaryOnlyBtn: 'Tikai nepieciešamās',
      customizeBtn: 'Pielāgot',
      savePrefsBtn: 'Saglabāt izvēli',
      necessaryLabel: 'Nepieciešamās',
      necessaryDesc: 'Valodas izvēle, anketas saglabāšana un drošība (vienmēr ieslēgtas).',
      analyticsLabel: 'Analītika (GA4)',
      analyticsDesc: 'Anonīma statistika par lapas apmeklējumu un ātrdarbību.',
      marketingLabel: 'Mārketings (Google Ads / Meta Pixel)',
      marketingDesc: 'Reklāmu efektivitātes un pasūtījuma konversiju mērīšana.',
    },
  },

  en: {
    meta: {
      title: 'Kodsflow — Web Development, Online Stores & Business Automation',
      description:
        'Websites starting at €390, turnkey online stores from €1,290, and custom business automation workflows with an interactive price calculator and project brief.',
    },
    nav: {
      services: 'Services',
      automation: 'Automation',
      projects: 'Projects',
      brief: 'Pricing & Brief',
      cta: 'Start Project',
      openMenu: 'Open menu',
      closeMenu: 'Close menu',
      languageLabel: 'Select language',
    },
    hero: {
      kicker: 'Websites · Online Stores · Business Automation · Riga',
      headline: 'Digital systems with transparent pricing from minute one',
      leadPre: 'We build high-speed landing pages from ',
      leadMid: ', complete e-commerce stores for ',
      leadPost:
        ', and tailored business automation workflows. Select your required modules and submit your project brief directly below.',
      primaryCta: 'Calculate price & apply',
      secondaryCta: 'Explore services',
      trustItems: [
        'Fixed base pricing',
        'No hidden fees',
        'Direct engineer communication',
      ],
      strip: {
        landingLabel: 'Standard one-page site',
        landingSub: 'Landing page · 3–5 days',
        ecomLabel: 'Turnkey online store',
        ecomSub: 'Payments & shipping · 7–10 days',
        customLabel: 'Larger & B2B systems',
        customPrice: 'By agreement',
        customSub: 'Portals, ERP & API integrations',
        autoLabel: 'Business automation',
        autoSub: 'CRM, invoicing, AI & Make/n8n flows',
      },
      imageAlt: 'Kodsflow web engineering and design studio in Riga',
      imageFallback: 'Kodsflow — Web Engineering Studio',
    },
    services: {
      kicker: 'Services & pricing architecture',
      heading: 'From a focused landing page to a full store and automation',
      lead: 'Every tier starts with a clear base price. Add extra pages, custom design, payment gateways, or end-to-end business workflow automation as needed.',
      basePriceLabel: 'Base price',
      chooseLandingCta: 'Select €390',
      chooseEcomCta: 'Configure store (€1 290)',
      ecomFooterNote: 'Payments and Omniva/DPD shipping included',
      autoKicker: 'Automation systems setup',
      autoHeading: 'Connect your website directly to your operations',
      autoLead:
        'Eliminate manual copy-pasting for your team. We deploy reliable 24/7 workflows for both local service businesses and high-volume online stores.',
      autoIntegrationsNote: 'Integrates with Make, n8n, Zapier, Pipedrive, Jumis, Horizon',
      autoCta: 'Add automation to brief',
      autoImageAlt: 'Modular automation system connections architecture',
      autoImageFallback: 'Automation Systems Architecture',
      customCta: 'Request custom quote',
    },
    packages: {
      landing: {
        title: 'Standard Landing Page',
        subtitle: 'Single page',
        priceDisplay: '€390',
        deliveryEstimate: '3–5 days',
        description:
          'Fast, conversion-focused one-page website or digital business card with responsive mobile design.',
        includedFeatures: [
          'Modern responsive single-page layout',
          'Lead or contact form with instant email alerts',
          'SSL security certificate and speed optimization',
          'Foundational SEO setup and domain connection',
        ],
      },
      ecommerce: {
        title: 'Professional Online Store',
        subtitle: 'Full e-commerce system',
        priceDisplay: '€1 290',
        deliveryEstimate: '7–10 days',
        description:
          'Complete e-commerce store with product catalog, cart, card & bank payments, parcel locker delivery, and admin dashboard.',
        includedFeatures: [
          'Product catalog, variants, filters, and search',
          'Payment gateways (Klix, Stripe, MakeCommerce, Apple Pay)',
          'Omniva, DPD, and Venipak parcel locker integration',
          'Order, invoice, and inventory admin panel',
        ],
      },
      custom: {
        title: 'Enterprise & Custom Projects',
        subtitle: 'Portals & business software',
        priceDisplay: 'By agreement',
        deliveryEstimate: 'Custom timeline',
        description:
          'Bespoke web platforms, B2B self-service portals, complex ERP/API sync, and full-company process automation.',
        includedFeatures: [
          'Custom system architecture and database design',
          'Accounting, ERP, and warehouse software integrations',
          'Custom user roles, client portals, and reporting',
          'Long-term technical support and SLA maintenance',
        ],
      },
    },
    automationPillars: [
      {
        index: '01',
        title: 'Lead & CRM synchronization',
        description:
          'Every form submission goes straight into your CRM (Pipedrive, HubSpot, Notion, or Google Sheets) with instant Telegram/WhatsApp alerts.',
      },
      {
        index: '02',
        title: 'Automated invoices & contracts',
        description:
          'Upon payment or confirmation, the system generates and emails a PDF invoice or contract and updates accounting automatically.',
      },
      {
        index: '03',
        title: 'E-commerce & warehouse flows',
        description:
          'Order dispatch to Omniva/DPD/Venipak, automated tracking updates, and real-time supplier stock sync.',
      },
      {
        index: '04',
        title: '24/7 AI assistants & support',
        description:
          'Smart chat and support agents answering customer questions in Latvian, English, and Russian while booking appointments.',
      },
    ],
    addonCategories: {
      design: 'Design & Content',
      functionality: 'Features & Integrations',
      automation: 'Automation Systems',
    },
    addons: {
      extra_page: {
        title: 'Additional content page',
        description: 'Dedicated subpage or section (e.g., About, Services, Gallery, FAQ).',
        unitLabel: 'per page',
      },
      custom_ux_design: {
        title: 'Custom UI/UX design',
        description: 'Bespoke design system created from scratch without templates, tailored to your brand.',
      },
      multilingual: {
        title: 'Multilingual support (LV / EN / RU)',
        description: 'Language switcher and fully structured content fields across multiple languages.',
      },
      copywriting_seo: {
        title: 'Copywriting & extended SEO',
        description: 'Structured sales copy, keyword optimization, Meta tags, and Schema.org markup.',
      },
      booking_system: {
        title: 'Online booking & calendar system',
        description: 'Client appointment scheduling with automated confirmations and reminders.',
      },
      payment_gateway: {
        title: 'Online payment gateway setup',
        description: 'Stripe, Klix, or MakeCommerce integration for instant online checkout.',
      },
      courier_delivery: {
        title: 'Omniva / DPD / Venipak shipping',
        description: 'Automated parcel locker selector and shipping label generation for orders.',
      },
      analytics_pixel: {
        title: 'GA4, Meta Pixel & conversion tracking',
        description: 'Accurate event and lead attribution across Google and Meta ad platforms.',
      },
      crm_invoicing_auto: {
        title: 'CRM & automated PDF invoicing',
        description: 'Every new inquiry creates a CRM record and sends a PDF invoice automatically.',
      },
      workflow_automation: {
        title: 'Workflow automation (Make / n8n / Zapier)',
        description: 'Data sync across forms, Google Sheets, email, and Telegram/Slack channels.',
      },
      ai_assistant_bot: {
        title: 'AI customer support & lead assistant',
        description: 'Website or WhatsApp/Telegram assistant answering 24/7 and qualifying leads.',
      },
      warehouse_erp_sync: {
        title: 'Warehouse & accounting ERP sync',
        description: 'Automated inventory and order sync with Horizon, Jumis, or 1C/REST API.',
      },
    },
    cases: {
      kicker: 'Delivered projects & results',
      heading: 'Measurable impact for Baltic businesses',
      lead: 'Every website and automation system is engineered around a clear business outcome — higher lead conversion or fewer manual hours.',
      items: [
        {
          id: 'veikals-hem',
          title: 'Homeware & ceramics online store with automated logistics',
          category: 'Online Store',
          location: 'Riga',
          duration: '18 days',
          metricValue: '€48,400+',
          metricContext: 'revenue in the first 60 days after launch',
          summary:
            'Built a complete e-commerce store with Klix and Apple Pay checkout, Omniva parcel locker pickup, and automated accounting invoice dispatch.',
          quote:
            'After launching the new store, processing orders takes 3 minutes a day instead of two hours.',
          author: 'Laura Bērziņa',
          authorRole: 'Co-founder, SIA Ziemeļu Forma',
          imageAlt: 'Minimalist Scandinavian homeware online store displayed on a laptop',
        },
        {
          id: 'arhitekturas-landing',
          title: 'Conversion landing page & booking calendar for architecture firm',
          category: 'Landing Page + Automation',
          location: 'Sigulda',
          duration: '6 days',
          metricValue: '+185%',
          metricContext: 'qualified consultation bookings in 3 months',
          summary:
            'Focused single-page site featuring project showcase, interactive consultation calendar, and instant Telegram lead notifications.',
          quote:
            'Clear pricing upfront and delivered within a week. Clients now book slots directly in our calendar.',
          author: 'Mārtiņš Ozols',
          authorRole: 'Lead Architect',
          imageAlt: 'Architectural bureau landing page displayed on a studio monitor',
        },
        {
          id: 'logistika-auto',
          title: 'Order, CRM & courier label automation pipeline',
          category: 'Business Automation',
          location: 'Liepāja',
          duration: '12 days',
          metricValue: '14 h / wk',
          metricContext: 'manual data entry saved for the operations team',
          summary:
            'Connected the website inquiry form with CRM, automated PDF quote generation, and courier dispatch without manual re-typing.',
          quote:
            'Zero lost client leads anymore — the system creates the CRM card and sends the quote automatically.',
          author: 'Edgars Kalniņš',
          authorRole: 'Operations Manager, Baltic Cargo Dispatch',
          imageAlt: 'Automated order analytics and delivery dashboard on a tablet',
        },
      ],
    },
    form: {
      kicker: 'Project configurator & brief form',
      heading: 'Configure your scope and see the price immediately',
      lead: 'Choose a base package, add optional features or automations, and complete the brief. Your estimate updates live with every selection.',
      step1Title: '1. Select your project type',
      step1Subtitle: 'Base package',
      step2Title: '2. Add extra services & automations',
      step2Subtitle: 'Each selected module adds transparently to your base package price.',
      filterAll: 'All',
      includedBadge: 'Included in €1 290',
      selectedCountPrefix: 'Selected:',
      selectedUnit: 'pcs',
      defaultUnitPrefix: 'Price',
      defaultUnitFallback: 'per unit',
      addedBtn: 'Added to project',
      addBtnPrefix: 'Add',
      step3Title: '3. Complete the project brief',
      step3Subtitle:
        'Provide your contact details and describe your goals. Fields marked with * are required.',
      fields: {
        contactNameLabel: 'Full Name *',
        contactNamePlaceholder: 'e.g., John Miller',
        companyNameLabel: 'Company or brand',
        companyNamePlaceholder: 'e.g., Nordic Studio Ltd',
        emailLabel: 'Email address *',
        emailPlaceholder: 'john@company.com',
        phoneLabel: 'Phone number *',
        phonePlaceholder: '+371 20 000 000',
        industryLabel: 'Business industry',
        websiteLabel: 'Existing website or reference (optional)',
        websitePlaceholder: 'https://...',
        designStyleLabel: 'Preferred design direction',
        timelineLabel: 'Target timeline',
        descriptionLabel: 'Describe your project, goals & required automations *',
        descriptionPlaceholder:
          'Tell us what you sell or offer, which systems need to connect (e.g., invoicing, CRM, Omniva, booking calendar), and your main goal...',
      },
      industries: [
        'Services & Consulting',
        'Retail / E-commerce',
        'Construction & Real Estate',
        'Beauty & Healthcare',
        'Manufacturing & B2B',
        'Transport & Logistics',
        'Food & Hospitality',
        'Other industry',
      ],
      designStyles: [
        'Modern minimalism',
        'Sharp corporate',
        'Bold & expressive',
        'Dark mode',
      ],
      timelines: [
        'Fast (3–5 days)',
        'Standard (7–10 days)',
        'Flexible timeline',
      ],
      errors: {
        contactName: 'Please enter your full name.',
        email: 'Please enter a valid email address.',
        phone: 'Please enter a valid phone number (at least 7 digits).',
        projectDescription: 'Please briefly describe your project or goals (at least 10 characters).',
        serverGeneric: 'Could not submit inquiry. Please check your inputs.',
        networkError: 'Connection error occurred. Please try again.',
      },
      summary: {
        title: 'Project Estimate Summary',
        baseLabel: 'Base package',
        termLabel: 'Timeline:',
        addonsLabel: 'Additional services',
        noAddons: 'No add-ons selected yet. You can add modules on the left.',
        removeAddonAria: 'Remove',
        totalLabel: 'Estimated total',
        depositLabel: 'Project kickoff deposit',
        depositValue: '€99',
        balanceLabel: 'Remaining upon delivery',
        balanceCustomText: 'After scope sign-off',
        customPriceText: 'By agreement',
        customAddonsPrefix: 'Selected add-on modules value:',
        disclaimer:
          'Submitting automatically prepares your confirmation and a €99 kickoff invoice. The remaining balance is paid only upon project delivery.',
        submitBtn: 'Submit & receive €99 invoice',
        submittingBtn: 'Preparing invoice & sending...',
      },
      receipt: {
        registeredLabel: 'Order registered · Ref.',
        titlePrefix: 'Thank you, ',
        titleSuffix: '! Your order & €99 kickoff invoice are ready.',
        introPre:
          'Our team has received your project brief and will reach out shortly via',
        introOr: 'or',
        emailSentNote: 'Confirmation and advance invoice were sent to your email.',
        baseLabel: 'Selected base package',
        addonsLabel: 'Additional services & automations',
        totalLabel: 'Estimated project total',
        invoiceHeading: 'Automatic Advance Invoice',
        invoiceNumberLabel: 'Invoice No.',
        issueDateLabel: 'Issued',
        dueDateLabel: 'Due date',
        depositDueLabel: 'Kickoff deposit (due now)',
        balanceDueLabel: 'Remaining balance on delivery',
        paymentPurposeLabel: 'Payment reference',
        sellerLabel: 'Recipient',
        ibanLabel: 'IBAN',
        pendingBankNote: 'Bank transfer details are included in our kickoff message.',
        payOnlineBtn: 'Pay €99 deposit online (Revolut / Card)',
        printInvoiceBtn: 'Save / Print Invoice (PDF)',
        industryLabel: 'Industry',
        styleLabel: 'Design style',
        timelineLabel: 'Timeline',
        copyBtn: 'Copy summary',
        copiedBtn: 'Summary copied',
        newBtn: 'Submit another brief',
        paymentStatusUnpaid: 'Status: Awaiting €99 kickoff deposit',
        paymentStatusPending: 'Transfer reported — verifying payment',
        confirmTransferBtn: 'I already sent the transfer',
        confirmTransferSending: 'Notifying studio...',
        confirmTransferDone: 'Thank you! Our studio was notified of your transfer.',
        copyLines: {
          ref: 'Reference',
          invoice: 'Invoice',
          base: 'Base package',
          total: 'Estimated total',
          deposit: 'Kickoff deposit',
          balance: 'Balance on delivery',
          client: 'Client',
          email: 'Email',
          phone: 'Phone',
        },
      },
    },
    footer: {
      tagline: 'Web development, online stores & business automation · Riga, Latvia',
      copyright: '© 2026 Kodsflow. All rights reserved.',
      cookieSettingsBtn: 'Cookie settings',
    },
    cookies: {
      title: 'Cookie & privacy settings',
      description:
        'We use essential cookies for core site functionality and optional Google analytics & marketing tags only with your consent.',
      acceptAllBtn: 'Accept all',
      necessaryOnlyBtn: 'Essential only',
      customizeBtn: 'Customize',
      savePrefsBtn: 'Save preferences',
      necessaryLabel: 'Essential',
      necessaryDesc: 'Language preference, form stability and security (always active).',
      analyticsLabel: 'Analytics (GA4)',
      analyticsDesc: 'Anonymous traffic and performance measurement.',
      marketingLabel: 'Marketing (Google Ads / Meta Pixel)',
      marketingDesc: 'Ad campaign attribution and lead conversion tracking.',
    },
  },

  ru: {
    meta: {
      title: 'Kodsflow — Разработка сайтов, интернет-магазинов и автоматизация бизнеса',
      description:
        'Разработка одностраничных сайтов от €390, интернет-магазинов от €1 290 и систем автоматизации бизнеса с калькулятором стоимости и анкетой заявки.',
    },
    nav: {
      services: 'Услуги',
      automation: 'Автоматизация',
      projects: 'Проекты',
      brief: 'Цены и Анкета',
      cta: 'Заполнить анкету',
      openMenu: 'Открыть меню',
      closeMenu: 'Закрыть меню',
      languageLabel: 'Выбор языка',
    },
    hero: {
      kicker: 'Сайты · Интернет-магазины · Автоматизация бизнеса · Рига',
      headline: 'Цифровые решения с понятной ценой с первой минуты',
      leadPre: 'Разрабатываем быстрые одностраничные сайты от ',
      leadMid: ', полноценные интернет-магазины за ',
      leadPost:
        ' и индивидуальные системы автоматизации бизнеса. Выберите нужные модули и заполните анкету проекта прямо на странице.',
      primaryCta: 'Рассчитать цену и подать заявку',
      secondaryCta: 'Смотреть услуги',
      trustItems: [
        'Фиксированная базовая цена',
        'Без скрытых доплат',
        'Прямая связь с разработчиком',
      ],
      strip: {
        landingLabel: 'Стандартный лендинг',
        landingSub: 'Одна страница · 3–5 дней',
        ecomLabel: 'Профессиональный магазин',
        ecomSub: 'Оплата и доставка · 7–10 дней',
        customLabel: 'Крупные и B2B проекты',
        customPrice: 'По договорённости',
        customSub: 'Порталы, ERP и API интеграции',
        autoLabel: 'Автоматизация бизнеса',
        autoSub: 'CRM, счета, ИИ и потоки Make/n8n',
      },
      imageAlt: 'Студия веб-разработки и дизайна Kodsflow в Риге',
      imageFallback: 'Kodsflow — Студия веб-разработки',
    },
    services: {
      kicker: 'Архитектура услуг и цен',
      heading: 'От одного лендинга до полноценного магазина и автоматизации',
      lead: 'У каждого пакета понятная базовая стоимость. По желанию добавляйте дополнительные страницы, дизайн, приём платежей или полную автоматизацию процессов.',
      basePriceLabel: 'Базовая цена',
      chooseLandingCta: 'Выбрать €390',
      chooseEcomCta: 'Настроить магазин (€1 290)',
      ecomFooterNote: 'Включены платежи и доставка Omniva/DPD',
      autoKicker: 'Внедрение систем автоматизации',
      autoHeading: 'Связываем сайт с вашими бизнес-процессами',
      autoLead:
        'Освободите команду от ручного переноса данных. Настраиваем надёжные сценарии, которые работают 24/7 для малого бизнеса и крупных магазинов.',
      autoIntegrationsNote: 'Интеграции с Make, n8n, Zapier, Pipedrive, Jumis, Horizon',
      autoCta: 'Добавить автоматизацию в анкету',
      autoImageAlt: 'Архитектура модульных систем автоматизации бизнеса',
      autoImageFallback: 'Архитектура систем автоматизации',
      customCta: 'Запросить индивидуально',
    },
    packages: {
      landing: {
        title: 'Стандартный Landing Page',
        subtitle: 'Одна страница',
        priceDisplay: '€390',
        deliveryEstimate: '3–5 дней',
        description:
          'Быстрая и нацеленная на заявки одностраничная веб-визитка или продающий сайт с адаптацией под мобильные устройства.',
        includedFeatures: [
          'Современная адаптивная структура одной страницы',
          'Форма заявки с мгновенным уведомлением на почту',
          'SSL-сертификат безопасности и оптимизация скорости',
          'Базовые SEO-настройки и подключение к домену',
        ],
      },
      ecommerce: {
        title: 'Профессиональный Интернет-магазин',
        subtitle: 'Полная e-commerce система',
        priceDisplay: '€1 290',
        deliveryEstimate: '7–10 дней',
        description:
          'Полноценный интернет-магазин с каталогом товаров, корзиной, оплатой картами и банками, пакоматами и удобной панелью управления.',
        includedFeatures: [
          'Каталог товаров, вариации, фильтры и поиск',
          'Платёжные шлюзы (Klix, Stripe, MakeCommerce, Apple Pay)',
          'Интеграция пакоматов Omniva, DPD и Venipak',
          'Панель управления заказами, счетами и складом',
        ],
      },
      custom: {
        title: 'Крупные и Индивидуальные Проекты',
        subtitle: 'Порталы и бизнес-системы',
        priceDisplay: 'По договорённости',
        deliveryEstimate: 'Сроки индивидуально',
        description:
          'Нестандартные веб-платформы, B2B-порталы самообслуживания, сложные ERP/API интеграции и комплексная автоматизация компании.',
        includedFeatures: [
          'Индивидуальная архитектура системы и базы данных',
          'Связка с бухгалтерией, ERP и складскими программами',
          'Роли пользователей, личные кабинеты и отчётность',
          'Долгосрочная техподдержка и сопровождение SLA',
        ],
      },
    },
    automationPillars: [
      {
        index: '01',
        title: 'Синхронизация заявок и CRM',
        description:
          'Каждая заявка с сайта мгновенно попадает в вашу CRM (Pipedrive, HubSpot, Notion или Google Sheets) с уведомлением в Telegram/WhatsApp.',
      },
      {
        index: '02',
        title: 'Автоматические счета и договоры',
        description:
          'После оплаты или подтверждения система без участия человека формирует и отправляет PDF-счёт или договор и обновляет отчётность.',
      },
      {
        index: '03',
        title: 'Потоки магазина и склада',
        description:
          'Передача заказов в Omniva/DPD/Venipak, автоматическое отслеживание посылок и синхронизация остатков с поставщиками.',
      },
      {
        index: '04',
        title: 'ИИ-ассистенты и поддержка 24/7',
        description:
          'Умные чат-боты и ассистенты, которые отвечают клиентам на латышском, русском и английском языках и записывают на консультацию.',
      },
    ],
    addonCategories: {
      design: 'Дизайн и Контент',
      functionality: 'Функционал и Интеграции',
      automation: 'Системы Автоматизации',
    },
    addons: {
      extra_page: {
        title: 'Дополнительная страница контента',
        description: 'Отдельный раздел или страница (напр., О нас, Услуги, Галерея, FAQ).',
        unitLabel: 'за страницу',
      },
      custom_ux_design: {
        title: 'Индивидуальный UI/UX дизайн',
        description: 'Уникальный макет с нуля без готовых шаблонов, адаптированный под ваш бренд.',
      },
      multilingual: {
        title: 'Мультиязычность (LV / EN / RU)',
        description: 'Переключатель языков и структурированные поля контента на нескольких языках.',
      },
      copywriting_seo: {
        title: 'Подготовка текстов и расширенное SEO',
        description: 'Структурирование продающих текстов, ключевые слова, Meta и Schema.org.',
      },
      booking_system: {
        title: 'Онлайн-запись и календарь бронирования',
        description: 'Запись клиентов на удобное время с автоматическим подтверждением и напоминаниями.',
      },
      payment_gateway: {
        title: 'Подключение онлайн-оплаты',
        description: 'Интеграция Stripe, Klix или MakeCommerce для мгновенной оплаты на сайте.',
      },
      courier_delivery: {
        title: 'Доставка Omniva / DPD / Venipak',
        description: 'Выбор пакоматов при оформлении и автоматическая генерация накладных.',
      },
      analytics_pixel: {
        title: 'GA4, Meta Pixel и учёт конверсий',
        description: 'Точное отслеживание заявок и рекламных событий в Google и Meta.',
      },
      crm_invoicing_auto: {
        title: 'CRM и автоматическое выставление счетов',
        description: 'Новая заявка автоматически создаёт сделку в CRM и отправляет PDF-счёт.',
      },
      workflow_automation: {
        title: 'Автоматизация сценариев (Make / n8n / Zapier)',
        description: 'Синхронизация данных между формами, Google Sheets, почтой и Telegram/Slack.',
      },
      ai_assistant_bot: {
        title: 'ИИ-ассистент поддержки и приёма заявок',
        description: 'Ассистент для сайта или WhatsApp/Telegram, отвечающий 24/7 и квалифицирующий лидов.',
      },
      warehouse_erp_sync: {
        title: 'Синхронизация склада и бухгалтерии',
        description: 'Автоматический обмен остатками и заказами с Horizon, Jumis или 1C/API.',
      },
    },
    cases: {
      kicker: 'Реализованные проекты и результаты',
      heading: 'Измеримая отдача для бизнеса',
      lead: 'Каждый сайт и система автоматизации создаются под конкретную задачу — больше заявок или экономия времени команды.',
      items: [
        {
          id: 'veikals-hem',
          title: 'Интернет-магазин интерьера и керамики с автоматической логистикой',
          category: 'Интернет-магазин',
          location: 'Рига',
          duration: '18 дней',
          metricValue: '€48 400+',
          metricContext: 'оборот за первые 60 дней после запуска',
          summary:
            'Разработан полноценный магазин с оплатой Klix и Apple Pay, выбором пакоматов Omniva и автоматической отправкой счетов в бухгалтерию.',
          quote:
            'После запуска нового магазина обработка заказов занимает 3 минуты в день вместо прежних двух часов.',
          author: 'Лаура Берзиня',
          authorRole: 'Сооснователь, SIA Ziemeļu Forma',
          imageAlt: 'Минималистичный интернет-магазин скандинавских товаров для дома на ноутбуке',
        },
        {
          id: 'arhitekturas-landing',
          title: 'Конверсионный лендинг и онлайн-запись для архитектурного бюро',
          category: 'Лендинг + Автоматизация',
          location: 'Сигулда',
          duration: '6 дней',
          metricValue: '+185%',
          metricContext: 'рост квалифицированных заявок на консультацию за 3 месяца',
          summary:
            'Сфокусированная страница с галереей проектов, календарём записи на консультацию и мгновенным уведомлением в Telegram руководителю.',
          quote:
            'Понятная цена с самого начала и точное выполнение за неделю. Клиенты сами выбирают время в календаре.',
          author: 'Мартиньш Озолс',
          authorRole: 'Ведущий архитектор',
          imageAlt: 'Одностраничный сайт архитектурного бюро на студийном мониторе',
        },
        {
          id: 'logistika-auto',
          title: 'Система автоматизации заказов, CRM и курьерских накладных',
          category: 'Автоматизация бизнеса',
          location: 'Лиепая',
          duration: '12 дней',
          metricValue: '14 ч / нед.',
          metricContext: 'сэкономлено времени команды на ручном вводе данных',
          summary:
            'Анкета заявок на сайте связана с CRM, автоматической генерацией PDF-предложений и вызовом курьеров без ручного копирования.',
          quote:
            'Больше нет потерянных заявок — система сама создаёт карточку в CRM и отправляет коммерческое предложение.',
          author: 'Эдгарс Калниньш',
          authorRole: 'Операционный директор, Baltic Cargo Dispatch',
          imageAlt: 'Автоматизированная панель аналитики заказов и доставок на планшете',
        },
      ],
    },
    form: {
      kicker: 'Конфигуратор проекта и анкета заявки',
      heading: 'Соберите свой проект и узнайте стоимость сразу',
      lead: 'Выберите базовый пакет, добавьте нужные функции или автоматизации и заполните анкету. Смета пересчитывается автоматически при каждом нажатии.',
      step1Title: '1. Выберите тип проекта',
      step1Subtitle: 'Базовое решение',
      step2Title: '2. Добавьте дополнительные услуги и автоматизацию',
      step2Subtitle: 'Каждый выбранный модуль автоматически прибавляется к базовой стоимости.',
      filterAll: 'Все',
      includedBadge: 'Включено в €1 290',
      selectedCountPrefix: 'Выбрано:',
      selectedUnit: 'шт.',
      defaultUnitPrefix: 'Цена',
      defaultUnitFallback: 'за единицу',
      addedBtn: 'Добавлено в проект',
      addBtnPrefix: 'Добавить',
      step3Title: '3. Заполните анкету заявки на проект',
      step3Subtitle:
        'Укажите контакты и опишите желаемый результат. Поля со звёздочкой * обязательны.',
      fields: {
        contactNameLabel: 'Имя, Фамилия *',
        contactNamePlaceholder: 'напр., Алексей Смирнов',
        companyNameLabel: 'Компания или бренд',
        companyNamePlaceholder: 'напр., SIA Nordic Studio',
        emailLabel: 'Электронная почта *',
        emailPlaceholder: 'name@company.lv',
        phoneLabel: 'Номер телефона *',
        phonePlaceholder: '+371 20 000 000',
        industryLabel: 'Сфера деятельности компании',
        websiteLabel: 'Текущий сайт или пример (если есть)',
        websitePlaceholder: 'https://...',
        designStyleLabel: 'Предпочитаемый стиль дизайна',
        timelineLabel: 'Желаемый срок выполнения',
        descriptionLabel: 'Опишите проект, цели и нужные автоматизации *',
        descriptionPlaceholder:
          'Расскажите, что вы продаёте или предлагаете, какие системы нужно связать (напр., счета, CRM, Omniva, календарь) и какая главная цель сайта...',
      },
      industries: [
        'Услуги и консалтинг',
        'Розничная торговля / E-commerce',
        'Строительство и недвижимость',
        'Красота и здоровье',
        'Производство и B2B',
        'Транспорт и логистика',
        'Общепит и гостеприимство',
        'Другая сфера',
      ],
      designStyles: [
        'Современный минимализм',
        'Строгий корпоративный',
        'Смелый и выразительный',
        'Тёмная тема',
      ],
      timelines: [
        'Быстро (3–5 дней)',
        'Стандарт (7–10 дней)',
        'Гибкий срок',
      ],
      errors: {
        contactName: 'Пожалуйста, укажите ваше имя и фамилию.',
        email: 'Пожалуйста, введите корректный адрес электронной почты.',
        phone: 'Пожалуйста, введите корректный номер телефона (минимум 7 цифр).',
        projectDescription: 'Пожалуйста, кратко опишите проект или пожелания (минимум 10 символов).',
        serverGeneric: 'Не удалось отправить заявку. Пожалуйста, проверьте поля.',
        networkError: 'Ошибка соединения. Пожалуйста, попробуйте ещё раз.',
      },
      summary: {
        title: 'Сводка сметы проекта',
        baseLabel: 'Базовое решение',
        termLabel: 'Срок:',
        addonsLabel: 'Дополнительные услуги',
        noAddons: 'Дополнительные модули не выбраны. Вы можете добавить их слева.',
        removeAddonAria: 'Удалить',
        totalLabel: 'Ориентировочная стоимость',
        depositLabel: 'Плата за запуск проекта (аванс)',
        depositValue: '€99',
        balanceLabel: 'Остаток при сдаче проекта',
        balanceCustomText: 'После согласования сметы',
        customPriceText: 'По договорённости',
        customAddonsPrefix: 'Стоимость выбранных модулей:',
        disclaimer:
          'После отправки на вашу почту автоматически придёт подтверждение и счёт на €99 за запуск. Остаток оплачивается только при сдаче готового проекта.',
        submitBtn: 'Заказать и получить счёт €99',
        submittingBtn: 'Формируем счёт и отправляем...',
      },
      receipt: {
        registeredLabel: 'Заказ зарегистрирован · №',
        titlePrefix: 'Спасибо, ',
        titleSuffix: '! Ваш заказ и счёт на €99 за запуск сформированы.',
        introPre:
          'Наша команда уже получила вашу заявку и в ближайшее время свяжется с вами по адресу',
        introOr: 'или по телефону',
        emailSentNote: 'Подтверждение и авансовый счёт отправлены на ваш e-mail.',
        baseLabel: 'Выбранное базовое решение',
        addonsLabel: 'Дополнительные услуги и автоматизация',
        totalLabel: 'Общая смета проекта',
        invoiceHeading: 'Автоматический авансовый счёт',
        invoiceNumberLabel: 'Счёт №',
        issueDateLabel: 'Выставлен',
        dueDateLabel: 'Срок оплаты',
        depositDueLabel: 'Запуск проекта (к оплате сейчас)',
        balanceDueLabel: 'Остаток при сдаче готового проекта',
        paymentPurposeLabel: 'Назначение платежа',
        sellerLabel: 'Получатель',
        ibanLabel: 'Счёт (IBAN)',
        pendingBankNote: 'Точные реквизиты для перевода отправляются в первом письме.',
        payOnlineBtn: 'Оплатить €99 онлайн (Revolut / Карта)',
        printInvoiceBtn: 'Сохранить / Распечатать счёт (PDF)',
        industryLabel: 'Сфера',
        styleLabel: 'Стиль дизайна',
        timelineLabel: 'Срок',
        copyBtn: 'Скопировать сводку',
        copiedBtn: 'Сводка скопирована',
        newBtn: 'Заполнить новую анкету',
        paymentStatusUnpaid: 'Статус: Ожидает оплаты аванса €99',
        paymentStatusPending: 'Перевод отмечен — студия проверяет поступление',
        confirmTransferBtn: 'Я уже сделал перевод',
        confirmTransferSending: 'Уведомляем студию...',
        confirmTransferDone: 'Спасибо! Студия получила уведомление о вашем переводе.',
        copyLines: {
          ref: 'Заказ',
          invoice: 'Счёт на запуск',
          base: 'Базовый пакет',
          total: 'Общая смета',
          deposit: 'Аванс за запуск',
          balance: 'Остаток при сдаче',
          client: 'Клиент',
          email: 'E-mail',
          phone: 'Телефон',
        },
      },
    },
    footer: {
      tagline: 'Разработка сайтов, интернет-магазинов и автоматизация бизнеса · Рига, Латвия',
      copyright: '© 2026 Kodsflow. Все права защищены.',
      cookieSettingsBtn: 'Настройки cookie',
    },
    cookies: {
      title: 'Настройки cookie и конфиденциальности',
      description:
        'Мы используем обязательные файлы cookie для работы сайта, а аналитику Google и рекламные пиксели — только с вашего согласия.',
      acceptAllBtn: 'Принять все',
      necessaryOnlyBtn: 'Только необходимые',
      customizeBtn: 'Настроить',
      savePrefsBtn: 'Сохранить выбор',
      necessaryLabel: 'Необходимые',
      necessaryDesc: 'Выбор языка, работа анкеты и безопасность (всегда включены).',
      analyticsLabel: 'Аналитика (GA4)',
      analyticsDesc: 'Анонимная статистика посещений и производительности.',
      marketingLabel: 'Маркетинг (Google Ads / Meta Pixel)',
      marketingDesc: 'Оценка эффективности рекламы и учёт заявок.',
    },
  },
};
