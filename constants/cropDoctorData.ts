export type CropDoctorDisease = {
  id: string;
  name: string;
  nameUr: string;
  severity: string;
  symptoms: string;
  symptomsUr: string;
  description: string;
  descriptionUr: string;
  cure: string;
  cureUr: string;
  image: string;
};

export type CropDoctorCrop = {
  id: string;
  name: string;
  nameUr: string;
  emoji: string;
  subtitle: string;
  subtitleUr: string;
  overview: string;
  overviewUr: string;
  healthyImage: string;
  unhealthyImage: string;
  diseases: CropDoctorDisease[];
};

export const CROP_DOCTOR_CROPS: CropDoctorCrop[] = [
  {
    id: "wheat",
    name: "Wheat",
    nameUr: "گندم",
    emoji: "🌾",
    subtitle: "Rust, blight and fungal disease guidance",
    subtitleUr: "زنگ، بلائٹ اور فنگل بیماری کی رہنمائی",
    overview:
      "Wheat is vulnerable to rusts and blights when humidity is high. Early detection and cultural control are essential.",
    overviewUr:
      "جب نمی زیادہ ہوتی ہے تو گندم زنگ اور بلائٹ کے لئے حساس ہوتی ہے۔ ابتدائی پتہ لگانا اور فصل کی نگہداشت ضروری ہے۔",
    healthyImage: "https://upload.wikimedia.org/wikipedia/commons/8/81/Wheat_plot.jpg",
    unhealthyImage: "https://upload.wikimedia.org/wikipedia/commons/1/11/Stripe_rust_on_wheat_leaves.jpg",
    diseases: [
      {
        id: "yellow-rust",
        name: "Yellow Rust",
        nameUr: "پیلا زنگ",
        severity: "Moderate",
        symptoms: "Yellow-orange powdery pustules on leaves and leaf sheaths.",
        symptomsUr: "پتوں اور پتوں کے خول پر زرد اور نارنجی داغدار دانے بن جاتے ہیں۔",
        description:
          "Yellow rust is a fungal disease that weakens wheat leaves, reducing photosynthesis and grain filling.",
        descriptionUr:
          "پیلا زنگ ایک فنگل بیماری ہے جو گندم کے پتے کمزور کر دیتی ہے اور فوٹو سنتھیس اور دانے بھرنے کو متاثر کرتی ہے۔",
        cure:
          "Grow resistant varieties, use balanced nitrogen, remove volunteer wheat, and apply a fungicide when early pustules appear.",
        cureUr:
          "مزاحم اقسام اُگائیں، متوازن نائٹروجن استعمال کریں، خودبخود اگے گندم کو ہٹائیں، اور جب ابتدائی دانے ظاہر ہوں تو فنجسائڈ کا استعمال کریں۔",
        image: "https://upload.wikimedia.org/wikipedia/commons/1/11/Stripe_rust_on_wheat_leaves.jpg",
      },
      {
        id: "leaf-rust",
        name: "Leaf Rust",
        nameUr: "پتے کا زنگ",
        severity: "Moderate",
        symptoms: "Small reddish-brown spots appear on the leaf surface and later form pustules.",
        symptomsUr: "پتوں کی سطح پر چھوٹے سرخ-بھورے دھبے بنتے ہیں جو بعد میں پھوڑے بن جاتے ہیں۔",
        description:
          "Leaf rust spreads quickly in warm, humid weather and can reduce yield if left unmanaged.",
        descriptionUr:
          "پتے کا زنگ گرم، مرطوب موسم میں تیزی سے پھیلتا ہے اور اگر بروقت علاج نہ ہو تو پیداوار کم ہو سکتی ہے۔",
        cure:
          "Rotate crops, keep fields free of debris, and apply protective fungicides in the early infection stage.",
        cureUr:
          "فصلوں کی گردش کریں، میدان کو ملبے سے صاف رکھیں، اور ابتدائی انفیکشن میں حفاظتی فنجسائڈ لگائیں۔",
        image: "https://upload.wikimedia.org/wikipedia/commons/e/e2/Leaf_rust_on_wheat.jpg",
      },
      {
        id: "stem-rust",
        name: "Stem Rust",
        nameUr: "ڈنٹھل کا زنگ",
        severity: "High",
        symptoms: "Elongated reddish-brown pustules on stems, leaf sheaths, and leaves.",
        symptomsUr: "ڈنٹھل، پتوں کے خول اور پتوں پر لمبے سرخ-بھورے پھوڑے بن جاتے ہیں۔",
        description:
          "Stem rust attacks the stems and leaves, causing plants to weaken and reducing grain quality.",
        descriptionUr:
          "ڈنٹھل کا زنگ ڈنٹھل اور پتوں پر حملہ کرتا ہے، جس سے پودے کمزور ہو جاتے ہیں اور دانا خراب ہوتا ہے۔",
        cure:
          "Plant rust-resistant seed, remove diseased volunteers, and apply an approved rust fungicide.",
        cureUr:
          "زنگ سے مزاحم بیج لگائیں، بیمار پودوں کو ہٹائیں، اور منظوری شدہ زنگ فنجسائڈ استعمال کریں۔",
        image: "https://upload.wikimedia.org/wikipedia/commons/5/57/Stem_rust_on_wheat.jpg",
      },
    ],
  },
  {
    id: "rice",
    name: "Rice",
    nameUr: "چاول",
    emoji: "🌾",
    subtitle: "Blast, bacterial blight and sheath organism care",
    subtitleUr: "بلاسٹ، بیکٹیریل بلیٹ اور شیٹھ بیماری کی دیکھ بھال",
    overview:
      "Rice paddies need careful water and fertilizer management to reduce blast and bacterial diseases.",
    overviewUr:
      "چاول کے کھیتوں میں بلاسٹ اور بیکٹیریل بیماریوں کو کم کرنے کے لئے پانی اور کھاد کی احتیاط ضروری ہے۔",
    healthyImage: "https://upload.wikimedia.org/wikipedia/commons/7/77/Rice_field_in_South_India.jpg",
    unhealthyImage: "https://upload.wikimedia.org/wikipedia/commons/1/10/Rice_blast.jpg",
    diseases: [
      {
        id: "rice-blast",
        name: "Rice Blast",
        nameUr: "چاول بلاسٹ",
        severity: "High",
        symptoms: "Diamond-shaped lesions on leaves that turn grayish and have dark borders.",
        symptomsUr: "پتوں پر ہیرے نما داغ بن جاتے ہیں جو سرمئی ہو کر سیاہ کناروں کے ساتھ بنتے ہیں۔",
        description:
          "Rice blast is caused by a fungus and can destroy leaves, nodes, and panicles in a single season.",
        descriptionUr:
          "چاول بلاسٹ ایک فنجس کی وجہ سے ہوتا ہے اور ایک ہی سیزن میں پتے، گٹھیاں اور کان نقصان پہنچا سکتا ہے۔",
        cure:
          "Plant resistant varieties, avoid excess nitrogen, keep proper spacing, and apply fungicide at the earliest sign.",
        cureUr:
          "مزاحم اقسام لگائیں، زیادہ نائٹروجن سے بچیں، مناسب فاصلہ رکھیں، اور ابتدا میں فنجسائڈ لگائیں۔",
        image: "https://upload.wikimedia.org/wikipedia/commons/1/10/Rice_blast.jpg",
      },
      {
        id: "bacterial-leaf-blight",
        name: "Bacterial Leaf Blight",
        nameUr: "بیکٹیریل لیف بلیٹ",
        severity: "High",
        symptoms: "Yellow stripes starting at tips and spreading down the leaf.",
        symptomsUr: "پتی کے نوک سے زرد پٹی شروع ہوتی ہے اور نیچے کی طرف پھیلتی ہے۔",
        description:
          "This bacterial disease spreads in standing water and can kill plants if severe.",
        descriptionUr:
          "یہ بیکٹیریل بیماری کھڑے پانی میں پھیلتی ہے اور شدید ہونے پر پودے مار سکتی ہے۔",
        cure:
          "Use clean seed, avoid heavy nitrogen, maintain drainage, and remove infected plants.",
        cureUr:
          "صاف بیج استعمال کریں، زیادہ نائٹروجن سے بچیں، نکاس برقرار رکھیں، اور متاثرہ پودے ہٹائیں۔",
        image: "https://upload.wikimedia.org/wikipedia/commons/8/87/Bacterial_leaf_blight_on_rice.jpg",
      },
      {
        id: "sheath-blight",
        name: "Sheath Blight",
        nameUr: "شیٹھ بلائٹ",
        severity: "Moderate",
        symptoms: "Irregular greenish-gray lesions on leaf sheaths that later turn brown.",
        symptomsUr: "پتی کے خول پر بے قاعدہ سبز-سرمئی پیچ بنتے ہیں جو بعد میں بھورے ہو جاتے ہیں۔",
        description:
          "Sheath blight is caused by a fungus and thrives in dense, humid rice stands.",
        descriptionUr:
          "شیٹھ بلائٹ ایک فنجس کی وجہ سے ہوتی ہے اور گھنے، نم چاول کے کھیتوں میں پھلتی ہے۔",
        cure:
          "Improve spacing, lower nitrogen, and apply fungicide to protect the lower canopy.",
        cureUr:
          "فاصلہ بہتر کریں، نائٹروجن کم کریں، اور نچلی شاخوں کی حفاظت کے لئے فنجسائڈ لگائیں۔",
        image: "https://upload.wikimedia.org/wikipedia/commons/3/35/Sheath_blight_on_rice.jpg",
      },
    ],
  },
  {
    id: "cotton",
    name: "Cotton",
    nameUr: "کپاس",
    emoji: "🧵",
    subtitle: "Leaf curl, bollworm and wilt control advice",
    subtitleUr: "پتے کے مڑنے، بولوورم اور وِلٹ کنٹرول مشورہ",
    overview:
      "Cotton fields require pest scouting and good sanitation to prevent virus spread and insect damage.",
    overviewUr:
      "کپاس کے کھیتوں میں کیڑے مکوڑوں کی نگرانی اور صفائی وائرس کے پھیلاؤ اور نقصان کو روکنے کے لئے ضروری ہے۔",
    healthyImage: "https://upload.wikimedia.org/wikipedia/commons/8/8f/Cotton_Field.jpg",
    unhealthyImage: "https://upload.wikimedia.org/wikipedia/commons/7/74/Cotton_leaf_curl_virus.jpg",
    diseases: [
      {
        id: "cotton-leaf-curl-virus",
        name: "Cotton Leaf Curl Virus",
        nameUr: "کپاس لیف کرل وائرس",
        severity: "High",
        symptoms: "Curling, thickened leaves with yellowing and distorted growth.",
        symptomsUr: "پتے مڑ جاتے ہیں، موٹے ہو جاتے ہیں، زردی اور غیر معمولی نشوونما ہوتی ہے۔",
        description:
          "This virus spreads by whiteflies and causes serious yield losses if not managed early.",
        descriptionUr:
          "یہ وائرس سفید مکھیوں کے ذریعے پھیلتا ہے اور اگر جلد نہ روکا جائے تو پیداوار انتہائی کم کر دیتا ہے۔",
        cure:
          "Remove infected plants, control whiteflies, and use resistant varieties and biopesticides.",
        cureUr:
          "متاثرہ پودے ہٹائیں، سفید مکھیوں پر قابو پائیں، اور مزاحم اقسام و بایوپیسٹائس استعمال کریں۔",
        image: "https://upload.wikimedia.org/wikipedia/commons/7/74/Cotton_leaf_curl_virus.jpg",
      },
      {
        id: "bollworm",
        name: "Bollworm",
        nameUr: "بولوورم",
        severity: "Moderate",
        symptoms: "Holes in bolls, missing lint, and premature boll opening.",
        symptomsUr: "بولز میں سوراخ، کپاس کی کمی، اور قبل از وقت کھلے بولز ہوتے ہیں۔",
        description:
          "Bollworms damage cotton bolls and can reduce both yield and fiber quality.",
        descriptionUr:
          "بولوورم کپاس کے بولز کو نقصان پہنچاتے ہیں اور پیداوار اور فائبر معیار دونوں کم کر دیتے ہیں۔",
        cure:
          "Monitor fields weekly, release natural predators, and spray insecticide when larvae are active.",
        cureUr:
          "میدانوں کا ہفتہ وار معائنہ کریں، قدرتی شکاری جاری کریں، اور لارو کی سرگرمی پر کیڑے مار سپرے کریں۔",
        image: "https://upload.wikimedia.org/wikipedia/commons/4/4f/Helicoverpa_armigera_larva.png",
      },
      {
        id: "verticillium-wilt",
        name: "Verticillium Wilt",
        nameUr: "ورٹیشیلئم وِلٹ",
        severity: "Moderate",
        symptoms: "Yellowing and wilting of leaves, often starting on older foliage.",
        symptomsUr: "پتوں کا زرد ہونا اور وِلٹنگ، اکثر پرانے پتوں سے شروع ہوتی ہے۔",
        description:
          "Verticillium wilt is a soil-borne fungus that clogs water flow and causes plants to wilt.",
        descriptionUr:
          "ورٹیشیلئم وِلٹ مٹی میں موجود فنجس ہے جو پانی کی فراہمی کو بند کر دیتا ہے اور پودے وِلٹ کر جاتے ہیں۔",
        cure:
          "Use crop rotation, clean seed, and improve soil drainage to reduce wilt pressure.",
        cureUr:
          "فصلوں کی گردش کریں، صاف بیج استعمال کریں، اور مٹی کی نکاسی بہتر کریں تاکہ وِلٹ کم ہو۔",
        image: "https://upload.wikimedia.org/wikipedia/commons/2/24/Cotton_verticillium_wilt.jpg",
      },
    ],
  },
  {
    id: "sugarcane",
    name: "Sugarcane",
    nameUr: "گنا",
    emoji: "🍬",
    subtitle: "Red rot, smut and wilt disease guidance",
    subtitleUr: "ریڈ روٹ، اسمت اور وِلٹ بیماری کی رہنمائی",
    overview:
      "Sugarcane needs disease-free seed and careful field hygiene to avoid rot and smut outbreaks.",
    overviewUr:
      "گنے کو بیماری سے پاک بیج اور میدان کی صفائی کی ضرورت ہوتی ہے تاکہ روٹ اور اسمت سے بچا جا سکے۔",
    healthyImage: "https://upload.wikimedia.org/wikipedia/commons/3/33/Sugarcane_field.jpg",
    unhealthyImage: "https://upload.wikimedia.org/wikipedia/commons/a/a9/Red_rot_disease_in_sugarcane.jpg",
    diseases: [
      {
        id: "red-rot",
        name: "Red Rot",
        nameUr: "ریڈ روٹ",
        severity: "High",
        symptoms: "Red discoloration inside the cane stem and wilting tops.",
        symptomsUr: "کین کے اندر سرخ رنگت اور اوپر کے حصے مڑ جاتے ہیں۔",
        description:
          "Red rot is a fungal disease that weakens stems and causes cane collapse.",
        descriptionUr:
          "ریڈ روٹ ایک فنجس بیماری ہے جو ڈنٹھل کو کمزور کرتی ہے اور گنے کو گرنے پر مجبور کرتی ہے۔",
        cure:
          "Use resistant varieties, remove infected setts, and avoid waterlogging.",
        cureUr:
          "مزاحم اقسام استعمال کریں، متاثرہ سیٹ ہٹائیں، اور پانی کھڑا ہونے سے بچیں۔",
        image: "https://upload.wikimedia.org/wikipedia/commons/a/a9/Red_rot_disease_in_sugarcane.jpg",
      },
      {
        id: "sugarcane-smut",
        name: "Smut",
        nameUr: "اسمت",
        severity: "Moderate",
        symptoms: "Black powdery spore masses inside internodes and white pustules on stems.",
        symptomsUr: "انٹرنوڈس میں کالی پاؤڈر جیسی ماسیں اور تنوں پر سفید پھوڑے بنتے ہیں۔",
        description:
          "Smut can reduce juice quality and reduce cane weight.",
        descriptionUr:
          "اسمت رس کے معیار کو کم کر سکتی ہے اور گنے کا وزن گھٹا سکتی ہے۔",
        cure:
          "Plant disease-free setts, burn infected cane, and maintain good field sanitation.",
        cureUr:
          "بیماری سے پاک سیٹ لگائیں، متاثرہ گنے کو جلائیں، اور میدان کی صفائی برقرار رکھیں۔",
        image: "https://upload.wikimedia.org/wikipedia/commons/5/56/Sugarcane_smut.jpg",
      },
      {
        id: "mosaic-virus",
        name: "Mosaic Virus",
        nameUr: "موزیک وائرس",
        severity: "Moderate",
        symptoms: "Mottled leaf color with yellow patches and distorted blades.",
        symptomsUr: "پتوں پر پیلے دھبے اور بکھرے ہوئے رنگ، اور پتے بکھرے ہوئے نظر آتے ہیں۔",
        description:
          "Mosaic virus weakens sugarcane plants and spreads by aphids or contaminated tools.",
        descriptionUr:
          "موزیک وائرس کپاس کو کمزور کرتا ہے اور افیڈ یا آلودہ اوزار سے پھیلتا ہے۔",
        cure:
          "Control aphids, use virus-free setts, and remove infected stalks promptly.",
        cureUr:
          "افیڈ پر قابو پائیں، وائرس فری سیٹ استعمال کریں، اور متاثرہ دندھال فوراً ہٹا دیں۔",
        image: "https://upload.wikimedia.org/wikipedia/commons/6/61/Sugarcane_mosaic_virus.jpg",
      },
    ],
  },
  {
    id: "maize",
    name: "Maize",
    nameUr: "مکئی",
    emoji: "🌽",
    subtitle: "Borers, blight and rust management tips",
    subtitleUr: "بوررز، بلیٹ اور زنگ کے انتظامی مشورے",
    overview:
      "Maize needs tight pest management and good rotation to reduce stem borer and fungal pressure.",
    overviewUr:
      "مکئی کو مضبوط کیڑے مخالف انتظام اور اچھے فصل گردش کی ضرورت ہوتی ہے تاکہ تنوں کے بورر اور فنگل دباؤ کم ہو۔",
    healthyImage: "https://upload.wikimedia.org/wikipedia/commons/3/36/Maize_field.jpg",
    unhealthyImage: "https://upload.wikimedia.org/wikipedia/commons/8/89/Northern-corn-leaf-blight.jpg",
    diseases: [
      {
        id: "corn-leaf-blight",
        name: "Corn Leaf Blight",
        nameUr: "مکئی کی پتے کی بلیٹ",
        severity: "Moderate",
        symptoms: "Long grayish lesions on leaves that can merge and kill leaf tissue.",
        symptomsUr: "پتوں پر لمبے سرمئی داغ بن جاتے ہیں جو اکٹھے ہو کر پتی کو نقصان پہنچاتے ہیں۔",
        description:
          "This fungal blight develops in warm, humid weather and harms maize photosynthesis.",
        descriptionUr:
          "یہ فنگل بلیٹ گرم، مرطوب موسم میں بنتی ہے اور مکئی کی فوٹو سنتھیس کو نقصان پہنچاتی ہے۔",
        cure:
          "Use resistant hybrids, rotate with non-host crops, and remove infected residue.",
        cureUr:
          "مزاحم ہائبرڈ استعمال کریں، غیر میزبان فصلوں کے ساتھ گردش کریں، اور متاثرہ باقیات ہٹائیں۔",
        image: "https://upload.wikimedia.org/wikipedia/commons/8/89/Northern-corn-leaf-blight.jpg",
      },
      {
        id: "stem-borer",
        name: "Stem Borer",
        nameUr: "اسٹیم بورر",
        severity: "Moderate",
        symptoms: "Deadheart, whiteheads, and tunnels in stems caused by larvae.",
        symptomsUr: "ڈیڈ ہارٹ، سفید سر اور تنوں میں لارو کی وجہ سے سرنگیں بنتی ہیں۔",
        description:
          "Stem borers attack maize stems and ears, causing yield loss and broken plants.",
        descriptionUr:
          "اسٹیم بوررز مکئی کے تنوں اور کانوں پر حملہ کرتے ہیں، جس سے پیداوار کم اور پودے ٹوٹ جاتے ہیں۔",
        cure:
          "Practice early sowing, destroy crop stubble, and release natural parasitoids.",
        cureUr:
          "جلد بوائی کریں، فصل کا ڈنٹھل تباہ کریں، اور قدرتی پیراسائٹوئڈز جاری کریں۔",
        image: "https://upload.wikimedia.org/wikipedia/commons/0/0d/Chilo_partellus_adult.jpg",
      },
      {
        id: "common-rust",
        name: "Common Rust",
        nameUr: "عام زنگ",
        severity: "Moderate",
        symptoms: "Reddish-brown pustules appear on both leaf surfaces.",
        symptomsUr: "دونوں پتیوں کی سطح پر سرخ-بھورے پھوڑے بن جاتے ہیں۔",
        description:
          "Common rust reduces leaf area and interferes with photosynthesis during humid conditions.",
        descriptionUr:
          "عام زنگ پتی کے رقبے کو کم کرتا ہے اور نم حالات میں فوٹو سنتھیس کو متاثر کرتا ہے۔",
        cure:
          "Plant tolerant varieties and apply fungicide if rust spreads rapidly.",
        cureUr:
          "برداشت کرنے والی اقسام لگائیں اور اگر زنگ تیزی سے پھیلے تو فنجسائڈ لگائیں۔",
        image: "https://upload.wikimedia.org/wikipedia/commons/5/50/Common_rust_on_maize.jpg",
      },
    ],
  },
  {
    id: "mustard",
    name: "Mustard",
    nameUr: "سرسوں",
    emoji: "🥬",
    subtitle: "Rust, white rust and aphid protection tips",
    subtitleUr: "زنگ، سفید زنگ اور افیڈ حفاظت کے مشورے",
    overview:
      "Mustard thrives with healthy seed, balanced nutrition, and timely disease monitoring.",
    overviewUr:
      "سرسوں صحت مند بیج، متوازن غذائیت، اور بروقت بیماری کی نگرانی کے ساتھ پھلتی پھولتی ہے۔",
    healthyImage: "https://upload.wikimedia.org/wikipedia/commons/0/01/Mustard_Field.jpg",
    unhealthyImage: "https://upload.wikimedia.org/wikipedia/commons/c/c0/White_rust_on_mustard.jpg",
    diseases: [
      {
        id: "white-rust",
        name: "White Rust",
        nameUr: "سفید زنگ",
        severity: "Moderate",
        symptoms: "White blister spots on leaves and stems with leaf distortion.",
        symptomsUr: "پتوں اور تنوں پر سفید پھوڑے اور پتے مڑے ہوئے نظر آتے ہیں۔",
        description:
          "White rust is caused by an oomycete and spreads rapidly in cool, wet conditions.",
        descriptionUr:
          "سفید زنگ ایک اومیسیٹ کی وجہ سے ہوتا ہے اور ٹھنڈے، گیلا موسم میں تیزی سے پھیلتا ہے۔",
        cure:
          "Destroy infected plants, avoid overhead irrigation, and use resistant seed where available.",
        cureUr:
          "متاثرہ پودوں کو تباہ کریں، اوور ہیڈ آبپاشی سے بچیں، اور مزاحم بیج استعمال کریں۔",
        image: "https://upload.wikimedia.org/wikipedia/commons/c/c0/White_rust_on_mustard.jpg",
      },
      {
        id: "aphid-infestation",
        name: "Aphid Infestation",
        nameUr: "افیڈ انفیکشن",
        severity: "Low",
        symptoms: "Clusters of small insects on stems, sticky honeydew, and yellow curling leaves.",
        symptomsUr: "تنوں پر چھوٹے کیڑے، چپچپا شہد، اور زرد مڑے ہوئے پتے۔",
        description:
          "Aphids weaken mustard plants and can spread viral diseases.",
        descriptionUr:
          "افیڈ سرسوں کے پودوں کو کمزور کرتے ہیں اور وائرل بیماریاں پھیلا سکتے ہیں۔",
        cure:
          "Use neem oil sprays, encourage ladybugs, and avoid excess nitrogen that attracts aphids.",
        cureUr:
          "نیم کے تیل کے سپرے کریں، لیڈی بگس کو فروغ دیں، اور اضافی نائٹروجن سے بچیں جو افیڈ کو راغب کرتا ہے۔",
        image: "https://upload.wikimedia.org/wikipedia/commons/4/4c/Aphis_fabae.jpg",
      },
      {
        id: "alternaria-blight",
        name: "Alternaria Blight",
        nameUr: "الٹرنیریا بلیٹ",
        severity: "Moderate",
        symptoms: "Dark brown to black spots on leaves and pods with concentric rings.",
        symptomsUr: "پتوں اور پھلیوں پر گہرے بھورے سے سیاہ داغ اور مرکزی حلقے۔",
        description:
          "Alternaria blight affects leaves and pods, reducing plant health and seed quality.",
        descriptionUr:
          "الٹرنیریا بلیٹ پتے اور پھلی کو متاثر کرتی ہے، جس سے پودے کی صحت اور بیج کا معیار کم ہوتا ہے۔",
        cure:
          "Apply azole fungicides, remove affected debris, and avoid wet foliage.",
        cureUr:
          "ایزول فنجسائڈ لگائیں، متاثرہ ملبہ ہٹائیں، اور گیلا پتی سے بچیں۔",
        image: "https://upload.wikimedia.org/wikipedia/commons/2/2a/Alternaria_blight.jpg",
      },
    ],
  },
  {
    id: "gram",
    name: "Gram",
    nameUr: "چنے",
    emoji: "🥜",
    subtitle: "Blight and wilt prevention guidance",
    subtitleUr: "بلیٹ اور وِلٹ سے بچاؤ کی رہنمائی",
    overview:
      "Gram needs proper irrigation and field hygiene to prevent blight and root rot.",
    overviewUr:
      "چنے کو بلیٹ اور جڑ سڑن سے بچانے کے لئے مناسب آبپاشی اور میدان کی صفائی درکار ہے۔",
    healthyImage: "https://upload.wikimedia.org/wikipedia/commons/e/e2/Chickpea_Field.jpg",
    unhealthyImage: "https://upload.wikimedia.org/wikipedia/commons/a/a6/Chickpea_blight.JPG",
    diseases: [
      {
        id: "gram-blight",
        name: "Gram Blight",
        nameUr: "چنے کی بلیٹ",
        severity: "Moderate",
        symptoms: "Brown lesions on leaves and pods, often with yellow halos.",
        symptomsUr: "پتوں اور پھلیوں پر بھورے داغ، اکثر پیلے ہالو کے ساتھ۔",
        description:
          "Blight damages chickpea leaves and pods, reducing plant vigor and yield.",
        descriptionUr:
          "بلیٹ چنے کے پتوں اور پھلیوں کو نقصان پہنچاتی ہے، پودے کی طاقت اور پیداوار کم کرتی ہے۔",
        cure:
          "Apply balanced phosphorus, rotate with cereals, and spray fungicide at early disease stages.",
        cureUr:
          "متوازن فاسفورس لگائیں، اناج کے ساتھ گردش کریں، اور بیماری کے ابتدائی مراحل میں فنجسائڈ سپرے کریں۔",
        image: "https://upload.wikimedia.org/wikipedia/commons/a/a6/Chickpea_blight.JPG",
      },
      {
        id: "fusarium-wilt",
        name: "Fusarium Wilt",
        nameUr: "فیوزیریم وِلٹ",
        severity: "High",
        symptoms: "Yellowing of lower leaves, wilting, and brown discoloration in the stem.",
        symptomsUr: "نچلے پتوں کا زرد ہونا، وِلٹنگ، اور ڈنٹھل میں بھورا رنگ۔",
        description:
          "Fusarium wilt is a soil-borne fungus that can persist in the field for several seasons.",
        descriptionUr:
          "فیوزیریم وِلٹ مٹی میں موجود فنجس ہے جو کئی سیزن تک میدان میں باقی رہ سکتی ہے۔",
        cure:
          "Use resistant cultivars, avoid waterlogging, and keep the soil pH near neutral.",
        cureUr:
          "مزاحم اقسام استعمال کریں، پانی کھڑا نہ ہونے دیں، اور مٹی کا pH نیوٹرل کے قریب رکھیں۔",
        image: "https://upload.wikimedia.org/wikipedia/commons/4/44/Fusarium_wilt.jpg",
      },
      {
        id: "dry-root-rot",
        name: "Dry Root Rot",
        nameUr: "خشک جڑ سڑن",
        severity: "Moderate",
        symptoms: "Yellow leaves, short plants, and dry, rotted roots.",
        symptomsUr: "زرد پتے، چھوٹے پودے، اور خشک، سڑی ہوئی جڑیں۔",
        description:
          "Dry root rot affects gram in dry conditions and reduces yield severely.",
        descriptionUr:
          "خشک جڑ سڑن خشک حالات میں چنے کو متاثر کرتی ہے اور پیداوار کو شدید کم کرتی ہے۔",
        cure:
          "Maintain soil moisture, plant in disease-free fields, and remove infected plants.",
        cureUr:
          "مٹی کی نمی برقرار رکھیں، بیماری سے پاک کھیتوں میں لگائیں، اور متاثرہ پودے ہٹائیں۔",
        image: "https://upload.wikimedia.org/wikipedia/commons/3/34/Dry_root_rot.jpg",
      },
    ],
  },
  {
    id: "barley",
    name: "Barley",
    nameUr: "جو",
    emoji: "🌾",
    subtitle: "Leaf scald, smut and powdery mildew control",
    subtitleUr: "پتے کی سکالڈ، اسمت اور پاؤڈری ملڈیویئر کنٹرول",
    overview:
      "Barley fields require good crop rotation and early fungicide protection for healthy grain development.",
    overviewUr:
      "جو کے کھیتوں میں صحت مند اناج کی ترقی کے لئے اچھا فصل گردش اور ابتدائی فنجسائڈ حفاظتی ضرورت ہے۔",
    healthyImage: "https://upload.wikimedia.org/wikipedia/commons/2/28/Barley.JPG",
    unhealthyImage: "https://upload.wikimedia.org/wikipedia/commons/f/f8/Barley_leaf_spot.jpg",
    diseases: [
      {
        id: "leaf-scald",
        name: "Leaf Scald",
        nameUr: "پتے کی سکالڈ",
        severity: "Moderate",
        symptoms: "Pale, water-soaked spots on leaves that later turn brown.",
        symptomsUr: "پتوں پر ہلکے، پانی سے بھیگے داغ جو بعد میں بھورے ہو جاتے ہیں۔",
        description:
          "Leaf scald is a fungal disease that reduces leaf area and grain filling in barley.",
        descriptionUr:
          "پتے کی سکالڈ ایک فنجل بیماری ہے جو جو میں پتی کے رقبے اور دانے بھرنے کو کم کرتی ہے۔",
        cure:
          "Use disease-free seed, rotate crops, and apply fungicide when symptoms first appear.",
        cureUr:
          "بیماری سے پاک بیج استعمال کریں، فصلیں گردش کریں، اور علامات ظاہر ہوتے ہی فنجسائڈ لگائیں۔",
        image: "https://upload.wikimedia.org/wikipedia/commons/f/f8/Barley_leaf_spot.jpg",
      },
      {
        id: "barley-smut",
        name: "Barley Smut",
        nameUr: "جو کا اسمت",
        severity: "Moderate",
        symptoms: "Kernels turn black and powdery with spores instead of normal grain.",
        symptomsUr: "دانے سیاہ اور پاؤڈری ہو جاتے ہیں اور سپورز بن جاتے ہیں۔",
        description:
          "Smut diseases can spoil grain quality and reduce harvested yield.",
        descriptionUr:
          "اسمت بیماری اناج کے معیار کو خراب کر سکتی ہے اور کسائی پیداوار کو کم کر دیتی ہے۔",
        cure:
          "Treat seed with approved fungicide and avoid using infected seed for planting.",
        cureUr:
          "بیج کو منظور شدہ فنجسائڈ سے علاج کریں اور متاثرہ بیج استعمال نہ کریں۔",
        image: "https://upload.wikimedia.org/wikipedia/commons/2/2c/Barley_smut.jpg",
      },
      {
        id: "powdery-mildew-barley",
        name: "Powdery Mildew",
        nameUr: "پاؤڈری ملڈیویئر",
        severity: "Moderate",
        symptoms: "White powdery growth appears on leaf surfaces and stems.",
        symptomsUr: "پتوں اور تنوں کی سطح پر سفید پاؤڈر جیسا نمو بنتا ہے۔",
        description:
          "Powdery mildew weakens barley leaves and reduces photosynthesis in humid conditions.",
        descriptionUr:
          "پاؤڈری ملڈیویئر جو کے پتوں کو کمزور کرتی ہے اور مرطوب حالات میں فوٹو سنتھیس کم کرتی ہے۔",
        cure:
          "Improve airflow, reduce humidity, and spray appropriate fungicide if needed.",
        cureUr:
          "ہوا کی آمدورفت بہتر کریں، نمی کم کریں، اور ضرورت پر مناسب فنجسائڈ سپرے کریں۔",
        image: "https://upload.wikimedia.org/wikipedia/commons/4/44/Powdery_mildew_on_barley.jpg",
      },
    ],
  },
  {
    id: "mango",
    name: "Mango",
    nameUr: "آم",
    emoji: "🥭",
    subtitle: "Anthracnose, powdery mildew and fruit rot help",
    subtitleUr: "انتھراکناس، پاؤڈری ملڈیویئر اور پھل سڑن مدد",
    overview:
      "Mango trees need balanced nutrition and careful pruning to limit fungal diseases and fruit rot.",
    overviewUr:
      "آم کے درختوں کو فنگل بیماریوں اور پھل سڑن کو محدود کرنے کے لئے متوازن غذائیت اور محتاط چھنائی کی ضرورت ہے۔",
    healthyImage: "https://upload.wikimedia.org/wikipedia/commons/b/b5/Mango_tree.jpg",
    unhealthyImage: "https://upload.wikimedia.org/wikipedia/commons/9/93/Anthracnose_on_mango.jpg",
    diseases: [
      {
        id: "anthracnose",
        name: "Anthracnose",
        nameUr: "انتھراکناس",
        severity: "High",
        symptoms: "Dark sunken spots on leaves, flowers, and fruit surfaces.",
        symptomsUr: "پتوں، پھولوں اور پھلوں پر گہرے ڈوبے ہوئے دھبے۔",
        description:
          "Anthracnose is a common mango fungus that causes leaf blight and fruit rot during humid weather.",
        descriptionUr:
          "انتھراکناس آم میں عام فنگس ہے جو مرطوب موسم میں پتے بلیٹ اور پھل سڑن کا باعث بنتی ہے۔",
        cure:
          "Prune crowded branches, remove infected material, avoid overhead watering, and spray copper fungicide.",
        cureUr:
          "گنجان شاخیں کاٹیں، متاثرہ مواد ہٹائیں، اوور ہیڈ پانی سے بچیں، اور کاپر فنجسائڈ سپرے کریں۔",
        image: "https://upload.wikimedia.org/wikipedia/commons/9/93/Anthracnose_on_mango.jpg",
      },
      {
        id: "powdery-mildew",
        name: "Powdery Mildew",
        nameUr: "پاؤڈری ملڈیویئر",
        severity: "Moderate",
        symptoms: "White powdery coating appears on young leaves and fruit.",
        symptomsUr: "نئے پتے اور پھلوں پر سفید پاؤڈر جیسا کوٹنگ ظاہر ہوتی ہے۔",
        description:
          "Powdery mildew weakens new shoots and can distort young mango fruits.",
        descriptionUr:
          "پاؤڈری ملڈیویئر نئی شاخوں کو کمزور کرتی ہے اور نوجوان آم کے پھلوں کو بگاڑ سکتی ہے۔",
        cure:
          "Use sulphur sprays, improve air circulation with pruning, and keep trees healthy.",
        cureUr:
          "سلفر سپرے کریں، چھنائی سے ہوا کی آمدورفت بہتر کریں، اور درختوں کو صحت مند رکھیں۔",
        image: "https://upload.wikimedia.org/wikipedia/commons/4/42/Powdery_mildew.jpg",
      },
      {
        id: "bacterial-black-spot",
        name: "Bacterial Black Spot",
        nameUr: "بیکٹیریل بلیک اسپاٹ",
        severity: "Moderate",
        symptoms: "Black lesions on leaves and fruit that can cause defoliation.",
        symptomsUr: "پتوں اور پھلوں پر سیاہ دھبے جو پتی جھڑنے کا باعث بن سکتے ہیں۔",
        description:
          "Bacterial black spot spreads in wet weather and can reduce fruit quality and yield.",
        descriptionUr:
          "بیکٹیریل بلیک اسپاٹ گیلا موسم میں پھیلتی ہے اور پھل کے معیار اور پیداوار کو کم کر سکتی ہے۔",
        cure:
          "Avoid overhead irrigation, remove infected leaves, and spray copper-based bactericide.",
        cureUr:
          "اوور ہیڈ آبپاشی سے بچیں، متاثرہ پتے ہٹائیں، اور کاپر پر مبنی بیڪٽرسائڈ سپرے کریں۔",
        image: "https://upload.wikimedia.org/wikipedia/commons/7/77/Bacterial_leaf_spot_on_mango.jpg",
      },
    ],
  },
];

export const CROP_DOCTOR_CROP_MAP: Record<string, CropDoctorCrop> = CROP_DOCTOR_CROPS.reduce(
  (map, crop) => {
    map[crop.id] = crop;
    return map;
  },
  {} as Record<string, CropDoctorCrop>
);
