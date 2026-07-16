export interface StaticDisease {
  id: string;
  crop: string;
  nameEnglish: string;
  nameUrdu: string;
  causalOrganism: string;
  yieldLoss: string;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  symptoms: string[];
  symptomsUrdu: string[];
  primaryProduct: string;
  primaryDosage: string;
}

export const staticDiseases: StaticDisease[] = [
  {
    "id": "wheat_yellow_rust",
    "crop": "Wheat",
    "nameEnglish": "Yellow Rust",
    "nameUrdu": "زرد زنگ",
    "causalOrganism": "Puccinia striiformis f. sp. tritici (stripe / yellow rust fungus).",
    "yieldLoss": "15–40% grain loss in susceptible varieties if flag leaf is infected before milk stage.",
    "severity": "High",
    "symptoms": [
      "Bright yellow-orange pustules in stripes on leaves.",
      "Hot spots along field edges and on upper leaves first.",
      "Premature leaf death and shrivelled grains if infection hits flag leaf."
    ],
    "symptomsUrdu": [
      "پتوں پر پٹیوں میں چمکدار زرد-نارنجی پھوڑے۔",
      "کھیت کے کناروں اور پہلے اوپری پتوں پر گرم مقامات۔",
      "اگر انفیکشن جھنڈی کے پتے کو متاثر کرے تو پتوں کی قبل از وقت موت اور سکڑے ہوئے دانے۔"
    ],
    "primaryProduct": "Tilt 250 EC (Propiconazole)",
    "primaryDosage": "300–400 ml / acre"
  },
  {
    "id": "wheat_brown_rust",
    "crop": "Wheat",
    "nameEnglish": "Brown Rust",
    "nameUrdu": "بھورا زنگ",
    "causalOrganism": "Puccinia triticina (leaf / brown rust fungus).",
    "yieldLoss": "10–35% yield loss under prolonged humid conditions.",
    "severity": "High",
    "symptoms": [
      "Small cinnamon-brown pustules scattered on leaf blades.",
      "Heavier on lower canopy; yellowing and early senescence.",
      "Grain weight drops when photosynthetic area is lost."
    ],
    "symptomsUrdu": [
      "پتیوں کے تلوؤں پر چھوٹے دار چینی-بھورے پھوڑے بکھرے ہوئے۔",
      "نیچے کی چھت پر زیادہ؛ پیلا پن اور ابتدائی بوڑھاپا۔",
      "جب فوٹو سنتھیٹک علاقہ ضائع ہو جائے تو دانے کا وزن گرتا ہے۔"
    ],
    "primaryProduct": "Folicur 250 EW (Tebuconazole)",
    "primaryDosage": "300 ml / acre"
  },
  {
    "id": "wheat_stem_rust",
    "crop": "Wheat",
    "nameEnglish": "Stem Rust",
    "nameUrdu": "تنے کا زنگ",
    "causalOrganism": "Puccinia graminis f. sp. tritici.",
    "yieldLoss": "Severe epidemics can exceed 50% loss on susceptible cultivars.",
    "severity": "Critical",
    "symptoms": [
      "Large oval brick-red pustules on stems and leaf sheaths.",
      "Black teliospores later in season on same lesions.",
      "Lodging and empty grains when stems are girdled."
    ],
    "symptomsUrdu": [
      "تنوں اور پتی کی غلافوں پر بڑے بیضوی اینٹ-سرخ پھوڑے۔",
      "موسم کے بعد میں وہی زخموں پر سیاہ ٹیلیو سپور۔",
      "جب تنے گھیرے جائیں تو لٹکنا اور خالی دانے۔"
    ],
    "primaryProduct": "Amistar Top 325 SC",
    "primaryDosage": "320 ml / acre"
  },
  {
    "id": "wheat_loose_smut",
    "crop": "Wheat",
    "nameEnglish": "Loose Smut",
    "nameUrdu": "کھلی دودھی",
    "causalOrganism": "Ustilago tritici (fungal smut).",
    "yieldLoss": "Direct loss = infected heads; 1–5% typical, higher if seed lot infected.",
    "severity": "Low",
    "symptoms": [
      "Black powder replaces spikelets; entire head smutted.",
      "Infected heads lighter; spores spread to healthy florets at flowering.",
      "Often noticed only at heading."
    ],
    "symptomsUrdu": [
      "سیاہ پاؤڈر سپائیکلٹس کی جگہ لے لیتا ہے؛ پورا سر دودھی سے ڈھکا۔",
      "متاثرہ سر ہلکے؛ پھول آنے پر صحت مند پھولوں میں پھیلتا ہے۔",
      "اکثر سر نکلنے پر ہی نظر آتا ہے۔"
    ],
    "primaryProduct": "Vitavax 200 WP (Carboxin)",
    "primaryDosage": "2 g / kg seed (follow label)"
  },
  {
    "id": "wheat_powdery_mildew",
    "crop": "Wheat",
    "nameEnglish": "Powdery Mildew",
    "nameUrdu": "سفید پھپھوندی",
    "causalOrganism": "Blumeria graminis f. sp. tritici.",
    "yieldLoss": "5–20% loss if flag leaf heavily colonised before grain fill.",
    "severity": "Medium",
    "symptoms": [
      "White talcum-like growth on leaves and sheaths.",
      "Yellowing and curling of flag leaf in severe cases.",
      "Common in cool humid canopies."
    ],
    "symptomsUrdu": [
      "پتوں اور غلافوں پر سفید تالک جیسی بڑھوتری۔",
      "شدید حالات میں جھنڈی کے پتے کا پیلا پن اور مڑنا۔",
      "ٹھنڈی نم چھتر میں عام۔"
    ],
    "primaryProduct": "Score 250 EC (Difenoconazole)",
    "primaryDosage": "200 ml / acre"
  },
  {
    "id": "wheat_septoria_leaf_blotch",
    "crop": "Wheat",
    "nameEnglish": "Septoria Leaf Blotch",
    "nameUrdu": "سیپٹوریہ پتی دھبے",
    "causalOrganism": "Zymoseptoria tritici (Septoria tritici blotch).",
    "yieldLoss": "10–25% loss in prolonged wet springs.",
    "severity": "Medium",
    "symptoms": [
      "Lens-shaped tan lesions with small black dots (pycnidia).",
      "Starts lower leaves; moves up in wet seasons.",
      "Weak stems and small grains if unchecked."
    ],
    "symptomsUrdu": [
      "چھوٹے سیاہ نقطوں (پائسنیڈیا) کے ساتھ عدسی شکل کے ہلکے زخم۔",
      "نچلے پتوں سے شروع؛ گیلے موسم میں اوپر بڑھتا ہے۔",
      "اگر قابو نہ کیا جائے تو کمزور تنے اور چھوٹے دانے۔"
    ],
    "primaryProduct": "Nativo 75 WG",
    "primaryDosage": "200 g / acre"
  },
  {
    "id": "wheat_fusarium_head_blight",
    "crop": "Wheat",
    "nameEnglish": "Fusarium Head Blight (Scab)",
    "nameUrdu": "فیوزیریم بال سڑن",
    "causalOrganism": "Fusarium spp. (e.g. F. graminearum, F. culmorum).",
    "yieldLoss": "20–60% quality loss; discounts at market if DON high.",
    "severity": "Critical",
    "symptoms": [
      "Bleached spikelets or whole heads; pink-orange fungal growth on glumes.",
      "Shrivelled tombstone grains; mycotoxin risk (DON).",
      "Common after warm wet flowering weather."
    ],
    "symptomsUrdu": [
      "بلیچ شدہ سپائیکلٹس یا پورے سر؛ گلومز پر گلابی-نارنجی فنگل بڑھوتری۔",
      "سکڑے ہوئے قبر کے پتھر کے دانے؛ مائکوٹاکسن خطرہ (DON)۔",
      "گرم گیلے پھول آنے کے موسم کے بعد عام۔"
    ],
    "primaryProduct": "Proline 480 SC (Prothioconazole)",
    "primaryDosage": "Per label — typically 300 ml / acre at early anthesis"
  },
  {
    "id": "wheat_karnal_bunt",
    "crop": "Wheat",
    "nameEnglish": "Karnal Bunt",
    "nameUrdu": "کرنل بدھ",
    "causalOrganism": "Tilletia indica (syn. Neovossia indica).",
    "yieldLoss": "Quality rejection; yield loss usually low % but economic impact high.",
    "severity": "Medium",
    "symptoms": [
      "Partial black replacement of grain with fishy odour when crushed.",
      "Often only few grains per spike affected.",
      "Quarantine concern for seed export markets."
    ],
    "symptomsUrdu": [
      "کچلنے پر مچھلی کی بو کے ساتھ دانے کا جزوی سیاہ بدلاؤ۔",
      "اکثر فی بال صرف کچھ دانے متاثر۔",
      "بیج برآمد منڈیوں کے لیے قرنطینہ تشویش۔"
    ],
    "primaryProduct": "Vitavax Power / similar carboxin + thiram seed treatment",
    "primaryDosage": "2 g / kg seed (label)"
  },
  {
    "id": "wheat_flag_smut",
    "crop": "Wheat",
    "nameEnglish": "Flag Smut",
    "nameUrdu": "جھنڈے کی دودھی",
    "causalOrganism": "Urocystis agropyri.",
    "yieldLoss": "5–15% plant loss; grain quality normal but biomass reduced.",
    "severity": "Medium",
    "symptoms": [
      "Black streaks along leaves emerging from twisted whorl.",
      "Plants may be stunted; heads may not emerge cleanly.",
      "Spores on seed surface and soil-borne."
    ],
    "symptomsUrdu": [
      "مڑے ہوئے چکر سے نکلنے والے پتوں پر سیاہ لکیریں۔",
      "پودے بونے ہو سکتے ہیں؛ سر صاف نہ نکلیں۔",
      "بیج کی سطح اور مٹی سے پھیلنے والے سپور۔"
    ],
    "primaryProduct": "Vitavax 200 WP",
    "primaryDosage": "2 g / kg seed"
  },
  {
    "id": "wheat_leaf_blight",
    "crop": "Wheat",
    "nameEnglish": "Leaf Blight",
    "nameUrdu": "پتی جھلسن",
    "causalOrganism": "Bipolaris sorokiniana and related helminthosporoid fungi.",
    "yieldLoss": "15–30% if flag timing infection severe.",
    "severity": "High",
    "symptoms": [
      "Large irregular brown necrotic patches with concentric zones.",
      "May involve Helminthosporium / Drechslera complex.",
      "Rapid blighting under warm humid weather."
    ],
    "symptomsUrdu": [
      "بڑے بے قاعدہ بھورے نیکروٹک دھبے مرتکز زونوں کے ساتھ۔",
      "ہیلمنتھوسپوریم / ڈریکسلیرا مجموعہ شامل ہو سکتا ہے۔",
      "گرم نم موسم میں تیزی سے جھلسنا۔"
    ],
    "primaryProduct": "Nativo 75 WG",
    "primaryDosage": "200 g / acre"
  },
  {
    "id": "wheat_root_rot",
    "crop": "Wheat",
    "nameEnglish": "Root Rot",
    "nameUrdu": "جڑ سڑن",
    "causalOrganism": "Fusarium, Rhizoctonia, Pythium complexes; often stress-related.",
    "yieldLoss": "10–40% in patches; whole-field if drainage poor.",
    "severity": "High",
    "symptoms": [
      "Patches of yellow stunted plants; poor tillering.",
      "Brown-black roots and crown when dug.",
      "Pulls up easily; white heads before maturity."
    ],
    "symptomsUrdu": [
      "پیلے بونے پودوں کے دھبے؛ کمزور ٹلرنگ۔",
      "کھودنے پر بھورے-سیاہ جڑیں اور تاج۔",
      "آسانی سے اکھڑتا ہے؛ پختگی سے پہلے سفید سر۔"
    ],
    "primaryProduct": "Uniform 3% FS (Azoxystrobin + Metalaxyl-M + Fludioxonil) on seed where labelled",
    "primaryDosage": "Per label ml / 100 kg seed"
  },
  {
    "id": "wheat_black_point",
    "crop": "Wheat",
    "nameEnglish": "Black Point",
    "nameUrdu": "کالا دھبہ اناج",
    "causalOrganism": "Alternaria, Bipolaris and other weak pathogens on ripening grain.",
    "yieldLoss": "Quality discount 5–20%; germination issues in seed lots.",
    "severity": "Medium",
    "symptoms": [
      "Dark brown-black discoloration at germ end of grain.",
      "Seedling vigour drops if farmer-saved seed.",
      "Grain downgrade at flour mills."
    ],
    "symptomsUrdu": [
      "دانے کے جرثومے کے سرے پر گہرا بھورا-سیاہ رنگ۔",
      "اگر فارم سے محفوظ بیج ہو تو پودوں کی قوت کم ہو جاتی ہے۔",
      "آٹے کی ملوں میں دانے کا معیار گرتا ہے۔"
    ],
    "primaryProduct": "Tebuconazole / Propiconazole ear wash if fusarium complex suspected",
    "primaryDosage": "300 ml / acre pre-heading per risk"
  },
  {
    "id": "wheat_alternaria_leaf_blight",
    "crop": "Wheat",
    "nameEnglish": "Alternaria Leaf Blight",
    "nameUrdu": "البٹرنیریا پتی جھلسن",
    "causalOrganism": "Alternaria triticina.",
    "yieldLoss": "10–25% in humid subtropical wheat.",
    "severity": "Medium",
    "symptoms": [
      "Target-shaped lesions with dark rings and yellow halo.",
      "Starts older leaves; defoliation under humidity.",
      "Weak grain filling."
    ],
    "symptomsUrdu": [
      "سیاہ حلقوں اور پیلے ہالہ کے ساتھ ہدف کی شکل کے زخم۔",
      "پرانی پتیوں سے شروع؛ نمی میں پتی جھڑنا۔",
      "کمزور دانے بھرنا۔"
    ],
    "primaryProduct": "Mancozeb 75% WP",
    "primaryDosage": "2 kg / acre"
  },
  {
    "id": "wheat_cephalosporium_stripe",
    "crop": "Wheat",
    "nameEnglish": "Cephalosporium Stripe",
    "nameUrdu": "سیفالوسپوریم دھار",
    "causalOrganism": "Cephalosporium gramineum.",
    "yieldLoss": "5–20% in affected patches; chronic in problem fields.",
    "severity": "Medium",
    "symptoms": [
      "Yellow-brown stripes along leaf veins from base upward.",
      "Internal vascular browning when stem split.",
      "Patches worse on light sandy or high pH soils."
    ],
    "symptomsUrdu": [
      "بنیاد سے اوپر پتی کی رگوں کے ساتھ پیلی-بھوری دھاریاں۔",
      "تنے کو تقسیم کرنے پر اندرونی رگوں کا بھوراپن۔",
      "ہلکی ریتلی یا اعلیٰ pH مٹیوں پر دھبے زیادہ خراب۔"
    ],
    "primaryProduct": "No highly effective foliar fungicide — seed treatment emphasis",
    "primaryDosage": "Standard 2 g / kg seed"
  },
  {
    "id": "wheat_wheat_streak_mosaic",
    "crop": "Wheat",
    "nameEnglish": "Wheat Streak Mosaic Virus",
    "nameUrdu": "گندم سٹریک موزیک وائرس",
    "causalOrganism": "Wheat streak mosaic virus (WSMV); vectored by Aceria tosichella.",
    "yieldLoss": "Yield loss highly variable; near-edge fields can lose >30%.",
    "severity": "High",
    "symptoms": [
      "Bright yellow mosaic streaking along leaves.",
      "Stunted plants near volunteer wheat or grass edges.",
      "Spread by wheat curl mite."
    ],
    "symptomsUrdu": [
      "پتوں کے ساتھ چمکدار پیلی موزیک دھاریاں۔",
      "رضاکار گندم یا گھاس کے کناروں کے قریب بونے پودے۔",
      "گندم کرل مائٹ سے پھیلتا ہے۔"
    ],
    "primaryProduct": "Oberon / Spiromesifen (mite-specific where registered on rotation crops)",
    "primaryDosage": "Per label on adjacent volunteer destruction timing"
  },
  {
    "id": "wheat_barley_yellow_dwarf",
    "crop": "Wheat",
    "nameEnglish": "Barley Yellow Dwarf Virus",
    "nameUrdu": "زرد بونے کا وائرس",
    "causalOrganism": "Barley yellow dwarf virus (BYDV) — multiple strains.",
    "yieldLoss": "5–25%; higher if early infection.",
    "severity": "Medium",
    "symptoms": [
      "Yellow–red leaf tips; stunting and upright growth.",
      "Roots shallow; poor grain set.",
      "Spread by aphids (BYDV complex)."
    ],
    "symptomsUrdu": [
      "پیلی-سرخ پتی کی نوکیں؛ بونا پن اور سیدھی نشوونما۔",
      "کم گہری جڑیں؛ کمزور دانے بندھنا۔",
      "افیدز سے پھیلتا ہے (BYDV کمپلیکس)۔"
    ],
    "primaryProduct": "Imidacloprid 200 SL (seed treatment)",
    "primaryDosage": "5–7 ml / kg seed (label)"
  },
  {
    "id": "wheat_bacterial_leaf_blight",
    "crop": "Wheat",
    "nameEnglish": "Bacterial Leaf Blight",
    "nameUrdu": "بیکٹریائی پتی جھلسن",
    "causalOrganism": "Xanthomonas translucens pathovars on cereals.",
    "yieldLoss": "Moderate; quality and test weight affected.",
    "severity": "Medium",
    "symptoms": [
      "Water-soaked stripes turning translucent then necrotic.",
      "Bacterial ooze in humid morning (may dry as scales).",
      "Spread by rain splash and tools."
    ],
    "symptomsUrdu": [
      "پانی سے بھیگی ہوئی دھاریاں جو شفاف پھر نیکروٹک ہو جاتی ہیں۔",
      "نم صبح میں بیکٹیریل رساؤ (خشک ہو کر ترازو بن سکتا ہے)۔",
      "بارش کے چھینٹوں اور اوزاروں سے پھیلتا ہے۔"
    ],
    "primaryProduct": "Copper oxychloride 50% WP",
    "primaryDosage": "2.5 kg / acre"
  },
  {
    "id": "wheat_crown_rot",
    "crop": "Wheat",
    "nameEnglish": "Crown Rot",
    "nameUrdu": "تاج سڑن",
    "causalOrganism": "Fusarium pseudograminearum and related crown pathogens.",
    "yieldLoss": "10–50% in severe patches.",
    "severity": "Critical",
    "symptoms": [
      "Whiteheads scattered in patches before maturity.",
      "Pinkish crown discolouration when split.",
      "Common after drought stress then wet finish."
    ],
    "symptomsUrdu": [
      "پختگی سے پہلے دھبوں میں بکھرے سفید سر۔",
      "تقسیم کرنے پر گلابی تاج کا رنگ۔",
      "خشک سالی کے تناؤ کے بعد پھر گیلے اختتام پر عام۔"
    ],
    "primaryProduct": "Seed treatment Uniform / Dividend Extreme (where labelled)",
    "primaryDosage": "Label per 100 kg seed"
  },
  {
    "id": "wheat_tan_spot",
    "crop": "Wheat",
    "nameEnglish": "Tan Spot",
    "nameUrdu": "بھورے دھبے",
    "causalOrganism": "Pyrenophora tritici-repentis.",
    "yieldLoss": "10–20% under residue-heavy no-till without rotation.",
    "severity": "Medium",
    "symptoms": [
      "Tan eye-spot lesions with dark centre and yellow halo.",
      "Starts lower leaves; ascospores from stubble.",
      "Yield loss if flag leaf hit."
    ],
    "symptomsUrdu": [
      "سیاہ مرکز اور پیلے ہالہ کے ساتھ ٹین آنکھ کے دھبے۔",
      "نچلی پتیوں سے شروع؛ ڈنٹھل سے ascospores۔",
      "اگر جھنڈی کا پتا متاثر ہو تو پیداوار کا نقصان۔"
    ],
    "primaryProduct": "Delan / Chlorothalonil 500 g/L",
    "primaryDosage": "1.2 L / acre protectant"
  },
  {
    "id": "wheat_snow_mold",
    "crop": "Wheat",
    "nameEnglish": "Snow Mold",
    "nameUrdu": "برفانی پھپھوندی",
    "causalOrganism": "Microdochium nivale, Typhula spp., other low-temp pathogens.",
    "yieldLoss": "Patchy 5–30% where snow pack long on unfrozen soil.",
    "severity": "High",
    "symptoms": [
      "Bleached patches under snow cover; webby mycelium after melt.",
      "Pink / grey snow molds differ in temperature.",
      "Thin stands when snow lies long on rank crop."
    ],
    "symptomsUrdu": [
      "برف کی چادر کے نیچے بلیچ شدہ دھبے؛ پگھلنے کے بعد ویبی مائسیلیم۔",
      "گلابی / سرمئی برفانی سانچے درجہ حرارت میں مختلف ہوتے ہیں۔",
      "جب برف گھنی فصل پر لمبے عرصے تک پڑی رہے تو پتلے کھڑے۔"
    ],
    "primaryProduct": "Vitavax / Prothioconazole seed treatments where snow mold risk high",
    "primaryDosage": "Premium seed treatment rate"
  },
  {
    "id": "cotton_clcv",
    "crop": "Cotton",
    "nameEnglish": "Cotton Leaf Curl Virus (CLCV)",
    "nameUrdu": "کپاس پتی گولائی وائرس",
    "causalOrganism": "Begomovirus complex vectored by Bemisia tabaci.",
    "yieldLoss": "30–80% yield loss in susceptible varieties if unmanaged.",
    "severity": "Critical",
    "symptoms": [
      "Thick dark green veins; upward leaf curl and stunting.",
      "Short internodes; flower and boll drop.",
      "Spread by whitefly; summer heat can mask early signs."
    ],
    "symptomsUrdu": [
      "موٹے سیاہ سبز رگ؛ اوپر کی طرف پتی کی گولائی اور بونا پن۔",
      "کم انٹرنوڈس؛ پھول اور بول ڈرپ۔",
      "سفید مکھی سے پھیلتا ہے؛ گرمی علامات کو مچھلی کر سکتی ہے۔"
    ],
    "primaryProduct": "Confidor 200 SL",
    "primaryDosage": "250 ml / acre (initial whitefly knockdown)"
  },
  {
    "id": "cotton_whitefly",
    "crop": "Cotton",
    "nameEnglish": "Whitefly",
    "nameUrdu": "سفید مکھی",
    "causalOrganism": "Bemisia tabaci (MEAM1 / Asia II 1 biotypes in region).",
    "yieldLoss": "Direct feeding + virus vector; losses compound with CLCV.",
    "severity": "Medium",
    "symptoms": [
      "Clouds of tiny white insects on leaf undersides.",
      "Honeydew → sooty mould; virus vector risk.",
      "Chlorotic mottling when feeding pressure high."
    ],
    "symptomsUrdu": [
      "پتی کے نیچے کی طرف سفید کیڑوں کے بادل۔",
      "شہد کا پانی → سوٹی سڑن؛ وائرس ویکٹر خطرہ۔",
      "غذائی دبائو زیادہ ہو تو کلوروٹک چھپی ہوئی۔"
    ],
    "primaryProduct": "Actara 25 WG (Thiamethoxam)",
    "primaryDosage": "100 g / acre"
  },
  {
    "id": "cotton_thrips",
    "crop": "Cotton",
    "nameEnglish": "Thrips",
    "nameUrdu": "تھرپس",
    "causalOrganism": "Thrips tabaci and other flower thrips.",
    "yieldLoss": "Seedling stand loss; delayed maturity if early hit hard.",
    "severity": "Medium",
    "symptoms": [
      "Silvery streaks and crumpled leaves on seedlings.",
      "Distorted vegetative buds; scarred bracts.",
      "Early season damage more critical than late."
    ],
    "symptomsUrdu": [
      "بیجوں پر چاندی کی لکیریں اور گھڑی ہوئی پتیاں۔",
      "مسخ شدہ نباتی کلیاں؛ نشان والے براکٹس۔",
      "ابتدائی سیزن کا نقصان دیر سے زیادہ اہم ہے۔"
    ],
    "primaryProduct": "Confidor 200 SL",
    "primaryDosage": "150–200 ml / acre"
  },
  {
    "id": "cotton_jassid",
    "crop": "Cotton",
    "nameEnglish": "Jassid (Leaf Hopper)",
    "nameUrdu": "جیسڈ / پتی چھلانگ والا کیڑا",
    "causalOrganism": "Amrasca biguttula biguttula.",
    "yieldLoss": "10–25% if hopper burn hits main fruiting branches.",
    "severity": "Medium",
    "symptoms": [
      "Hopper burn: brown leaf margins curling downward.",
      "Toxic saliva causes bronze colour; stunted nodes.",
      "Severe on succulent growth after rain + N."
    ],
    "symptomsUrdu": [
      "ہوپر جلن: نیچے کی طرف گولائی کرنے والے براؤن پتی کے کنارے۔",
      "زہریلا رال برونز رنگ پیدا کرتا ہے؛ بونے ہوئے نوڈس۔",
      "بارش + N کے بعد رسیلی نشوونما پر شدید۔"
    ],
    "primaryProduct": "Confidor / Polytrin (Cypermethrin + dimethoate) per label",
    "primaryDosage": "Per local registered mix"
  },
  {
    "id": "cotton_pink_bollworm",
    "crop": "Cotton",
    "nameEnglish": "Pink Bollworm",
    "nameUrdu": "گلابی سنڈی",
    "causalOrganism": "Pectinophora gossypiella.",
    "yieldLoss": "20–60% lint loss in susceptible non-Bt or weak Bt backgrounds.",
    "severity": "Critical",
    "symptoms": [
      "Round exit holes in green and mature bolls.",
      "Pink larvae inside locules; stained lint.",
      "Second / third generation peaks late season."
    ],
    "symptomsUrdu": [
      "سبز اور پختہ بولز میں گول نکلنے کے سوراخ۔",
      "لوکیولز کے اندر گلابی لیویں؛ داغدار لنٹ۔",
      "دوسری / تیسری نسل دیر سیزن میں چوٹی پر۔"
    ],
    "primaryProduct": "Belt Expert (Flubendiamide + Chlorantraniliprole)",
    "primaryDosage": "Per label 200–250 ml / acre"
  },
  {
    "id": "cotton_american_bollworm",
    "crop": "Cotton",
    "nameEnglish": "American Bollworm",
    "nameUrdu": "امریکن سنڈی",
    "causalOrganism": "Helicoverpa armigera.",
    "yieldLoss": "15–45% depending on timing relative to boll formation.",
    "severity": "High",
    "symptoms": [
      "Large ragged holes in leaves and flower buds.",
      "Larvae bore into bolls leaving sawdust-like frass.",
      "Helicoverpa complex on cotton."
    ],
    "symptomsUrdu": [
      "پتیوں اور پھول کی کلیوں میں بڑے پھٹے ہوئے سوراخ۔",
      "لیویں بولز میں بور کرتی ہیں اور آڑ کی طرح فراس چھوڑتی ہیں۔",
      "کپاس پر Helicoverpa کمپلیکس۔"
    ],
    "primaryProduct": "Proclaim 5 SG (Emamectin benzoate)",
    "primaryDosage": "80 g / acre"
  },
  {
    "id": "cotton_spotted_bollworm",
    "crop": "Cotton",
    "nameEnglish": "Spotted Bollworm",
    "nameUrdu": "دھبے والی سنڈی",
    "causalOrganism": "Earias vittella / Earias insulana.",
    "yieldLoss": "10–30% late season quality loss.",
    "severity": "High",
    "symptoms": [
      "Bores square, flower and boll; webbing in terminals.",
      "Larvae with paired dark spots dorsally.",
      "Late season damage to late bolls."
    ],
    "symptomsUrdu": [
      "سکوائر، پھول اور بول میں بور کرتا ہے؛ ٹرمینلز میں ویبنگ۔",
      "ڈورسل پر جوڑے والے سیاہ دھبے والی لیویں۔",
      "دیر بولز کو دیر سیزن کا نقصان۔"
    ],
    "primaryProduct": "Emamectin benzoate 5 SG",
    "primaryDosage": "80 g / acre"
  },
  {
    "id": "cotton_armyworm",
    "crop": "Cotton",
    "nameEnglish": "Armyworm",
    "nameUrdu": "فوجی کیڑا",
    "causalOrganism": "Spodoptera litura / S. exigua complexes.",
    "yieldLoss": "Severe outbreaks can strip fields (>50% foliage).",
    "severity": "Critical",
    "symptoms": [
      "Window-paned leaves; marching larvae strips.",
      "Clusters feed at night; hide in soil by day.",
      "Can defoliate young cotton in outbreaks."
    ],
    "symptomsUrdu": [
      "ونڈو پینڈ پتیاں؛ مارچ کرنے والی لیویں کی پٹیں۔",
      "کلسٹر رات کو کھاتے ہیں؛ دن میں مٹی میں چھپتے ہیں۔",
      "آؤٹ بریکس میں جوان کپاس کو ڈیفولیٹ کر سکتا ہے۔"
    ],
    "primaryProduct": "Lufenuron 5 EC (IGR) + Emamectin sequence per IPM",
    "primaryDosage": "Per label sequence"
  },
  {
    "id": "cotton_red_cotton_bug",
    "crop": "Cotton",
    "nameEnglish": "Red Cotton Bug",
    "nameUrdu": "لال کپاس کیڑا",
    "causalOrganism": "Dysdercus cingulatus.",
    "yieldLoss": "5–15% lint staining; seed quality hit in retained seed.",
    "severity": "Medium",
    "symptoms": [
      "Clusters of red bugs on maturing bolls and seeds.",
      "Oil staining of lint; reduced germ if seed crop.",
      "Strong odour when disturbed."
    ],
    "symptomsUrdu": [
      "پختہ بولز اور بیجوں پر لال کیڑوں کے کلسٹر۔",
      "لنٹ کا تیل داغ؛ اگر بیج فصل تو کم جرمی۔",
      "پریشان ہونے پر تیز بو۔"
    ],
    "primaryProduct": "Cypermethrin 10 EC",
    "primaryDosage": "200–250 ml / acre"
  },
  {
    "id": "cotton_fusarium_wilt",
    "crop": "Cotton",
    "nameEnglish": "Fusarium Wilt",
    "nameUrdu": "فیوزیریم مرجھائ",
    "causalOrganism": "Fusarium oxysporum f. sp. vasinfectum.",
    "yieldLoss": "20–100% plants in infected patches over years.",
    "severity": "Critical",
    "symptoms": [
      "One-sided yellowing; vascular browning in roots.",
      "Wilting despite soil moisture; death in patches.",
      "Common in repeated cotton fields."
    ],
    "symptomsUrdu": [
      "ایک طرفہ پیلا پن؛ جڑوں میں ویسکولر براؤننگ۔",
      "مٹی کی نمی کے باوجود مرجھانا؛ پیچوں میں موت۔",
      "دہرائے گئے کپاس کھیتوں میں عام۔"
    ],
    "primaryProduct": "Carbendazim 12% + Thiram 65% WP (seed)",
    "primaryDosage": "3 g / kg seed"
  },
  {
    "id": "cotton_verticillium_wilt",
    "crop": "Cotton",
    "nameEnglish": "Verticillium Wilt",
    "nameUrdu": "ورٹیسیلیم مرجھائ",
    "causalOrganism": "Verticillium dahliae.",
    "yieldLoss": "10–40% yield loss; lint quality downgrade.",
    "severity": "High",
    "symptoms": [
      "Yellowing between veins; tan dead sectors on leaves.",
      "Brown streak in outer stem vascular ring when peeled.",
      "Worse in cool flowering weather."
    ],
    "symptomsUrdu": [
      "رگوں کے درمیان پیلا پن؛ پتیوں پر ٹین مردہ سیکٹرز۔",
      "چھلکے پر بیرونی تنے کے ویسکولر رنگ میں براؤن پٹی۔",
      "ٹھنڈے پھولنے والے موسم میں بدتر۔"
    ],
    "primaryProduct": "Propiconazole 25 EC (soil health + foliar where labelled)",
    "primaryDosage": "300 ml / acre foliar if approved"
  },
  {
    "id": "cotton_bacterial_blight",
    "crop": "Cotton",
    "nameEnglish": "Bacterial Blight",
    "nameUrdu": "بیکٹریائی جھلسن",
    "causalOrganism": "Xanthomonas citri pv. malvacearum.",
    "yieldLoss": "10–30% in epiphytotic seasons.",
    "severity": "High",
    "symptoms": [
      "Angular water-soaked leaf spots; blackened veins.",
      "Boll lesions with cracked ooze scars.",
      "Spread by wind-driven rain and cultivation wet."
    ],
    "symptomsUrdu": [
      "زاویہ دار پانی بھرا پتی دھبے؛ سیاہ رگیں۔",
      "بول لیزنز پھٹے ہوئے ooz اسکارز کے ساتھ۔",
      "ہوا سے چلائے گئے بارش اور گیلے کاشت سے پھیلتا ہے۔"
    ],
    "primaryProduct": "Copper oxychloride 50% WP",
    "primaryDosage": "2.5 kg / acre"
  },
  {
    "id": "cotton_alternaria_leaf_spot",
    "crop": "Cotton",
    "nameEnglish": "Alternaria Leaf Spot",
    "nameUrdu": "الٹرنیریا پتی دھبے",
    "causalOrganism": "Alternaria alternata / macrospora on cotton.",
    "yieldLoss": "5–20% indirect via defoliation and boll rot entry.",
    "severity": "Medium",
    "symptoms": [
      "Dark brown target spots with concentric rings.",
      "Premature defoliation; exposed bolls sunburn.",
      "Worse in rank, humid canopy."
    ],
    "symptomsUrdu": [
      "گہرے براؤن ٹارگٹ دھبے کنسنٹرک رنگوں کے ساتھ۔",
      "ابتدائی ڈیفولیشن؛ نمائش شدہ بولز سن برن۔",
      "رینک، نمدار کیپنی میں بدتر۔"
    ],
    "primaryProduct": "Mancozeb 75% WP + Azoxystrobin 250 SC (per label tank-mix)",
    "primaryDosage": "2 kg + 400 ml / acre (verify local label)"
  },
  {
    "id": "cotton_root_rot_cotton",
    "crop": "Cotton",
    "nameEnglish": "Root Rot",
    "nameUrdu": "جڑ سڑن",
    "causalOrganism": "Rhizoctonia, Pythium, Fusarium complexes.",
    "yieldLoss": "Patchy 10–40%.",
    "severity": "High",
    "symptoms": [
      "Sudden wilting; black mushy roots.",
      "Patches after waterlogging or herbicide stress.",
      "Seedling damping-off in cold wet sowing."
    ],
    "symptomsUrdu": [
      "اچانک مرجھانا؛ سیاہ گلی جڑیں۔",
      "واٹر لاگنگ یا ہربائسائڈ تنائو کے بعد پیچ۔",
      "ٹھنڈے گیلے بوائی میں بیجوں کا ڈیمپنگ آف۔"
    ],
    "primaryProduct": "Metalaxyl + Captan seed treatment",
    "primaryDosage": "Per label / kg seed"
  },
  {
    "id": "cotton_boll_rot",
    "crop": "Cotton",
    "nameEnglish": "Boll Rot (All types)",
    "nameUrdu": "بول سڑن",
    "causalOrganism": "Rhizopus, Aspergillus, Fusarium, Erwinia complexes.",
    "yieldLoss": "15–40% late season if rains at open boll.",
    "severity": "High",
    "symptoms": [
      "Water-soaked bolls turning dark; foul smell.",
      "Mix of bacteria / fungi after insect wounds or wet canopy.",
      "Lint discolouration."
    ],
    "symptomsUrdu": [
      "پانی بھرا بولز سیاہ ہوتے ہیں؛ بدبو۔",
      "کیڑے کے زخموں یا گیلے کیپنی کے بعد بیکٹریا / فنگائ کے مکس۔",
      "لنٹ رنگ بدلنا۔"
    ],
    "primaryProduct": "Mancozeb + Copper oxychloride tank-mix",
    "primaryDosage": "2 kg + 1.25 kg / acre (label check)"
  },
  {
    "id": "cotton_anthracnose",
    "crop": "Cotton",
    "nameEnglish": "Anthracnose",
    "nameUrdu": "اینثراکنوز",
    "causalOrganism": "Colletotrichum gossypii.",
    "yieldLoss": "10–25% on susceptible lines in wet years.",
    "severity": "Medium",
    "symptoms": [
      "Sunken dark lesions on stems / bolls; salmon spore masses wet.",
      "Gumming on petioles; twig dieback in nurseries.",
      "Rainy humid periods favour."
    ],
    "symptomsUrdu": [
      "تنوں / بولز پر ڈوبے سیاہ لیزنز؛ گیلے سلمن سپور ماسز۔",
      "پیٹایولز پر گمنگ؛ نرسریز میں ٹوگ ڈائی بیک۔",
      "بارشی نمدار ادوار پسند کرتے ہیں۔"
    ],
    "primaryProduct": "Azoxystrobin 250 SC + Mancozeb",
    "primaryDosage": "400 ml + 2 kg / acre"
  },
  {
    "id": "cotton_grey_mildew",
    "crop": "Cotton",
    "nameEnglish": "Grey Mildew",
    "nameUrdu": "سرمئی پھپھوندی",
    "causalOrganism": "Ramularia areola.",
    "yieldLoss": "10–30% in humid dense canopies.",
    "severity": "High",
    "symptoms": [
      "Grey velvet growth on lower leaf surfaces.",
      "Yellow blotches on upper surface opposite.",
      "Defoliation exposes bolls."
    ],
    "symptomsUrdu": [
      "نیچے پتی کی سطحوں پر سرمئی ولیٹ نشوونما۔",
      "اوپر کی سطح پر مخالف پیلے دھبے۔",
      "ڈیفولیشن بولز کو نمائش کرتی ہے۔"
    ],
    "primaryProduct": "Hexaconazole 5% SC",
    "primaryDosage": "300 ml / acre"
  },
  {
    "id": "cotton_cercospora_leaf_spot",
    "crop": "Cotton",
    "nameEnglish": "Cercospora Leaf Spot",
    "nameUrdu": "سرکوسپورا پتی دھبے",
    "causalOrganism": "Cercospora spp. on cotton.",
    "yieldLoss": "5–15% indirect via early defoliation.",
    "severity": "Medium",
    "symptoms": [
      "Angular grey-brown spots with purple border.",
      "Shot-hole appearance after centre drops.",
      "Lower canopy first."
    ],
    "symptomsUrdu": [
      "پربل بارڈر کے ساتھ زاویہ دار سرمئی براؤن دھبے۔",
      "سنٹر گرنے کے بعد شاٹ ہول کی ظاہری شکل۔",
      "نیچے کیپنی پہلے۔"
    ],
    "primaryProduct": "Azoxystrobin + Difenoconazole (Amistar Top)",
    "primaryDosage": "320 ml / acre"
  },
  {
    "id": "cotton_parawilt",
    "crop": "Cotton",
    "nameEnglish": "Parawilt",
    "nameUrdu": "پارا مرجھائ",
    "causalOrganism": "Complex: Fusarium + Meloidogyne incognita + potassium shortage.",
    "yieldLoss": "Highly variable patch losses.",
    "severity": "Medium",
    "symptoms": [
      "Sudden wilting without clear vascular discoloration.",
      "Linked to nematode + fungus + nutrition stress complex.",
      "Patches in sandy pockets."
    ],
    "symptomsUrdu": [
      "واضح ویسکولر رنگ بدلنے کے بغیر اچانک مرجھانا۔",
      "نیومیٹوڈ + فنگس + نیوٹریشن تنائو کمپلیکس سے جڑا۔",
      "رینڈی جیبوں میں پیچ۔"
    ],
    "primaryProduct": "Oxamyl / Fenamiphos nematicides where legally available — follow label strictly",
    "primaryDosage": "Per label only"
  },
  {
    "id": "cotton_cotton_aphids",
    "crop": "Cotton",
    "nameEnglish": "Cotton Aphids",
    "nameUrdu": "کپاس ماہی تیلے",
    "causalOrganism": "Aphis gossypii.",
    "yieldLoss": "Sooty lint discount + sticky picking; virus secondary in some areas.",
    "severity": "Medium",
    "symptoms": [
      "Curled leaves with sticky honeydew under colonies.",
      "Sooty mould on open bolls staining lint.",
      "Ants farming aphids along stems."
    ],
    "symptomsUrdu": [],
    "primaryProduct": "Pymetrozine 50% WG (Chess)",
    "primaryDosage": "120–160 g / acre"
  },
  {
    "id": "rice_rice_blast",
    "crop": "Rice",
    "nameEnglish": "Rice Blast",
    "nameUrdu": "چاول بلاسٹ",
    "causalOrganism": "Magnaporthe oryzae (Pyricularia oryzae).",
    "yieldLoss": "30–70% in susceptible varieties under blast weather.",
    "severity": "Critical",
    "symptoms": [
      "Spindle-shaped brown lesions with grey centres on leaves.",
      "Neck rot cuts off grain filling if neck infected.",
      "Lesions on collar and panicle branches."
    ],
    "symptomsUrdu": [
      "پتوں پر سرمئی مراکز کے ساتھ دھرے کی شکل کے بھورے زخم۔",
      "گردن کا سڑنا اگر گردن متاثر ہو تو دانے بھرنا بند کر دیتا ہے۔",
      "کالر اور پانچھ کی شاخوں پر زخم۔"
    ],
    "primaryProduct": "Nativo 75 WG",
    "primaryDosage": "200 g / acre"
  },
  {
    "id": "rice_blb",
    "crop": "Rice",
    "nameEnglish": "Bacterial Leaf Blight (BLB)",
    "nameUrdu": "بیکٹریائی پتی جھلسن (BLB)",
    "causalOrganism": "Xanthomonas oryzae pv. oryzae.",
    "yieldLoss": "20–50% in susceptible varieties + storms.",
    "severity": "Critical",
    "symptoms": [
      "Water-soaked stripes from tip down leaf margins.",
      "Milky bacterial ooze in morning; yellow later.",
      "Kresek phase can kill seedlings."
    ],
    "symptomsUrdu": [
      "پتی کے کناروں سے نوک تک پانی سے بھیگی ہوئی دھاریاں۔",
      "صبح میں دودھیا بیکٹیریل رساؤ؛ بعد میں پیلا۔",
      "کریسیک مرحلہ پودوں کو مار سکتا ہے۔"
    ],
    "primaryProduct": "Copper oxychloride 50% WP",
    "primaryDosage": "2.5 kg / acre"
  },
  {
    "id": "rice_brown_spot",
    "crop": "Rice",
    "nameEnglish": "Brown Spot",
    "nameUrdu": "بھورے دھبے",
    "causalOrganism": "Cochliobolus miyabeanus (Bipolaris oryzae).",
    "yieldLoss": "10–30% grain quality loss.",
    "severity": "High",
    "symptoms": [
      "Small circular brown spots with yellow halo on leaves.",
      "Also on glumes → dark discoloured grains.",
      "Common in K-deficient / poor soils."
    ],
    "symptomsUrdu": [
      "پتوں پر پیلے ہالہ کے ساتھ چھوٹے گول بھورے دھبے۔",
      "گلومز پر بھی → گہرے رنگ بدلے دانے۔",
      "K کی کمی / کمزور مٹیوں میں عام۔"
    ],
    "primaryProduct": "Propiconazole 25 EC",
    "primaryDosage": "300 ml / acre"
  },
  {
    "id": "rice_sheath_blight",
    "crop": "Rice",
    "nameEnglish": "Sheath Blight",
    "nameUrdu": "غلاف سڑن",
    "causalOrganism": "Rhizoctonia solani AG1-IA.",
    "yieldLoss": "10–25% average in dense transplanted rice.",
    "severity": "Medium",
    "symptoms": [
      "Oval green-grey lesions on leaf sheaths near water line.",
      "Mycelial 'web' between tillers.",
      "Lodging late season."
    ],
    "symptomsUrdu": [
      "پانی کی لکیر کے قریب پتی کے غلافوں پر بیضوی سبز-سرمئی زخم۔",
      "ٹلرز کے درمیان مائسیلیل 'جال'۔",
      "دیر سیزن میں لٹکنا۔"
    ],
    "primaryProduct": "Validamycin 3% L (e.g. Valimycin)",
    "primaryDosage": "2.0 L / acre"
  },
  {
    "id": "rice_tungro_virus",
    "crop": "Rice",
    "nameEnglish": "Tungro Virus",
    "nameUrdu": "ٹنگرو وائرس",
    "causalOrganism": "Rice tungro bacilliform + spherical virus complex.",
    "yieldLoss": "Up to 70% if early infection epidemic.",
    "severity": "Critical",
    "symptoms": [
      "Yellow-orange discolouration from tip downward.",
      "Stunted plants with reduced tillering.",
      "Green leafhopper vector (Nephotettix spp.)."
    ],
    "symptomsUrdu": [
      "نوک سے نیچے کی طرف پیلا-نارنجی رنگ بدلنا۔",
      "ٹلرنگ کم ہوئے بونے پودے۔",
      "سبز پتی ہوپر ویکٹر (Nephotettix ایس پی پی)۔"
    ],
    "primaryProduct": "Imidacloprid 200 SL",
    "primaryDosage": "150 ml / acre"
  },
  {
    "id": "rice_rice_hispa",
    "crop": "Rice",
    "nameEnglish": "Rice Hispa",
    "nameUrdu": "چاول ہسپا",
    "causalOrganism": "Dicladispa armigera.",
    "yieldLoss": "20–40% foliage loss if uncontrolled at vegetative stage.",
    "severity": "High",
    "symptoms": [
      "White parallel feeding scars (mines) on leaves.",
      "Grubs fold leaf tips; adults scrape epidermis.",
      "Severe whitening of whole fields."
    ],
    "symptomsUrdu": [
      "پتوں پر سفید متوازی غذائی نشانات (کانیں)۔",
      "لیویں پتی کی نوکیں موڑتی ہیں؛ بالغ ایپیڈرمس کھرچتے ہیں۔",
      "پورے کھیتوں کی شدید سفیدی۔"
    ],
    "primaryProduct": "Acephate 75% SP",
    "primaryDosage": "800 g–1 kg / acre"
  },
  {
    "id": "rice_stem_borer",
    "crop": "Rice",
    "nameEnglish": "Stem Borer (Yellow / Striped)",
    "nameUrdu": "تنا چھیدنے والی سنڈی",
    "causalOrganism": "Scirpophaga incertulas, Chilo suppressalis, etc.",
    "yieldLoss": "10–30% if dead hearts / white heads widespread.",
    "severity": "High",
    "symptoms": [
      "Dead heart in vegetative stage; white head at heading.",
      "Frass at tillers; larvae inside stem.",
      "Yellow (Scirpophaga) / striped (Chilo) species mix by region."
    ],
    "symptomsUrdu": [
      "نباتاتی مرحلے میں مردہ دل؛ سر نکلنے پر سفید سر۔",
      "ٹلرز میں فراس؛ تنے کے اندر لیویں۔",
      "علاقے کے لحاظ سے پیلی (Scirpophaga) / دھاری دار (Chilo) اقسام کا مرکب۔"
    ],
    "primaryProduct": "Ferterra / Chlorantraniliprole 18.5 SC",
    "primaryDosage": "150 ml / acre"
  },
  {
    "id": "rice_leaf_folder",
    "crop": "Rice",
    "nameEnglish": "Leaf Folder",
    "nameUrdu": "پتی موڑنے والی سنڈی",
    "causalOrganism": "Cnaphalocrocis medinalis.",
    "yieldLoss": "5–15% if heavy folding before boot.",
    "severity": "Medium",
    "symptoms": [
      "Larvae fold leaf longitudinally with silk.",
      "Scraping damage reduces photosynthetic area.",
      "Peaks in high N lush fields."
    ],
    "symptomsUrdu": [
      "لیویں ریشم سے پتی کو لمبائی میں موڑتی ہیں۔",
      "کھرچنے کا نقصان فوٹوسنتھیٹک علاقہ کم کرتا ہے۔",
      "زیادہ N والے گھنے کھیتوں میں عروج۔"
    ],
    "primaryProduct": "Emamectin benzoate 5 SG",
    "primaryDosage": "80 g / acre"
  },
  {
    "id": "rice_gall_midge",
    "crop": "Rice",
    "nameEnglish": "Gall Midge",
    "nameUrdu": "گال مڈج",
    "causalOrganism": "Orseolia oryzae.",
    "yieldLoss": "20–60% in endemic areas if synchronous planting broken.",
    "severity": "Critical",
    "symptoms": [
      "Silver shoot / onion leaf instead of normal tiller.",
      "Orange maggot inside elongated shoot.",
      "Loss of productive tillers."
    ],
    "symptomsUrdu": [
      "معمولی ٹلر کی بجائے چاندی کی ڈنٹھل / پیاز کا پتہ۔",
      "لمبی ڈنٹھل کے اندر نارنجی میگٹ۔",
      "پیداواری ٹلرز کا نقصان۔"
    ],
    "primaryProduct": "Lambda-cyhalothrin 2.5 EC",
    "primaryDosage": "200 ml / acre"
  },
  {
    "id": "rice_rice_hopper",
    "crop": "Rice",
    "nameEnglish": "Rice Hopper (Brown / White-backed)",
    "nameUrdu": "چاول ہاپر (بھورا / سفید پشت)",
    "causalOrganism": "Nilaparvata lugens, Sogatella furcifera.",
    "yieldLoss": "Major yield loss when hopper burn patches merge.",
    "severity": "Medium",
    "symptoms": [
      "Hopper burn circular patches ('hopper burn').",
      "Yellow / white adults at base of clumps.",
      "Honeydew + sooty mould at base."
    ],
    "symptomsUrdu": [
      "ہوپر جلن کے گول دھبے ('ہوپر برن')۔",
      "جھنڈوں کی بنیاد پر پیلے / سفید بالغ۔",
      "بنیاد پر شہد کا پانی + سوٹی سڑن۔"
    ],
    "primaryProduct": "Pymetrozine 50 WG",
    "primaryDosage": "120–160 g / acre"
  },
  {
    "id": "rice_rice_thrips",
    "crop": "Rice",
    "nameEnglish": "Rice Thrips",
    "nameUrdu": "چاول تھرپس",
    "causalOrganism": "Stenchaetothrips biformis.",
    "yieldLoss": "Stand reduction in dryDSR establishment.",
    "severity": "Medium",
    "symptoms": [
      "Rolling and browning of leaves especially direct-seeded rice.",
      "Silvery scars; stunted early growth.",
      "Dry weather favours."
    ],
    "symptomsUrdu": [
      "خاص طور پر براہ راست بوئے گئے چاول میں پتوں کا لپیٹنا اور بھوراپن۔",
      "چاندی کے نشانات؛ ابتدائی نشوونما میں بونا پن۔",
      "خشک موسم پسند کرتا ہے۔"
    ],
    "primaryProduct": "Imidacloprid 600 FS on seed",
    "primaryDosage": "Per label ml / kg seed"
  },
  {
    "id": "rice_root_knot_nematode",
    "crop": "Rice",
    "nameEnglish": "Root Knot Nematode",
    "nameUrdu": "جڑ گانٹھ نیماٹوڈ",
    "causalOrganism": "Meloidogyne graminicola.",
    "yieldLoss": "20–40% in infested patches.",
    "severity": "High",
    "symptoms": [
      "Galls on roots; stunting and yellowing patches.",
      "Wilting midday despite wet soil.",
      "Worse sandy fields after susceptible vegetables."
    ],
    "symptomsUrdu": [
      "جڑوں پر گانٹھیں؛ بونا پن اور پیلے دھبے۔",
      "گیلی مٹی کے باوجود دوپہر میں مرجھانا۔",
      "حساس سبزیوں کے بعد ریتلے کھیتوں میں زیادہ خراب۔"
    ],
    "primaryProduct": "Abamectin 1.8 EC",
    "primaryDosage": "1.0–1.2 L / acre"
  },
  {
    "id": "rice_false_smut",
    "crop": "Rice",
    "nameEnglish": "False Smut",
    "nameUrdu": "جھوٹی دودھی",
    "causalOrganism": "Ustilaginoidea virens.",
    "yieldLoss": "5–15% quality loss; higher in hybrid rice.",
    "severity": "Medium",
    "symptoms": [
      "Orange / velvety spore balls replace individual grains.",
      "Toxin concerns for feed; cosmetic milled rice issue.",
      "Humid heading + high N."
    ],
    "symptomsUrdu": [
      "نارنجی / مخملی سپور گیندیں انفرادی دانوں کی جگہ لیتی ہیں۔",
      "فیڈ کے لیے ٹاکسن تشویش؛ پسے ہوئے چاول کا کاسمیٹک مسئلہ۔",
      "نم سر نکلنا + زیادہ N۔"
    ],
    "primaryProduct": "Hexaconazole 5% SC",
    "primaryDosage": "300 ml / acre"
  },
  {
    "id": "rice_sheath_rot",
    "crop": "Rice",
    "nameEnglish": "Sheath Rot",
    "nameUrdu": "غلاف سڑن (فنجائی)",
    "causalOrganism": "Sarocladium oryzae.",
    "yieldLoss": "10–40% unfilled grains in susceptible hybrids.",
    "severity": "High",
    "symptoms": [
      "Oblique discoloured lesions on uppermost leaf sheath enclosing panicle.",
      "Incomplete panicle exsertion; rotten young grains.",
      "Foul smell in humid hybrid rice."
    ],
    "symptomsUrdu": [
      "پانچھ کو گھیرے ہوئے اوپری پتی کے غلاف پر ترچھے رنگ بدلے زخم۔",
      "نامکمل پانچھ نکلنا؛ سڑے ہوئے جوان دانے۔",
      "نم ہائبرڈ چاول میں بد بو۔"
    ],
    "primaryProduct": "Carbendazim 50% WP + Mancozeb",
    "primaryDosage": "400 g + 2 kg / acre"
  },
  {
    "id": "rice_bakanae",
    "crop": "Rice",
    "nameEnglish": "Bakanae Disease",
    "nameUrdu": "بکانے / لمبا بونا",
    "causalOrganism": "Fusarium fujikuroi (Gibberella fujikuroi).",
    "yieldLoss": "5–20% hills infected from bad seed lot.",
    "severity": "Medium",
    "symptoms": [
      "Abnormally tall lanky plants among normal hills.",
      "Pale yellow; later may die or lodge.",
      "Infected seed-borne Gibberella fujikuroi."
    ],
    "symptomsUrdu": [
      "معمولی ہلز میں غیر معمولی لمبے پتلے پودے۔",
      "پیلا؛ بعد میں مر سکتے ہیں یا لٹک سکتے ہیں۔",
      "متاثرہ بیج سے Gibberella fujikuroi۔"
    ],
    "primaryProduct": "Carboxin + Thiram seed treatment (Vitavax type)",
    "primaryDosage": "2–3 g / kg seed"
  },
  {
    "id": "rice_dirty_panicle",
    "crop": "Rice",
    "nameEnglish": "Dirty Panicle",
    "nameUrdu": "گندا پانچ",
    "causalOrganism": "Alternaria, Curvularia, Epicoccum complexes on exudates.",
    "yieldLoss": "Quality discount; yield minor direct loss.",
    "severity": "Medium",
    "symptoms": [
      "Dark sooty growth on glumes at maturity.",
      "Multiple weak fungi on honeydew / pollen substrate.",
      "Grade downgrade at mill."
    ],
    "symptomsUrdu": [
      "پختگی پر گلومز پر گہری سوٹی نشوونما۔",
      "شہد کے پانی / پولن سبسٹریٹ پر متعدد کمزور فنگی۔",
      "مل میں معیار گرنا۔"
    ],
    "primaryProduct": "Propiconazole + Mancozeb at late milk if allowed",
    "primaryDosage": "300 ml + 2 kg / acre"
  },
  {
    "id": "rice_grain_discoloration",
    "crop": "Rice",
    "nameEnglish": "Grain Discoloration",
    "nameUrdu": "اناج رنگ بدلنا",
    "causalOrganism": "Complex fungi + bacteria on senescing tissues.",
    "yieldLoss": "10–25% quality loss in humid ripening.",
    "severity": "Medium",
    "symptoms": [
      "Various colours on hulls (brown, black, orange).",
      "Multiple pathogens + nutrient stress mix.",
      "Milling quality suffers."
    ],
    "symptomsUrdu": [
      "چھلکوں پر مختلف رنگ (بھورا، سیاہ، نارنجی)۔",
      "متعدد پیتھوجنز + غذائیت کا تناؤ مرکب۔",
      "پسائی کا معیار متاثر ہوتا ہے۔"
    ],
    "primaryProduct": "Tebuconazole + Copper oxychloride (per label)",
    "primaryDosage": "300 ml + 1.25 kg / acre"
  },
  {
    "id": "rice_udbatta",
    "crop": "Rice",
    "nameEnglish": "Udbatta Disease",
    "nameUrdu": "ادبٹا / بانجھ پھول",
    "causalOrganism": "Ephelis oryzae (Udbatta claviceps).",
    "yieldLoss": "High localised loss on susceptible landraces.",
    "severity": "Medium",
    "symptoms": [
      "Velvety black fungal growth replacing florets in panicle.",
      "Partially exserted panicle; sterile grains.",
      "Humid coastal / eastern belts."
    ],
    "symptomsUrdu": [
      "پانچھ میں پھولوں کی جگہ مخملی سیاہ فنگل نشوونما۔",
      "جزوی طور پر نکلا پانچھ؛ بانجھ دانے۔",
      "نم ساحلی / مشرقی بیلٹس۔"
    ],
    "primaryProduct": "Copper oxychloride + Mancozeb",
    "primaryDosage": "1.25 kg + 2 kg / acre"
  },
  {
    "id": "rice_neck_blast",
    "crop": "Rice",
    "nameEnglish": "Rice Blast Neck Rot",
    "nameUrdu": "گردن بلاسٹ",
    "causalOrganism": "Magnaporthe oryzae (neck blast stage).",
    "yieldLoss": "40–80% loss on individual hills if neck cut.",
    "severity": "Critical",
    "symptoms": [
      "Brown lesion girdles neck below panicle.",
      "Panicle breaks / hangs; chaffy grains.",
      "Most yield-critical blast form."
    ],
    "symptomsUrdu": [
      "بھورا زخم پانچھ کے نیچے گردن کو گھیرتا ہے۔",
      "پانچھ ٹوٹتا / لٹکتا ہے؛ بھوسا دانے۔",
      "بلاسٹ کی سب سے زیادہ پیداوار اہم شکل۔"
    ],
    "primaryProduct": "Tricyclazole 75% WP",
    "primaryDosage": "600 g / acre"
  },
  {
    "id": "rice_stem_rot",
    "crop": "Rice",
    "nameEnglish": "Stem Rot",
    "nameUrdu": "تنا سڑن",
    "causalOrganism": "Sclerotium oryzae (Magnaporthe salvinii).",
    "yieldLoss": "10–30% in high N dense fields with stagnant water.",
    "severity": "High",
    "symptoms": [
      "Blackened decayed sheath at water line; lodging.",
      "Numerous sclerotia float after drain.",
      "Foul smell in dense crop."
    ],
    "symptomsUrdu": [
      "پانی کی لکیر پر سیاہ گلا ہوا غلاف؛ لٹکنا۔",
      "نکاسی کے بعد متعدد اسکلیروشیا تیرتے ہیں۔",
      "گھنی فصل میں بد بو۔"
    ],
    "primaryProduct": "Carbendazim 50% WP",
    "primaryDosage": "500 g / acre"
  }
];

/** Full Disease.id → Wikimedia (or similar) image URL, used when seeding Firestore. */
export const DISEASE_IMAGE_URLS: Record<string, string> = {
  // —— Wheat ——
  wheat_yellow_rust: "https://upload.wikimedia.org/wikipedia/commons/c/c2/2_puccinia_striiformis_westend_18.10.jpg",
  wheat_brown_rust: "https://upload.wikimedia.org/wikipedia/commons/5/54/Bruine_roest_op_tarwe_%28Puccinia_recondita_f.sp._tritici_on_Triticum_aestivum%29.jpg",
  wheat_stem_rust: "https://upload.wikimedia.org/wikipedia/commons/f/f7/Avena_strigosa_primary_leaf_inoculated_with_oat_stem_rust.jpg",
  wheat_loose_smut: "https://upload.wikimedia.org/wikipedia/commons/8/86/Ustilago_tritici.jpg",
  wheat_powdery_mildew: "https://upload.wikimedia.org/wikipedia/commons/2/21/Blumeria_graminis_on_winter_wheat.JPG",
  wheat_septoria_leaf_blotch: "https://upload.wikimedia.org/wikipedia/commons/c/c2/Zymoseptoria_tritici.jpg",
  wheat_fusarium_head_blight: "https://upload.wikimedia.org/wikipedia/commons/1/1e/Wheat_scab.jpg",
  wheat_karnal_bunt: "https://upload.wikimedia.org/wikipedia/commons/3/32/Karnal_bunt_spore.jpg",
  wheat_flag_smut: "https://upload.wikimedia.org/wikipedia/commons/9/9a/Ustilago_a1.jpg",
  wheat_leaf_blight: "https://upload.wikimedia.org/wikipedia/commons/6/6d/Diseases_of_wheat%2C_oats%2C_barley%2C_and_rye_%281960%29_%2820786070559%29.jpg",
  wheat_root_rot: "https://upload.wikimedia.org/wikipedia/commons/a/aa/CSIRO_ScienceImage_11263_White_heads_of_wheat_caused_by_Fusarium_crown_rot.jpg",
  wheat_black_point: "https://upload.wikimedia.org/wikipedia/commons/1/1e/Wheat_scab.jpg",
  wheat_alternaria_leaf_blight: "https://upload.wikimedia.org/wikipedia/commons/9/9c/Septoria-tritici.jpg",
  wheat_cephalosporium_stripe: "https://upload.wikimedia.org/wikipedia/commons/9/9a/Barley_Yellow_Dwarf_Virus_in_wheat.jpg",
  wheat_wheat_streak_mosaic: "https://upload.wikimedia.org/wikipedia/commons/e/e6/Jipm1-00j1-fig3.png",
  wheat_barley_yellow_dwarf: "https://upload.wikimedia.org/wikipedia/commons/9/9a/Barley_Yellow_Dwarf_Virus_in_wheat.jpg",
  wheat_bacterial_leaf_blight: "https://upload.wikimedia.org/wikipedia/commons/6/6b/Xanthomonas-disease.jpg",
  wheat_crown_rot: "https://upload.wikimedia.org/wikipedia/commons/a/aa/CSIRO_ScienceImage_11263_White_heads_of_wheat_caused_by_Fusarium_crown_rot.jpg",
  wheat_tan_spot: "https://upload.wikimedia.org/wikipedia/commons/3/32/Wheat_tan_spot.JPG",
  wheat_snow_mold: "https://upload.wikimedia.org/wikipedia/commons/b/bf/Microdochium%20nivale%20(01).jpg",
  // —— Cotton ——
  cotton_clcv: "https://upload.wikimedia.org/wikipedia/commons/9/95/Hong_Kong_Okra_Aug_25_2012.JPG",
  cotton_whitefly: "https://upload.wikimedia.org/wikipedia/commons/0/01/Bemisia_tabaci_from_USDA_1.jpg",
  cotton_thrips: "https://upload.wikimedia.org/wikipedia/commons/1/1b/Thrips_tabaci.jpg",
  cotton_jassid: "https://upload.wikimedia.org/wikipedia/commons/7/70/Cicadella_viridis.jpg",
  cotton_pink_bollworm: "https://upload.wikimedia.org/wikipedia/commons/b/bb/20181108-APHIS-LSC-0396.jpeg",
  cotton_american_bollworm: "https://upload.wikimedia.org/wikipedia/commons/8/82/Helicoverpa_armigera_caterpillar_Albano.jpg",
  cotton_spotted_bollworm: "https://upload.wikimedia.org/wikipedia/commons/2/27/Helicoverpa_armigera_final_instar.jpg",
  cotton_armyworm: "https://upload.wikimedia.org/wikipedia/commons/2/27/Spodoptera_litura_larvae.jpg",
  cotton_red_cotton_bug: "https://upload.wikimedia.org/wikipedia/commons/b/b1/06-Indian-Insect-Life_-_Harold_Maxwell-Lefroy_-_Dysdercus-cingulatus.jpg",
  cotton_fusarium_wilt: "https://upload.wikimedia.org/wikipedia/commons/f/f7/Wilt%20disease%20of%20cotton%2C%20watermelon%2C%20and%20cowpea%20(Neocosmospora%20nov.%20gen.)%20(1899)%20(14598498417).jpg",
  cotton_verticillium_wilt: "https://upload.wikimedia.org/wikipedia/commons/f/f7/Wilt%20disease%20of%20cotton%2C%20watermelon%2C%20and%20cowpea%20(Neocosmospora%20nov.%20gen.)%20(1899)%20(14598498417).jpg",
  cotton_bacterial_blight: "https://upload.wikimedia.org/wikipedia/commons/6/6b/Xanthomonas-disease.jpg",
  cotton_alternaria_leaf_spot: "https://upload.wikimedia.org/wikipedia/commons/9/9c/Cochliobolus_miyabeanus.jpg",
  cotton_root_rot_cotton: "https://upload.wikimedia.org/wikipedia/commons/f/f6/Meloidogyne_incognita_galls_%2801%29.jpg",
  cotton_boll_rot: "https://upload.wikimedia.org/wikipedia/commons/1/1e/Wheat_scab.jpg",
  cotton_anthracnose: "https://upload.wikimedia.org/wikipedia/commons/b/b8/Colletotrichum_gossypii.jpg",
  cotton_grey_mildew: "https://upload.wikimedia.org/wikipedia/commons/7/74/Barleypowderymildew.jpg",
  cotton_cercospora_leaf_spot: "https://upload.wikimedia.org/wikipedia/commons/1/1e/Blumeria_graminis_on_leaf.jpg",
  cotton_parawilt: "https://upload.wikimedia.org/wikipedia/commons/f/f7/Wilt%20disease%20of%20cotton%2C%20watermelon%2C%20and%20cowpea%20(Neocosmospora%20nov.%20gen.)%20(1899)%20(14598498417).jpg",
  cotton_cotton_aphids: "https://upload.wikimedia.org/wikipedia/commons/7/7b/CSIRO%20ScienceImage%207331%20Aphids%20on%20cotton%207.jpg",
  // —— Rice ——
  rice_rice_blast: "https://upload.wikimedia.org/wikipedia/commons/b/b0/Rice_blast_symptoms.jpg",
  rice_blb: "https://upload.wikimedia.org/wikipedia/commons/6/6b/Xanthomonas-disease.jpg",
  rice_brown_spot: "https://upload.wikimedia.org/wikipedia/commons/9/9c/Cochliobolus_miyabeanus.jpg",
  rice_sheath_blight: "https://upload.wikimedia.org/wikipedia/commons/1/15/RiceSheathArk.jpg",
  rice_tungro_virus: "https://upload.wikimedia.org/wikipedia/commons/2/24/Rice_plants_affected_by_tungro_disease1.jpg",
  rice_rice_hispa: "https://upload.wikimedia.org/wikipedia/commons/1/1a/Rice_Hispa_%286282950178%29.jpg",
  rice_stem_borer: "https://upload.wikimedia.org/wikipedia/commons/0/0f/LPCC-744-Arr%C3%B2s_afectat_per_Chilo_supressalis.jpg",
  rice_leaf_folder: "https://upload.wikimedia.org/wikipedia/commons/3/38/Rice_Leaf_Roller.JPG",
  rice_gall_midge: "https://upload.wikimedia.org/wikipedia/commons/0/0f/LPCC-744-Arr%C3%B2s_afectat_per_Chilo_supressalis.jpg",
  rice_rice_hopper: "https://upload.wikimedia.org/wikipedia/commons/d/d6/Nilaparvata_lugens_-_Brown_planthopper_-_UGA5190055.jpg",
  rice_rice_thrips: "https://upload.wikimedia.org/wikipedia/commons/1/1b/Thrips_tabaci.jpg",
  rice_root_knot_nematode: "https://upload.wikimedia.org/wikipedia/commons/f/f6/Meloidogyne_incognita_galls_%2801%29.jpg",
  rice_false_smut: "https://upload.wikimedia.org/wikipedia/commons/4/4f/False_smut_on_rice_in_central_Vietnam.jpg",
  rice_sheath_rot: "https://upload.wikimedia.org/wikipedia/commons/8/84/Sarocladium_oryzae.jpg",
  rice_bakanae: "https://upload.wikimedia.org/wikipedia/commons/d/d1/Bakanae_Disease_sporulation_JIRCAS.jpg",
  rice_dirty_panicle: "https://upload.wikimedia.org/wikipedia/commons/d/d6/Nilaparvata_lugens_-_Brown_planthopper_-_UGA5190055.jpg",
  rice_grain_discoloration: "https://upload.wikimedia.org/wikipedia/commons/9/9c/Cochliobolus_miyabeanus.jpg",
  rice_udbatta: "https://upload.wikimedia.org/wikipedia/commons/5/58/U.Virens.jpg",
  rice_neck_blast: "https://upload.wikimedia.org/wikipedia/commons/b/b0/Rice_blast_symptoms.jpg",
  rice_stem_rot: "https://upload.wikimedia.org/wikipedia/commons/1/15/RiceSheathArk.jpg",
};
