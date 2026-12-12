import projectEcomJpg from '../assets/images/project_ecommerce_brand_1794654653921.jpg';
import projectArchJpg from '../assets/images/project_landing_architecture_1794654653835.jpg';
import projectLogJpg from '../assets/images/project_automation_logistics_1794654654764.jpg';

export type BasePackageId = 'landing' | 'ecommerce' | 'custom';

export interface BasePackage {
  id: BasePackageId;
  indexLabel: string;
  title: string;
  subtitle: string;
  basePrice: number | null;
  priceDisplay: string;
  deliveryEstimate: string;
  description: string;
  includedFeatures: string[];
}

export type AddonCategory = 'design' | 'functionality' | 'automation';

export interface AddonService {
  id: string;
  category: AddonCategory;
  title: string;
  description: string;
  price: number;
  unitLabel?: string;
  allowQuantity?: boolean;
  maxQuantity?: number;
  includedIn?: BasePackageId[];
}

export interface CaseStudy {
  id: string;
  title: string;
  client: string;
  category: string;
  location: string;
  duration: string;
  metricValue: string;
  metricContext: string;
  summary: string;
  quote: string;
  author: string;
  authorRole: string;
  imageSrc: string;
  imageAlt: string;
}

export const BASE_PACKAGES: BasePackage[] = [
  {
    id: 'landing',
    indexLabel: '01',
    title: 'Standarta Landing Page',
    subtitle: 'Viena lapa',
    basePrice: 390,
    priceDisplay: '€390',
    deliveryEstimate: '3–5 dienas',
    description:
      'Kvalitatīva, ātra un uz pieteikumiem orientēta vienas lapas mājaslapa vai digitālā vizītkarte ar mobilajām ierīcēm pielāgotu dizainu.',
    includedFeatures: [
      'Moderna un responsīva vienas lapas struktūra',
      'Kontaktu vai pieteikuma forma ar paziņojumu uz e-pastu',
      'SSL drošības sertifikāts un ātrdarbības optimizācija',
      'Pamatlīmeņa SEO iestatījumi un pieslēgšana domēnam',
    ],
  },
  {
    id: 'ecommerce',
    indexLabel: '02',
    title: 'Profesionāls Interneta Veikals',
    subtitle: 'Pilna e-komercijas sistēma',
    basePrice: 1290,
    priceDisplay: '€1 290',
    deliveryEstimate: '7–10 dienas',
    description:
      'Pilnvērtīgs tiešsaistes veikals ar produktu katalogu, iepirkumu grozu, karšu un banku maksājumiem, pakomātu piegādi un ērtu vadības paneli.',
    includedFeatures: [
      'Produktu katalogs, variācijas, filtri un meklēšana',
      'Maksājumu vārti (Klix, Stripe, MakeCommerce, Apple Pay)',
      'Omniva, DPD un Venipak pakomātu integrācija',
      'Pasūtījumu, rēķinu un noliktavas vadības panelis',
    ],
  },
  {
    id: 'custom',
    indexLabel: '03',
    title: 'Lielāki un Individuāli Projekti',
    subtitle: 'Portāli un biznesa sistēmas',
    basePrice: null,
    priceDisplay: 'Pēc vienošanās',
    deliveryEstimate: 'Termiņš individuāli',
    description:
      'Nestandarta tīmekļa platformas, B2B pašapkalpošanās portāli, sarežģītas ERP/API integrācijas un pilna uzņēmuma procesu automatizācija.',
    includedFeatures: [
      'Individuāla sistēmas arhitektūra un datubāzes projektēšana',
      'Savienojumi ar grāmatvedību, ERP un noliktavas programmām',
      'Pielāgotas lietotāju lomas, klientu kabineti un atskaites',
      'Ilgtermiņa tehniskais atbalsts un SLA uzturēšana',
    ],
  },
];

export const ADDON_CATEGORIES: Array<{ id: AddonCategory; label: string }> = [
  { id: 'design', label: 'Dizains un Saturs' },
  { id: 'functionality', label: 'Funkcionalitāte un Integrācijas' },
  { id: 'automation', label: 'Automatizācijas Sistēmas' },
];

export const ADDON_SERVICES: AddonService[] = [
  {
    id: 'extra_page',
    category: 'design',
    title: 'Papildu satura lapa',
    description: 'Atsevišķa sadaļa vai lapa (piem., Par mums, Pakalpojumi, Galerija, FAQ).',
    price: 45,
    unitLabel: 'par lapu',
    allowQuantity: true,
    maxQuantity: 10,
  },
  {
    id: 'custom_ux_design',
    category: 'design',
    title: 'Individuāls UI/UX dizains',
    description: 'Unikāls dizaina makets no nulles bez gatavām veidnēm, pielāgots jūsu zīmolam.',
    price: 120,
  },
  {
    id: 'multilingual',
    category: 'design',
    title: 'Daudzvalodu atbalsts (LV / EN / RU)',
    description: 'Valodu pārslēgs un pilnībā strukturēti satura lauki vairākās valodās.',
    price: 90,
  },
  {
    id: 'copywriting_seo',
    category: 'design',
    title: 'Tekstu sagatavošana un paplašināts SEO',
    description: 'Pārdošanas tekstu strukturēšana, atslēgvārdi, Meta un Schema.org dati.',
    price: 75,
  },
  {
    id: 'booking_system',
    category: 'functionality',
    title: 'Tiešsaistes pieraksta un kalendāra sistēma',
    description: 'Klientu rezervācijas ar automātisku apstiprinājumu un atgādinājumiem.',
    price: 140,
  },
  {
    id: 'payment_gateway',
    category: 'functionality',
    title: 'Maksājumu sistēmas pieslēgšana',
    description: 'Stripe, Klix vai MakeCommerce integrācija tūlītējai apmaksai tiešsaistē.',
    price: 150,
    includedIn: ['ecommerce'],
  },
  {
    id: 'courier_delivery',
    category: 'functionality',
    title: 'Omniva / DPD / Venipak piegādes integrācija',
    description: 'Automātiska pakomātu izvēle un pavadzīmju ģenerēšana pasūtījumiem.',
    price: 130,
    includedIn: ['ecommerce'],
  },
  {
    id: 'analytics_pixel',
    category: 'functionality',
    title: 'GA4, Meta Pixel un konversiju uzskaite',
    description: 'Precīza reklāmas notikumu un pieteikumu mērīšana Google un Meta platformās.',
    price: 65,
  },
  {
    id: 'crm_invoicing_auto',
    category: 'automation',
    title: 'CRM un automātiskā rēķinu izrakstīšana',
    description: 'Katrs jauns pieteikums automātiski izveido klientu CRM un nosūta PDF rēķinu.',
    price: 180,
  },
  {
    id: 'workflow_automation',
    category: 'automation',
    title: 'Darba plūsmu automatizācija (Make / n8n / Zapier)',
    description: 'Datu sinhronizācija starp formām, Google Sheets, e-pastu un Telegram/Slack.',
    price: 160,
  },
  {
    id: 'ai_assistant_bot',
    category: 'automation',
    title: 'AI klientu atbalsta un pieteikumu asistents',
    description: 'Mājaslapas vai WhatsApp/Telegram asistents, kas atbild 24/7 un kvalificē klientus.',
    price: 220,
  },
  {
    id: 'warehouse_erp_sync',
    category: 'automation',
    title: 'Noliktavas un grāmatvedības sinhronizācija',
    description: 'Automātiska atlikumu un pasūtījumu apmaiņa ar Horizon, Jumis vai 1C/API.',
    price: 240,
  },
];

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'veikals-hem',
    title: 'Interjera un keramikas interneta veikals ar automatizētu loģistiku',
    client: 'SIA Ziemeļu Forma',
    category: 'Interneta veikals',
    location: 'Rīga',
    duration: '18 dienas',
    metricValue: '€48 400+',
    metricContext: 'apgrozījums pirmajās 60 dienās pēc palaišanas',
    summary:
      'Izstrādāts pilnvērtīgs e-komercijas veikals ar Klix un Apple Pay apmaksu, Omniva pakomātu sarakstu un automātisku rēķinu izsūtīšanu grāmatvedībai.',
    quote:
      'Pēc jaunā veikala palaišanas pasūtījumu apstrāde aizņem 3 minūtes dienā agrāko divu stundu vietā.',
    author: 'Laura Bērziņa',
    authorRole: 'Līdzdibinātāja, SIA Ziemeļu Forma',
    imageSrc: projectEcomJpg,
    imageAlt: 'Minimālistisks skandināvu interjera preču interneta veikals uz portatīvā datora',
  },
  {
    id: 'arhitekturas-landing',
    title: 'Konversijas Landing Page un kalendāra rezervācija arhitektu birojam',
    client: 'Kārlis & Partneri Arhitekti',
    category: 'Landing Page + Automatizācija',
    location: 'Sigulda',
    duration: '6 dienas',
    metricValue: '+185%',
    metricContext: 'kvalificēto konsultāciju pieteikumu pieaugums 3 mēnešos',
    summary:
      'Viena fokusa lapa ar projektu galeriju, interaktīvu konsultāciju rezervācijas kalendāru un automātisku Telegram paziņojumu biroja vadītājam.',
    quote:
      'Skaidrs izcenojums jau sākumā un precīza izpilde nedēļas laikā. Klienti paši izvēlas laiku kalendārā.',
    author: 'Mārtiņš Ozols',
    authorRole: 'Vadošais arhitekts',
    imageSrc: projectArchJpg,
    imageAlt: 'Arhitektūras biroja vienas lapas mājaslapa uz studijas monitora',
  },
  {
    id: 'logistika-auto',
    title: 'Pasūtījumu, CRM un kurjeru etiķešu automatizācijas sistēma',
    client: 'Baltic Cargo Dispatch',
    category: 'Biznesa automatizācija',
    location: 'Liepāja',
    duration: '12 dienas',
    metricValue: '14 h / ned.',
    metricContext: 'ietaupīts komandas manuālais datu ievades darbs',
    summary:
      'Savienota mājaslapas pieteikuma anketa ar CRM sistēmu, automātisku PDF piedāvājumu ģenerēšanu un kurjeru izsaukumu bez manuālas pārrakstīšanas.',
    quote:
      'Vairs nav neviena pazaudēta klienta pieteikuma — sistēma pati izveido kartīti CRM un nosūta piedāvājumu.',
    author: 'Edgars Kalniņš',
    authorRole: 'Operāciju vadītājs, Baltic Cargo Dispatch',
    imageSrc: projectLogJpg,
    imageAlt: 'Automatizēts pasūtījumu un piegāžu vadības panelis uz planšetdatora',
  },
];

export const AUTOMATION_PILLARS = [
  {
    index: '01',
    title: 'Pieteikumu un CRM sinhronizācija',
    description:
      'Jebkurš anketas aizpildījums mājaslapā uzreiz nonāk jūsu CRM (Pipedrive, HubSpot, Notion vai Google Sheets) ar tūlītēju Telegram/WhatsApp ziņu.',
  },
  {
    index: '02',
    title: 'Automātiski rēķini un līgumi',
    description:
      'Pēc apmaksas vai apstiprinājuma sistēma bez cilvēka līdzdalības sagatavo un nosūta PDF rēķinu vai līgumu un atjauno atskaiti grāmatvedībai.',
  },
  {
    index: '03',
    title: 'E-komercijas un noliktavas plūsmas',
    description:
      'Pasūtījumu nodošana Omniva/DPD/Venipak sistēmām, automātiska sūtījumu izsekošana un atlikumu sinhronizācija ar vairumtirgotājiem.',
  },
  {
    index: '04',
    title: 'AI asistenti un klientu atbalsts 24/7',
    description:
      'Inteliģenti tērzēšanas un balss risinājumi, kas atbild uz klientu jautājumiem latviešu valodā, pārbauda pieejamību un pieraksta uz vizīti.',
  },
];
