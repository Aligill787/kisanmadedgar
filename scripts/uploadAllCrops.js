// This script uploads full detailed crop information for both Rabi and Kharif crops to Firestore
// Run with: node scripts/uploadAllCrops.js

const { initializeApp } = require('firebase/app');
const { getFirestore, doc, setDoc } = require('firebase/firestore');
const { getAuth, signInAnonymously, createUserWithEmailAndPassword, signInWithEmailAndPassword } = require('firebase/auth');

const firebaseConfig = {
  apiKey: "AIzaSyDAa5pfQCyNpS7Nb6rJGEVS2fm2mKQ5Z48",
  authDomain: "agri-ai-assistant-admin.firebaseapp.com",
  projectId: "agri-ai-assistant-admin",
  storageBucket: "agri-ai-assistant-admin.firebasestorage.app",
  messagingSenderId: "855110885361",
  appId: "1:855110885361:web:2474aa0c106f8c19c26e50"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const cropsData = [
  {
    id: "r1",
    name: "Wheat",
    season: "rabi",
    emoji: "🌾",
    infoTitle: "Wheat – Complete Information",
    infoTitleUrdu: "گندم (Wheat) کی معلومات",
    intro: "Wheat is one of the most important food crops in the world. In Pakistan, wheat is a major agricultural crop and is used to make flour for bread, roti, naan, biscuits, and many other foods.",
    introUrdu: "گندم دنیا کی سب سے اہم غذائی فصلوں میں سے ایک ہے۔ پاکستان میں گندم ایک بڑی زرعی فصل ہے اور اس سے آٹا، روٹی، نان، بسکٹ اور دیگر غذائیں تیار کی جاتی ہیں۔",
    basicInfo: {
      englishName: "Wheat",
      urduName: "گندم",
      scientificName: "Triticum aestivum",
      family: "Grass family (Poaceae)"
    },
    importance: [
      "Main source of food for millions of people",
      "Rich in carbohydrates and energy",
      "Used in flour, bread, pasta, bakery items, etc.",
      "Important for Pakistan's economy and farmers"
    ],
    importanceUrdu: [
      "لاکھوں لوگوں کے لیے بنیادی غذا",
      "کاربوہائیڈریٹس اور توانائی سے بھرپور",
      "آٹا، روٹی، پاستا اور بیکری اشیاء میں استعمال",
      "پاکستان کی معیشت اور کسانوں کے لیے اہم"
    ],
    climate: [
      "Wheat grows best in cool weather.",
      "Sowing time temperature: 20-25C",
      "Growing time temperature: 15-20C"
    ],
    climateUrdu: [
      "گندم ٹھنڈے موسم میں بہتر اگتی ہے۔",
      "بوائی کے وقت درجہ حرارت: 20-25C",
      "نشوونما کے وقت درجہ حرارت: 15-20C"
    ],
    soil: [
      "Fertile loamy soil is best.",
      "Soil should have good drainage.",
      "pH level around 6-7.5 is suitable."
    ],
    soilUrdu: [
      "زرخیز میرا مٹی بہترین ہے۔",
      "مٹی میں پانی کی اچھی نکاسی ہونی چاہیے۔",
      "pH تقریباً 6-7.5 مناسب ہے۔"
    ],
    stages: [
      "Land preparation",
      "Seed sowing",
      "Irrigation",
      "Fertilizer application",
      "Weed control",
      "Harvesting"
    ],
    stagesUrdu: [
      "زمین کی تیاری",
      "بیج کی بوائی",
      "آبپاشی",
      "کھاد کا استعمال",
      "جڑی بوٹیوں کا کنٹرول",
      "کٹائی"
    ],
    sowingTime: "Usually from October to December",
    sowingTimeUrdu: "عام طور پر اکتوبر سے دسمبر",
    harvestingTime: "Usually from April to May",
    harvestingTimeUrdu: "عام طور پر اپریل سے مئی",
    commonDiseases: [
      "Rust disease",
      "Smut disease",
      "Powdery mildew"
    ],
    commonDiseasesUrdu: [
      "رسٹ بیماری",
      "سمٹ بیماری",
      "پاؤڈری میلڈیو"
    ],
    uses: [
      "Flour (آٹا)",
      "Bread and roti",
      "Pasta and noodles",
      "Animal feed"
    ],
    usesUrdu: [
      "آٹا (Flour)",
      "روٹی اور بریڈ",
      "پاستا اور نوڈلز",
      "جانوروں کی خوراک"
    ],
    nutrition: [
      "Carbohydrates",
      "Protein",
      "Fiber",
      "Vitamins (B & E)",
      "Minerals like iron and zinc"
    ],
    nutritionUrdu: [
      "کاربوہائیڈریٹس",
      "پروٹین",
      "فائبر",
      "وٹامنز (B اور E)",
      "آئرن اور زنک جیسے منرلز"
    ],
    productionAreas: [
      "Punjab",
      "Sindh",
      "Khyber Pakhtunkhwa"
    ],
    productionAreasUrdu: [
      "پنجاب",
      "سندھ",
      "خیبر پختونخوا"
    ],
    productionNote: "Punjab produces the largest amount of wheat in Pakistan.",
    productionNoteUrdu: "پاکستان میں سب سے زیادہ گندم پنجاب پیدا کرتا ہے۔"
  },
  {
    id: "r2",
    name: "Mustard",
    season: "rabi",
    emoji: "🌼",
    infoTitle: "Mustard – Complete Information",
    infoTitleUrdu: "سرسوں (Mustard) کی معلومات",
    intro: "Mustard is an important oilseed crop grown in winter. It is widely cultivated in Punjab for cooking oil, animal feed, and green leaves (Saag).",
    introUrdu: "سرسوں سردیوں میں اگائی جانے والی ایک اہم تیل دار فصل ہے۔ یہ پنجاب میں کھانا پکانے کے تیل، جانوروں کے چارے اور سبز پتوں (ساگ) کے لیے بڑے پیمانے پر کاشت کی جاتی ہے۔",
    basicInfo: {
      englishName: "Mustard",
      urduName: "سرسوں",
      scientificName: "Brassica juncea",
      family: "Brassicaceae (Cruciferae)"
    },
    importance: [
      "Major source of local edible oil",
      "Leaves are used as a popular winter vegetable (Saag)",
      "Oil cake is used as nutritious animal feed",
      "Honeybees thrive on mustard flowers, boosting honey production"
    ],
    importanceUrdu: [
      "مقامی خوردنی تیل کا بڑا ذریعہ",
      "پتے سردیوں کی مشہور سبزی (ساگ) کے طور پر استعمال ہوتے ہیں",
      "کھل جانوروں کے لیے غذائیت سے بھرپور چارے کے طور پر استعمال ہوتی ہے",
      "شہد کی مکھیوں کے لیے بہترین فصل، جس سے شہد کی پیداوار بڑھتی ہے"
    ],
    climate: [
      "Prefers cool winter season",
      "Temperature range: 15°C to 25°C",
      "Requires sunny and dry days for good pod formation"
    ],
    climateUrdu: [
      "ٹھنڈا موسم سرما پسند کرتا ہے",
      "درجہ حرارت کی حد: 15 سے 25 ڈگری سینٹی گریڈ",
      "پھلیوں کی اچھی افزائش کے لیے دھوپ والے اور خشک دن درکار ہوتے ہیں"
    ],
    soil: [
      "Best grown in sandy loam to clay loam soils",
      "Requires good soil drainage to prevent root rot",
      "Tolerant to moderate soil salinity"
    ],
    soilUrdu: [
      "ریتلی میرا سے چکنی میرا مٹی میں بہترین اگتی ہے",
      "جڑوں کے سڑنے سے بچنے کے لیے مٹی میں پانی کی اچھی نکاسی ضروری ہے",
      "مٹی کی معتدل نمکیات کو برداشت کرنے کی صلاحیت رکھتی ہے"
    ],
    stages: [
      "Land preparation and sowing",
      "Seedling emergence (3-5 days)",
      "Vegetative growth and branching",
      "Flowering (bright yellow flowers)",
      "Pod development (siliqua formation)",
      "Harvesting and threshing"
    ],
    stagesUrdu: [
      "زمین کی تیاری اور بوائی",
      "پودے کا نکلنا (3-5 دن)",
      "پتوں اور شاخوں کی نشوونما",
      "پھول آنا (چمکیلے زرد پھول)",
      "پھلیوں کا بننا",
      "کٹائی اور گہائی"
    ],
    sowingTime: "October to November",
    sowingTimeUrdu: "اکتوبر سے نومبر",
    harvestingTime: "March to April",
    harvestingTimeUrdu: "مارچ سے اپریل",
    commonDiseases: [
      "White Rust",
      "Alternaria Blight",
      "Downy Mildew"
    ],
    commonDiseasesUrdu: [
      "سفید زنگ",
      "الٹرنیریا بلائٹ",
      "ڈاؤن میلڈیو"
    ],
    uses: [
      "Cooking oil extraction",
      "Traditional Saag dish",
      "Mustard paste and condiment",
      "Animal feed oil cake"
    ],
    usesUrdu: [
      "کوکنگ آئل نکالنا",
      "روایتی ساگ کی ڈش",
      "سرسوں کا پیسٹ اور مصالحہ",
      "جانوروں کے چارے کے لیے کھل"
    ],
    nutrition: [
      "Omega-3 fatty acids",
      "Vitamins A and K",
      "Calcium and iron",
      "Dietary fiber",
      "Healthy fats for heart health"
    ],
    nutritionUrdu: [
      "اومیگا 3 فیٹی ایسڈز",
      "وٹامن اے اور کے",
      "کیلشیم اور آئرن",
      "غذائی فائبر",
      "دل کی صحت کے لیے مفید چربی"
    ],
    productionAreas: [
      "Multan",
      "Bahawalpur",
      "Jhang & Khanewal"
    ],
    productionAreasUrdu: [
      "ملتان",
      "بہاولپور",
      "جھنگ اور خانیوال"
    ],
    productionNote: "Southern Punjab has ideal sandy loam soil for high-yield mustard cultivation.",
    productionNoteUrdu: "جنوبی پنجاب کی میرا مٹی سرسوں کی زیادہ پیداوار کے لیے مثالی ہے۔"
  },
  {
    id: "r3",
    name: "Gram",
    season: "rabi",
    emoji: "🌱",
    infoTitle: "Gram – Complete Information",
    infoTitleUrdu: "چنا (Gram) کی معلومات",
    intro: "Chickpea, locally known as Gram or Chana, is a vital pulse crop in Pakistan. It plays an important role in soil fertility by fixing atmospheric nitrogen.",
    introUrdu: "چنا پاکستان میں دالوں کی ایک اہم فصل ہے۔ یہ ہوا سے نائٹروجن جذب کر کے مٹی کی زرخیزی بڑھانے میں اہم کردار ادا کرتا ہے۔",
    basicInfo: {
      englishName: "Gram (Chickpea)",
      urduName: "چنا",
      scientificName: "Cicer arietinum",
      family: "Legumes (Fabaceae)"
    },
    importance: [
      "Major source of vegetable protein for the population",
      "Improves soil fertility through biological nitrogen fixation",
      "Key ingredient in traditional foods like curry and snacks",
      "Requires very low water, suitable for rainfed (Barani) areas"
    ],
    importanceUrdu: [
      "عوام کے لیے نباتیاتی پروٹین کا بڑا ذریعہ",
      "نائٹروجن فکسیشن کے ذریعے مٹی کی زرخیزی کو بہتر بناتا ہے",
      "روایتی کھانوں جیسے سالن اور نمکو کا بنیادی جزو ہے",
      "بہت کم پانی کی ضرورت ہوتی ہے، بارانی علاقوں کے لیے موزوں ہے"
    ],
    climate: [
      "Cool climate with moderate rainfall",
      "Temperature range: 18°C to 26°C",
      "Sensitive to frost at early stages and high heat at flowering"
    ],
    climateUrdu: [
      "معتدل بارش کے ساتھ ٹھنڈا موسم",
      "درجہ حرارت کی حد: 18 سے 26 ڈگری سینٹی گریڈ",
      "ابتدائی مراحل میں کہرے اور پھول آنے کے وقت شدید گرمی کے لیے حساس ہے"
    ],
    soil: [
      "Well-drained sandy loam or sandy soil",
      "Thrives in Thal desert areas of Punjab",
      "Avoid heavy clay soils that retain water and cause wilt"
    ],
    soilUrdu: [
      "اچھی نکاسی والی ریتلی میرا یا ریتلی مٹی",
      "پنجاب کے صحرائے تھل کے علاقوں میں خوب پھلتا پھولتا ہے",
      "چکنی مٹی سے گریز کریں جو پانی روکتی ہے اور مرجھاؤ کا باعث بنتی ہے"
    ],
    stages: [
      "Land preparation with minimal moisture",
      "Germination (5-7 days)",
      "Branching and vegetative expansion",
      "Flowering (small pink or white flowers)",
      "Pod setting and seed filling",
      "Drying and harvesting"
    ],
    stagesUrdu: [
      "کم نمی کے ساتھ زمین کی تیاری",
      "اگاؤ (5-7 دن)",
      "شاخیں نکلنا اور پھیلاؤ",
      "پھول آنا (چھوٹے گلابی یا سفید پھول)",
      "پھلیاں لگنا اور بیج بھرنا",
      "خشک ہونا اور کٹائی"
    ],
    sowingTime: "Mid-September to Mid-November",
    sowingTimeUrdu: "وسط ستمبر سے وسط نومبر",
    harvestingTime: "March to April",
    harvestingTimeUrdu: "مارچ سے اپریل",
    commonDiseases: [
      "Blight disease",
      "Fusarium Wilt",
      "Ascochyta Blight"
    ],
    commonDiseasesUrdu: [
      "جھلسنا (بلائٹ)",
      "فیوزیریم ولٹ",
      "اسکوکائیٹا بلائٹ"
    ],
    uses: [
      "Whole grain curry (Chana)",
      "Split pea pulse (Chana Dal)",
      "Gram flour (Besan)",
      "Animal feed straw"
    ],
    usesUrdu: [
      "ثابت چنا سالن",
      "چنے کی دال",
      "بیسن (چنے کا آٹا)",
      "جانوروں کے چارے کے لیے بھوسہ"
    ],
    nutrition: [
      "Vegetable protein",
      "Dietary fiber",
      "Iron and folate",
      "Low glycemic index for diabetics",
      "Potassium and magnesium"
    ],
    nutritionUrdu: [
      "نباتیاتی پروٹین",
      "غذائی فائبر",
      "آئرن اور فولیٹ",
      "ذیابیطس کے مریضوں کے لیے کم گلائیسیمک انڈیکس",
      "پوٹاشیم اور میگنیشیم"
    ],
    productionAreas: [
      "Bhakkar & Layyah",
      "Khushab",
      "Mianwali (Thal region)"
    ],
    productionAreasUrdu: [
      "بھکر اور لیہ",
      "خوشاب",
      "میانوالی (تھل کا علاقہ)"
    ],
    productionNote: "The Thal desert region contributes over 80% of Punjab's total gram production.",
    productionNoteUrdu: "صحرائے تھل کا علاقہ پنجاب کی کل چنے کی پیداوار میں 80 فیصد سے زیادہ حصہ ڈالتا ہے۔"
  },
  {
    id: "r4",
    name: "Barley",
    season: "rabi",
    emoji: "🌾",
    infoTitle: "Barley – Complete Information",
    infoTitleUrdu: "جو (Barley) کی معلومات",
    intro: "Barley, locally known as Jow, is a robust cereal crop grown during winter. It is highly adaptable and can survive in poor soils and dry conditions.",
    introUrdu: "جو سردیوں میں اگائی جانے والی ایک مضبوط اناج کی فصل ہے۔ یہ انتہائی موافقت پذیر ہے اور بنجر مٹی اور خشک حالات میں بھی اگ سکتی ہے۔",
    basicInfo: {
      englishName: "Barley",
      urduName: "جو",
      scientificName: "Hordeum vulgare",
      family: "Grass family (Poaceae)"
    },
    importance: [
      "Used in traditional healthy foods (Talbina)",
      "Important raw material for malt and brewing industries",
      "High nutritional value for livestock and poultry feed",
      "Drought and salinity-resistant alternative to wheat"
    ],
    importanceUrdu: [
      "روایتی صحت بخش کھانوں (تلبینہ) میں استعمال ہوتا ہے",
      "مالٹ اور صنعتی مصنوعات کے لیے اہم خام مال",
      "مویشیوں اور پولٹری کے چارے کے لیے اعلیٰ غذائی اہمیت",
      "گندم کا خشک سالی اور کلر زدہ زمینوں کے لیے بہترین متبادل"
    ],
    climate: [
      "Cool winter crop, highly drought-tolerant",
      "Temperature range: 12°C to 24°C",
      "Can grow with very little rainfall or irrigation"
    ],
    climateUrdu: [
      "سردیوں کی فصل، خشک سالی برداشت کرنے والی",
      "درجہ حرارت کی حد: 12 سے 24 ڈگری سینٹی گریڈ",
      "بہت کم بارش یا آبپاشی کے ساتھ اگ سکتی ہے"
    ],
    soil: [
      "Grows well in light loam to sandy soils",
      "Highly tolerant to soil salinity and alkalinity",
      "Needs well-drained soil; sensitive to waterlogging"
    ],
    soilUrdu: [
      "ہلکی میرا سے ریتلی مٹی میں اچھی اگتی ہے",
      "مٹی کی نمکیات اور کلر کو برداشت کرنے کی اعلیٰ صلاحیت",
      "پانی کی اچھی نکاسی والی زمین درکار، کھڑے پانی سے حساس"
    ],
    stages: [
      "Sowing in dry or moist soil",
      "Seedling emergence (4-6 days)",
      "Tillering (side stem growth)",
      "Booting and heading (flowering spike emergence)",
      "Grain development (milky to dough stage)",
      "Maturation and harvesting"
    ],
    stagesUrdu: [
      "خشک یا وتر زمین میں بوائی",
      "اگاؤ (4-6 دن)",
      "شگوفے نکلنا (ٹلرنگ)",
      "سٹا نکلنا (بوٹنگ اور ہیڈنگ)",
      "دانہ بننا",
      "پکنا اور کٹائی"
    ],
    sowingTime: "November to December",
    sowingTimeUrdu: "نومبر سے دسمبر",
    harvestingTime: "April to May",
    harvestingTimeUrdu: "اپریل سے مئی",
    commonDiseases: [
      "Loose Smut",
      "Leaf Rust",
      "Powdery Mildew"
    ],
    commonDiseasesUrdu: [
      "کھلی کانگی (لووز سمٹ)",
      "پتوں کا زنگ",
      "پاؤڈری میلڈیو"
    ],
    uses: [
      "Barley flour for flatbread",
      "Talbina porridge",
      "Feed for dairy animals",
      "Industrial malt extraction"
    ],
    usesUrdu: [
      "جو کا آٹا (روٹی)",
      "تلبینہ (دلیہ)",
      "دودھیل جانوروں کا چارہ",
      "صنعتی مالٹ نکالنا"
    ],
    nutrition: [
      "Beta-glucan soluble fiber",
      "Minerals (selenium and copper)",
      "B-complex vitamins",
      "Promotes gut health",
      "Helps regulate blood sugar"
    ],
    nutritionUrdu: [
      "بیٹا گلوکن گھلنشیل فائبر",
      "منرلز (سیلینیم اور کاپر)",
      "وٹامن بی کمپلیکس",
      "آنتوں کی صحت کو بہتر بناتا ہے",
      "بلڈ شوگر کو کنٹرول کرنے میں مددگار"
    ],
    productionAreas: [
      "Dera Ghazi Khan & Rajanpur",
      "Bahawalpur",
      "Attock & rainfed Punjab"
    ],
    productionAreasUrdu: [
      "ڈیرہ غازی خان اور راجن پور",
      "بہاولپور",
      "اٹک اور بارانی پنجاب"
    ],
    productionNote: "Barley is often preferred in rainfed Northern Punjab and saline lands of Southern Punjab.",
    productionNoteUrdu: "جو کو اکثر بارانی شمالی پنجاب اور جنوبی پنجاب کی کلر زدہ زمینوں میں ترجیح دی جاتی ہے۔"
  },
  {
    id: "k1",
    name: "Rice",
    season: "kharif",
    emoji: "🍚",
    infoTitle: "Rice – Complete Information",
    infoTitleUrdu: "چاول (Rice) کی معلومات",
    intro: "Rice is a major food staple and a premium export earner for Pakistan. Punjab's Basmati rice is world-famous for its long grains, distinct aroma, and texture.",
    introUrdu: "چاول پاکستان کی ایک بنیادی غذا اور برآمدات سے زرمبادلہ کمانے کا بڑا ذریعہ ہے۔ پنجاب کا باسمتی چاول اپنی خوشبو، لمبے دانے اور ذائقے کی وجہ سے دنیا بھر میں مشہور ہے۔",
    basicInfo: {
      englishName: "Rice",
      urduName: "چاول",
      scientificName: "Oryza sativa",
      family: "Grass family (Poaceae)"
    },
    importance: [
      "Essential staple food for millions",
      "Basmati rice brings high foreign exchange through exports",
      "Supports thousands of rice mills and rural labor",
      "Straw is used as animal fodder and industrial fuel"
    ],
    importanceUrdu: [
      "لاکھوں لوگوں کے لیے بنیادی غذا",
      "باسمتی چاول برآمد کر کے قیمتی زرمبادلہ حاصل ہوتا ہے",
      "چاول کے کارخانوں اور دیہی مزدوروں کا بڑا سہارا",
      "پرالی مویشیوں کے چارے اور صنعتی ایندھن کے طور پر استعمال ہوتی ہے"
    ],
    climate: [
      "High temperature and high humidity",
      "Ideal temperature: 25°C to 38°C",
      "Requires abundant water supply or heavy monsoonal rain"
    ],
    climateUrdu: [
      "زیادہ درجہ حرارت اور زیادہ نمی",
      "درجہ حرارت کی حد: 25 سے 38 ڈگری سینٹی گریڈ",
      "وافر پانی یا مون سون کی شدید بارشیں درکار ہوتی ہیں"
    ],
    soil: [
      "Heavy clayey loam soils that retain water are ideal",
      "Thrives in soils with low permeability (Kalar tract of Punjab)",
      "Tolerant to moderate salinity"
    ],
    soilUrdu: [
      "بھاری چکنی میرا مٹی جو پانی روک سکے، مثالی ہے",
      "کم رسنے والی زمین میں بہترین اگتا ہے (پنجاب کا کلر بیلٹ)",
      "معتدل نمکیات برداشت کر سکتا ہے"
    ],
    stages: [
      "Nursery sowing (May-June)",
      "Transplanting of seedlings to puddled fields (June-July)",
      "Tillering and panicle initiation",
      "Flowering (anthesis)",
      "Grain filling (milky to mature)",
      "Harvesting and milling"
    ],
    stagesUrdu: [
      "پنیری کی بوائی (مئی-جون)",
      "تیار کدو والے کھیتوں میں پنیری کی منتقلی (جون-جولائی)",
      "شگوفے نکلنا اور بالی بننا",
      "پھول آنا",
      "دانے بھرنا",
      "کٹائی اور چھڑائی (ملنگ)"
    ],
    sowingTime: "May to June (Nursery), June to July (Transplanting)",
    sowingTimeUrdu: "مئی سے جون (پنیری)، جون سے جولائی (منتقلی)",
    harvestingTime: "October to November",
    harvestingTimeUrdu: "اکتوبر سے نومبر",
    commonDiseases: [
      "Rice Blast",
      "Bacterial Leaf Blight",
      "Stem Rot"
    ],
    commonDiseasesUrdu: [
      "چاول کا بلاسٹ",
      "بیکٹیریل لیف بلائٹ",
      "تنے کا سڑنا"
    ],
    uses: [
      "Direct cooking (biryani, pulao)",
      "Rice flour for baking",
      "Rice bran oil extraction",
      "Straw for packing and mats"
    ],
    usesUrdu: [
      "براہ راست پکا کر کھانا (بریانی، پلاؤ)",
      "چاول کا آٹا (بیکنگ)",
      "رائس بران آئل نکالنا",
      "پرالی پیکنگ اور چٹائیوں کے لیے"
    ],
    nutrition: [
      "Carbohydrates",
      "Gluten-free proteins",
      "Provides quick energy",
      "Low sodium and cholesterol",
      "Essential amino acids"
    ],
    nutritionUrdu: [
      "کاربوہائیڈریٹس",
      "گلوتن سے پاک پروٹین",
      "فوری توانائی فراہم کرتا ہے",
      "سوڈیم اور کولیسٹرول کی کم مقدار",
      "ضروری امینو ایسڈز"
    ],
    productionAreas: [
      "Gujranwala & Sialkot",
      "Sheikhupura",
      "Hafizabad & Kalar Tract"
    ],
    productionAreasUrdu: [
      "گوجرانوالہ اور سیالکوٹ",
      "شیخوپورہ",
      "حافظ آباد اور کلر بیلٹ"
    ],
    productionNote: "The 'Kalar Tract' of Punjab is globally renowned for producing the finest quality Basmati rice.",
    productionNoteUrdu: "پنجاب کا 'کلر بیلٹ' بہترین معیار کے باسمتی چاول پیدا کرنے کے لیے دنیا بھر میں مشہور ہے۔"
  },
  {
    id: "k2",
    name: "Cotton",
    season: "kharif",
    emoji: "🌿",
    infoTitle: "Cotton – Complete Information",
    infoTitleUrdu: "کپاس (Cotton) کی معلومات",
    intro: "Cotton, known as the 'White Gold,' is Pakistan's most important cash crop. It is the backbone of the national textile industry and rural economy.",
    introUrdu: "کپاس، جسے 'سفید سونا' کہا جاتا ہے، پاکستان کی سب سے اہم نقد آور فصل ہے۔ یہ ملکی ٹیکسٹائل انڈسٹری اور دیہی معیشت کی ریڑھ کی ہڈی ہے۔",
    basicInfo: {
      englishName: "Cotton",
      urduName: "کپاس",
      scientificName: "Gossypium hirsutum",
      family: "Mallow family (Malvaceae)"
    },
    importance: [
      "Primary raw material for the textile industry",
      "Major source of employment in spinning, weaving, and garments",
      "Cottonseed oil contributes significantly to edible oil production",
      "Cottonseed cake is a protein-rich feed for dairy cattle"
    ],
    importanceUrdu: [
      "ٹیکسٹائل انڈسٹری کے لیے بنیادی خام مال",
      "اسپننگ، بنائی اور گارمنٹس سیکٹر میں روزگار کا بڑا ذریعہ",
      "بنولہ کا تیل خوردنی تیل کی پیداوار میں اہم حصہ ڈالتا ہے",
      "بنولہ کی کھل دودھیل مویشیوں کے لیے پروٹین سے بھرپور خوراک ہے"
    ],
    climate: [
      "Warm climate with plenty of sunshine",
      "Ideal temperature: 28°C to 40°C",
      "Dry autumn weather is critical for boll opening and picking"
    ],
    climateUrdu: [
      "وافر دھوپ کے ساتھ گرم موسم",
      "درجہ حرارت کی حد: 28 سے 40 ڈگری سینٹی گریڈ",
      "ٹینڈے کھلنے اور چنائی کے لیے خزاں کا خشک موسم انتہائی ضروری ہے"
    ],
    soil: [
      "Deep, fertile sandy loam soils",
      "Requires excellent drainage; highly sensitive to standing water",
      "Neutral to slightly alkaline pH (7.0 - 8.5)"
    ],
    soilUrdu: [
      "گہری، زرخیز میرا مٹی",
      "پانی کی نکاسی بہت اچھی ہونی چاہیے؛ کھڑے پانی کے لیے حساس",
      "نیوٹرل سے ہلکی الکلائن پی ایچ (7.0 - 8.5)"
    ],
    stages: [
      "Land preparation and sowing (bed or flat)",
      "Germination and vegetative growth",
      "Squaring (flower bud initiation)",
      "Flowering and boll development",
      "Boll splitting and exposure of fiber",
      "Cotton picking (usually done by female laborers)"
    ],
    stagesUrdu: [
      "زمین کی تیاری اور بوائی (کھیلیاں یا ہموار زمین)",
      "اگاؤ اور بڑھوتری",
      "ڈوڈی بننا (پھول کی شروعات)",
      "پھول آنا اور ٹینڈا بننا",
      "ٹینڈا کھلنا اور روئی کا نکلنا",
      "کپاس کی چنائی (عام طور پر خواتین کرتی ہیں)"
    ],
    sowingTime: "April to May",
    sowingTimeUrdu: "اپریل سے مئی",
    harvestingTime: "September to November (Picking stages)",
    harvestingTimeUrdu: "ستمبر سے نومبر (چنائی کے مراحل)",
    commonDiseases: [
      "Cotton Leaf Curl Virus (CLCuV)",
      "Wilt",
      "Root Rot"
    ],
    commonDiseasesUrdu: [
      "کاٹن لیف کرل وائرس (CLCuV)",
      "مرجھاؤ (ولٹ)",
      "جڑ کا سڑنا (روٹ روٹ)"
    ],
    uses: [
      "Cotton fiber for textiles and yarn",
      "Cottonseed edible oil",
      "Cottonseed cake (Khal) for animal feed",
      "Cotton stalks for rural fuel"
    ],
    usesUrdu: [
      "کپڑے اور دھاگے کے لیے روئی کا ریشہ",
      "بنولہ کا کوکنگ آئل",
      "مویشیوں کے لیے بنولہ کی کھل",
      "دیہی علاقوں میں ایندھن کے لیے لکڑیاں"
    ],
    nutrition: [
      "Cholesterol-free fats",
      "Vitamin E",
      "Healthy monounsaturated fats",
      "Suitable for frying and cooking",
      "High smoke point oil"
    ],
    nutritionUrdu: [
      "کولیسٹرول سے پاک چربی",
      "وٹامن ای",
      "صحت بخش مونو سیچوریٹڈ چربی",
      "تلنے اور پکانے کے لیے موزوں",
      "اعلیٰ اسموک پوائنٹ آئل"
    ],
    productionAreas: [
      "Multan & Khanewal",
      "Bahawalpur",
      "Lodhran (Cotton Belt)"
    ],
    productionAreasUrdu: [
      "ملتان اور خانیوال",
      "بہاولپور",
      "لودھراں (کپاس کی پٹی)"
    ],
    productionNote: "Multan and Bahawalpur divisions produce the highest quality cotton fiber in Punjab.",
    productionNoteUrdu: "ملتان اور بہاولپور ڈویژنز پنجاب میں بہترین معیار کا کاٹن فائبر پیدا کرتے ہیں۔"
  },
  {
    id: "k3",
    name: "Sugarcane",
    season: "kharif",
    emoji: "🎋",
    infoTitle: "Sugarcane – Complete Information",
    infoTitleUrdu: "گنا (Sugarcane) کی معلومات",
    intro: "Sugarcane is a long-duration cash crop that serves as the primary source for sugar production. It requires heavy inputs, regular water, and high fertility.",
    introUrdu: "گنا طویل دورانیے کی ایک اہم نقد آور فصل ہے جو چینی کی پیداوار کا بنیادی ذریعہ ہے۔ اس کے لیے زیادہ کھاد، باقاعدہ پانی اور زرخیز زمین درکار ہوتی ہے۔",
    basicInfo: {
      englishName: "Sugarcane",
      urduName: "گنا",
      scientificName: "Saccharum officinarum",
      family: "Grass family (Poaceae)"
    },
    importance: [
      "Primary source of sugar and Gur (jaggery) in Pakistan",
      "Bagasse (byproduct) is used for paper production and power generation",
      "Molasses is used for producing alcohol, chemicals, and animal feed",
      "Provides direct income to thousands of sugar mill growers"
    ],
    importanceUrdu: [
      "پاکستان میں چینی اور گڑ بنانے کا بنیادی ذریعہ",
      "کھوئی (باگاس) کاغذ بنانے اور بجلی پیدا کرنے کے لیے استعمال ہوتی ہے",
      "راب (شیرہ) الکحل، کیمیکلز اور جانوروں کے چارے کے لیے استعمال ہوتا ہے",
      "ہزاروں گنا کاشتکاروں کے لیے براہ راست آمدنی کا ذریعہ ہے"
    ],
    climate: [
      "Tropical to subtropical climate with hot and humid conditions",
      "Temperature range: 20°C to 35°C",
      "Requires long periods of bright sunshine and high humidity"
    ],
    climateUrdu: [
      "گرم اور مرطوب حالات کے ساتھ گرم اور نیم گرم آب و ہوا",
      "درجہ حرارت کی حد: 20 سے 35 ڈگری سینٹی گریڈ",
      "طویل دھوپ اور ہوا میں زیادہ نمی درکار ہوتی ہے"
    ],
    soil: [
      "Rich clayey loam or alluvial soil is best",
      "Requires deep soil with high organic matter",
      "Good water retention capacity is essential"
    ],
    soilUrdu: [
      "زرخیز چکنی میرا یا دریا کی لائی ہوئی مٹی بہترین ہے",
      "نامیاتی مادے سے بھرپور گہری مٹی درکار ہوتی ہے",
      "پانی جذب رکھنے کی اچھی صلاحیت ضروری ہے"
    ],
    stages: [
      "Land preparation and setts planting (furrow method)",
      "Germination and establishment (2-4 weeks)",
      "Tillering (formative stage)",
      "Grand growth phase (rapid cane elongation)",
      "Maturing and sugar accumulation",
      "Harvesting and transport to mills"
    ],
    stagesUrdu: [
      "زمین کی تیاری اور بیج (سیٹس) کی کاشت (کھالوں میں)",
      "اگاؤ اور جڑیں پکڑنا (2-4 ہفتے)",
      "شگوفے نکلنا (ابتدائی مرحلہ)",
      "تیز بڑھوتری کا مرحلہ (تنے کا لمبا ہونا)",
      "پکنا اور چینی کی مقدار بڑھنا",
      "کٹائی اور شوگر ملوں تک ترسیل"
    ],
    sowingTime: "Autumn (Sept-Oct) or Spring (Feb-March)",
    sowingTimeUrdu: "خزاں (ستمبر-اکتوبر) یا بہار (فروری-مارچ)",
    harvestingTime: "November to March (Crushing seasons)",
    harvestingTimeUrdu: "نومبر سے مارچ (ملوں کا سیزن)",
    commonDiseases: [
      "Red Rot",
      "Smut",
      "Whip Smut"
    ],
    commonDiseasesUrdu: [
      "لال سڑاند (ریڈ روٹ)",
      "سمٹ (کاگی)",
      "وہپ سمٹ"
    ],
    uses: [
      "Sugar production",
      "Gur and Shakkar making",
      "Molasses and Bagasse production",
      "Fresh sugarcane juice (national drink)"
    ],
    usesUrdu: [
      "چینی بنانا",
      "گڑ اور شکر کی تیاری",
      "شیرہ اور کھوئی کی پیداوار",
      "گنے کا تازہ رس (قومی مشروب)"
    ],
    nutrition: [
      "Natural sucrose and energy",
      "Antioxidants and potassium",
      "Good for liver health (jaundice remedy)",
      "Magnesium and calcium",
      "Hydrating natural energy drink"
    ],
    nutritionUrdu: [
      "قدرتی سکروز اور توانائی",
      "اینٹی آکسیڈنٹس اور پوٹاشیم",
      "جگر کی صحت کے لیے مفید (یرقان کا علاج)",
      "میگنیشیم اور کیلشیم",
      "ہائیڈریٹنگ قدرتی مشروب"
    ],
    productionAreas: [
      "Faisalabad & Sargodha",
      "Rahim Yar Khan",
      "Jhang & sugar mill zones"
    ],
    productionAreasUrdu: [
      "فیصل آباد اور سرگودھا",
      "رحیم یار خان",
      "جھنگ اور مل زونز"
    ],
    productionNote: "Rahim Yar Khan and Jhang are high-density sugar production districts with many processing mills.",
    productionNoteUrdu: "رحیم یار خان اور جھنگ گنے کی کاشت کے بڑے اضلاع ہیں جہاں متعدد شوگر ملیں واقع ہیں۔"
  },
  {
    id: "k4",
    name: "Maize",
    season: "kharif",
    emoji: "🌽",
    infoTitle: "Maize – Complete Information",
    infoTitleUrdu: "مکئی (Maize) کی معلومات",
    intro: "Maize, commonly known as Makai, is a highly versatile crop grown both for grain and green fodder. It is the third most important cereal in Pakistan.",
    introUrdu: "مکئی، جسے عام طور پر مکئی کہا جاتا ہے، اناج اور سبز چارے دونوں کے لیے اگائی جانے والی ایک کثیر المقاصد فصل ہے۔ یہ پاکستان کا تیسرا بڑا اناج ہے۔",
    basicInfo: {
      englishName: "Maize (Corn)",
      urduName: "مکئی",
      scientificName: "Zea mays",
      family: "Grass family (Poaceae)"
    },
    importance: [
      "Major ingredient in poultry and livestock feed industries",
      "Used for starch, corn oil, and glucose extraction",
      "Important food staple in hilly and rural areas of Punjab",
      "High-yielding short crop, fits well in crop rotation cycles"
    ],
    importanceUrdu: [
      "مویشیوں اور پولٹری کے چارے کی صنعت کا بنیادی جزو",
      "نشاستہ (اسٹارچ)، کارن آئل اور گلوکوز نکالنے کے لیے استعمال ہوتا ہے",
      "پنجاب کے پہاڑی اور دیہی علاقوں میں خوراک کا اہم ذریعہ",
      "کم وقت میں زیادہ پیداوار دینے والی فصل، جو فصلوں کی گردش میں موزوں ہے"
    ],
    climate: [
      "Warm and sunny conditions with moderate rain",
      "Temperature range: 22°C to 35°C",
      "Highly sensitive to extreme heat during pollination"
    ],
    climateUrdu: [
      "معتدل بارش کے ساتھ گرم اور دھوپ والا موسم",
      "درجہ حرارت کی حد: 22 سے 35 ڈگری سینٹی گریڈ",
      "پولینیشن کے دوران شدید گرمی کے لیے انتہائی حساس (دانے کم بننا)"
    ],
    soil: [
      "Fertile, deep, well-drained loamy soils are ideal",
      "Soil should be rich in nitrogen and organic matter",
      "Very sensitive to soil salinity and waterlogging"
    ],
    soilUrdu: [
      "زرخیز، گہری اور اچھی نکاسی والی میرا مٹی مثالی ہے",
      "مٹی نائٹروجن اور نامیاتی مادے سے بھرپور ہونی چاہیے",
      "مٹی کے کلر اور کھڑے پانی کے لیے انتہائی حساس ہے"
    ],
    stages: [
      "Soil tillage and seed sowing on ridges",
      "Seedling emergence and vegetative growth (knee-height)",
      "Tasseling (male flower development at top)",
      "Silking (female flower silk emergence)",
      "Grain development (milky, dough, and dent stage)",
      "Harvesting and mechanical shelling"
    ],
    stagesUrdu: [
      "زمین کی تیاری اور کھیلوں پر بیج کی بوائی",
      "اگاؤ اور بڑھوتری (گھٹنے کی اونچائی)",
      "بور آنا (ٹیسلنگ - اوپر کا نر پھول)",
      "چھلی کے بال نکلنا (سلکنگ - مادہ پھول)",
      "دانہ بننا (دودھیلا اور پختہ ہونا)",
      "کٹائی اور تھریشر سے دانے نکالنا"
    ],
    sowingTime: "Spring (Feb-March) or Kharif (July-August)",
    sowingTimeUrdu: "بہار (فروری-مارچ) یا خریف (جولائی-اگست)",
    harvestingTime: "May to June (Spring crop) or Oct to Nov (Kharif crop)",
    harvestingTimeUrdu: "مئی سے جون (بہار) یا اکتوبر سے نومبر (خریف)",
    commonDiseases: [
      "Stalk Rot",
      "Blight",
      "Common Smut"
    ],
    commonDiseasesUrdu: [
      "تنے کا سڑنا (سٹالک روٹ)",
      "جھلسنا (بلائٹ)",
      "عام سمیٹ"
    ],
    uses: [
      "Corn starch and syrup",
      "Poultry feed formulation",
      "Popcorn and sweet corn snacks",
      "Silage for dairy cattle"
    ],
    usesUrdu: [
      "نشاستہ اور کارن سیرپ",
      "پولٹری فیڈ کی تیاری",
      "پاپ کارن اور سویٹ کارن",
      "دودھیل مویشیوں کے لیے سائلج"
    ],
    nutrition: [
      "Carbohydrates and calories",
      "Lutein for eye health",
      "B-complex vitamins",
      "Dietary fiber",
      "Zinc and magnesium"
    ],
    nutritionUrdu: [
      "کاربوہائیڈریٹس اور کیلوریز",
      "لیوٹین (آنکھوں کی صحت کے لیے)",
      "وٹامن بی کمپلیکس",
      "غذائی فائبر",
      "زنک اور میگنیشیم"
    ],
    productionAreas: [
      "Sahiwal & Okara",
      "Pakpattan",
      "Faisalabad Maize Belt"
    ],
    productionAreasUrdu: [
      "ساہیوال اور اوکاڑہ",
      "پاکپتن",
      "فیصل آباد مکئی بیلٹ"
    ],
    productionNote: "Sahiwal division is the leading hub for commercial hybrid maize production in Pakistan.",
    productionNoteUrdu: "ساہیوال ڈویژن پاکستان میں تجارتی ہائبرڈ مکئی کی پیداوار کا سب سے بڑا مرکز ہے۔"
  },
  {
    id: "k5",
    name: "Mango",
    season: "kharif",
    emoji: "🥭",
    infoTitle: "Mango – Complete Information",
    infoTitleUrdu: "آم (Mango) کی معلومات",
    intro: "Mango, the 'King of Fruits,' is Pakistan's premier horticultural crop. The mango orchards of Multan and Khanewal produce world-famous sweet varieties like Chaunsa.",
    introUrdu: "آم، جسے 'پھلوں کا بادشاہ' کہا جاتا ہے، پاکستان کی سب سے اہم باغبانی فصل ہے۔ ملتان اور خانیوال کے باغات دنیا کے مشہور میٹھے آم جیسے چونسہ پیدا کرتے ہیں۔",
    basicInfo: {
      englishName: "Mango",
      urduName: "آم",
      scientificName: "Mangifera indica",
      family: "Cashews (Anacardiaceae)"
    },
    importance: [
      "High-value commercial fruit crop",
      "Major export item, bringing foreign exchange from Europe and Gulf",
      "Provides livelihood for thousands of orchard owners and pickers",
      "Deeply rooted in regional culture and hospitality"
    ],
    importanceUrdu: [
      "قیمتی تجارتی پھلوں کی فصل ہے",
      "بڑی برآمدی چیز ہے، یورپ اور خلیجی ممالک سے زرمبادلہ لاتا ہے",
      "ہزاروں باغ مالکان اور چنائی کرنے والوں کے لیے روزگار کا ذریعہ ہے",
      "علاقائی ثقافت اور مہمان نوازی میں گہرا اثر رکھتا ہے"
    ],
    climate: [
      "Hot, dry summer weather during fruit development",
      "Temperature range: 24°C to 42°C",
      "Sensitive to cold frost; needs dry weather during flowering"
    ],
    climateUrdu: [
      "پھل کی افزائش کے دوران گرم اور خشک موسم گرما",
      "درجہ حرارت کی حد: 24 سے 42 ڈگری سینٹی گریڈ",
      "سردی اور کہرے کے لیے حساس؛ پھول آنے کے وقت خشک موسم درکار ہوتا ہے"
    ],
    soil: [
      "Deep alluvial loam soil with good drainage",
      "Root system is deep; requires soil depth of at least 6 feet",
      "Sensitive to waterlogging and highly alkaline soil"
    ],
    soilUrdu: [
      "پانی کی اچھی نکاسی کے ساتھ گہری میرا مٹی",
      "جڑیں گہری ہوتی ہیں؛ کم از کم 6 فٹ گہری مٹی کی تہہ درکار ہے",
      "زیادہ کھڑے پانی اور کلر زدہ مٹی کے لیے حساس ہے"
    ],
    stages: [
      "Grafted sapling planting (spring or monsoon)",
      "Flowering (panicle emergence in Feb-March)",
      "Fruit setting (mustard size to marble size)",
      "Fruit growth and ripening on trees",
      "Harvesting (manual picking using poles)",
      "Post-harvest washing, hot-water treatment, and packing"
    ],
    stagesUrdu: [
      "پیوند شدہ پودوں کی کاشت (بہار یا مون سون)",
      "بور آنا (پھولوں کا نکلنا - فروری تا مارچ)",
      "پھل بننا (سرسوں کے دانے سے کنچے کے سائز تک)",
      "پھل کی بڑھوتری اور پکنا",
      "کٹائی (ڈنڈوں کے ذریعے دستی چنائی)",
      "دھلائی، گرم پانی کا علاج اور پیکنگ"
    ],
    sowingTime: "Spring (Feb-March) or late monsoon (August)",
    sowingTimeUrdu: "بہار (فروری-مارچ) یا مون سون کے آخر میں (اگست)",
    harvestingTime: "June to August (Depending on variety)",
    harvestingTimeUrdu: "جون سے اگست (قسم کے لحاظ سے)",
    commonDiseases: [
      "Anthracnose",
      "Powdery Mildew",
      "Mango Malformation"
    ],
    commonDiseasesUrdu: [
      "اینتھراکنوز",
      "پاؤڈری میلڈیو",
      "آم کا مالفارمیشن (سیکڑا)"
    ],
    uses: [
      "Fresh eating as table fruit",
      "Pulp and processed juices",
      "Pickle (Achar) from raw green mangoes",
      "Chutneys and jams"
    ],
    usesUrdu: [
      "تازہ کھانا (پھل)",
      "آم کا گودا اور جوس",
      "کچے آم کا اچار (اچار)",
      "چٹنی اور جیم"
    ],
    nutrition: [
      "Vitamins A and C",
      "Dietary fiber",
      "Natural antioxidants",
      "Boosts immune system",
      "Potassium"
    ],
    nutritionUrdu: [
      "وٹامن اے اور وٹامن سی",
      "غذائی فائبر",
      "قدرتی اینٹی آکسیڈنٹس",
      "قوت مدافعت کو بڑھاتا ہے",
      "پوٹاشیم کا اچھا ذریعہ"
    ],
    productionAreas: [
      "Multan & Khanewal",
      "Muzaffargarh",
      "Rahim Yar Khan"
    ],
    productionAreasUrdu: [
      "ملتان اور خانیوال",
      "مظفر گڑھ",
      "رحیم یار خان"
    ],
    productionNote: "Multan is globally recognized as the mango capital due to its unmatched sweet varieties.",
    productionNoteUrdu: "ملتان کو بے مثال میٹھے آموں کی وجہ سے عالمی سطح پر آموں کا مرکز مانا جاتا ہے۔"
  }
];

async function upload() {
  const auth = getAuth(app);
  try {
    await signInAnonymously(auth);
    console.log("Signed in anonymously");
  } catch(e) {
    console.log("Anonymous auth failed, trying dummy email...");
    try {
      await createUserWithEmailAndPassword(auth, "dummy_admin_123@example.com", "password123");
      console.log("Created dummy account");
    } catch(e2) {
      await signInWithEmailAndPassword(auth, "dummy_admin_123@example.com", "password123");
      console.log("Signed in with dummy account");
    }
  }

  try {
    console.log(`Starting upload of ${cropsData.length} crops to Firebase...`);

    let count = 0;
    for (const crop of cropsData) {
      const docRef = doc(db, 'crops', crop.id);
      await setDoc(docRef, crop);
      count++;
      console.log(`Uploaded ${count}/${cropsData.length}: ${crop.name}`);
    }

    console.log("✅ All crops uploaded successfully!");
    process.exit(0);
  } catch (err) {
    console.error("Upload failed:", err);
    process.exit(1);
  }
}

upload();
