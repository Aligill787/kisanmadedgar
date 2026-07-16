import { diseaseImageUrl } from "./diseaseImageUrls";

export type CropName = "Wheat" | "Cotton" | "Rice";

export interface ChemicalSolution {
  productName: string;
  activeIngredient: string;
  dosage: string;
  priceRange: string;
  timing: string;
  applicationMethod: string;
  // Optional Urdu translations
  dosageUrdu?: string;
  timingUrdu?: string;
  applicationMethodUrdu?: string;
}

export interface Disease {
  id: string;
  nameEnglish: string;
  nameUrdu: string;
  crop: CropName;
  symptoms: string[];
  symptomsUrdu?: string[];
  infectedImageUrl: string | number;
  briefSymptoms: string;
  briefSymptomsUrdu: string;
  causalOrganism: string;
  causalOrganismUrdu?: string;
  yieldLoss: string;
  yieldLossUrdu?: string;
  /** One primary row plus optional alternates (Tilt, Nativo, etc.) */
  chemicalSolutions: ChemicalSolution[];
  organicRemedy: string;
  organicRemedyUrdu?: string;
  preventionTips: string[];
  preventionTipsUrdu?: string[];
  marketAvailability: {
    cities: string[];
    shops: string[];
    onlineLinks: string[];
  };
}

export const crops: CropName[] = ["Wheat", "Cotton", "Rice"];

export const cropUrdu: Record<CropName, string> = {
  Wheat: "گندم",
  Cotton: "کپاس",
  Rice: "چاول",
};

const DEFAULT_MARKET: Disease["marketAvailability"] = {
  cities: ["Lahore", "Multan", "Faisalabad", "Karachi", "Peshawar"],
  shops: [
    "Lasani Agro Services & Zafar Brothers, G.T. Road near Shahdara Moor, Lahore",
    "Agricides (Pvt) Ltd, Chauburji Shopping Centre, Multan Road, Lahore",
    "Vehari Road & Khanewal Road agri chemical dealers, Multan",
    "Rana Zari Corporation, New Sabzi Mandi, Sadhar, Jhang Road, Faisalabad",
    "Five Star Agro Chemicals & Royal Agro Chemicals, Old Sabzi Mandi area, Karachi",
    "Farmisto Chemicals & Swat Agro Chemicals, Deans Trade Centre, Saddar Road, Peshawar",
  ],
  onlineLinks: [],
};

function briefFrom(symptoms: string[]): string {
  const joined = symptoms.slice(0, 2).join(" ");
  return joined.length > 52 ? `${joined.slice(0, 49)}…` : joined;
}

function briefFromUrdu(symptomsUrdu?: string[]): string {
  if (!symptomsUrdu || !Array.isArray(symptomsUrdu)) return "";
  const joined = symptomsUrdu.slice(0, 2).join(" ");
  return joined.length > 52 ? `${joined.slice(0, 49)}…` : joined;
}

function D(...args: any[]): Disease {
  const crop = args[0];
  const slug = args[1];
  const nameEnglish = args[2];
  
  let nameUrdu = "";
  let symptoms: string[] = [];
  let symptomsUrdu: string[] = [];
  let causalOrganism = "";
  let causalOrganismUrdu = "";
  let yieldLoss = "";
  let yieldLossUrdu = "";
  let chemicalSolutions: ChemicalSolution[] = [];
  let organicRemedy = "";
  let organicRemedyUrdu = "";
  let preventionTips: string[] = [];
  let preventionTipsUrdu: string[] = [];
  let market: Partial<Disease["marketAvailability"]> | undefined = undefined;

  let i = 3;

  if (typeof args[i] === "string") {
    nameUrdu = args[i++];
  }

  symptoms = args[i++] || [];

  if (Array.isArray(args[i])) {
    symptomsUrdu = args[i++];
    causalOrganism = args[i++] || "";
    causalOrganismUrdu = args[i++] || "";
    yieldLoss = args[i++] || "";
    yieldLossUrdu = args[i++] || "";
    chemicalSolutions = args[i++] || [];
    organicRemedy = args[i++] || "";
    organicRemedyUrdu = args[i++] || "";
    preventionTips = args[i++] || [];
    preventionTipsUrdu = args[i++] || [];
    market = args[i];
  } else {
    causalOrganism = args[i++] || "";
    yieldLoss = args[i++] || "";
    chemicalSolutions = args[i++] || [];
    organicRemedy = args[i++] || "";
    preventionTips = args[i++] || [];
    market = args[i];
  }

  const id = `${crop.toLowerCase()}_${slug}`;
  return {
    id,
    nameEnglish,
    nameUrdu,
    crop,
    symptoms,
    symptomsUrdu,
    infectedImageUrl: diseaseImageUrl(id),
    briefSymptoms: briefFrom(symptoms),
    briefSymptomsUrdu: briefFromUrdu(symptomsUrdu),
    causalOrganism,
    causalOrganismUrdu,
    yieldLoss,
    yieldLossUrdu,
    chemicalSolutions,
    organicRemedy,
    organicRemedyUrdu,
    preventionTips,
    preventionTipsUrdu,
    marketAvailability: {
      ...DEFAULT_MARKET,
      ...market,
      cities: market?.cities ?? DEFAULT_MARKET.cities,
      shops: market?.shops ?? DEFAULT_MARKET.shops,
      onlineLinks: market?.onlineLinks ?? DEFAULT_MARKET.onlineLinks,
    },
  };
}

const spray600 = "Mix in 600 L water per acre; calibrate sprayer; use flat-fan nozzles.";
const spray400 = "Mix in 400–500 L water per acre for dense canopy crops.";
const spray600Ur = "فی ایکڑ 600 لیٹر پانی میں ملائیں؛ سپریئر کو کیلیبریٹ کریں؛ فلیٹ-فین نوزلز استعمال کریں۔";
const spray400Ur = "گھنی فصلوں کے لیے فی ایکڑ 400–500 لیٹر پانی میں ملائیں۔";

/** ——— Wheat (20) ——— */
const wheat: Disease[] = [
  D(
    "Wheat",
    "yellow_rust",
    "Yellow Rust",
    "زرد زنگ",
    [
      "Bright yellow-orange pustules in stripes on leaves.",
      "Hot spots along field edges and on upper leaves first.",
      "Premature leaf death and shrivelled grains if infection hits flag leaf.",
    ],
    [
      "پتوں پر پٹیوں میں چمکدار زرد-نارنجی پھوڑے۔",
      "کھیت کے کناروں اور پہلے اوپری پتوں پر گرم مقامات۔",
      "اگر انفیکشن جھنڈی کے پتے کو متاثر کرے تو پتوں کی قبل از وقت موت اور سکڑے ہوئے دانے۔",
    ],
    "Puccinia striiformis f. sp. tritici (stripe / yellow rust fungus).",
    "پکینیا اسٹریفارمیس ایف ایس پی ٹریٹسی (پٹی / زرد زنگ فنگس)۔",
    "15–40% grain loss in susceptible varieties if flag leaf is infected before milk stage.",
    "15–40% دانوں کا نقصان حساس اقسام میں اگر جھنڈی کا پتا دودھ کے مرحلے سے پہلے متاثر ہو۔",
    [
      {
        productName: "Tilt 250 EC (Propiconazole)",
        activeIngredient: "Propiconazole 25% EC",
        dosage: "300–400 ml / acre",
        priceRange: "PKR 2,800–4,200 / L (indicative)",
        timing: "At disease first sight; repeat 10–14 days if wet weather continues.",
        applicationMethod: spray600,
      },
      {
        productName: "Nativo 75 WG (Tebuconazole + Trifloxystrobin)",
        activeIngredient: "Tebuconazole + Trifloxystrobin",
        dosage: "200 g / acre",
        priceRange: "PKR 1,800–2,800 / 200 g (indicative)",
        timing: "Alternate with Tilt in same season if needed for resistance management.",
        applicationMethod: spray600,
      },
    ],
    "Neem oil 3% (3 L neem oil + 100 L water) as supplementary spray between fungicides; improve air flow by avoiding dense sowing; dusting wettable sulphur 2.5 kg/acre may help mild cases in organic blocks.",
    "نییم آئل 3% (3 لیٹر نییم آئل + 100 لیٹر پانی) فنگسائڈز کے درمیان معاون سپرے کے طور پر؛ گھنے بوائی سے بچ کر ہوا کے بہاؤ کو بہتر بنائیں؛ عضو پارہ کھیتوں میں ہلکی صورتوں میں ویٹیبل سلفر 2.5 کلو/ایکڑ چھڑکنے سے مدد مل سکتی ہے۔",
    [
      "Grow certified resistant / MR varieties for your zone.",
      "Eliminate volunteer wheat and grass weeds that host rust.",
      "Avoid excess nitrogen; balance with potassium.",
      "Scout weekly from tillering; treat when pustules appear, not after defoliation.",
      "Do not spray during rain or >30°C midday heat.",
      "Rotate fungicide groups (FRAC) between sprays.",
      "Ensure even spray overlap; use GPS-guided boom if available.",
    ],
    [
      "اپنے علاقے کے لیے تصدیق شدہ مزاحم / MR اقسام اگائیں۔",
      "رضاکار گندم اور گھاس کے جڑی بوٹیاں جو زنگ کی میزبانی کرتی ہیں کو ختم کریں۔",
      "اضافی نائٹروجن سے بچیں؛ پوٹاشیم کے ساتھ متوازن رکھیں۔",
      "ٹلرنگ سے ہفتہ وار نگرانی کریں؛ پھوڑوں کے ظاہر ہونے پر علاج کریں، پتی چھوٹنے کے بعد نہیں۔",
      "بارش کے دوران یا >30°C دوپہر کی گرمی میں سپرے نہ کریں۔",
      "سپرےز کے درمیان فنگسائڈ گروپس (FRAC) کو گھمائیں۔",
      "ہموار سپرے اوورلیپ یقینی بنائیں؛ دستیاب ہونے پر GPS-guided بوم استعمال کریں۔",
    ]
  ),
  D(
    "Wheat",
    "brown_rust",
    "Brown Rust",
    "بھورا زنگ",
    [
      "Small cinnamon-brown pustules scattered on leaf blades.",
      "Heavier on lower canopy; yellowing and early senescence.",
      "Grain weight drops when photosynthetic area is lost.",
    ],
    [
      "پتیوں کے تلوؤں پر چھوٹے دار چینی-بھورے پھوڑے بکھرے ہوئے۔",
      "نیچے کی چھت پر زیادہ؛ پیلا پن اور ابتدائی بوڑھاپا۔",
      "جب فوٹو سنتھیٹک علاقہ ضائع ہو جائے تو دانے کا وزن گرتا ہے۔",
    ],
    "Puccinia triticina (leaf / brown rust fungus).",
    "پکینیا ٹریٹسینا (پتی / بھورا زنگ فنگس)۔",
    "10–35% yield loss under prolonged humid conditions.",
    "طویل نم مقامات میں 10–35% پیداوار کا نقصان۔",
    [
      {
        productName: "Folicur 250 EW (Tebuconazole)",
        activeIngredient: "Tebuconazole 25%",
        dosage: "300 ml / acre",
        priceRange: "PKR 2,400–3,600 / L",
        timing: "Tillering to early grain fill when pustules appear.",
        applicationMethod: spray600,
      },
      {
        productName: "Nativo 75 WG",
        activeIngredient: "Tebuconazole + Trifloxystrobin",
        dosage: "200 g / acre",
        priceRange: "PKR 1,800–2,800 / 200 g",
        timing: "Second spray 12–15 days after first if infection persists.",
        applicationMethod: spray600,
      },
    ],
    "Potassium bicarbonate 1% + neem soap as buffer spray (non-curative); remove heavily infected lower leaves only if practical; compost balanced crop residues after deep incorporation.",
    "پوٹاشیم بائی کاربونیٹ 1% + نییم صابن بفر سپرے کے طور پر (غیر علاجی); اگر عملی ہو تو شدید متاثرہ نیچے کی پتیوں کو ہٹائیں؛ گہرے انضمام کے بعد متوازن فصل کے باقیات کو کمپوسٹ کریں۔",
    [
      "Use resistant lines where brown rust is frequent.",
      "Time sowing to avoid peak rust periods advised by extension.",
      "Avoid overlapping wheat–wheat without gap.",
      "Irrigate morning, not evening, to shorten leaf wetness.",
      "Maintain balanced NPK; split nitrogen doses.",
      "Calibrate boom height to target mid-canopy.",
    ],
    [
      "جہاں بھورا زنگ اکثر آتا ہے وہاں مزاحم لائنز استعمال کریں۔",
      "توسیع کے ذریعے مشورہ کردہ زنگ کے عروج کے ادوار سے بچنے کے لیے بوائی کا وقت مقرر کریں۔",
      "گندم–گندم کو وقفے کے بغیر اوورلیپ کرنے سے بچیں۔",
      "پتی کی نمی کو کم کرنے کے لیے صبح، شام نہیں، آبپاشی کریں۔",
      "متوازن NPK برقرار رکھیں؛ نائٹروجن کی خوراکیں تقسیم کریں۔",
      "درمیانی چھت کو نشانہ بنانے کے لیے بوم کی اونچائی کو کیلیبریٹ کریں۔",
    ]
  ),
  D(
    "Wheat",
    "stem_rust",
    "Stem Rust",
    "تنے کا زنگ",
    [
      "Large oval brick-red pustules on stems and leaf sheaths.",
      "Black teliospores later in season on same lesions.",
      "Lodging and empty grains when stems are girdled.",
    ],
    [
      "تنوں اور پتی کی غلافوں پر بڑے بیضوی اینٹ-سرخ پھوڑے۔",
      "موسم کے بعد میں وہی زخموں پر سیاہ ٹیلیو سپور۔",
      "جب تنے گھیرے جائیں تو لٹکنا اور خالی دانے۔",
    ],
    "Puccinia graminis f. sp. tritici.",
    "پکینیا گرامینیس ایف ایس پی ٹریٹسی۔",
    "Severe epidemics can exceed 50% loss on susceptible cultivars.",
    "حساس اقسام پر شدید وبائیں 50% سے زیادہ نقصان کر سکتی ہیں۔",
    [
      {
        productName: "Amistar Top 325 SC",
        activeIngredient: "Azoxystrobin + Difenoconazole",
        dosage: "320 ml / acre",
        priceRange: "PKR 4,500–6,500 / L",
        timing: "At very first stem lesions; critical before heading.",
        applicationMethod: spray600,
      },
      {
        productName: "Tilt 250 EC",
        activeIngredient: "Propiconazole 25%",
        dosage: "350 ml / acre",
        priceRange: "PKR 2,800–4,200 / L",
        timing: "Alternate chemistry with Amistar Top if second spray needed.",
        applicationMethod: spray600,
      },
    ],
    "Sulphur-based protectants only before infection; once stem pustules appear, organic curative options are weak—focus on removal of green bridge hosts.",
    "انفیکشن سے پہلے صرف سلفر پر مبنی محافظ؛ ایک بار تنے کے پھوڑے ظاہر ہوں تو عضو پارہ علاجی اختیارات کمزور ہیں—سبز پل میزبانوں کی ہٹانے پر توجہ دیں۔",
    [
      "Plant officially recommended Ug99-resistant varieties.",
      "Destroy barberry bushes where relevant to local epidemiology.",
      "Monitor barberry–wheat cycle if extension flags risk.",
      "Early destruction of volunteer wheat.",
      "Avoid late sowing that overlaps high spore load periods.",
      "Two-pass fungicide if stem rust history in field.",
    ],
    [
      "سرکاری طور پر تجویز کردہ Ug99 مزاحم اقسام لگائیں۔",
      "مقامی وبائیات سے متعلق جہاں ضروری ہو وہاں باربیری جھاڑیوں کو تباہ کریں۔",
      "اگر توسیع خطرہ کا نشان لگائے تو باربیری–گندم کے چکر کی نگرانی کریں۔",
      "رضاکار گندم کی ابتدائی تباہی۔",
      "اونچی سپور لوڈ کے ادوار سے اوورلیپ کرنے والی دیر سے بوائی سے بچیں۔",
      "اگر کھیت میں تنے کے زنگ کا تاریخ ہو تو دو پاس فنگسائڈ۔",
    ]
  ),
  D(
    "Wheat",
    "loose_smut",
    "Loose Smut",
    "کھلی دودھی",
    [
      "Black powder replaces spikelets; entire head smutted.",
      "Infected heads lighter; spores spread to healthy florets at flowering.",
      "Often noticed only at heading.",
    ],
    "Ustilago tritici (fungal smut).",
    "Direct loss = infected heads; 1–5% typical, higher if seed lot infected.",
    [
      {
        productName: "Vitavax 200 WP (Carboxin)",
        activeIngredient: "Carboxin 37.5% + Thiram 37.5%",
        dosage: "2 g / kg seed (follow label)",
        priceRange: "PKR 1,200–2,000 / kg",
        timing: "Seed treatment before sowing only.",
        applicationMethod: "Slurry treat seed in cement mixer or poly bag; air-dry in shade before drilling.",
      },
    ],
    "Hot water seed treatment (strict temperature/time per extension chart) for organic seed lots; never reuse farm-saved seed from smutted fields without lab test.",
    [
      "Always use certified fungicide-treated seed.",
      "Avoid farm-saved seed from smutted crop.",
      "Use systemic seed dresser at correct dose.",
      "Do not under-dose seed treatment.",
      "Rotate seed source annually.",
      "Inspect nursery / first tillers for odd heads.",
    ]
  ),
  D(
    "Wheat",
    "powdery_mildew",
    "Powdery Mildew",
    "سفید پھپھوندی",
    [
      "White talcum-like growth on leaves and sheaths.",
      "Yellowing and curling of flag leaf in severe cases.",
      "Common in cool humid canopies.",
    ],
    "Blumeria graminis f. sp. tritici.",
    "5–20% loss if flag leaf heavily colonised before grain fill.",
    [
      {
        productName: "Score 250 EC (Difenoconazole)",
        activeIngredient: "Difenoconazole 25%",
        dosage: "200 ml / acre",
        priceRange: "PKR 3,000–4,500 / L",
        timing: "At first visible colonies; before flag leaf emergence ideally.",
        applicationMethod: spray600,
      },
      {
        productName: "Sulphur 80% WP",
        activeIngredient: "Sulphur",
        dosage: "2–2.5 kg / acre",
        priceRange: "PKR 800–1,400 / kg",
        timing: "Cool weather; avoid oil mixes; repeat 7–10 days.",
        applicationMethod: spray600,
      },
    ],
    "Milk 10% spray (10 L milk + 90 L water) weekly as mild suppressant; potassium silicate foliar per label in high-value organic trials.",
    [
      "Reduce seed rate in high fertility fields.",
      "Improve ventilation (row orientation, drainage).",
      "Avoid excess nitrogen top-dress.",
      "Choose moderately resistant varieties.",
      "Irrigate to soil, not foliar wetting.",
      "Destroy volunteer wheat.",
    ]
  ),
  D(
    "Wheat",
    "septoria_leaf_blotch",
    "Septoria Leaf Blotch",
    "سیپٹوریہ پتی دھبے",
    [
      "Lens-shaped tan lesions with small black dots (pycnidia).",
      "Starts lower leaves; moves up in wet seasons.",
      "Weak stems and small grains if unchecked.",
    ],
    "Zymoseptoria tritici (Septoria tritici blotch).",
    "10–25% loss in prolonged wet springs.",
    [
      {
        productName: "Nativo 75 WG",
        activeIngredient: "Tebuconazole + Trifloxystrobin",
        dosage: "200 g / acre",
        priceRange: "PKR 1,800–2,800 / 200 g",
        timing: "T1 (GS30–32) protectant; T2 at flag leaf if wet.",
        applicationMethod: spray600,
      },
      {
        productName: "Delan Pro (Chlorothalonil + Tebuconazole) where labelled for wheat",
        activeIngredient: "Chlorothalonil + Tebuconazole",
        dosage: "Per local label (often 1.0–1.2 L / acre)",
        priceRange: "PKR 3,500–5,500 / L",
        timing: "Early lesion appearance on lower canopy.",
        applicationMethod: spray600,
      },
    ],
    "Copper oxychloride low-rate + compost tea as weak protectant only before heavy infection.",
    [
      "Stubble management: bury or decompose residue to reduce inoculum.",
      "Rotate with non-cereals ≥2 years.",
      "Avoid tight wheat–wheat rotations.",
      "Use resistant varieties where available.",
      "Split nitrogen to reduce lush lower canopy.",
      "Time T1/T2 sprays per extension growth-stage charts.",
    ]
  ),
  D(
    "Wheat",
    "fusarium_head_blight",
    "Fusarium Head Blight (Scab)",
    "فیوزیریم بال سڑن",
    [
      "Bleached spikelets or whole heads; pink-orange fungal growth on glumes.",
      "Shrivelled tombstone grains; mycotoxin risk (DON).",
      "Common after warm wet flowering weather.",
    ],
    "Fusarium spp. (e.g. F. graminearum, F. culmorum).",
    "20–60% quality loss; discounts at market if DON high.",
    [
      {
        productName: "Proline 480 SC (Prothioconazole)",
        activeIngredient: "Prothioconazole 40% + Tebuconazole (check pack)",
        dosage: "Per label — typically 300 ml / acre at early anthesis",
        priceRange: "PKR 5,000–8,000 / L",
        timing: "Full ear emergence — early flowering (critical 3–5 day window).",
        applicationMethod: spray400,
      },
      {
        productName: "Folicur EW + Folpan (per local registered tank-mix advice)",
        activeIngredient: "Tebuconazole + Folpet",
        dosage: "Per agronomist / label",
        priceRange: "PKR 3,000–5,000 combined",
        timing: "Same flowering window if approved.",
        applicationMethod: spray400,
      },
    ],
    "No reliable organic cure; harvest early if possible to lower DON; winnow shrivelled grains aggressively.",
    [
      "Avoid maize–wheat rotation without deep tillage and residue management.",
      "Lower seed rate for airflow through canopy.",
      "Time irrigation away from flowering.",
      "Use moderately resistant varieties.",
      "Apply fungicide at correct GS61–65 window, not later.",
      "Clean combine between fields.",
      "Dry grain <14% moisture quickly after harvest.",
    ]
  ),
  D(
    "Wheat",
    "karnal_bunt",
    "Karnal Bunt",
    "کرنل بدھ",
    [
      "Partial black replacement of grain with fishy odour when crushed.",
      "Often only few grains per spike affected.",
      "Quarantine concern for seed export markets.",
    ],
    "Tilletia indica (syn. Neovossia indica).",
    "Quality rejection; yield loss usually low % but economic impact high.",
    [
      {
        productName: "Vitavax Power / similar carboxin + thiram seed treatment",
        activeIngredient: "Carboxin + Thiram",
        dosage: "2 g / kg seed (label)",
        priceRange: "PKR 1,200–2,000 / kg",
        timing: "Pre-sowing seed dressing.",
        applicationMethod: "Uniform slurry; dry shade; sow same day if possible.",
      },
    ],
    "No effective organic curative; solarisation of seed not standard—use certified treated seed only.",
    [
      "Use certified KB-free seed.",
      "Avoid late sowing in high-risk heat periods per zone.",
      "Irrigate at tillering to reduce floral infection window (extension specific).",
      "Deep plough to bury crop debris where recommended.",
      "Monitor irrigated late wheat in endemic pockets.",
      "Do not graze smutted fields into seed production.",
    ]
  ),
  D(
    "Wheat",
    "flag_smut",
    "Flag Smut",
    "جھنڈے کی دودھی",
      [
      "Black streaks along leaves emerging from twisted whorl.",
      "Plants may be stunted; heads may not emerge cleanly.",
      "Spores on seed surface and soil-borne.",
    ],
    "Urocystis agropyri.",
    "5–15% plant loss; grain quality normal but biomass reduced.",
    [
      {
        productName: "Vitavax 200 WP",
        activeIngredient: "Carboxin + Thiram",
        dosage: "2 g / kg seed",
        priceRange: "PKR 1,200–2,000 / kg",
        timing: "Mandatory seed treatment before sowing.",
        applicationMethod: "Commercial slurry treater preferred.",
      },
    ],
    "Solar heat treatment protocols exist but risky—extension only.",
    [
      "Systemic seed treatment every year.",
      "Avoid deep sowing in cold soils if it delays emergence.",
      "Use clean seed from flag-smut-free plots.",
      "Deep till to reduce soil-borne inoculum where advised.",
      "Crop rotation with non-hosts.",
    ]
  ),
  D(
    "Wheat",
    "leaf_blight",
    "Leaf Blight",
    "پتی جھلسن",
    [
      "Large irregular brown necrotic patches with concentric zones.",
      "May involve Helminthosporium / Drechslera complex.",
      "Rapid blighting under warm humid weather.",
    ],
    "Bipolaris sorokiniana and related helminthosporoid fungi.",
    "15–30% if flag timing infection severe.",
    [
      {
        productName: "Nativo 75 WG",
        activeIngredient: "Tebuconazole + Trifloxystrobin",
        dosage: "200 g / acre",
        priceRange: "PKR 1,800–2,800 / 200 g",
        timing: "At first tan lesions spreading upward.",
        applicationMethod: spray600,
      },
      {
        productName: "Mancozeb 75% WP + Tebuconazole (tank-mix per label)",
        activeIngredient: "Mancozeb + Tebuconazole",
        dosage: "Mancozeb 2 kg + Tebuconazole 200 ml / acre (verify label)",
        priceRange: "PKR 2,000–3,500 total",
        timing: "Protectant + curative combo in high humidity.",
        applicationMethod: spray600,
      },
    ],
    "Trichoderma harzianum soil drench pre-sowing; foliar Bacillus subtilis products per organic certifier label.",
    [
      "Treat seed for loose smut / bunt complexes that weaken seedlings.",
      "Balanced fertility; avoid potassium shortage.",
      "Destroy crop residues in rice–wheat systems if blight builds.",
      "Irrigation scheduling to reduce night leaf wetness.",
      "Resistant varieties where spot blotch dominant.",
    ]
  ),
  D(
    "Wheat",
    "root_rot",
    "Root Rot",
    "جڑ سڑن",
    [
      "Patches of yellow stunted plants; poor tillering.",
      "Brown-black roots and crown when dug.",
      "Pulls up easily; white heads before maturity.",
    ],
    "Fusarium, Rhizoctonia, Pythium complexes; often stress-related.",
    "10–40% in patches; whole-field if drainage poor.",
    [
      {
        productName: "Uniform 3% FS (Azoxystrobin + Metalaxyl-M + Fludioxonil) on seed where labelled",
        activeIngredient: "Mixed seed treatment",
        dosage: "Per label ml / 100 kg seed",
        priceRange: "PKR 8,000–15,000 / bottle",
        timing: "Commercial seed treatment at sowing.",
        applicationMethod: "Precision seed treater.",
      },
      {
        productName: "Carbendazim 50% WP (soil drench not always economical—prefer cultural)",
        activeIngredient: "Carbendazim",
        dosage: "Local extension drench rate if recommended",
        priceRange: "PKR 900–1,500 / kg",
        timing: "Only in high-value seed plots.",
        applicationMethod: "Drench to root zone once.",
      },
    ],
    "Heavy compost incorporation; biochar trials; Trichoderma seed coat; improve drainage first.",
    [
      "Fix field drainage and laser levelling.",
      "Avoid excessive irrigation frequency.",
      "Correct zinc and other micronutrient deficiencies.",
      "Break rice–wheat tight rotation with legume.",
      "Use quality seed treatment fungicides.",
      "Avoid high plant density on heavy soils.",
    ]
  ),
  D(
    "Wheat",
    "black_point",
    "Black Point",
    "کالا دھبہ اناج",
    [
      "Dark brown-black discoloration at germ end of grain.",
      "Seedling vigour drops if farmer-saved seed.",
      "Grain downgrade at flour mills.",
    ],
    "Alternaria, Bipolaris and other weak pathogens on ripening grain.",
    "Quality discount 5–20%; germination issues in seed lots.",
    [
      {
        productName: "Tebuconazole / Propiconazole ear wash if fusarium complex suspected",
        activeIngredient: "Tebuconazole 25%",
        dosage: "300 ml / acre pre-heading per risk",
        priceRange: "PKR 2,400–3,600 / L",
        timing: "Only if weather at ripening favours fungal staining.",
        applicationMethod: spray600,
      },
    ],
    "Clean seed lot using gravity separator; organic vinegar sprays not proven—focus on harvest moisture.",
    [
      "Harvest at correct moisture (12–14%).",
      "Avoid delayed harvest in wet weather.",
      "Clean combine grain tank between varieties.",
      "Store grain aerated; monitor temperature.",
      "Use certified seed next season.",
      "Reduce field humidity near maturity with drainage.",
    ]
  ),
  D(
    "Wheat",
    "alternaria_leaf_blight",
    "Alternaria Leaf Blight",
    "الٹرنیریا پتی جھلسن",
    [
      "Target-shaped lesions with dark rings and yellow halo.",
      "Starts older leaves; defoliation under humidity.",
      "Weak grain filling.",
    ],
    "Alternaria triticina.",
    "10–25% in humid subtropical wheat.",
    [
      {
        productName: "Mancozeb 75% WP",
        activeIngredient: "Mancozeb",
        dosage: "2 kg / acre",
        priceRange: "PKR 1,200–1,800 / kg",
        timing: "Protectant from tillering when humidity rises.",
        applicationMethod: spray600,
      },
      {
        productName: "Score 250 EC",
        activeIngredient: "Difenoconazole",
        dosage: "200 ml / acre",
        priceRange: "PKR 3,000–4,500 / L",
        timing: "Curative when lesions expand rapidly.",
        applicationMethod: spray600,
      },
    ],
    "Copper oxychloride 0.25% weekly protectant in organic systems (wash PHI).",
    [
      "Wider row spacing in humid pockets.",
      "Residue management in rice wheat belt.",
      "Balanced N; avoid lush canopy.",
      "Fungicide at boot if scouting shows upward movement.",
      "Rotate with non-cereals.",
    ]
  ),
  D(
    "Wheat",
    "cephalosporium_stripe",
    "Cephalosporium Stripe",
    "سیفالوسپوریم دھار",
    [
      "Yellow-brown stripes along leaf veins from base upward.",
      "Internal vascular browning when stem split.",
      "Patches worse on light sandy or high pH soils.",
    ],
    "Cephalosporium gramineum.",
    "5–20% in affected patches; chronic in problem fields.",
    [
      {
        productName: "No highly effective foliar fungicide — seed treatment emphasis",
        activeIngredient: "Thiram + Carboxin (general seed health)",
        dosage: "Standard 2 g / kg seed",
        priceRange: "PKR 1,200–2,000 / kg",
        timing: "At sowing.",
        applicationMethod: "Seed slurry.",
      },
    ],
    "Liming acid soils organically not instant fix; green manures to improve soil structure long term.",
    [
      "Lower soil pH management with gypsum/sulphur per soil test (not quick fix).",
      "Grow tolerant varieties.",
      "Deep till to bury infected residue (extension guidance).",
      "6–8 year rotation away from wheat on severe patches.",
      "Avoid consecutive wheat on same sandy knolls.",
    ]
  ),
  D(
    "Wheat",
    "wheat_streak_mosaic",
    "Wheat Streak Mosaic Virus",
    "گندم مozaik وائرس",
    [
      "Bright yellow mosaic streaking along leaves.",
      "Stunted plants near volunteer wheat or grass edges.",
      "Spread by wheat curl mite.",
    ],
    "Wheat streak mosaic virus (WSMV); vectored by Aceria tosichella.",
    "Yield loss highly variable; near-edge fields can lose >30%.",
    [
      {
        productName: "Oberon / Spiromesifen (mite-specific where registered on rotation crops)",
        activeIngredient: "Spiromesifen",
        dosage: "Per label on adjacent volunteer destruction timing",
        priceRange: "PKR 4,000–7,000 / L",
        timing: "Focus is killing volunteer 2 weeks pre-plant — chemical on volunteer grass.",
        applicationMethod: "Glyphosate burn-down of volunteer + miticide if mites exploding (rare on wheat itself).",
      },
    ],
    "Destroy volunteer mechanically; border trap crops of non-hosts not always practical.",
    [
      "Eliminate green bridge (volunteer wheat, corn, grasses) ≥14 days before planting.",
      "Delay planting to avoid peak mite movement where extension advises.",
      "Plant tolerant varieties.",
      "Avoid wheat after wheat adjacent to infected stubble.",
      "Control grassy weeds year-round.",
      "Coordinate with neighbours on volunteer destruction.",
    ]
  ),
  D(
    "Wheat",
    "barley_yellow_dwarf",
    "Barley Yellow Dwarf Virus",
    "زرد بونے کا وائرس",
    [
      "Yellow–red leaf tips; stunting and upright growth.",
      "Roots shallow; poor grain set.",
      "Spread by aphids (BYDV complex).",
    ],
    "Barley yellow dwarf virus (BYDV) — multiple strains.",
    "5–25%; higher if early infection.",
    [
      {
        productName: "Imidacloprid 200 SL (seed treatment)",
        activeIngredient: "Imidacloprid",
        dosage: "5–7 ml / kg seed (label)",
        priceRange: "PKR 1,500–2,500 / L",
        timing: "Seed treatment before sowing.",
        applicationMethod: "Slurry or commercial coating.",
      },
      {
        productName: "Confidor 200 SL (foliar if aphid flare at tillering)",
        activeIngredient: "Imidacloprid 20%",
        dosage: "125–150 ml / acre",
        priceRange: "PKR 1,500–2,500 / L",
        timing: "When aphid colonies exceed threshold.",
        applicationMethod: spray600,
      },
    ],
    "Reflective mulches not used on wheat; strong natural enemy strips (sunflower borders) limited evidence.",
    [
      "Sow after 'fly-free' date for your district.",
      "Use BYDV-tolerant varieties.",
      "Imidacloprid seed treatment where allowed.",
      "Monitor aphids weekly late autumn / early spring.",
      "Avoid very early sowing without protection.",
    ]
  ),
  D(
    "Wheat",
    "bacterial_leaf_blight",
    "Bacterial Leaf Blight",
    "بیکٹریائی پتی جھلسن",
    [
      "Water-soaked stripes turning translucent then necrotic.",
      "Bacterial ooze in humid morning (may dry as scales).",
      "Spread by rain splash and tools.",
    ],
    "Xanthomonas translucens pathovars on cereals.",
    "Moderate; quality and test weight affected.",
    [
      {
        productName: "Copper oxychloride 50% WP",
        activeIngredient: "Copper",
        dosage: "2.5 kg / acre",
        priceRange: "PKR 1,800–2,800 / kg",
        timing: "At first symptoms; max repeats per PHI label.",
        applicationMethod: spray600,
      },
      {
        productName: "Agrimycin 17 / Streptomycin formulations where legally permitted on wheat",
        activeIngredient: "Streptomycin sulphate",
        dosage: "Per local registered label only",
        priceRange: "PKR 2,500–4,000",
        timing: "Early spread phase — check legality each season.",
        applicationMethod: spray600,
      },
    ],
    "Stop overhead irrigation; spray copper early; remove heavily infected border rows.",
    [
      "Use clean seed; hot water if certified protocol.",
      "Disinfect machinery between fields.",
      "Avoid working wet crop.",
      "Copper-based protectants before rainy spells.",
      "Destroy volunteer cereals.",
    ]
  ),
  D(
    "Wheat",
    "crown_rot",
    "Crown Rot",
    "تاج سڑن",
    [
      "Whiteheads scattered in patches before maturity.",
      "Pinkish crown discolouration when split.",
      "Common after drought stress then wet finish.",
    ],
    "Fusarium pseudograminearum and related crown pathogens.",
    "10–50% in severe patches.",
    [
      {
        productName: "Seed treatment Uniform / Dividend Extreme (where labelled)",
        activeIngredient: "Azoxystrobin + mefenoxam + fludioxonil",
        dosage: "Label per 100 kg seed",
        priceRange: "PKR 8,000–15,000",
        timing: "Sowing.",
        applicationMethod: "Commercial treater.",
      },
    ],
    "Trichoderma on seed; deep compost on long rotation organic fields.",
    [
      "Rotate ≥2 years out of cereals.",
      "Control grass weeds (host).",
      "Avoid sowing into heavy stubble without adequate N + Zn.",
      "Manage soil water—avoid moisture stress at stem elongation.",
      "Consider tolerant varieties.",
    ]
  ),
  D(
    "Wheat",
    "tan_spot",
    "Tan Spot",
    "بھورے دھبے",
    [
      "Tan eye-spot lesions with dark centre and yellow halo.",
      "Starts lower leaves; ascospores from stubble.",
      "Yield loss if flag leaf hit.",
    ],
    "Pyrenophora tritici-repentis.",
    "10–20% under residue-heavy no-till without rotation.",
    [
      {
        productName: "Delan / Chlorothalonil 500 g/L",
        activeIngredient: "Chlorothalonil",
        dosage: "1.2 L / acre protectant",
        priceRange: "PKR 3,000–4,500 / L",
        timing: "Lower canopy phase.",
        applicationMethod: spray600,
      },
      {
        productName: "Nativo 75 WG",
        activeIngredient: "Tebuconazole + Trifloxystrobin",
        dosage: "200 g / acre",
        priceRange: "PKR 1,800–2,800 / 200 g",
        timing: "Flag leaf emergence if lesions climbing.",
        applicationMethod: spray600,
      },
    ],
    "Compost tea early season trials; primary fix is residue + rotation.",
    [
      "Bury or decompose wheat stubble.",
      "Rotate with non-host broadleaf.",
      "Variety with partial resistance.",
      "Fungicide ladder T1/T2 in wet years.",
      "Avoid excessive tillage erosion trade-offs—use integrated plan.",
    ]
  ),
  D(
    "Wheat",
    "snow_mold",
    "Snow Mold",
    "برفانی پھپھوندی",
    [
      "Bleached patches under snow cover; webby mycelium after melt.",
      "Pink / grey snow molds differ in temperature.",
      "Thin stands when snow lies long on rank crop.",
    ],
    "Microdochium nivale, Typhula spp., other low-temp pathogens.",
    "Patchy 5–30% where snow pack long on unfrozen soil.",
    [
      {
        productName: "Vitavax / Prothioconazole seed treatments where snow mold risk high",
        activeIngredient: "Mixed SDHI / DMI on label",
        dosage: "Premium seed treatment rate",
        priceRange: "PKR 2,000–4,000 / unit",
        timing: "Sowing in high snow-fall pockets.",
        applicationMethod: "Seed slurry.",
      },
    ],
    "Avoid excessive fall N that grows lush pre-snow; organic growers focus on drainage and variety.",
    [
      "Choose snow-mold-tolerant cultivars.",
      "Avoid excessive growth before expected snow.",
      "Improve drainage to freeze soil earlier.",
      "Seed treatment in endemic valleys.",
      "Even stand establishment.",
    ]
  ),
];

/** ——— Cotton (20) ——— */
const cotton: Disease[] = [
  D(
    "Cotton",
    "clcv",
    "Cotton Leaf Curl Virus (CLCV)",
    "کپاس پتی گولائی وائرس",
    [
      "Thick dark green veins; upward leaf curl and stunting.",
      "Short internodes; flower and boll drop.",
      "Spread by whitefly; summer heat can mask early signs.",
    ],
    [
      "موٹے سیاہ سبز رگ؛ اوپر کی طرف پتی کی گولائی اور بونا پن۔",
      "کم انٹرنوڈس؛ پھول اور بول ڈرپ۔",
      "سفید مکھی سے پھیلتا ہے؛ گرمی علامات کو مچھلی کر سکتی ہے۔",
    ],
    "Begomovirus complex vectored by Bemisia tabaci.",
    "Begomovirus کمپلیکس Bemisia tabaci سے منتقل۔",
    "30–80% yield loss in susceptible varieties if unmanaged.",
    "اگر نہ سنبھالا جائے تو حساس اقسام میں 30–80% پیداوار کا نقصان۔",
    [
      {
        productName: "Confidor 200 SL",
        activeIngredient: "Imidacloprid 20% SL",
        dosage: "250 ml / acre (initial whitefly knockdown)",
        priceRange: "PKR 1,500–2,500 / L",
        timing: "First 40 days — scheduled sprays per threshold.",
        applicationMethod: spray600,
      },
      {
        productName: "Mospilan 20 SP (Acetamiprid)",
        activeIngredient: "Acetamiprid",
        dosage: "80–100 g / acre",
        priceRange: "PKR 1,200–2,000 / 100 g",
        timing: "Rotate with neonic groups per resistance plan.",
        applicationMethod: spray600,
      },
    ],
    "Neem 5% + soft soap weekly in organic blocks; remove heavily infected plants on field edges; border marigold has limited science but improves biodiversity.",
    "نیم 5% + نرم صابن ہفتے میں عضو پارہ بلاکس میں؛ کھیت کے کناروں پر بھاری متاثرہ پودوں کو ہٹائیں۔",
    [
      "Use CLCV-resistant / tolerant Bt hybrids where available.",
      "Destroy ratoon/volunteer cotton and weed hosts (Abutilon, etc.).",
      "Imidacloprid seed treatment + early whitefly scouting.",
      "Avoid overlapping cotton seasons between neighbouring fields.",
      "Do not overspray same MOA class all season.",
      "Time irrigation to reduce dust (whitefly loves dusty leaves).",
      "Coordinate area-wide roguing of infected seedlings.",
    ],
    [
      "دستیاب CLCV-مزاحم Bt ہائبرڈز استعمال کریں۔",
      "ریٹون / رضاکار کپاس اور جڑی بوٹیوں کو ختم کریں۔",
      "Imidacloprid بیج ٹریٹمنٹ + ابتدائی سفید مکھی نگرانی۔",
      "پڑوسی کھیتوں میں کپاس کے موسم کو اوور لیپ نہ ہونے دیں۔",
      "پوری سیزن میں ایک جیسے MOA کو دوبارہ سپرے نہ کریں۔",
      "خشک کھیت میں سفید مکھی کو پانی میں وقت کریں۔",
      "متاثرہ شاخوں کی خطے میں کھودنے کو مربوط کریں۔",
    ]
  ),
  D(
    "Cotton",
    "whitefly",
    "Whitefly",
    "سفید مکھی",
    [
      "Clouds of tiny white insects on leaf undersides.",
      "Honeydew → sooty mould; virus vector risk.",
      "Chlorotic mottling when feeding pressure high.",
    ],
    [
      "پتی کے نیچے کی طرف سفید کیڑوں کے بادل۔",
      "شہد کا پانی → سوٹی سڑن؛ وائرس ویکٹر خطرہ۔",
      "غذائی دبائو زیادہ ہو تو کلوروٹک چھپی ہوئی۔",
    ],
    "Bemisia tabaci (MEAM1 / Asia II 1 biotypes in region).",
    "Bemisia tabaci (علاقے میں MEAM1 / Asia II 1 حیاتی قسمیں)۔",
    "Direct feeding + virus vector; losses compound with CLCV.",
    "براہ راست کھانا + وائرس ویکٹر؛ CLCV سے نقصان جمع ہوتا ہے۔",
    [
      {
        productName: "Actara 25 WG (Thiamethoxam)",
        activeIngredient: "Thiamethoxam",
        dosage: "100 g / acre",
        priceRange: "PKR 2,200–3,500 / 100 g",
        timing: "Threshold crossing — before population explosion.",
        applicationMethod: spray600,
      },
      {
        productName: "Pyriproxyfen 10 EC (IGR)",
        activeIngredient: "Pyriproxyfen",
        dosage: "300–400 ml / acre",
        priceRange: "PKR 3,500–5,500 / L",
        timing: "Include in programme to cut egg hatch (rotate MOA).",
        applicationMethod: spray600,
      },
    ],
    "Yellow sticky traps 40–50 / acre; neem + garlic emulsion weekly; high pressure wash not practical—focus on predator strips.",
    "پیلے چپکنے والے ٹریپ 40–50 فی ایکڑ؛ نیم + لہسن کی تیاری ہفتے میں؛ اعلیٰ دبائو والا دھونا عملی نہیں—شکار کی پٹیوں پر توجہ دیں۔",
    [
      "Avoid sequential neonic-only programmes.",
      "Spray undersides with angled nozzles.",
      "Destroy crop residues quickly post-harvest.",
      "Manage nitrogen to avoid overly succulent foliage.",
      "Inter-row cultivation to reduce dust.",
      "Legal PHI compliance before picking.",
    ],
    [
      "صرف neonic پروگرام سے بچیں۔",
      "زاویہ والی نوزلز کے ساتھ نیچے کی طرف سپرے کریں۔",
      "فصل کے بعد فی الفور باقی چیزوں کو ہٹائیں۔",
      "نائٹروجن کو سنبھالتے ہوئے بہت زیادہ رسیلی پتوں سے بچیں۔",
      "صفوں کے درمیان خاک کو کم کریں۔",
      "اٹھانے سے پہلے قانونی PHI کی تعریف کریں۔",
    ]
  ),
  D(
    "Cotton",
    "thrips",
    "Thrips",
    "تھرپس",
    [
      "Silvery streaks and crumpled leaves on seedlings.",
      "Distorted vegetative buds; scarred bracts.",
      "Early season damage more critical than late.",
    ],
    [
      "بیجوں پر چاندی کی لکیریں اور گھڑی ہوئی پتیاں۔",
      "مسخ شدہ نباتی کلیاں؛ نشان والے براکٹس۔",
      "ابتدائی سیزن کا نقصان دیر سے زیادہ اہم ہے۔",
    ],
    "Thrips tabaci and other flower thrips.",
    "Thrips tabaci اور دیگر پھول تھرپس۔",
    "Seedling stand loss; delayed maturity if early hit hard.",
    "بیج کھڑی کا نقصان؛ اگر ابتدائی طور پر سخت مارا جائے تو پختگی میں تاخیر۔",
    [
      {
        productName: "Confidor 200 SL",
        activeIngredient: "Imidacloprid 20%",
        dosage: "150–200 ml / acre",
        priceRange: "PKR 1,500–2,500 / L",
        timing: "First 25–35 days on threshold.",
        applicationMethod: spray600,
      },
      {
        productName: "Tracer 480 SC (Spinosad)",
        activeIngredient: "Spinosad",
        dosage: "100 ml / acre",
        priceRange: "PKR 4,000–6,000 / L",
        timing: "Rotate with neonics in IPM programme.",
        applicationMethod: spray600,
      },
    ],
    "Blue sticky traps; neem oil 3% evening sprays; avoid midday burn.",
    "بلیو چپکنے والے ٹریپ؛ نیم آئل 3% شام کے سپرے؛ دوپہر کے جلنے سے بچیں۔",
    [
      "Treat seed with imidacloprid where registered.",
      "Early irrigation to help plants outgrow damage.",
      "Avoid late sowing into peak thrips migration.",
      "Weed control along canals.",
      "Do not spray pyrethroids alone repeatedly (flare thrips).",
    ],
    [
      "جہاں رجسٹرڈ ہو وہاں بیج کو imidacloprid سے ٹریٹ کریں۔",
      "نقصان سے بڑھنے میں مدد کے لیے ابتدائی پانی۔",
      "تھرپس کی زیادہ تر منتقلی میں دیر سے بوائی سے بچیں۔",
      "نہروں کے ساتھ جڑی بوٹیوں کا کنٹرول۔",
      "بار بار صرف pyrethroids سپرے نہ کریں (تھرپس کو بڑھائیں)۔",
    ]
  ),
  D(
    "Cotton",
    "jassid",
    "Jassid (Leaf Hopper)",
    "جیسڈ / پتی چھلانگ والا کیڑا",
    [
      "Hopper burn: brown leaf margins curling downward.",
      "Toxic saliva causes bronze colour; stunted nodes.",
      "Severe on succulent growth after rain + N.",
    ],
    [
      "ہوپر جلن: نیچے کی طرف گولائی کرنے والے براؤن پتی کے کنارے۔",
      "زہریلا رال برونز رنگ پیدا کرتا ہے؛ بونے ہوئے نوڈس۔",
      "بارش + N کے بعد رسیلی نشوونما پر شدید۔",
    ],
    "Amrasca biguttula biguttula.",
    "Amrasca biguttula biguttula۔",
    "10–25% if hopper burn hits main fruiting branches.",
    "اگر ہوپر جلن مرکزی پھل دینے والی شاخوں کو لگے تو 10–25%۔",
    [
      {
        productName: "Confidor / Polytrin (Cypermethrin + dimethoate) per label",
        activeIngredient: "Imidacloprid or mixed pyreth + OP",
        dosage: "Per local registered mix",
        priceRange: "PKR 1,200–2,500",
        timing: "When 2 adults / leaf or hopper burn visible.",
        applicationMethod: spray600,
      },
      {
        productName: "Flonicamid 50 WG (e.g. Teppeki class)",
        activeIngredient: "Flonicamid",
        dosage: "Per label 40–60 g / acre",
        priceRange: "PKR 5,000–8,000 / 100 g",
        timing: "Resistance management partner spray.",
        applicationMethod: spray600,
      },
    ],
    "Neem + soap; reflective mulch not used—reduce N flush after squaring.",
    "نیم + صابن؛ ریفلیکٹیو ملچ استعمال نہیں—سکوئرنگ کے بعد N فلش کم کریں۔",
    [
      "Avoid excess urea top-dress during squaring.",
      "Encourage natural enemies (reduce broad-spectrum pyrethroids).",
      "Threshold-based sprays.",
      "Row spacing for ventilation.",
      "Irrigate soil not foliage where possible.",
    ],
    [
      "سکوئرنگ کے دوران زیادہ یوریا ٹاپ ڈریس سے بچیں۔",
      "قدرتی دشمنوں کو فروغ دیں (وسیع طیف pyrethroids کم کریں)۔",
      "تھریشولڈ پر مبنی سپرے۔",
      "ہوا کے لیے صفوں کا فاصلہ۔",
      "ممکنہ طور پر پتیوں کے بجائے مٹی کو پانی دیں۔",
    ]
  ),
  D(
    "Cotton",
    "pink_bollworm",
    "Pink Bollworm",
    "گلابی سنڈی",
    [
      "Round exit holes in green and mature bolls.",
      "Pink larvae inside locules; stained lint.",
      "Second / third generation peaks late season.",
    ],
    [
      "سبز اور پختہ بولز میں گول نکلنے کے سوراخ۔",
      "لوکیولز کے اندر گلابی لیویں؛ داغدار لنٹ۔",
      "دوسری / تیسری نسل دیر سیزن میں چوٹی پر۔",
    ],
    "Pectinophora gossypiella.",
    "Pectinophora gossypiella۔",
    "20–60% lint loss in susceptible non-Bt or weak Bt backgrounds.",
    "غیر Bt یا کمزور Bt پس منظر میں حساس اقسام میں 20–60% لنٹ کا نقصان۔",
    [
      {
        productName: "Belt Expert (Flubendiamide + Chlorantraniliprole)",
        activeIngredient: "Diamide mixture",
        dosage: "Per label 200–250 ml / acre",
        priceRange: "PKR 6,000–9,000 / L",
        timing: "Egg peak to early larval entry (monitor pheromone traps).",
        applicationMethod: spray400,
      },
      {
        productName: "Coragen 20 SC (Chlorantraniliprole)",
        activeIngredient: "Chlorantraniliprole",
        dosage: "150 ml / acre",
        priceRange: "PKR 7,000–10,000 / 150 ml",
        timing: "Rotate with spinosad / emamectin windows.",
        applicationMethod: spray400,
      },
    ],
    "Bt trait is primary non-chemical; mating disruption pheromone ropes in IPM demo areas.",
    "Bt ٹریٹ بنیادی غیر کیمیکل ہے؛ IPM ڈیمو علاقوں میں میٹنگ ڈسروپشن فیرومون رسیاں۔",
    [
      "Mandatory refuge / structured planting of approved hybrids.",
      "Destroy crop residues; stick late flushes.",
      "Close picking windows; avoid ratoon cotton.",
      "Pheromone trap monitoring weekly.",
      "No calendar pyrethroid-only sprays.",
    ],
    [
      "منظور شدہ ہائبرڈز کی لازمی پناہ / ساختہ بوائی۔",
      "فصل کے باقیات کو تباہ کریں؛ دیر فلشز کو چپکائیں۔",
      "اٹھانے کی ونڈوز بند کریں؛ ریٹون کپاس سے بچیں۔",
      "ہفتے میں فیرومون ٹریپ نگرانی۔",
      "کوئی کیلنڈر صرف pyrethroid سپرے نہیں۔",
    ]
  ),
  D(
    "Cotton",
    "american_bollworm",
    "American Bollworm",
    "امریکن سنڈی",
    [
      "Large ragged holes in leaves and flower buds.",
      "Larvae bore into bolls leaving sawdust-like frass.",
      "Helicoverpa complex on cotton.",
    ],
    [
      "پتیوں اور پھول کی کلیوں میں بڑے پھٹے ہوئے سوراخ۔",
      "لیویں بولز میں بور کرتی ہیں اور آڑ کی طرح فراس چھوڑتی ہیں۔",
      "کپاس پر Helicoverpa کمپلیکس۔",
    ],
    "Helicoverpa armigera.",
    "Helicoverpa armigera۔",
    "15–45% depending on timing relative to boll formation.",
    "بول تشکیل سے متعلقہ وقت پر منحصر 15–45%۔",
    [
      {
        productName: "Proclaim 5 SG (Emamectin benzoate)",
        activeIngredient: "Emamectin benzoate",
        dosage: "80 g / acre",
        priceRange: "PKR 3,500–5,500 / 100 g",
        timing: "Small larvae stage (critical window).",
        applicationMethod: spray400,
      },
      {
        productName: "Lannate 40 SP (Methomyl) — short PHI use only per label",
        activeIngredient: "Methomyl",
        dosage: "Per strict label",
        priceRange: "PKR 2,500–4,000",
        timing: "Emergency knockdown only where permitted.",
        applicationMethod: spray600,
      },
    ],
    "NPV HaNPV formulations where available; hand picking large larvae demo plots.",
    "جہاں دستیاب ہو NPV HaNPV فارمولے؛ ڈیمو پلاٹس میں بڑی لیویں کو ہاتھ سے اٹھانا۔",
    [
      "Pheromone trap for adult monitoring.",
      "Conserve Chrysoperla / spiders by spray restraint.",
      "Treat at egg mass / neonate threshold, not big larvae.",
      "Rotate IRAC groups every spray window.",
      "Destroy alternate hosts on bunds.",
    ],
    [
      "بالغ نگرانی کے لیے فیرومون ٹریپ۔",
      "سپرے کی رکاوٹ سے Chrysoperla / مکڑیوں کو محفوظ رکھیں۔",
      "انڈے کے گروپ / نیونے تھریشولڈ پر علاج کریں، بڑی لیویں نہیں۔",
      "ہر سپرے ونڈو میں IRAC گروپس کو گھمائیں۔",
      "بنڈس پر متبادل میزبانوں کو تباہ کریں۔",
    ]
  ),
  D(
    "Cotton",
    "spotted_bollworm",
    "Spotted Bollworm",
    "دھبے والی سنڈی",
    [
      "Bores square, flower and boll; webbing in terminals.",
      "Larvae with paired dark spots dorsally.",
      "Late season damage to late bolls.",
    ],
    [
      "سکوائر، پھول اور بول میں بور کرتا ہے؛ ٹرمینلز میں ویبنگ۔",
      "ڈورسل پر جوڑے والے سیاہ دھبے والی لیویں۔",
      "دیر بولز کو دیر سیزن کا نقصان۔",
    ],
    "Earias vittella / Earias insulana.",
    "Earias vittella / Earias insulana۔",
    "10–30% late season quality loss.",
    "10–30% دیر سیزن کوالٹی کا نقصان۔",
    [
      {
        productName: "Emamectin benzoate 5 SG",
        activeIngredient: "Emamectin benzoate",
        dosage: "80 g / acre",
        priceRange: "PKR 3,500–5,500 / 100 g",
        timing: "Square to early boll stage hits.",
        applicationMethod: spray400,
      },
      {
        productName: "Chlorantraniliprole 18.5 SC",
        activeIngredient: "Chlorantraniliprole",
        dosage: "150 ml / acre",
        priceRange: "PKR 7,000–10,000 / 150 ml",
        timing: "Alternate chemistry with emamectin.",
        applicationMethod: spray400,
      },
    ],
    "Bt toxins still help on susceptible larvae where trait expressed; neem limited curative value.",
    "Bt ٹوکسنز اب بھی حساس لیویں پر مدد کرتے ہیں جہاں ٹریٹ ظاہر ہوتا ہے؛ نیم محدود علاجی قیمت۔",
    [
      "Avoid extended picking that hosts late generations.",
      "Remove crop residues.",
      "Threshold sprays on egg / small larva.",
      "Do not tank-mix antagonistic partners.",
    ],
    [
      "دیر نسلوں کی میزبانی کرنے والی توسیع شدہ اٹھانے سے بچیں۔",
      "فصل کے باقیات کو ہٹائیں۔",
      "انڈے / چھوٹی لیوی پر تھریشولڈ سپرے۔",
      "متضاد پارٹنرز کو ٹینک مکس نہ کریں۔",
    ]
  ),
  D(
    "Cotton",
    "armyworm",
    "Armyworm",
    "فوجی کیڑا",
    [
      "Window-paned leaves; marching larvae strips.",
      "Clusters feed at night; hide in soil by day.",
      "Can defoliate young cotton in outbreaks.",
    ],
    [
      "ونڈو پینڈ پتیاں؛ مارچ کرنے والی لیویں کی پٹیں۔",
      "کلسٹر رات کو کھاتے ہیں؛ دن میں مٹی میں چھپتے ہیں۔",
      "آؤٹ بریکس میں جوان کپاس کو ڈیفولیٹ کر سکتا ہے۔",
    ],
    "Spodoptera litura / S. exigua complexes.",
    "Spodoptera litura / S. exigua کمپلیکسز۔",
    "Severe outbreaks can strip fields (>50% foliage).",
    "شدید آؤٹ بریکس کھیتوں کو پھاڑ سکتی ہیں (>50% پتیاں)۔",
    [
      {
        productName: "Lufenuron 5 EC (IGR) + Emamectin sequence per IPM",
        activeIngredient: "Lufenuron / Emamectin",
        dosage: "Per label sequence",
        priceRange: "PKR 3,000–6,000",
        timing: "Night spray when larvae active.",
        applicationMethod: spray600,
      },
      {
        productName: "Indoxacarb 14.5 SC",
        activeIngredient: "Indoxacarb",
        dosage: "200 ml / acre",
        priceRange: "PKR 4,500–7,000 / L",
        timing: "Medium-large larvae where registered.",
        applicationMethod: spray600,
      },
    ],
    "Hand destruction of egg masses; bird perches; NPV where quality assured.",
    "انڈے کے گروپوں کا ہاتھ سے تباہی؛ پرندوں کی چوکیاں؛ NPV جہاں کوالٹی یقینی بنائی گئی۔",
    [
      "Flood irrigation can drown some larvae in trenches.",
      "Border beats / ditches with bait (extension recipes).",
      "Early detection walking transects.",
      "Avoid repeated same IRAC class.",
    ],
    [
      "فلوڈ پانی کچھ لیویں کو ٹرینچز میں ڈبو سکتا ہے۔",
      "بائیٹ کے ساتھ بارڈر بیٹس / ڈچز (ایکسٹینشن ریسیپیز)۔",
      "چلنے والے ٹرانسیکٹس سے ابتدائی پتہ۔",
      "ایک ہی IRAC کلاس کو بار بار سے بچیں۔",
    ]
  ),
  D(
    "Cotton",
    "red_cotton_bug",
    "Red Cotton Bug",
    "لال کپاس کیڑا",
    [
      "Clusters of red bugs on maturing bolls and seeds.",
      "Oil staining of lint; reduced germ if seed crop.",
      "Strong odour when disturbed.",
    ],
    [
      "پختہ بولز اور بیجوں پر لال کیڑوں کے کلسٹر۔",
      "لنٹ کا تیل داغ؛ اگر بیج فصل تو کم جرمی۔",
      "پریشان ہونے پر تیز بو۔",
    ],
    "Dysdercus cingulatus.",
    "Dysdercus cingulatus۔",
    "5–15% lint staining; seed quality hit in retained seed.",
    "5–15% لنٹ داغ؛ برقرار رکھے گئے بیج میں بیج کوالٹی کا نقصان۔",
    [
      {
        productName: "Cypermethrin 10 EC",
        activeIngredient: "Cypermethrin",
        dosage: "200–250 ml / acre",
        priceRange: "PKR 800–1,400 / L",
        timing: "At boll opening / pre-harvest window per PHI.",
        applicationMethod: spray600,
      },
      {
        productName: "Lambda-cyhalothrin 2.5 EC",
        activeIngredient: "Lambda-cyhalothrin",
        dosage: "200 ml / acre",
        priceRange: "PKR 1,200–2,000 / L",
        timing: "Alternate with other classes if second spray needed.",
        applicationMethod: spray600,
      },
    ],
    "Manual beating into soapy water in small plots; timely picking reduces breeding sites.",
    "چھوٹے پلاٹس میں صابن والے پانی میں دستی بیٹنگ؛ وقت پر اٹھانا بریڈنگ سائٹس کو کم کرتا ہے۔",
    [
      "Pick cotton as soon as bolls open.",
      "Destroy gin trash / fallen seeds.",
      "Clean field edges of Hibiscus weeds (hosts).",
      "Respect PHI before picking.",
    ],
    [
      "بولز کھلنے کے فوراً کپاس اٹھائیں۔",
      "گین ٹراش / گرے ہوئے بیجوں کو تباہ کریں۔",
      "ہبیسکس جڑی بوٹیوں سے کھیت کے کناروں کو صاف کریں (میزبان)۔",
      "اٹھانے سے پہلے PHI کا احترام کریں۔",
    ]
  ),
  D(
    "Cotton",
    "fusarium_wilt",
    "Fusarium Wilt",
    "فیوزیریم مرجھائ",
    [
      "One-sided yellowing; vascular browning in roots.",
      "Wilting despite soil moisture; death in patches.",
      "Common in repeated cotton fields.",
    ],
    [
      "ایک طرفہ پیلا پن؛ جڑوں میں ویسکولر براؤننگ۔",
      "مٹی کی نمی کے باوجود مرجھانا؛ پیچوں میں موت۔",
      "دہرائے گئے کپاس کھیتوں میں عام۔",
    ],
    "Fusarium oxysporum f. sp. vasinfectum.",
    "Fusarium oxysporum f. sp. vasinfectum۔",
    "20–100% plants in infected patches over years.",
    "سالوں میں متاثرہ پیچوں میں 20–100% پودے۔",
    [
      {
        productName: "Carbendazim 12% + Thiram 65% WP (seed)",
        activeIngredient: "Carbendazim + Thiram",
        dosage: "3 g / kg seed",
        priceRange: "PKR 900–1,500 / kg",
        timing: "Sowing.",
        applicationMethod: "Seed slurry.",
      },
      {
        productName: "Trianum-P (Trichoderma harzianum) soil / drench",
        activeIngredient: "Trichoderma",
        dosage: "Per label kg / acre",
        priceRange: "PKR 2,500–4,500",
        timing: "At sowing or first irrigation.",
        applicationMethod: "Drip / flood incorporation.",
      },
    ],
    "Heavy farmyard manure + Trichoderma; long break from cotton; solarisation in tunnels not field-scale.",
    "بھاری فارم یارڈ مینور + Trichoderma؛ کپاس سے طویل وقفہ؛ ٹنلز میں سولاریزیشن نہ کھیت پیمانے پر۔",
    [
      "Grow tolerant varieties; avoid susceptible lines in sick fields.",
      "6–8 year rotation with cereals / legumes.",
      "Soil pH correction with gypsum where sodic.",
      "Deep summer ploughing + sun exposure.",
      "Avoid flood irrigation on heavy soils with poor drainage.",
    ],
    [
      "برداشت کرنے والی اقسام اگائیں؛ بیمار کھیتوں میں حساس لائنز سے بچیں۔",
      "غلہ / پھلیاں کے ساتھ 6–8 سال کی روٹیشن۔",
      "جہاں سوڈک ہو وہاں گیپسم سے مٹی pH کی اصلاح۔",
      "گہرا گرمی کا جوتنا + سورج کی نمائش۔",
      "بھاری مٹیوں پر فلوڈ پانی سے بچیں جن میں خراب نکاسی ہے۔",
    ]
  ),
  D(
    "Cotton",
    "verticillium_wilt",
    "Verticillium Wilt",
    "ورٹیسیلیم مرجھائ",
    [
      "Yellowing between veins; tan dead sectors on leaves.",
      "Brown streak in outer stem vascular ring when peeled.",
      "Worse in cool flowering weather.",
    ],
    [
      "رگوں کے درمیان پیلا پن؛ پتیوں پر ٹین مردہ سیکٹرز۔",
      "چھلکے پر بیرونی تنے کے ویسکولر رنگ میں براؤن پٹی۔",
      "ٹھنڈے پھولنے والے موسم میں بدتر۔",
    ],
    "Verticillium dahliae.",
    "Verticillium dahliae۔",
    "10–40% yield loss; lint quality downgrade.",
    "10–40% پیداوار کا نقصان؛ لنٹ کوالٹی کی ڈاؤن گریڈ۔",
    [
      {
        productName: "Propiconazole 25 EC (soil health + foliar where labelled)",
        activeIngredient: "Propiconazole",
        dosage: "300 ml / acre foliar if approved",
        priceRange: "PKR 2,800–4,200 / L",
        timing: "Early flower if extension advises trial.",
        applicationMethod: spray600,
      },
    ],
    "Compost teas not curative; focus rotation + tolerant cultivars.",
    "کمپوسٹ ٹیز علاجی نہیں؛ روٹیشن + برداشت کرنے والی کولٹیورس پر توجہ دیں۔",
    [
      "Avoid excessive K deficiency.",
      "Manage nematodes (often co-factor).",
      "Deep till + organic matter to boost microbial competition.",
      "Avoid late nitrogen flushes.",
      "Resistant / tolerant varieties.",
    ],
    [
      "زیادہ K کمی سے بچیں۔",
      "نیومیٹوڈز کا انتظام کریں (اکثر کو فیکٹر)۔",
      "گہرا ٹل + مائیکروبیل مقابلے کو بڑھانے کے لیے عضو مادہ۔",
      "دیر نائٹروجن فلشز سے بچیں۔",
      "مزاحم / برداشت کرنے والی اقسام۔",
    ]
  ),
  D(
    "Cotton",
    "bacterial_blight",
    "Bacterial Blight",
    "بیکٹریائی جھلسن",
    [
      "Angular water-soaked leaf spots; blackened veins.",
      "Boll lesions with cracked ooze scars.",
      "Spread by wind-driven rain and cultivation wet.",
    ],
    [
      "زاویہ دار پانی بھرا پتی دھبے؛ سیاہ رگیں۔",
      "بول لیزنز پھٹے ہوئے ooz اسکارز کے ساتھ۔",
      "ہوا سے چلائے گئے بارش اور گیلے کاشت سے پھیلتا ہے۔",
    ],
    "Xanthomonas citri pv. malvacearum.",
    "Xanthomonas citri pv. malvacearum۔",
    "10–30% in epiphytotic seasons.",
    "ایپیفائیوٹک سیزنز میں 10–30%۔",
    [
      {
        productName: "Copper oxychloride 50% WP",
        activeIngredient: "Copper",
        dosage: "2.5 kg / acre",
        priceRange: "PKR 1,800–2,800 / kg",
        timing: "Before rain events in endemic areas.",
        applicationMethod: spray600,
      },
      {
        productName: "Bacterimycin / Kasugamycin blends where registered",
        activeIngredient: "Antibacterial per label",
        dosage: "Per label",
        priceRange: "PKR 3,000–5,000",
        timing: "Very early symptom window.",
        applicationMethod: spray600,
      },
    ],
    "Copper + mancozeb protectant; stop overhead irrigation; increase row air flow.",
    "کاپر + mancozeb پروٹیکٹنٹ؛ اوورہیڈ پانی بند کریں؛ صف ہوا کے بہاؤ کو بڑھائیں۔",
    [
      "Acid-delinted certified seed.",
      "Avoid mechanical injury when wet.",
      "Destroy volunteer cotton.",
      "Copper schedule pre-monsoon.",
      "Wide row spacing in humid pockets.",
    ],
    [
      "ایسڈ ڈیلنٹڈ سرٹیفائیڈ بیج۔",
      "گیلے وقت مشینی چوٹ سے بچیں۔",
      "رضاکار کپاس کو تباہ کریں۔",
      "پری مونسون میں کاپر شیڈول۔",
      "نمدار جیبوں میں وسیع صف فاصلہ۔",
    ]
  ),
  D(
    "Cotton",
    "alternaria_leaf_spot",
    "Alternaria Leaf Spot",
    "الٹرنیریا پتی دھبے",
    [
      "Dark brown target spots with concentric rings.",
      "Premature defoliation; exposed bolls sunburn.",
      "Worse in rank, humid canopy.",
    ],
    [
      "گہرے براؤن ٹارگٹ دھبے کنسنٹرک رنگوں کے ساتھ۔",
      "ابتدائی ڈیفولیشن؛ نمائش شدہ بولز سن برن۔",
      "رینک، نمدار کیپنی میں بدتر۔",
    ],
    "Alternaria alternata / macrospora on cotton.",
    "کپاس پر Alternaria alternata / macrospora۔",
    "5–20% indirect via defoliation and boll rot entry.",
    "ڈیفولیشن اور بول روٹ انٹری کے ذریعے 5–20% بالواسطہ۔",
    [
      {
        productName: "Mancozeb 75% WP + Azoxystrobin 250 SC (per label tank-mix)",
        activeIngredient: "Mancozeb + Azoxystrobin",
        dosage: "2 kg + 400 ml / acre (verify local label)",
        priceRange: "PKR 4,500–7,000",
        timing: "First spots before heavy defoliation.",
        applicationMethod: spray600,
      },
      {
        productName: "Chlorothalonil 500 g/L",
        activeIngredient: "Chlorothalonil",
        dosage: "1.2 L / acre",
        priceRange: "PKR 3,000–4,500 / L",
        timing: "Protectant in wet spells.",
        applicationMethod: spray600,
      },
    ],
    "Compost extract sprays; potassium silicate; reduce canopy humidity first.",
    "کمپوسٹ ایکسٹریکٹ سپرے؛ پوٹاشیم سلیکٹ؛ پہلے کیپنی نمی کم کریں۔",
    [
      "Avoid dense stands and excess N late.",
      "Destroy crop residues quickly.",
      "Irrigate furrows not sprinklers.",
      "Fungicide before monsoon leaf wetness peaks.",
    ],
    [
      "گھنے کھڑے اور زیادہ N دیر سے سے بچیں۔",
      "فصل کے باقیات جلدی تباہ کریں۔",
      "اسپرنکلرز نہیں فروز پانی دیں۔",
      "مونسون پتی گیلے پن کے چوٹی سے پہلے فنگائسائڈ۔",
    ]
  ),
  D(
    "Cotton",
    "root_rot_cotton",
    "Root Rot",
    "جڑ سڑن",
    [
      "Sudden wilting; black mushy roots.",
      "Patches after waterlogging or herbicide stress.",
      "Seedling damping-off in cold wet sowing.",
    ],
    [
      "اچانک مرجھانا؛ سیاہ گلی جڑیں۔",
      "واٹر لاگنگ یا ہربائسائڈ تنائو کے بعد پیچ۔",
      "ٹھنڈے گیلے بوائی میں بیجوں کا ڈیمپنگ آف۔",
    ],
    "Rhizoctonia, Pythium, Fusarium complexes.",
    "Rhizoctonia, Pythium, Fusarium کمپلیکسز۔",
    "Patchy 10–40%.",
    "پیچی 10–40%۔",
    [
      {
        productName: "Metalaxyl + Captan seed treatment",
        activeIngredient: "Metalaxyl-M + Captan",
        dosage: "Per label / kg seed",
        priceRange: "PKR 1,200–2,000 / kg pack",
        timing: "Sowing.",
        applicationMethod: "Slurry.",
      },
    ],
    "Trichoderma seed + soil application; raised beds for drainage.",
    "Trichoderma بیج + مٹی ایپلیکیشن؛ نکاسی کے لیے اٹھائے گئے بیڈز۔",
    [
      "Laser level fields; avoid waterlogging.",
      "Warm soil sowing depth.",
      "Quality seed treatment.",
      "Correct micronutrients especially Zn.",
    ],
    [
      "لیزر لیول کھیت؛ واٹر لاگنگ سے بچیں۔",
      "گرم مٹی بوائی گہرائی۔",
      "کوالٹی بیج ٹریٹمنٹ۔",
      "خاص طور پر Zn مائیکرو نیوٹرینٹس درست کریں۔",
    ]
  ),
  D(
    "Cotton",
    "boll_rot",
    "Boll Rot (All types)",
    "بول سڑن",
    [
      "Water-soaked bolls turning dark; foul smell.",
      "Mix of bacteria / fungi after insect wounds or wet canopy.",
      "Lint discolouration.",
    ],
    [
      "پانی بھرا بولز سیاہ ہوتے ہیں؛ بدبو۔",
      "کیڑے کے زخموں یا گیلے کیپنی کے بعد بیکٹریا / فنگائ کے مکس۔",
      "لنٹ رنگ بدلنا۔",
    ],
    "Rhizopus, Aspergillus, Fusarium, Erwinia complexes.",
    "Rhizopus, Aspergillus, Fusarium, Erwinia کمپلیکسز۔",
    "15–40% late season if rains at open boll.",
    "اگر کھلے بول پر بارشیں تو دیر سیزن میں 15–40%۔",
    [
      {
        productName: "Mancozeb + Copper oxychloride tank-mix",
        activeIngredient: "Mancozeb + Copper",
        dosage: "2 kg + 1.25 kg / acre (label check)",
        priceRange: "PKR 3,000–4,500",
        timing: "Pre-monsoon on closed bolls if wet forecast.",
        applicationMethod: spray400,
      },
      {
        productName: "Carbendazim 50% WP",
        activeIngredient: "Carbendazim",
        dosage: "400 g / acre",
        priceRange: "PKR 900–1,500 / kg",
        timing: "Where fungal rot dominates.",
        applicationMethod: spray400,
      },
    ],
    "Open canopy via proper spacing; neem + copper weak protectant.",
    "مناسب فاصلے کے ذریعے کھلا کیپنی؛ نیم + کاپر کمزور پروٹیکٹنٹ۔",
    [
      "Control bollworm entry holes (major infection court).",
      "Potash balance to strengthen boll rind.",
      "Pick soon after opening.",
      "Avoid excessive late nitrogen.",
      "Drainage of low spots.",
    ],
    [
      "بولورم انٹری ہولز کنٹرول کریں (بڑی انفیکشن کورٹ)۔",
      "بول رنڈ کو مضبوط کرنے کے لیے پوٹاش بیلنس۔",
      "کھلنے کے فوراً اٹھائیں۔",
      "زیادہ دیر نائٹروجن سے بچیں۔",
      "کم سپاٹس کی نکاسی۔",
    ]
  ),
  D(
    "Cotton",
    "anthracnose",
    "Anthracnose",
    "اینثراکنوز",
    [
      "Sunken dark lesions on stems / bolls; salmon spore masses wet.",
      "Gumming on petioles; twig dieback in nurseries.",
      "Rainy humid periods favour.",
    ],
    [
      "تنوں / بولز پر ڈوبے سیاہ لیزنز؛ گیلے سلمن سپور ماسز۔",
      "پیٹایولز پر گمنگ؛ نرسریز میں ٹوگ ڈائی بیک۔",
      "بارشی نمدار ادوار پسند کرتے ہیں۔",
    ],
    "Colletotrichum gossypii.",
    "Colletotrichum gossypii۔",
    "10–25% on susceptible lines in wet years.",
    "گیلے سالوں میں حساس لائنز پر 10–25%۔",
    [
      {
        productName: "Azoxystrobin 250 SC + Mancozeb",
        activeIngredient: "Azoxystrobin + Mancozeb",
        dosage: "400 ml + 2 kg / acre",
        priceRange: "PKR 4,500–7,000",
        timing: "Early lesion appearance.",
        applicationMethod: spray600,
      },
    ],
    "Lime sulphur winter wash not for standing cotton—use copper early protectant organic.",
    "لائم سلفر ونٹر واش کھڑی کپاس کے لیے نہیں—کاپر ابتدائی پروٹیکٹنٹ عضو استعمال کریں۔",
    [
      "Use disease-free delinted seed.",
      "Seed treatment thiram + carboxin.",
      "Avoid dense nursery humidity.",
      "Crop rotation where nursery systemic.",
    ],
    [
      "بیماری سے پاک ڈیلنٹڈ بیج استعمال کریں۔",
      "بیج ٹریٹمنٹ تھرام + کاربوکسن۔",
      "گھنی نرسری نمی سے بچیں۔",
      "جہاں نرسری سسٹیمک ہو وہاں فصل روٹیشن۔",
    ]
  ),
  D(
    "Cotton",
    "grey_mildew",
    "Grey Mildew",
    "سرمئی پھپھوندی",
    [
      "Grey velvet growth on lower leaf surfaces.",
      "Yellow blotches on upper surface opposite.",
      "Defoliation exposes bolls.",
    ],
    [
      "نیچے پتی کی سطحوں پر سرمئی ولیٹ نشوونما۔",
      "اوپر کی سطح پر مخالف پیلے دھبے۔",
      "ڈیفولیشن بولز کو نمائش کرتی ہے۔",
    ],
    "Ramularia areola.",
    "Ramularia areola۔",
    "10–30% in humid dense canopies.",
    "نمدار گھنے کیپنیز میں 10–30%۔",
    [
      {
        productName: "Hexaconazole 5% SC",
        activeIngredient: "Hexaconazole",
        dosage: "300 ml / acre",
        priceRange: "PKR 2,200–3,500 / L",
        timing: "First detection mid-season.",
        applicationMethod: spray600,
      },
      {
        productName: "Tebuconazole 250 EW",
        activeIngredient: "Tebuconazole",
        dosage: "300 ml / acre",
        priceRange: "PKR 2,400–3,600 / L",
        timing: "Repeat 12–15 days if humidity persists.",
        applicationMethod: spray600,
      },
    ],
    "Potassium bicarbonate 1% + horticultural oil (test phyto); reduce humidity.",
    "پوٹاشیم بائی کاربونیٹ 1% + ہارٹیکلچرل آئل (ٹیسٹ فائٹو)؛ نمی کم کریں۔",
    [
      "Lower plant density; skip late N.",
      "Destroy crop residues.",
      "Irrigate soil line.",
      "Open canopy with growth regulator only if extension advises.",
    ],
    [
      "پودے کی کثافت کم کریں؛ دیر N چھوڑ دیں۔",
      "فصل کے باقیات تباہ کریں۔",
      "مٹی لائن پانی دیں۔",
      "ایکسٹینشن کی مشاورت پر صرف گروتھ ریگیولٹر کے ساتھ کھلا کیپنی۔",
    ]
  ),
  D(
    "Cotton",
    "cercospora_leaf_spot",
    "Cercospora Leaf Spot",
    "سرکوسپورا پتی دھبے",
    [
      "Angular grey-brown spots with purple border.",
      "Shot-hole appearance after centre drops.",
      "Lower canopy first.",
    ],
    [
      "پربل بارڈر کے ساتھ زاویہ دار سرمئی براؤن دھبے۔",
      "سنٹر گرنے کے بعد شاٹ ہول کی ظاہری شکل۔",
      "نیچے کیپنی پہلے۔",
    ],
    "Cercospora spp. on cotton.",
    "کپاس پر Cercospora spp.۔",
    "5–15% indirect via early defoliation.",
    "ابتدائی ڈیفولیشن کے ذریعے 5–15% بالواسطہ۔",
    [
      {
        productName: "Azoxystrobin + Difenoconazole (Amistar Top)",
        activeIngredient: "Azoxystrobin + Difenoconazole",
        dosage: "320 ml / acre",
        priceRange: "PKR 4,500–6,500 / L",
        timing: "Mid-season upward movement.",
        applicationMethod: spray600,
      },
    ],
    "Compost teas; potassium nutrition.",
    "کمپوسٹ ٹیز؛ پوٹاشیم نیوٹریشن۔",
    [
      "Residue management.",
      "Avoid sprinkler wetting.",
      "Rotate chemistry with chlorothalonil protectant.",
    ],
    [
      "باقیات کا انتظام۔",
      "اسپرنکلر گیلے پن سے بچیں۔",
      "کلوروتھالونیل پروٹیکٹنٹ کے ساتھ کیمسٹری گھمائیں۔",
    ]
  ),
  D(
    "Cotton",
    "parawilt",
    "Parawilt",
    "پارا مرجھائ",
    [
      "Sudden wilting without clear vascular discoloration.",
      "Linked to nematode + fungus + nutrition stress complex.",
      "Patches in sandy pockets.",
    ],
    [
      "واضح ویسکولر رنگ بدلنے کے بغیر اچانک مرجھانا۔",
      "نیومیٹوڈ + فنگس + نیوٹریشن تنائو کمپلیکس سے جڑا۔",
      "رینڈی جیبوں میں پیچ۔",
    ],
    "Complex: Fusarium + Meloidogyne incognita + potassium shortage.",
    "کمپلیکس: Fusarium + Meloidogyne incognita + پوٹاشیم کمی۔",
    "Highly variable patch losses.",
    "انتہائی متغیر پیچ نقصانات۔",
    [
      {
        productName: "Oxamyl / Fenamiphos nematicides where legally available — follow label strictly",
        activeIngredient: "Oxamyl (example)",
        dosage: "Per label only",
        priceRange: "PKR high — restricted",
        timing: "Pre-plant or early season per extension.",
        applicationMethod: "Soil incorporation / drip chemigation.",
      },
      {
        productName: "Abamectin 1.8 EC (nematicidal use per label)",
        activeIngredient: "Abamectin",
        dosage: "1.0–1.2 L / acre",
        priceRange: "PKR 4,000–7,000 / L",
        timing: "Early root zone applications.",
        applicationMethod: "Drench / drip.",
      },
    ],
    "Organic matter + neem cake 1 t/acre + Trichoderma; sun hemp green manure.",
    "عضو مادہ + نیم کیک 1 t/acre + Trichoderma؛ سن ہیمپ گرین مینور۔",
    [
      "Soil test K & Zn; correct deficiencies.",
      "Summer deep plough + solar heating.",
      "Avoid cotton–cotton on sick fields.",
      "Use tolerant hybrids.",
      "Nematicidal seed treatment where available.",
    ],
    [
      "مٹی ٹیسٹ K & Zn؛ کمیاں درست کریں۔",
      "گرمی گہرا جوتنا + سولر ہیٹنگ۔",
      "بیمار کھیتوں پر کپاس–کپاس سے بچیں۔",
      "برداشت کرنے والی ہائبرڈز استعمال کریں۔",
      "جہاں دستیاب ہو وہاں نیومیٹائڈل بیج ٹریٹمنٹ۔",
    ]
  ),
  D(
    "Cotton",
    "cotton_aphids",
    "Cotton Aphids",
    "کپاس ماہی تیلے",
    [
      "Curled leaves with sticky honeydew under colonies.",
      "Sooty mould on open bolls staining lint.",
      "Ants farming aphids along stems.",
    ],
    "Aphis gossypii.",
    "Sooty lint discount + sticky picking; virus secondary in some areas.",
    [
      {
        productName: "Pymetrozine 50% WG (Chess)",
        activeIngredient: "Pymetrozine",
        dosage: "120–160 g / acre",
        priceRange: "PKR 4,000–6,500 / 160 g",
        timing: "When honeydew / curling crosses threshold.",
        applicationMethod: spray600,
      },
      {
        productName: "Acetamiprid 20 SP",
        activeIngredient: "Acetamiprid",
        dosage: "80–100 g / acre",
        priceRange: "PKR 1,200–2,000 / 100 g",
        timing: "Rotate with pymetrozine / flonicamid.",
        applicationMethod: spray600,
      },
    ],
    "Soft soap 2% + neem; ladybird release not field-scale—encourage by reducing broad sprays.",
    [
      "Avoid sequential neonics if resistance suspected.",
      "Hit undersides; high water volume.",
      "Preserve predators (Chrysopa, coccinellids).",
      "Irrigate dust down.",
      "Legal PHI before picking.",
    ]
  ),
];

/** ——— Rice (20) ——— */
const rice: Disease[] = [
  D(
    "Rice",
    "rice_blast",
    "Rice Blast",
    "چاول بلاسٹ",
    [
      "Spindle-shaped brown lesions with grey centres on leaves.",
      "Neck rot cuts off grain filling if neck infected.",
      "Lesions on collar and panicle branches.",
    ],
    [], // symptomsUrdu
    "Magnaporthe oryzae (Pyricularia oryzae).",
    "", // causalOrganismUrdu
    "30–70% in susceptible varieties under blast weather.",
    "", // yieldLossUrdu
    [
      {
        productName: "Nativo 75 WG",
        activeIngredient: "Tebuconazole + Trifloxystrobin",
        dosage: "200 g / acre",
        priceRange: "PKR 1,800–2,800 / 200 g",
        timing: "Tillering + boot / heading critical sprays.",
        applicationMethod: spray600,
      },
      {
        productName: "Tricyclazole 75% WP (e.g. Beam 75 WP)",
        activeIngredient: "Tricyclazole",
        dosage: "400–600 g / acre",
        priceRange: "PKR 2,200–3,500 / kg",
        timing: "Heading for neck blast protection.",
        applicationMethod: spray600,
      },
    ],
    "Silicon slag foliar + basal calcium silicate where available; compost to improve soil health.",
    "", // organicRemedyUrdu
    [
      "Use blast-resistant varieties for ecology type.",
      "Avoid excess nitrogen split wisely.",
      "Maintain shallow flood then mid-season aeration per AWD protocol.",
      "Clean seed; hot water seed treatment where certified.",
      "Destroy volunteer rice and ratoons.",
      "Time fungicide at boot / 80% panicle emergence.",
    ],
    [] // preventionTipsUrdu
  ),
  D(
    "Rice",
    "blb",
    "Bacterial Leaf Blight (BLB)",
    "بیکٹریائی پتی جھلسن",
    [
      "Water-soaked stripes from tip down leaf margins.",
      "Milky bacterial ooze in morning; yellow later.",
      "Kresek phase can kill seedlings.",
    ],
    [], // symptomsUrdu
    "Xanthomonas oryzae pv. oryzae.",
    "", // causalOrganismUrdu
    "20–50% in susceptible varieties + storms.",
    "", // yieldLossUrdu
    [
      {
        productName: "Copper oxychloride 50% WP",
        activeIngredient: "Copper",
        dosage: "2.5 kg / acre",
        priceRange: "PKR 1,800–2,800 / kg",
        timing: "At first symptoms before spread weather.",
        applicationMethod: spray600,
      },
      {
        productName: "Plantomycin / Agrimycin (Streptomycin + Tetracycline) where registered",
        activeIngredient: "Streptomycin + Tetracycline",
        dosage: "Per label 200–300 ppm spray",
        priceRange: "PKR 2,500–4,000",
        timing: "Early epidemic only; follow legality.",
        applicationMethod: spray600,
      },
    ],
    "Stop topdress urea during active lesions; copper weekly organic systems.",
    "", // organicRemedyUrdu
    [
      "Use resistant varieties (Xa genes).",
      "Avoid clipping roots at transplant.",
      "Drain fields briefly after storms if possible.",
      "Copper schedule before monsoon.",
      "Balanced K fertilisation.",
    ],
    [] // preventionTipsUrdu
  ),
  D(
    "Rice",
    "brown_spot",
    "Brown Spot",
    "بھورے دھبے",
    [
      "Small circular brown spots with yellow halo on leaves.",
      "Also on glumes → dark discoloured grains.",
      "Common in K-deficient / poor soils.",
    ],
    [], // symptomsUrdu
    "Cochliobolus miyabeanus (Bipolaris oryzae).",
    "", // causalOrganismUrdu
    "10–30% grain quality loss.",
    "", // yieldLossUrdu
    [
      {
        productName: "Propiconazole 25 EC",
        activeIngredient: "Propiconazole",
        dosage: "300 ml / acre",
        priceRange: "PKR 2,800–4,200 / L",
        timing: "Maximum tillering to boot.",
        applicationMethod: spray600,
      },
      {
        productName: "Carbendazim 50% WP",
        activeIngredient: "Carbendazim",
        dosage: "400 g / acre",
        priceRange: "PKR 900–1,500 / kg",
        timing: "Heading if leaf spots climb to flag.",
        applicationMethod: spray600,
      },
    ],
    "Silicate fertilisers; compost; correct K deficiency with SOP.",
    "", // organicRemedyUrdu
    [
      "Soil test and apply potash.",
      "Use disease-free seed.",
      "Destroy volunteer rice.",
      "Avoid continuous rice without organic inputs.",
    ],
    [] // preventionTipsUrdu
  ),
  D(
    "Rice",
    "sheath_blight",
    "Sheath Blight",
    "غلاف سڑن",
    [
      "Oval green-grey lesions on leaf sheaths near water line.",
      "Mycelial 'web' between tillers.",
      "Lodging late season.",
    ],
    [], // symptomsUrdu
    "Rhizoctonia solani AG1-IA.",
    "", // causalOrganismUrdu
    "10–25% average in dense transplanted rice.",
    "", // yieldLossUrdu
    [
      {
        productName: "Validamycin 3% L (e.g. Valimycin)",
        activeIngredient: "Validamycin",
        dosage: "2.0 L / acre",
        priceRange: "PKR 1,800–2,800 / L",
        timing: "Panicle initiation to boot.",
        applicationMethod: spray600,
      },
      {
        productName: "Hexaconazole 5% SC",
        activeIngredient: "Hexaconazole",
        dosage: "300 ml / acre",
        priceRange: "PKR 2,200–3,500 / L",
        timing: "Alternate with validamycin programme.",
        applicationMethod: spray600,
      },
    ],
    "Trichoderma asperellum granules in nursery; wider spacing + lower N organic demos.",
    "", // organicRemedyUrdu
    [
      "Reduce seedling density per hill.",
      "Split nitrogen; avoid late lush growth.",
      "Silicon nutrition where available.",
      "AWD water management to lower humidity at base.",
      "Fungicide at PI stage scouting-based.",
    ],
    [] // preventionTipsUrdu
  ),
  D(
    "Rice",
    "tungro_virus",
    "Tungro Virus",
    "ٹنگرو وائرس",
    [
      "Yellow-orange discolouration from tip downward.",
      "Stunted plants with reduced tillering.",
      "Green leafhopper vector (Nephotettix spp.).",
    ],
    [], // symptomsUrdu
    "Rice tungro bacilliform + spherical virus complex.",
    "", // causalOrganismUrdu
    "Up to 70% if early infection epidemic.",
    "", // yieldLossUrdu
    [
      {
        productName: "Imidacloprid 200 SL",
        activeIngredient: "Imidacloprid",
        dosage: "150 ml / acre",
        priceRange: "PKR 1,500–2,500 / L",
        timing: "Vector flare 15–40 DAT.",
        applicationMethod: spray600,
      },
      {
        productName: "Buprofezin 25 SC (IGR)",
        activeIngredient: "Buprofezin",
        dosage: "400 ml / acre",
        priceRange: "PKR 2,500–4,000 / L",
        timing: "Include in hopper management rotation.",
        applicationMethod: spray600,
      },
    ],
    "Rogue infected hills early; reflective tapes limited; focus vector timing.",
    "", // organicRemedyUrdu
    [
      "Resistant varieties where released.",
      "Synchronised planting over large area.",
      "Avoid late staggered planting beside diseased fields.",
      "Green leafhopper monitoring with sweep net.",
      "Destroy volunteer rice and ratoons.",
    ],
    [] // preventionTipsUrdu
  ),
  D(
    "Rice",
    "rice_hispa",
    "Rice Hispa",
    "چاول ہسپا",
    [
      "White parallel feeding scars (mines) on leaves.",
      "Grubs fold leaf tips; adults scrape epidermis.",
      "Severe whitening of whole fields.",
    ],
    "Dicladispa armigera.",
    "20–40% foliage loss if uncontrolled at vegetative stage.",
    [
      {
        productName: "Acephate 75% SP",
        activeIngredient: "Acephate",
        dosage: "800 g–1 kg / acre",
        priceRange: "PKR 1,200–2,000 / kg",
        timing: "Adult / grub threshold.",
        applicationMethod: spray600,
      },
      {
        productName: "Chlorpyriphos 20 EC (where permitted)",
        activeIngredient: "Chlorpyriphos",
        dosage: "400 ml / acre",
        priceRange: "PKR 1,500–2,500 / L",
        timing: "Evening spray for grub flush.",
        applicationMethod: spray600,
      },
    ],
    "Neem 5%; manual removal of folded tips in small plots.",
    [
      "Avoid excess N producing succulent leaves.",
      "Drain field briefly to reduce favourable humidity (extension caution).",
      "Conserve hymenopteran parasitoids by spray restraint.",
    ]
  ),
  D(
    "Rice",
    "stem_borer",
    "Stem Borer (Yellow / Striped)",
    "تنا چھیدنے والی سنڈی",
    [
      "Dead heart in vegetative stage; white head at heading.",
      "Frass at tillers; larvae inside stem.",
      "Yellow (Scirpophaga) / striped (Chilo) species mix by region.",
    ],
    [], // symptomsUrdu
    "Scirpophaga incertulas, Chilo suppressalis, etc.",
    "", // causalOrganismUrdu
    "10–30% if dead hearts / white heads widespread.",
    "", // yieldLossUrdu
    [
      {
        productName: "Ferterra / Chlorantraniliprole 18.5 SC",
        activeIngredient: "Chlorantraniliprole",
        dosage: "150 ml / acre",
        priceRange: "PKR 7,000–10,000 / 150 ml",
        timing: "30–40 DAT + 55–60 DAT windows per IPM calendar.",
        applicationMethod: spray600,
      },
      {
        productName: "Cartap hydrochloride 4G granules",
        activeIngredient: "Cartap",
        dosage: "8–10 kg / acre",
        priceRange: "PKR 2,500–4,000 / 8 kg",
        timing: "Root zone application at tillering / PI.",
        applicationMethod: "Field standing water broadcast.",
      },
    ],
    "Trichogramma spp. releases at egg peak; light traps for adult monitoring only.",
    "", // organicRemedyUrdu
    [
      "Synchronised planting; avoid staggered nurseries.",
      "Destroy stubbles after harvest.",
      "Correct spray timing to egg / neonate—not big larvae.",
      "AWD may alter borer ecology—follow local IPM.",
    ],
    [] // preventionTipsUrdu
  ),
  D(
    "Rice",
    "leaf_folder",
    "Leaf Folder",
    "پتی موڑنے والی سنڈی",
    [
      "Larvae fold leaf longitudinally with silk.",
      "Scraping damage reduces photosynthetic area.",
      "Peaks in high N lush fields.",
    ],
    [], // symptomsUrdu
    "Cnaphalocrocis medinalis.",
    "", // causalOrganismUrdu
    "5–15% if heavy folding before boot.",
    "", // yieldLossUrdu
    [
      {
        productName: "Emamectin benzoate 5 SG",
        activeIngredient: "Emamectin benzoate",
        dosage: "80 g / acre",
        priceRange: "PKR 3,500–5,500 / 100 g",
        timing: "1–2 larvae / hill threshold.",
        applicationMethod: spray600,
      },
      {
        productName: "Chlorantraniliprole 18.5 SC",
        activeIngredient: "Chlorantraniliprole",
        dosage: "150 ml / acre",
        priceRange: "PKR 7,000–10,000 / 150 ml",
        timing: "Alternate window with emamectin.",
        applicationMethod: spray600,
      },
    ],
    "Bt sprays (local formulations) where quality assured; clip heavily folded leaves demo only.",
    "", // organicRemedyUrdu
    [
      "Avoid excess nitrogen.",
      "Maintain 5 cm water at larval peak per extension.",
      "Conserve spiders by reducing pyrethroid abuse.",
    ],
    [] // preventionTipsUrdu
  ),
  D(
    "Rice",
    "gall_midge",
    "Gall Midge",
    "گال مڈج",
    [
      "Silver shoot / onion leaf instead of normal tiller.",
      "Orange maggot inside elongated shoot.",
      "Loss of productive tillers.",
    ],
    [], // symptomsUrdu
    "Orseolia oryzae.",
    "", // causalOrganismUrdu
    "20–60% in endemic areas if synchronous planting broken.",
    "", // yieldLossUrdu
    [
      {
        productName: "Lambda-cyhalothrin 2.5 EC",
        activeIngredient: "Lambda-cyhalothrin",
        dosage: "200 ml / acre",
        priceRange: "PKR 1,200–2,000 / L",
        timing: "Adult emergence peak (light trap guided).",
        applicationMethod: spray600,
      },
      {
        productName: "Thiamethoxam 25 WG",
        activeIngredient: "Thiamethoxam",
        dosage: "100 g / acre",
        priceRange: "PKR 2,200–3,500 / 100 g",
        timing: "Evening sprays on adult flight.",
        applicationMethod: spray600,
      },
    ],
    "Synchronise planting with area programme; rogue silver shoots early.",
    "", // organicRemedyUrdu
    [
      "Resistant varieties (Gm genes).",
      "Avoid late isolated planting.",
      "Light traps for monitoring—not sole control.",
      "Field sanitation stubbles.",
    ],
    [] // preventionTipsUrdu
  ),
  D(
    "Rice",
    "rice_hopper",
    "Rice Hopper (Brown / White-backed)",
    "چاول ہاپر",
    [
      "Hopper burn circular patches ('hopper burn').",
      "Yellow / white adults at base of clumps.",
      "Honeydew + sooty mould at base.",
    ],
    [], // symptomsUrdu
    "Nilaparvata lugens, Sogatella furcifera.",
    "", // causalOrganismUrdu
    "Major yield loss when hopper burn patches merge.",
    "", // yieldLossUrdu
    [
      {
        productName: "Pymetrozine 50 WG",
        activeIngredient: "Pymetrozine",
        dosage: "120–160 g / acre",
        priceRange: "PKR 4,000–6,500 / 160 g",
        timing: "Threshold 30 hoppers / sweep or hopper burn start.",
        applicationMethod: spray600,
      },
      {
        productName: "Buprofezin 25 SC",
        activeIngredient: "Buprofezin",
        dosage: "400 ml / acre",
        priceRange: "PKR 2,500–4,000 / L",
        timing: "Egg / nymph peak rotation.",
        applicationMethod: spray600,
      },
    ],
    "Flood depth manipulation per IPM; duck grazing traditional systems.",
    "", // organicRemedyUrdu
    [
      "Avoid imidacloprid-only season-long resistance.",
      "Border spraying only when migration waves detected.",
      "AWD can suppress BPH in some studies—follow local advice.",
      "Conserve mirid predators.",
    ],
    [] // preventionTipsUrdu
  ),
  D(
    "Rice",
    "rice_thrips",
    "Rice Thrips",
    "چاول تھرپس",
    [
      "Rolling and browning of leaves especially direct-seeded rice.",
      "Silvery scars; stunted early growth.",
      "Dry weather favours.",
    ],
    [], // symptomsUrdu
    "Stenchaetothrips biformis.",
    "", // causalOrganismUrdu
    "Stand reduction in dryDSR establishment.",
    "", // yieldLossUrdu
    [
      {
        productName: "Imidacloprid 600 FS on seed",
        activeIngredient: "Imidacloprid",
        dosage: "Per label ml / kg seed",
        priceRange: "PKR 2,000–3,500 / bottle",
        timing: "Seed treatment pre-DSR.",
        applicationMethod: "Commercial coating.",
      },
      {
        productName: "Fipronil 5 SC (where registered on rice)",
        activeIngredient: "Fipronil",
        dosage: "Per label",
        priceRange: "PKR 3,000–5,000 / L",
        timing: "Early seedling stage only if permitted.",
        applicationMethod: spray600,
      },
    ],
    "Maintain thin water film at emergence; neem evening sprays.",
    "", // organicRemedyUrdu
    [
      "Stale seedbed technique for DSR.",
      "Light irrigation to settle dust.",
      "Avoid late herbicide stress compounding injury.",
    ],
    [] // preventionTipsUrdu
  ),
  D(
    "Rice",
    "root_knot_nematode",
    "Root Knot Nematode",
    "جڑ گانٹھ نیماٹوڈ",
    [
      "Galls on roots; stunting and yellowing patches.",
      "Wilting midday despite wet soil.",
      "Worse sandy fields after susceptible vegetables.",
    ],
    [], // symptomsUrdu
    "Meloidogyne graminicola.",
    "", // causalOrganismUrdu
    "20–40% in infested patches.",
    "", // yieldLossUrdu
    [
      {
        productName: "Abamectin 1.8 EC",
        activeIngredient: "Abamectin",
        dosage: "1.0–1.2 L / acre",
        priceRange: "PKR 4,000–7,000 / L",
        timing: "Nursery or early transplant root zone.",
        applicationMethod: "Nursery drench / transplant water.",
      },
      {
        productName: "Carbofuran 3G (where legally used — highly toxic handle safely)",
        activeIngredient: "Carbofuran",
        dosage: "Per label kg / acre",
        priceRange: "PKR 3,000–5,000 / 8 kg",
        timing: "Nursery or field per strict regulation.",
        applicationMethod: "Incorporate shallow.",
      },
    ],
    "Neem cake 1 t/acre + Paecilomyces / Purpureocillium biocontrol agents per label.",
    "", // organicRemedyUrdu
    [
      "Summer deep plough + flood fallow.",
      "Rotate with non-host crops.",
      "Clean machinery between fields.",
      "Resistant varieties if available.",
    ],
    [] // preventionTipsUrdu
  ),
  D(
    "Rice",
    "false_smut",
    "False Smut",
    "جھوٹی دودھی",
    [
      "Orange / velvety spore balls replace individual grains.",
      "Toxin concerns for feed; cosmetic milled rice issue.",
      "Humid heading + high N.",
    ],
    [], // symptomsUrdu
    "Ustilaginoidea virens.",
    "", // causalOrganismUrdu
    "5–15% quality loss; higher in hybrid rice.",
    "", // yieldLossUrdu
    [
      {
        productName: "Hexaconazole 5% SC",
        activeIngredient: "Hexaconazole",
        dosage: "300 ml / acre",
        priceRange: "PKR 2,200–3,500 / L",
        timing: "Boot to heading forecast window.",
        applicationMethod: spray600,
      },
      {
        productName: "Propiconazole 25 EC",
        activeIngredient: "Propiconazole",
        dosage: "300 ml / acre",
        priceRange: "PKR 2,800–4,200 / L",
        timing: "Alternate spray if second application allowed.",
        applicationMethod: spray600,
      },
    ],
    "Reduce heading-stage nitrogen; silica nutrition.",
    "", // organicRemedyUrdu
    [
      "Avoid late topdress urea.",
      "Resistant hybrids where marketed.",
      "Fungicide at 10% heading if risk high.",
      "Drainage to shorten leaf wetness.",
    ],
    [] // preventionTipsUrdu
  ),
  D(
    "Rice",
    "sheath_rot",
    "Sheath Rot",
    "غلاف سڑن (فنجائی)",
    [
      "Oblique discoloured lesions on uppermost leaf sheath enclosing panicle.",
      "Incomplete panicle exsertion; rotten young grains.",
      "Foul smell in humid hybrid rice.",
    ],
    [], // symptomsUrdu
    "Sarocladium oryzae.",
    "", // causalOrganismUrdu
    "10–40% unfilled grains in susceptible hybrids.",
    "", // yieldLossUrdu
    [
      {
        productName: "Carbendazim 50% WP + Mancozeb",
        activeIngredient: "Carbendazim + Mancozeb",
        dosage: "400 g + 2 kg / acre",
        priceRange: "PKR 3,000–4,500",
        timing: "Booting to early heading.",
        applicationMethod: spray600,
      },
      {
        productName: "Azoxystrobin + Difenoconazole",
        activeIngredient: "Strobilurin + triazole",
        dosage: "320 ml / acre",
        priceRange: "PKR 4,500–6,500 / L",
        timing: "If strob allowed at heading per label.",
        applicationMethod: spray600,
      },
    ],
    "Compost + silica; reduce density organic trials.",
    "", // organicRemedyUrdu
    [
      "Avoid excess N + dense hills.",
      "Fungicide at flag leaf / boot per scouting.",
      "Drain field briefly after storms if safe.",
      "Use clean seed.",
    ],
    [] // preventionTipsUrdu
  ),
  D(
    "Rice",
    "bakanae",
    "Bakanae Disease",
    "بکانے / لمبا بونا",
    [
      "Abnormally tall lanky plants among normal hills.",
      "Pale yellow; later may die or lodge.",
      "Infected seed-borne Gibberella fujikuroi.",
    ],
    [], // symptomsUrdu
    "Fusarium fujikuroi (Gibberella fujikuroi).",
    "", // causalOrganismUrdu
    "5–20% hills infected from bad seed lot.",
    "", // yieldLossUrdu
    [
      {
        productName: "Carboxin + Thiram seed treatment (Vitavax type)",
        activeIngredient: "Carboxin + Thiram",
        dosage: "2–3 g / kg seed",
        priceRange: "PKR 1,200–2,000 / kg",
        timing: "Mandatory before sowing / nursery.",
        applicationMethod: "Slurry.",
      },
    ],
    "Hot water seed treatment per national protocol for organic seed.",
    "", // organicRemedyUrdu
    [
      "Buy certified treated seed.",
      "Rogue bakanae plants before spore shower.",
      "Avoid farm-saved seed from infected fields.",
      "Deep plough stubbles.",
    ],
    [] // preventionTipsUrdu
  ),
  D(
    "Rice",
    "dirty_panicle",
    "Dirty Panicle",
    "گندا پانچ",
    [
      "Dark sooty growth on glumes at maturity.",
      "Multiple weak fungi on honeydew / pollen substrate.",
      "Grade downgrade at mill.",
    ],
    "Alternaria, Curvularia, Epicoccum complexes on exudates.",
    "Quality discount; yield minor direct loss.",
    [
      {
        productName: "Propiconazole + Mancozeb at late milk if allowed",
        activeIngredient: "Propiconazole + Mancozeb",
        dosage: "300 ml + 2 kg / acre",
        priceRange: "PKR 4,000–6,000",
        timing: "Heading to milk if wet forecast.",
        applicationMethod: spray600,
      },
    ],
    "Reduce hopper / aphid honeydew vectors; silica nutrition.",
    [
      "Control honeydew-producing pests earlier.",
      "Avoid excessive late N.",
      "Drainage + air movement.",
      "Respect PHI before harvest spray.",
    ]
  ),
  D(
    "Rice",
    "grain_discoloration",
    "Grain Discoloration",
    "اناج رنگ بدلنا",
    [
      "Various colours on hulls (brown, black, orange).",
      "Multiple pathogens + nutrient stress mix.",
      "Milling quality suffers.",
    ],
    "Complex fungi + bacteria on senescing tissues.",
    "10–25% quality loss in humid ripening.",
    [
      {
        productName: "Tebuconazole + Copper oxychloride (per label)",
        activeIngredient: "Tebuconazole + Copper",
        dosage: "300 ml + 1.25 kg / acre",
        priceRange: "PKR 3,500–5,000",
        timing: "Late milk if extension advises.",
        applicationMethod: spray600,
      },
    ],
    "Balanced harvest moisture; windrowing not common—focus nutrition.",
    [
      "Silicon + K nutrition.",
      "Manage sheath diseases earlier in season.",
      "Harvest at correct MC.",
      "Clean combine.",
    ]
  ),
  D(
    "Rice",
    "udbatta",
    "Udbatta Disease",
    "ادبٹا / بانجھ پھول",
    [
      "Velvety black fungal growth replacing florets in panicle.",
      "Partially exserted panicle; sterile grains.",
      "Humid coastal / eastern belts.",
    ],
    "Ephelis oryzae (Udbatta claviceps).",
    "High localised loss on susceptible landraces.",
    [
      {
        productName: "Copper oxychloride + Mancozeb",
        activeIngredient: "Copper + Mancozeb",
        dosage: "1.25 kg + 2 kg / acre",
        priceRange: "PKR 3,000–4,500",
        timing: "Boot to heading protectant.",
        applicationMethod: spray600,
      },
    ],
    "Resistant varieties primary; remove infected panicles early burn.",
    [
      "Use tolerant cultivars.",
      "Seed treatment with recommended fungicides.",
      "Avoid saving seed from infected plots.",
      "Deep plough stubbles.",
    ]
  ),
  D(
    "Rice",
    "neck_blast",
    "Rice Blast Neck Rot",
    "گردن بلاسٹ",
    [
      "Brown lesion girdles neck below panicle.",
      "Panicle breaks / hangs; chaffy grains.",
      "Most yield-critical blast form.",
    ],
    "Magnaporthe oryzae (neck blast stage).",
    "40–80% loss on individual hills if neck cut.",
    [
      {
        productName: "Tricyclazole 75% WP",
        activeIngredient: "Tricyclazole",
        dosage: "600 g / acre",
        priceRange: "PKR 2,200–3,500 / kg",
        timing: "Full panicle emergence — 5-day critical window.",
        applicationMethod: spray600,
      },
      {
        productName: "Isoprothiolane 40 EC where registered for neck blast",
        activeIngredient: "Isoprothiolane",
        dosage: "Per label 400 ml / acre",
        priceRange: "PKR 3,000–5,000 / L",
        timing: "Same heading window alternate chemistry.",
        applicationMethod: spray600,
      },
    ],
    "Silicon basal; avoid excess N at heading organic balance.",
    [
      "Monitor leaf blast early as warning.",
      "Never miss heading spray in blast-prone weather.",
      "Use resistant varieties.",
      "Field drainage to reduce dew period.",
    ]
  ),
  D(
    "Rice",
    "stem_rot",
    "Stem Rot",
    "تنا سڑن",
    [
      "Blackened decayed sheath at water line; lodging.",
      "Numerous sclerotia float after drain.",
      "Foul smell in dense crop.",
    ],
    [], // symptomsUrdu
    "Sclerotium oryzae (Magnaporthe salvinii).",
    "", // causalOrganismUrdu
    "10–30% in high N dense fields with stagnant water.",
    "", // yieldLossUrdu
    [
      {
        productName: "Carbendazim 50% WP",
        activeIngredient: "Carbendazim",
        dosage: "500 g / acre",
        priceRange: "PKR 900–1,500 / kg",
        timing: "Maximum tillering + heading programmes per extension.",
        applicationMethod: spray600,
      },
      {
        productName: "Copper oxychloride + Mancozeb",
        activeIngredient: "Copper + Mancozeb",
        dosage: "1.25 kg + 2 kg / acre",
        priceRange: "PKR 3,000–4,500",
        timing: "Mid season sheath protection.",
        applicationMethod: spray600,
      },
    ],
    "Silicon; compost; AWD water management organic demos.",
    "", // organicRemedyUrdu
    [
      "AWD instead of continuous deep flood.",
      "Reduce dense planting.",
      "Split N; add K.",
      "Drain + remove floating sclerotia post-harvest.",
    ],
    [] // preventionTipsUrdu
  ),
];

const DISEASE_URDU_OVERRIDES: Record<
  string,
  Partial<{
    nameUrdu: string;
    symptomsUrdu: string[];
    causalOrganismUrdu: string;
    yieldLossUrdu: string;
    organicRemedyUrdu: string;
    preventionTipsUrdu: string[];
  }>
> = {
  wheat_loose_smut: {
    nameUrdu: "کھلی دودھی",
    symptomsUrdu: [
      "سیاہ پاؤڈر سپائیکلٹس کی جگہ لے لیتا ہے؛ پورا سر دودھی سے ڈھکا۔",
      "متاثرہ سر ہلکے؛ پھول آنے پر صحت مند پھولوں میں پھیلتا ہے۔",
      "اکثر سر نکلنے پر ہی نظر آتا ہے۔",
    ],
    causalOrganismUrdu: "اسٹیلیگو ٹریٹسی (فنگل سموٹ)۔",
    yieldLossUrdu: "براہ راست نقصان = متاثرہ سر؛ عام طور پر 1–5%، اگر بیج بہت متاثر ہو تو زیادہ۔",
    organicRemedyUrdu: "نامیاتی بیج لاٹ کے لیے گرم پانی میں بیج کا علاج (توسیع چارٹ کے مطابق سخت درجہ حرارت/وقت)؛ دودھی والے کھیتوں سے فارم کا محفوظ کردہ بیج لیب ٹیسٹ کے بغیر دوبارہ استعمال نہ کریں۔",
    preventionTipsUrdu: [
      "ہمیشہ تصدیق شدہ فنگسائڈ سے علاج شدہ بیج استعمال کریں۔",
      "دودھی والی فصل سے فارم کا محفوظ بیج استعمال نہ کریں۔",
      "صحیح مقدار میں سیسٹیمک بیج ڈریسر استعمال کریں۔",
      "بیج علاج میں کم خوراک نہ دیں۔",
      "سالانہ بیج کا ذریعہ بدلیں۔",
      "نرسری / پہلے ٹلرز میں عجیب سروں کا معائنہ کریں۔",
    ],
  },
  wheat_powdery_mildew: {
    symptomsUrdu: [
      "پتوں اور غلافوں پر سفید تالک جیسی بڑھوتری۔",
      "شدید حالات میں جھنڈی کے پتے کا پیلا پن اور مڑنا۔",
      "ٹھنڈی نم چھتر میں عام۔",
    ],
    causalOrganismUrdu: "بلوومیریا گرامینیس ایف ایس پی ٹریٹسی۔",
    yieldLossUrdu: "اگر دانے بھرنے سے پہلے جھنڈی کا پتا زیادہ متاثر ہو تو 5–20% نقصان۔",
    organicRemedyUrdu: "ہفتہ وار دودھ 10% اسپرے (10 لیٹر دودھ + 90 لیٹر پانی) ہلکے دباؤ کے طور پر؛ زیادہ قیمتی نامیاتی آزمائشوں میں لیبل کے مطابق پوٹاشیم سیلیکیٹ فولیر۔",
    preventionTipsUrdu: [
      "زیادہ زرخیز کھیتوں میں بیج کی شرح کم کریں۔",
      "ہوا کا بہاؤ بہتر بنائیں (قطاروں کی سمت، نکاسی)۔",
      "اضافی نائٹروجن ٹاپ ڈریس سے بچیں۔",
      "درمیانی مزاحم اقسام منتخب کریں۔",
      "مٹی میں آبپاشی، پتوں کو نہیں بھگوائیں۔",
      "رضاکار گندم تباہ کریں۔",
    ],
  },
  wheat_septoria_leaf_blotch: {
    symptomsUrdu: [
      "چھوٹے سیاہ نقطوں (پائسنیڈیا) کے ساتھ عدسی شکل کے ہلکے زخم۔",
      "نچلے پتوں سے شروع؛ گیلے موسم میں اوپر بڑھتا ہے۔",
      "اگر قابو نہ کیا جائے تو کمزور تنے اور چھوٹے دانے۔",
    ],
    causalOrganismUrdu: "زیموسیپٹوریا ٹریٹسی (سیپٹوریا ٹریٹسی بلوچ)۔",
    yieldLossUrdu: "طویل گیلی بہاریں میں 10–25% نقصان۔",
    organicRemedyUrdu: "بھاری انفیکشن سے پہلے صرف تانبے کے آکسی کلورائیڈ کم شرح + کمپوسٹ چائے بطور کمزور محافظ۔",
    preventionTipsUrdu: [
      "باقیات کا انتظام: ٹیکہ کم کرنے کے لیے باقیات دفن یا گلائیں۔",
      "غیر اناج کے ساتھ ≥2 سال گردش کریں۔",
      "گندم–گندم کی تنگ گردش سے بچیں۔",
      "جہاں دستیاب ہو مزاحم اقسام استعمال کریں۔",
      "گھنی نچلی چھتر کم کرنے کے لیے نائٹروجن تقسیم کریں۔",
      "توسیع نمو مرحلے کے چارٹ کے مطابق T1/T2 اسپرے کا وقت مقرر کریں۔",
    ],
  },
  wheat_fusarium_head_blight: {
    symptomsUrdu: [
      "بلیچ شدہ سپائیکلٹس یا پورے سر؛ گلومز پر گلابی-نارنجی فنگل بڑھوتری۔",
      "سکڑے ہوئے قبر کے پتھر کے دانے؛ مائکوٹاکسن خطرہ (DON)۔",
      "گرم گیلے پھول آنے کے موسم کے بعد عام۔",
    ],
    causalOrganismUrdu: "فیوزیریم ایس پی پی (مثلاً F. graminearum، F. culmorum)۔",
    yieldLossUrdu: "20–60% معیار کا نقصان؛ DON زیادہ ہو تو منڈی میں کٹوتی۔",
    organicRemedyUrdu: "کوئی قابل اعتماد نامیاتی علاج نہیں؛ DON کم کرنے کے لیے جلدی کٹائی؛ سکڑے دانے جارحانہ طریقے سے اوڑائیں۔",
    preventionTipsUrdu: [
      "گہری کٹائی اور باقیات انتظام کے بغیر مکئی–گندم گردش سے بچیں۔",
      "چھتر میں ہوا کے بہاؤ کے لیے بیج کی شرح کم کریں۔",
      "پھول آنے سے دور آبپاشی کا وقت مقرر کریں۔",
      "درمیانی مزاحم اقسام استعمال کریں۔",
      "درست GS61–65 کھڑکی میں فنگسائڈ لگائیں، بعد میں نہیں۔",
      "کھیتوں کے درمیان کمبائن صاف کریں۔",
      "کٹائی کے بعد جلدی دانہ <14% نمی تک خشک کریں۔",
    ],
  },
  wheat_karnal_bunt: {
    symptomsUrdu: [
      "کچلنے پر مچھلی کی بو کے ساتھ دانے کا جزوی سیاہ بدلاؤ۔",
      "اکثر فی بال صرف کچھ دانے متاثر۔",
      "بیج برآمد منڈیوں کے لیے قرنطینہ تشویش۔",
    ],
    causalOrganismUrdu: "ٹیلیٹیا انڈیکا (syn. نیوووسیا انڈیکا)۔",
    yieldLossUrdu: "معیار کی مسترد؛ پیداوار کا نقصان عام طور پر کم % لیکن معاشی اثر زیادہ۔",
    organicRemedyUrdu: "کوئی موثر نامیاتی علاج نہیں؛ بیج کی سولرائزیشن معیاری نہیں—صرف تصدیق شدہ علاج شدہ بیج استعمال کریں۔",
    preventionTipsUrdu: [
      "KB مبرا تصدیق شدہ بیج استعمال کریں۔",
      "علاقے کے مطابق زیادہ خطرے والے گرمی کے ادوار میں دیر سے بوائی سے بچیں۔",
      "پھول انفیکشن کی کھڑکی کم کرنے کے لیے ٹلرنگ پر آبپاشی کریں۔",
      "جہاں تجویز کیا جائے وہاں فصل کے باقیات دفن کرنے کے لیے گہری کٹائی۔",
      "مقامی جیبوں میں آبپاشی والی دیر سے گندم کی نگرانی کریں۔",
      "دودھی والے کھیت بیج پیداوار میں نہ لے جائیں۔",
    ],
  },
  wheat_flag_smut: {
    nameUrdu: "جھنڈے کی دودھی",
    symptomsUrdu: [
      "مڑے ہوئے چکر سے نکلنے والے پتوں پر سیاہ لکیریں۔",
      "پودے بونے ہو سکتے ہیں؛ سر صاف نہ نکلیں۔",
      "بیج کی سطح اور مٹی سے پھیلنے والے سپور۔",
    ],
    causalOrganismUrdu: "یوروسیسٹس ایگروپائری۔",
    yieldLossUrdu: "5–15% پودوں کا نقصان؛ دانے کا معیار معمول لیکن بایو ماس کم۔",
    organicRemedyUrdu: "شمسی حرارت کے علاج کے طریقے موجود لیکن خطرناک—صرف توسیع کے ذریعے۔",
    preventionTipsUrdu: [
      "ہر سال سیسٹیمک بیج علاج کریں۔",
      "ٹھنڈی مٹی میں گہری بوائی سے بچیں اگر یہ اگاؤ میں تاخیر کرے۔",
      "جھنڈے کی دودھی مبرا پلاٹوں سے صاف بیج استعمال کریں۔",
      "جھنڈے کی دودھی مٹی سے پھیلنے والے ٹیکے کم کرنے کے لیے گہری کٹائی۔",
      "غیر میزبان کے ساتھ فصل گردش۔",
    ],
  },
  wheat_leaf_blight: {
    symptomsUrdu: [
      "بڑے بے قاعدہ بھورے نیکروٹک دھبے مرتکز زونوں کے ساتھ۔",
      "ہیلمنتھوسپوریم / ڈریکسلیرا مجموعہ شامل ہو سکتا ہے۔",
      "گرم نم موسم میں تیزی سے جھلسنا۔",
    ],
    causalOrganismUrdu: "بائپولیرس سوروکینیانا اور متعلقہ ہیلمنتھوسپوروائیڈ فنگی۔",
    yieldLossUrdu: "شدید جھنڈی علامت انفیکشن پر 15–30%۔",
    organicRemedyUrdu: "ٹرائیکوڈرما ہارزیانم مٹی ڈرینچ بوائی سے پہلے؛ نامیاتی سرٹیفائر لیبل کے مطابق فولیر بیسیلس سبٹیلیس مصنوعات۔",
    preventionTipsUrdu: [
      "پودوں کو کمزور کرنے والے ڈھیلے سموٹ / بنٹ مجموعوں کے لیے بیج کا علاج کریں۔",
      "متوازن زرخیزی؛ پوٹاشیم کی کمی سے بچیں۔",
      "چاول–گندم نظام میں فصل کے باقیات تباہ کریں اگر بلائٹ بڑھے۔",
      "رات کی پتی نمی کم کرنے کے لیے آبپاشی کا شیڈول۔",
      "جہاں دھبے کے دھبے غالب ہوں مزاحم اقسام۔",
    ],
  },
  wheat_root_rot: {
    symptomsUrdu: [
      "پیلے بونے پودوں کے دھبے؛ کمزور ٹلرنگ۔",
      "کھودنے پر بھورے-سیاہ جڑیں اور تاج۔",
      "آسانی سے اکھڑتا ہے؛ پختگی سے پہلے سفید سر۔",
    ],
    causalOrganismUrdu: "فیوزیریم، رائزوکٹونیا، پائتھیم مجموعے؛ اکثر تناؤ سے متعلق۔",
    yieldLossUrdu: "دھبوں میں 10–40%؛ اگر نکاسی خراب ہو تو پورے کھیت میں۔",
    organicRemedyUrdu: "بوائی سے پہلے ٹرائیکوڈرما ہارزیانم بیج کوٹنگ یا مٹی ڈرینچ؛ نامیاتی سرٹیفیکیشن کے تحت ہیومک ایسڈ مٹی سوڈاشن۔",
    preventionTipsUrdu: [
      "گہری جڑ کی نشوونما کے لیے سب سوائل کریں۔",
      "مٹی کا پانی بھر جانا ختم کریں—غیر محکم کھیتوں میں کھلی نالیاں۔",
      "گندم بوئیں صرف اچھی طرح تیار مٹی میں۔",
      "متاثرہ علاقوں میں گندم–گندم سے گریز کریں۔",
      "کٹائی کے بعد فصل کے باقیات مٹی میں ڈالیں۔",
    ],
  },
  wheat_black_point: {
    nameUrdu: "کالا دھبہ اناج",
    symptomsUrdu: [
      "دانے کے جرثومے کے سرے پر گہرا بھورا-سیاہ رنگ۔",
      "اگر فارم سے محفوظ بیج ہو تو پودوں کی قوت کم ہو جاتی ہے۔",
      "آٹے کی ملوں میں دانے کا معیار گرتا ہے۔",
    ],
    causalOrganismUrdu: "پکنے والے دانے پر البٹرنیریا، بائپولیرس اور دیگر کمزور پیتھوجنز۔",
    yieldLossUrdu: "5–20% معیار میں کمی؛ بیج لاٹ میں اگنے کے مسائل۔",
    organicRemedyUrdu: "کشش ثقل علیحدہ کرنے والے سے صاف بیج لاٹ؛ نامیاتی سرکہ اسپرے ثابت نہیں—فصل کٹائی کی نمی پر توجہ دیں۔",
    preventionTipsUrdu: [
      "صحیح نمی (12–14%) پر کٹائی کریں۔",
      "گیلے موسم میں کٹائی میں تاخیر سے بچیں۔",
      "اقسام کے درمیان کمبائن کا دانہ ٹینک صاف کریں۔",
      "دانہ ہوادار ذخیرہ کریں؛ درجہ حرارت کی نگرانی کریں۔",
      "اگلے موسم میں تصدیق شدہ بیج استعمال کریں۔",
      "پختگی کے قریب نکاسی سے کھیت کی نمی کم کریں۔",
    ],
  },
  wheat_alternaria_leaf_blight: {
    nameUrdu: "البٹرنیریا پتی جھلسن",
    symptomsUrdu: [
      "سیاہ حلقوں اور پیلے ہالہ کے ساتھ ہدف کی شکل کے زخم۔",
      "پرانی پتیوں سے شروع؛ نمی میں پتی جھڑنا۔",
      "کمزور دانے بھرنا۔",
    ],
    causalOrganismUrdu: "البٹرنیریا ٹریٹسینا۔",
    yieldLossUrdu: "نم subtropical گندم میں 10–25%۔",
    organicRemedyUrdu: "نامیاتی نظام میں ہفتہ وار تانبے کے آکسی کلورائیڈ 0.25% محافظ (PHI دھوئیں)۔",
    preventionTipsUrdu: [
      "نم جیبوں میں وسیع قطار کا فاصلہ۔",
      "چاول گندم بیلٹ میں باقیات کا انتظام۔",
      "متوازن N؛ گھنی چھتر سے بچیں۔",
      "نگرانی سے اوپری حرکت نظر آنے پر بوٹنگ پر فنگسائڈ۔",
      "غیر اناج کے ساتھ گردش کریں۔",
    ],
  },
  wheat_cephalosporium_stripe: {
    nameUrdu: "سیفالوسپوریم دھار",
    symptomsUrdu: [
      "بنیاد سے اوپر پتی کی رگوں کے ساتھ پیلی-بھوری دھاریاں۔",
      "تنے کو تقسیم کرنے پر اندرونی رگوں کا بھوراپن۔",
      "ہلکی ریتلی یا اعلیٰ pH مٹیوں پر دھبے زیادہ خراب۔",
    ],
    causalOrganismUrdu: "سیفالوسپوریم گرامینیم۔",
    yieldLossUrdu: "متاثرہ دھبوں میں 5–20%؛ مسئلہ والے کھیتوں میں دائمی۔",
    organicRemedyUrdu: "تیزابی مٹی کو نامیاتی طریقے سے چونا لگانا فوری حل نہیں؛ مٹی کی ساخت بہتر کرنے کے لیے طویل مدتی سبز کھاد۔",
    preventionTipsUrdu: [
      "مٹی ٹیسٹ کے مطابق جپسم/سلفر سے مٹی pH کا انتظام (فوری حل نہیں)۔",
      "برداشت کرنے والی اقسام اگائیں۔",
      "متاثرہ باقیات دفن کرنے کے لیے گہری کٹائی (توسیع رہنمائی)۔",
      "شدید دھبوں پر گندم سے 6–8 سال گردش۔",
      "ایک ہی ریتلے ٹیلوں پر مسلسل گندم سے بچیں۔",
    ],
  },
  wheat_wheat_streak_mosaic: {
    nameUrdu: "گندم سٹریک موزیک وائرس",
    symptomsUrdu: [
      "پتوں کے ساتھ چمکدار پیلی موزیک دھاریاں۔",
      "رضاکار گندم یا گھاس کے کناروں کے قریب بونے پودے۔",
      "گندم کرل مائٹ سے پھیلتا ہے۔",
    ],
    causalOrganismUrdu: "گندم سٹریک موزیک وائرس (WSMV)؛ Aceria tosichella کے ذریعے منتقل۔",
    yieldLossUrdu: "پیداوار کا نقصان بہت متغیر؛ کنارے کے قریب کھیت >30% کھو سکتے ہیں۔",
    organicRemedyUrdu: "میکانکی طور پر رضاکار کو تباہ کریں؛ غیر میزبان کی سرحدی ٹریپ فصلیں ہمیشہ عملی نہیں۔",
    preventionTipsUrdu: [
      "لگانے سے ≥14 دن پہلے سبز پل (رضاکار گندم، مکئی، گھاسیں) ختم کریں۔",
      "جہاں توسیع مشورہ دے وہاں مائٹ کی زیادہ سے زیادہ نقل سے بچنے کے لیے بوائی میں تاخیر کریں۔",
      "برداشت کرنے والی اقسام لگائیں۔",
      "متاثرہ ڈنٹھل کے قریب گندم کے بعد گندم سے بچیں۔",
      "سال بھر گھاس کی جڑی بوٹیوں کو کنٹرول کریں۔",
      "رضاکار تباہی پر پڑوسیوں سے رابطہ کریں۔",
    ],
  },
  wheat_barley_yellow_dwarf: {
    nameUrdu: "زرد بونے کا وائرس",
    symptomsUrdu: [
      "پیلی-سرخ پتی کی نوکیں؛ بونا پن اور سیدھی نشوونما۔",
      "کم گہری جڑیں؛ کمزور دانے بندھنا۔",
      "افیدز سے پھیلتا ہے (BYDV کمپلیکس)۔",
    ],
    causalOrganismUrdu: "جو زرد بونا وائرس (BYDV) — متعدد اقسام۔",
    yieldLossUrdu: "5–25%؛ ابتدائی انفیکشن پر زیادہ۔",
    organicRemedyUrdu: "گندم پر ریفلیکٹیو ملچ استعمال نہیں؛ مضبوط قدرتی دشمن کی پٹیاں (سورج مکھی کے کنارے) محدود شواہد۔",
    preventionTipsUrdu: [
      "اپنے ضلع کے لیے 'مکھی سے پاک' تاریخ کے بعد بوئیں۔",
      "BYDV برداشت کرنے والی اقسام استعمال کریں۔",
      "جہاں اجازت ہو Imidacloprid بیج علاج۔",
      "موسم خزاں کے آخر / موسم بہار کے شروع میں ہفتہ وار افیدز کی نگرانی کریں۔",
      "تحفظ کے بغیر بہت جلدی بوائی سے بچیں۔",
    ],
  },
  wheat_bacterial_leaf_blight: {
    nameUrdu: "بیکٹریائی پتی جھلسن",
    symptomsUrdu: [
      "پانی سے بھیگی ہوئی دھاریاں جو شفاف پھر نیکروٹک ہو جاتی ہیں۔",
      "نم صبح میں بیکٹیریل رساؤ (خشک ہو کر ترازو بن سکتا ہے)۔",
      "بارش کے چھینٹوں اور اوزاروں سے پھیلتا ہے۔",
    ],
    causalOrganismUrdu: "اناج پر Xanthomonas translucens pathovars۔",
    yieldLossUrdu: "اعتدال پسند؛ معیار اور ٹیسٹ وزن متاثر۔",
    organicRemedyUrdu: "اوور ہیڈ آبپاشی بند کریں؛ جلدی تانبا سپرے کریں؛ بھاری متاثرہ سرحدی قطاریں ہٹائیں۔",
    preventionTipsUrdu: [
      "صاف بیج استعمال کریں؛ تصدیق شدہ پروٹوکول کے مطابق گرم پانی۔",
      "کھیتوں کے درمیان مشینری کو جراثیم سے پاک کریں۔",
      "گیلی فصل میں کام کرنے سے بچیں۔",
      "بارشی موسم سے پہلے تانبے پر مبنی محافظ۔",
      "رضاکار اناج کو تباہ کریں۔",
    ],
  },
  wheat_crown_rot: {
    nameUrdu: "تاج سڑن",
    symptomsUrdu: [
      "پختگی سے پہلے دھبوں میں بکھرے سفید سر۔",
      "تقسیم کرنے پر گلابی تاج کا رنگ۔",
      "خشک سالی کے تناؤ کے بعد پھر گیلے اختتام پر عام۔",
    ],
    causalOrganismUrdu: "Fusarium pseudograminearum اور متعلقہ تاج پیتھوجنز۔",
    yieldLossUrdu: "شدید دھبوں میں 10–50%۔",
    organicRemedyUrdu: "بیج پر ٹرائیکوڈرما؛ طویل گردش نامیاتی کھیتوں میں گہری کھاد۔",
    preventionTipsUrdu: [
      "اناج سے ≥2 سال گردش کریں۔",
      "گھاس کی جڑی بوٹیوں کو کنٹرول کریں (میزبان)۔",
      "کافی N + Zn کے بغیر بھاری ڈنٹھل میں بوائی سے بچیں۔",
      "مٹی کا پانی سنبھالیں—تنے کی لمبائی میں نمی کا تناؤ سے بچیں۔",
      "برداشت کرنے والی اقسام پر غور کریں۔",
    ],
  },
  wheat_tan_spot: {
    nameUrdu: "بھورے دھبے",
    symptomsUrdu: [
      "سیاہ مرکز اور پیلے ہالہ کے ساتھ ٹین آنکھ کے دھبے۔",
      "نچلی پتیوں سے شروع؛ ڈنٹھل سے ascospores۔",
      "اگر جھنڈی کا پتا متاثر ہو تو پیداوار کا نقصان۔",
    ],
    causalOrganismUrdu: "پائرینوفورا ٹریٹسی-ریپنٹس۔",
    yieldLossUrdu: "باقیات بھاری بغیر گردش کے no-till میں 10–20%۔",
    organicRemedyUrdu: "ابتدائی موسم کمپوسٹ چائے آزمائشیں؛ بنیادی حل باقیات + گردش ہے۔",
    preventionTipsUrdu: [
      "گندم کا ڈنٹھل دفن یا گلائیں۔",
      "غیر میزبان پھیلنے والے کے ساتھ گردش کریں۔",
      "جزوی مزاحمت والی قسم۔",
      "گیلے سالوں میں فنگسائڈ سیڑھی T1/T2۔",
      "ضرورت سے زیادہ کٹائی کٹاؤ تبادلے سے بچیں—مربوط منصوبہ استعمال کریں۔",
    ],
  },
  wheat_snow_mold: {
    nameUrdu: "برفانی پھپھوندی",
    symptomsUrdu: [
      "برف کی چادر کے نیچے بلیچ شدہ دھبے؛ پگھلنے کے بعد ویبی مائسیلیم۔",
      "گلابی / سرمئی برفانی سانچے درجہ حرارت میں مختلف ہوتے ہیں۔",
      "جب برف گھنی فصل پر لمبے عرصے تک پڑی رہے تو پتلے کھڑے۔",
    ],
    causalOrganismUrdu: "مائکروڈوکیم نیوالے، ٹائفولا ایس پی پی، دیگر کم درجہ حرارت پیتھوجنز۔",
    yieldLossUrdu: "جہاں برف کا ڈھیر غیر جمی مٹی پر لمبا ہو وہاں 5–30% دھبے۔",
    organicRemedyUrdu: "برف سے پہلے ضرورت سے زیادہ گھنی نشوونما کرنے والی زیادہ خزاں N سے بچیں؛ نامیاتی کاشتکار نکاسی اور قسم پر توجہ دیں۔",
    preventionTipsUrdu: [
      "برف کے سانچے کے لیے برداشت کرنے والی اقسام منتخب کریں۔",
      "متوقع برف سے پہلے ضرورت سے زیادہ نشوونما سے بچیں۔",
      "مٹی کو جلدی جمانے کے لیے نکاسی بہتر بنائیں۔",
      "مقامی وادیوں میں بیج علاج۔",
      "یکساں کھڑی قائم کریں۔",
    ],
  },
  rice_rice_blast: {
    nameUrdu: "چاول بلاسٹ",
    symptomsUrdu: [
      "پتوں پر سرمئی مراکز کے ساتھ دھرے کی شکل کے بھورے زخم۔",
      "گردن کا سڑنا اگر گردن متاثر ہو تو دانے بھرنا بند کر دیتا ہے۔",
      "کالر اور پانچھ کی شاخوں پر زخم۔",
    ],
    causalOrganismUrdu: "میگناپورتھے اوریزے (پائریکولیریا اوریزے)۔",
    yieldLossUrdu: "بلاسٹ موسم میں حساس اقسام میں 30–70%۔",
    organicRemedyUrdu: "دستیاب ہونے پر سیلیکون سلیگ فولیر + بنیادی کیلشیم سیلیکیٹ؛ مٹی کی صحت بہتر کرنے کے لیے کھاد۔",
    preventionTipsUrdu: [
      "اپنے ماحولیاتی قسم کے لیے بلاسٹ مزاحم اقسام استعمال کریں۔",
      "اضافی نائٹروجن سے بچیں؛ سمجھداری سے تقسیم کریں۔",
      "AWD پروٹوکول کے مطابق اتھلا سیلاب پھر درمیانی موسم میں ہوا دیں۔",
      "صاف بیج؛ تصدیق شدہ جگہ گرم پانی بیج علاج۔",
      "رضاکار چاول اور ریٹون کو تباہ کریں۔",
      "بوٹ / 80% پانچھ نکلنے پر فنگسائڈ کا وقت مقرر کریں۔",
    ],
  },
  rice_blb: {
    nameUrdu: "بیکٹریائی پتی جھلسن (BLB)",
    symptomsUrdu: [
      "پتی کے کناروں سے نوک تک پانی سے بھیگی ہوئی دھاریاں۔",
      "صبح میں دودھیا بیکٹیریل رساؤ؛ بعد میں پیلا۔",
      "کریسیک مرحلہ پودوں کو مار سکتا ہے۔",
    ],
    causalOrganismUrdu: "Xanthomonas oryzae pv. oryzae۔",
    yieldLossUrdu: "حساس اقسام + طوفانوں میں 20–50%۔",
    organicRemedyUrdu: "فعال زخموں کے دوران ٹاپ ڈریس یوریا بند کریں؛ نامیاتی نظام میں ہفتہ وار تانبا۔",
    preventionTipsUrdu: [
      "مزاحم اقسام (Xa جین) استعمال کریں۔",
      "ٹرانسپلانٹ پر جڑیں کاٹنے سے گریز کریں۔",
      "ممکن ہو تو طوفانوں کے بعد کھیت کو تھوڑا نکاسی کریں۔",
      "مون سون سے پہلے تانبے کا شیڈول۔",
      "متوازن K کھاد۔",
    ],
  },
  rice_brown_spot: {
    nameUrdu: "بھورے دھبے",
    symptomsUrdu: [
      "پتوں پر پیلے ہالہ کے ساتھ چھوٹے گول بھورے دھبے۔",
      "گلومز پر بھی → گہرے رنگ بدلے دانے۔",
      "K کی کمی / کمزور مٹیوں میں عام۔",
    ],
    causalOrganismUrdu: "کوکلیوبولس میابیانس (بائپولیرس اوریزے)۔",
    yieldLossUrdu: "10–30% دانے کے معیار کا نقصان۔",
    organicRemedyUrdu: "سیلیکیٹ کھاد؛ کھاد؛ SOP سے K کی کمی درست کریں۔",
    preventionTipsUrdu: [
      "مٹی ٹیسٹ کریں اور پوٹاش لگائیں۔",
      "بیماری سے پاک بیج استعمال کریں۔",
      "رضاکار چاول کو تباہ کریں۔",
      "نامیاتی آدانوں کے بغیر مسلسل چاول سے بچیں۔",
    ],
  },
  rice_sheath_blight: {
    nameUrdu: "غلاف سڑن",
    symptomsUrdu: [
      "پانی کی لکیر کے قریب پتی کے غلافوں پر بیضوی سبز-سرمئی زخم۔",
      "ٹلرز کے درمیان مائسیلیل 'جال'۔",
      "دیر سیزن میں لٹکنا۔",
    ],
    causalOrganismUrdu: "رائزوکٹونیا سولانی AG1-IA۔",
    yieldLossUrdu: "گھنے ٹرانسپلانٹ چاول میں اوسطاً 10–25%۔",
    organicRemedyUrdu: "نرسری میں ٹرائیکوڈرما اسپیریلم دانے؛ نامیاتی ڈیمو میں وسیع فاصلہ + کم N۔",
    preventionTipsUrdu: [
      "فی ہل پودوں کی کثافت کم کریں۔",
      "نائٹروجن تقسیم کریں؛ دیر سے گھنی نشوونما سے بچیں۔",
      "دستیاب ہونے پر سیلیکون غذائیت۔",
      "بنیاد پر نمی کم کرنے کے لیے AWD پانی کا انتظام۔",
      "PI مرحلے میں نگرانی پر مبنی فنگسائڈ۔",
    ],
  },
  rice_tungro_virus: {
    nameUrdu: "ٹنگرو وائرس",
    symptomsUrdu: [
      "نوک سے نیچے کی طرف پیلا-نارنجی رنگ بدلنا۔",
      "ٹلرنگ کم ہوئے بونے پودے۔",
      "سبز پتی ہوپر ویکٹر (Nephotettix ایس پی پی)۔",
    ],
    causalOrganismUrdu: "چاول ٹنگرو بیسیلی فارم + گولاکار وائرس مجموعہ۔",
    yieldLossUrdu: "ابتدائی انفیکشن وبا میں 70% تک۔",
    organicRemedyUrdu: "متاثرہ ہلز کو جلدی روگ کریں؛ ریفلیکٹیو ٹیپس محدود؛ ویکٹر ٹائمنگ پر توجہ دیں۔",
    preventionTipsUrdu: [
      "where ہی جاری ہو مزاحم اقسام۔",
      "بڑے علاقے میں ہم آہنگ بوائی۔",
      "بیمار کھیتوں کے پاس دیر سے بکھری بوائی سے بچیں۔",
      "سویپ نیٹ سے سبز پتی ہوپر کی نگرانی۔",
      "رضاکار چاول اور ریٹون کو تباہ کریں۔",
    ],
  },
  rice_rice_hispa: {
    nameUrdu: "چاول ہسپا",
    symptomsUrdu: [
      "پتوں پر سفید متوازی غذائی نشانات (کانیں)۔",
      "لیویں پتی کی نوکیں موڑتی ہیں؛ بالغ ایپیڈرمس کھرچتے ہیں۔",
      "پورے کھیتوں کی شدید سفیدی۔",
    ],
    causalOrganismUrdu: "ڈکلاڈیسپا آرمیگیرا۔",
    yieldLossUrdu: "نباتاتی مرحلے میں قابو نہ کیا جائے تو 20–40% پتیوں کا نقصان۔",
    organicRemedyUrdu: "نیم 5%؛ چھوٹے پلاٹوں میں موڑی ہوئی نوکوں کو ہاتھ سے نکالنا۔",
    preventionTipsUrdu: [
      "رسیلی پتیاں پیدا کرنے والی زیادہ N سے بچیں۔",
      "موزوں نمی کم کرنے کے لیے کھیت کو تھوڑا نکاسی کریں (تنوع احتیاط)۔",
      "سپرے کی پابندی سے ہائمینوپٹیران پیراسیٹوائڈز کو محفوظ رکھیں۔",
    ],
  },
  rice_stem_borer: {
    nameUrdu: "تنا چھیدنے والی سنڈی",
    symptomsUrdu: [
      "نباتاتی مرحلے میں مردہ دل؛ سر نکلنے پر سفید سر۔",
      "ٹلرز میں فراس؛ تنے کے اندر لیویں۔",
      "علاقے کے لحاظ سے پیلی (Scirpophaga) / دھاری دار (Chilo) اقسام کا مرکب۔",
    ],
    causalOrganismUrdu: "Scirpophaga incertulas، Chilo suppressalis، وغیرہ۔",
    yieldLossUrdu: "اگر مردہ دل / سفید سر وسیع ہوں تو 10–30%۔",
    organicRemedyUrdu: "انڈے کے عروج پر ٹرائیکوگرامہ ایس پی پی ریلیز؛ صرف بالغ نگرانی کے لیے لائٹ ٹریپس۔",
    preventionTipsUrdu: [
      "ہم آہنگ بوائی؛ بکھری نرسریوں سے بچیں۔",
      "کٹائی کے بعد ڈنٹھل تباہ کریں۔",
      "انڈے / نیونے پر سپرے کا صحیح وقت — بڑی لیویں نہیں۔",
      "AWD بورر ایکولوجی بدل سکتا ہے — مقامی IPM پیروی کریں۔",
    ],
  },
  rice_leaf_folder: {
    nameUrdu: "پتی موڑنے والی سنڈی",
    symptomsUrdu: [
      "لیویں ریشم سے پتی کو لمبائی میں موڑتی ہیں۔",
      "کھرچنے کا نقصان فوٹوسنتھیٹک علاقہ کم کرتا ہے۔",
      "زیادہ N والے گھنے کھیتوں میں عروج۔",
    ],
    causalOrganismUrdu: "Cnaphalocrocis medinalis۔",
    yieldLossUrdu: "بوٹنگ سے پہلے بھاری موڑنے پر 5–15%۔",
    organicRemedyUrdu: "Bt سپرے (مقامی فارمولے)؛ صرف ڈیمو میں بھاری موڑی پتیاں کاٹیں۔",
    preventionTipsUrdu: [
      "زیادہ نائٹروجن سے بچیں۔",
      "لارول عروج پر توسیع کے مطابق 5 سینٹی میٹر پانی برقرار رکھیں۔",
      "pyrethroid کے غلط استعمال کو کم کرکے مکڑیوں کو محفوظ رکھیں۔",
    ],
  },
  rice_gall_midge: {
    nameUrdu: "گال مڈج",
    symptomsUrdu: [
      "معمولی ٹلر کی بجائے چاندی کی ڈنٹھل / پیاز کا پتہ۔",
      "لمبی ڈنٹھل کے اندر نارنجی میگٹ۔",
      "پیداواری ٹلرز کا نقصان۔",
    ],
    causalOrganismUrdu: "Orseolia oryzae۔",
    yieldLossUrdu: "مقامی علاقوں میں 20–60% اگر ہم آہنگ بوائی ٹوٹ جائے۔",
    organicRemedyUrdu: "علاقے کے پروگرام سے بوائی کو ہم آہنگ کریں؛ جلدی چاندی کی ڈنٹھل کو روگ کریں۔",
    preventionTipsUrdu: [
      "مزاحم اقسام (Gm جین)۔",
      "دیر سے تنہا بوائی سے بچیں۔",
      "نگرانی کے لیے لائٹ ٹریپس — صرف کنٹرول نہیں۔",
      "کھیت کی صفائی ڈنٹھل۔",
    ],
  },
  rice_rice_hopper: {
    nameUrdu: "چاول ہاپر (بھورا / سفید پشت)",
    symptomsUrdu: [
      "ہوپر جلن کے گول دھبے ('ہوپر برن')۔",
      "جھنڈوں کی بنیاد پر پیلے / سفید بالغ۔",
      "بنیاد پر شہد کا پانی + سوٹی سڑن۔",
    ],
    causalOrganismUrdu: "نیلاپارواٹا لوگنز، سوگاٹیلا فرسیفیرا۔",
    yieldLossUrdu: "when ہوپر برن کے دھبے ملتے ہیں تو بڑا پیداوار کا نقصان۔",
    organicRemedyUrdu: "IPM کے مطابق سیلاب کی گہرائی میں تبدیلی؛ روایتی نظام میں بطخ چرانا۔",
    preventionTipsUrdu: [
      "اگر مزاحمت کا شک ہو تو صرف imidacloprid سے بچیں۔",
      "صرف اس وقت سرحدی سپرے جب نقل و حرکت کی لہریں معلوم ہوں۔",
      "AWD کچھ مطالعات میں BPH کو دبا سکتا ہے — مقامی مشورہ پیروی کریں۔",
      "میرڈ شکاریوں کو محفوظ رکھیں۔",
    ],
  },
  rice_rice_thrips: {
    nameUrdu: "چاول تھرپس",
    symptomsUrdu: [
      "خاص طور پر براہ راست بوئے گئے چاول میں پتوں کا لپیٹنا اور بھوراپن۔",
      "چاندی کے نشانات؛ ابتدائی نشوونما میں بونا پن۔",
      "خشک موسم پسند کرتا ہے۔",
    ],
    causalOrganismUrdu: "اسٹینچیٹوتھرپس بائی فارمیس۔",
    yieldLossUrdu: "خشک DSR قیام میں کھڑی کی کمی۔",
    organicRemedyUrdu: "نکلنے پر پتلی پانی کی فلم برقرار رکھیں؛ نیم شام کے سپرے۔",
    preventionTipsUrdu: [
      "DSR کے لیے باسی بیڈ تکنیک۔",
      "خاک بیٹھانے کے لیے ہلکی آبپاشی۔",
      "دیر سے جڑی بوٹی مار دوا کے تناؤ کو نقصان میں اضافہ کرنے سے بچیں۔",
    ],
  },
  rice_root_knot_nematode: {
    nameUrdu: "جڑ گانٹھ نیماٹوڈ",
    symptomsUrdu: [
      "جڑوں پر گانٹھیں؛ بونا پن اور پیلے دھبے۔",
      "گیلی مٹی کے باوجود دوپہر میں مرجھانا۔",
      "حساس سبزیوں کے بعد ریتلے کھیتوں میں زیادہ خراب۔",
    ],
    causalOrganismUrdu: "Meloidogyne graminicola۔",
    yieldLossUrdu: "متاثرہ دھبوں میں 20–40%۔",
    organicRemedyUrdu: "نیم کیک 1 ٹن/ایکڑ + Paecilomyces / Purpureocillium حیاتیاتی کنٹرول ایجنٹ لیبل کے مطابق۔",
    preventionTipsUrdu: [
      "گرمیوں میں گہری جوتائی + سیلابی فصل کا خلا۔",
      "غیر میزبان فصلوں کے ساتھ گردش کریں۔",
      "کھیتوں کے درمیان مشینری صاف کریں۔",
      "دستیاب ہو تو مزاحم اقسام۔",
    ],
  },
  rice_false_smut: {
    nameUrdu: "جھوٹی دودھی",
    symptomsUrdu: [
      "نارنجی / مخملی سپور گیندیں انفرادی دانوں کی جگہ لیتی ہیں۔",
      "فیڈ کے لیے ٹاکسن تشویش؛ پسے ہوئے چاول کا کاسمیٹک مسئلہ۔",
      "نم سر نکلنا + زیادہ N۔",
    ],
    causalOrganismUrdu: "یوسٹیلاجینوئیڈ وائرنز۔",
    yieldLossUrdu: "5–15% معیار کا نقصان؛ ہائبرڈ چاول میں زیادہ۔",
    organicRemedyUrdu: "سر نکلنے کے مرحلے میں نائٹروجن کم کریں؛ سیلیکا غذائیت۔",
    preventionTipsUrdu: [
      "دیر سے ٹاپ ڈریس یوریا سے بچیں۔",
      "where مارکیٹ میں ہو مزاحم ہائبرڈز۔",
      "اگر خطرہ زیادہ ہو تو 10% سر نکلنے پر فنگسائڈ۔",
      "پتی کی نمی مختصر کرنے کے لیے نکاسی۔",
    ],
  },
  rice_sheath_rot: {
    nameUrdu: "غلاف سڑن (فنجائی)",
    symptomsUrdu: [
      "پانچھ کو گھیرے ہوئے اوپری پتی کے غلاف پر ترچھے رنگ بدلے زخم۔",
      "نامکمل پانچھ نکلنا؛ سڑے ہوئے جوان دانے۔",
      "نم ہائبرڈ چاول میں بد بو۔",
    ],
    causalOrganismUrdu: "Sarocladium oryzae۔",
    yieldLossUrdu: "حساس ہائبرڈز میں 10–40% نہ بھرے دانے۔",
    organicRemedyUrdu: "کھاد + سیلیکا؛ گھنائی کم کریں نامیاتی آزمائشیں۔",
    preventionTipsUrdu: [
      "زیادہ N + گھنے ہلز سے بچیں۔",
      "نگرانی کے مطابق جھنڈی کے پتے / بوٹ پر فنگسائڈ۔",
      "محفوظ ہو تو طوفانوں کے بعد کھیت کو تھوڑا نکاسی کریں۔",
      "صاف بیج استعمال کریں۔",
    ],
  },
  rice_bakanae: {
    nameUrdu: "بکانے / لمبا بونا",
    symptomsUrdu: [
      "معمولی ہلز میں غیر معمولی لمبے پتلے پودے۔",
      "پیلا؛ بعد میں مر سکتے ہیں یا لٹک سکتے ہیں۔",
      "متاثرہ بیج سے Gibberella fujikuroi۔",
    ],
    causalOrganismUrdu: "Fusarium fujikuroi (Gibberella fujikuroi)۔",
    yieldLossUrdu: "خراب بیج لاٹ سے 5–20% ہلز متاثر۔",
    organicRemedyUrdu: "نامیاتی بیج کے لیے قومی پروٹوکول کے مطابق گرم پانی بیج علاج۔",
    preventionTipsUrdu: [
      "تصدیق شدہ علاج شدہ بیج خریدیں۔",
      "سپور بارش سے پہلے بکانے پودوں کو روگ کریں۔",
      "متاثرہ کھیتوں سے فارم کا محفوظ بیج استعمال کرنے سے بچیں۔",
      "ڈنٹھل گہرے جوتیں۔",
    ],
  },
  rice_dirty_panicle: {
    nameUrdu: "گندا پانچ",
    symptomsUrdu: [
      "پختگی پر گلومز پر گہری سوٹی نشوونما۔",
      "شہد کے پانی / پولن سبسٹریٹ پر متعدد کمزور فنگی۔",
      "مل میں معیار گرنا۔",
    ],
    causalOrganismUrdu: "اخراجات پر البٹرنیریا، کروولیریا، ایپیکاکم مجموعے۔",
    yieldLossUrdu: "معیار میں کمی؛ پیداوار میں معمولی براہ راست نقصان۔",
    organicRemedyUrdu: "ہوپر / افیڈ شہد کے پانی ویکٹر کم کریں؛ سیلیکا غذائیت۔",
    preventionTipsUrdu: [
      "شہد کے پانی پیدا کرنے والے کیڑوں کو پہلے کنٹرول کریں۔",
      "دیر سے زیادہ N سے بچیں۔",
      "نکاسی + ہوا کا بہاؤ۔",
      "فصل کٹائی اسپرے سے پہلے PHI کا احترام کریں۔",
    ],
  },
  rice_grain_discoloration: {
    nameUrdu: "اناج رنگ بدلنا",
    symptomsUrdu: [
      "چھلکوں پر مختلف رنگ (بھورا، سیاہ، نارنجی)۔",
      "متعدد پیتھوجنز + غذائیت کا تناؤ مرکب۔",
      "پسائی کا معیار متاثر ہوتا ہے۔",
    ],
    causalOrganismUrdu: "بڑھتے ہوئے ٹشوز پر پیچیدہ فنگی + بیکٹیریا۔",
    yieldLossUrdu: "نم پکنے میں 10–25% معیار کا نقصان۔",
    organicRemedyUrdu: "متوازن کٹائی کی نمی؛ غذائیت پر توجہ دیں۔",
    preventionTipsUrdu: [
      "سیلیکون + K غذائیت۔",
      "موسم کے ابتدائی مرحلے میں غلاف کی بیماریوں کا انتظام کریں۔",
      "صحیح MC پر کٹائی۔",
      "کمبائن صاف کریں۔",
    ],
  },
  rice_udbatta: {
    nameUrdu: "ادبٹا / بانجھ پھول",
    symptomsUrdu: [
      "پانچھ میں پھولوں کی جگہ مخملی سیاہ فنگل نشوونما۔",
      "جزوی طور پر نکلا پانچھ؛ بانجھ دانے۔",
      "نم ساحلی / مشرقی بیلٹس۔",
    ],
    causalOrganismUrdu: "Ephelis oryzae (ادبٹا کلاویسیپس)۔",
    yieldLossUrdu: "حساس مقامی اقسام پر زیادہ مقامی نقصان۔",
    organicRemedyUrdu: "مزاحم اقسام بنیادی؛ متاثرہ پانچھ جلدی نکال کر جلائیں۔",
    preventionTipsUrdu: [
      "برداشت کرنے والی اقسام استعمال کریں۔",
      "تجویز شدہ فنگسائڈز سے بیج علاج۔",
      "متاثرہ پلاٹوں سے بیج محفوظ کرنے سے بچیں۔",
      "ڈنٹھل گہرے جوتیں۔",
    ],
  },
  rice_neck_blast: {
    nameUrdu: "گردن بلاسٹ",
    symptomsUrdu: [
      "بھورا زخم پانچھ کے نیچے گردن کو گھیرتا ہے۔",
      "پانچھ ٹوٹتا / لٹکتا ہے؛ بھوسا دانے۔",
      "بلاسٹ کی سب سے زیادہ پیداوار اہم شکل۔",
    ],
    causalOrganismUrdu: "Magnaporthe oryzae (گردن بلاسٹ مرحلہ)۔",
    yieldLossUrdu: "اگر گردن کٹ جائے تو انفرادی ہلز پر 40–80% نقصان۔",
    organicRemedyUrdu: "بنیادی سیلیکون؛ سر نکلنے پر نامیاتی توازن میں زیادہ N سے بچیں۔",
    preventionTipsUrdu: [
      "ابتدائی انتباہ کے طور پر پتی بلاسٹ کی نگرانی کریں۔",
      "بلاسٹ زدہ موسم میں سر نکلنے کا اسپرے کبھی نہ چھوڑیں۔",
      "مزاحم اقسام استعمال کریں۔",
      "اوس کی مدت کم کرنے کے لیے کھیت کی نکاسی۔",
    ],
  },
  rice_stem_rot: {
    nameUrdu: "تنا سڑن",
    symptomsUrdu: [
      "پانی کی لکیر پر سیاہ گلا ہوا غلاف؛ لٹکنا۔",
      "نکاسی کے بعد متعدد اسکلیروشیا تیرتے ہیں۔",
      "گھنی فصل میں بد بو۔",
    ],
    causalOrganismUrdu: "Sclerotium oryzae (Magnaporthe salvinii)۔",
    yieldLossUrdu: "زیادہ N گھنے کھیتوں میں ساکن پانی کے ساتھ 10–30%۔",
    organicRemedyUrdu: "سیلیکون؛ کھاد؛ نامیاتی ڈیمو میں AWD پانی کا انتظام۔",
    preventionTipsUrdu: [
      "مسلسل گہرے سیلاب کی بجائے AWD۔",
      "گھنی بوائی کم کریں۔",
      "N تقسیم کریں؛ K شامل کریں۔",
      "کٹائی کے بعد نکاسی + تیرتے اسکلیروشیا ہٹائیں۔",
    ],
  },
};

export const diseaseDatabase: Disease[] = [...wheat, ...cotton, ...rice].map((disease) => {
  const overrides = DISEASE_URDU_OVERRIDES[disease.id];
  if (overrides) {
    const symptomsUrdu = overrides.symptomsUrdu ?? disease.symptomsUrdu;
    return {
      ...disease,
      ...overrides,
      briefSymptomsUrdu: briefFromUrdu(symptomsUrdu),
    };
  }
  return disease;
});


export function getDiseasesForCrop(crop: CropName): Disease[] {
  return diseaseDatabase.filter((d) => d.crop === crop);
}

export function getDiseaseById(id: string): Disease | undefined {
  return diseaseDatabase.find((d) => d.id === id);
}

export type CropSlug = "wheat" | "cotton" | "rice";

export const cropSlugToName: Record<CropSlug, CropName> = {
  wheat: "Wheat",
  cotton: "Cotton",
  rice: "Rice",
};

export const cropNameToSlug: Record<CropName, CropSlug> = {
  Wheat: "wheat",
  Cotton: "cotton",
  Rice: "rice",
};

export function isCropSlug(value: string): value is CropSlug {
  return value === "wheat" || value === "cotton" || value === "rice";
}
