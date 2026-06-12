const { initializeApp } = require('firebase/app');
const { getFirestore, doc, setDoc } = require('firebase/firestore');
const { getAuth, signInAnonymously, createUserWithEmailAndPassword, signInWithEmailAndPassword } = require('firebase/auth');
const fs = require('fs');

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

// Helper to construct a disease object
function D(
  crop,
  slug,
  nameEnglish,
  nameUrdu,
  symptoms,
  symptomsUrdu,
  causalOrganism,
  causalOrganismUrdu,
  yieldLoss,
  yieldLossUrdu,
  chemicalSolutions,
  organicRemedy,
  organicRemedyUrdu,
  preventionTips,
  preventionTipsUrdu
) {
  const id = `${crop.toLowerCase()}_${slug}`;
  return {
    id,
    crop,
    nameEnglish,
    nameUrdu,
    symptoms,
    symptomsUrdu,
    infectedImageUrl: `require("../../assets/images/diseases/${crop.toLowerCase()}/${id}.jpg")`,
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
      cities: ["Lahore", "Multan", "Faisalabad"],
      shops: ["Local Agri Dealers", "Kissan Sabz"],
      onlineLinks: ["https://kissanstore.pk", "https://agriauto.pk"]
    }
  };
}

const newDiseases = [
  // MUSTARD
  D("Mustard", "white_rust", "White Rust", "سفید زنگ", 
    ["White to creamy yellow pustules on lower leaf surfaces.", "Floral parts become thickened and distorted (staghead).", "Leaves turn yellow and fall off prematurely."],
    ["پتوں کی نچلی سطح پر سفید یا کریمی زرد دانے۔", "پھول کے حصے موٹے اور بگڑ جاتے ہیں۔", "پتے زرد ہو کر وقت سے پہلے گر جاتے ہیں۔"],
    "Albugo candida", "البیوگو کینڈیڈا",
    "Up to 20-30% loss if staghead formation is widespread.", "اگر بیماری پھیل جائے تو 20-30 فیصد تک نقصان۔",
    [{productName: "Metalaxyl + Mancozeb", activeIngredient: "Metalaxyl 8% + Mancozeb 64%", dosage: "2.5 g/L", priceRange: "PKR 1200-1500", timing: "At disease onset", applicationMethod: "Foliar spray"}],
    "Use neem seed kernel extract (NSKE 5%).", "نیم کے بیج کا رس (5%) استعمال کریں۔",
    ["Sow disease-free seed.", "Maintain proper spacing.", "Remove infected debris."],
    ["بیماری سے پاک بیج بوئیں۔", "مناسب فاصلہ رکھیں۔", "متاثرہ باقیات کو ہٹا دیں۔"]
  ),
  D("Mustard", "alternaria_blight", "Alternaria Blight", "الٹرنیریا بلائٹ",
    ["Small, dark brown to black circular spots on leaves.", "Concentric rings (target board effect) in older spots.", "Pods develop dark spots and shrivel."],
    ["پتوں پر چھوٹے، گہرے بھورے سے سیاہ گول دھبے۔", "پرانے دھبوں میں دائرے بن جاتے ہیں۔", "پھلیوں پر گہرے دھبے بنتے ہیں اور سکڑ جاتی ہیں۔"],
    "Alternaria brassicae", "الٹرنیریا براسیکی",
    "15-45% depending on severity on pods.", "پھلیوں کی خرابی کے لحاظ سے 15-45 فیصد نقصان۔",
    [{productName: "Mancozeb 75 WP", activeIngredient: "Mancozeb", dosage: "2 kg/acre", priceRange: "PKR 1500", timing: "Flowering to pod formation", applicationMethod: "Foliar spray"}],
    "Spray garlic extract mixed with neem oil.", "لہسن کا رس نیم کے تیل میں ملا کر سپرے کریں۔",
    ["Crop rotation with non-cruciferous crops.", "Use resistant varieties.", "Early sowing."],
    ["دوسری فصلوں کے ساتھ فصل کی گردش کریں۔", "قوت مدافعت رکھنے والی اقسام استعمال کریں۔", "جلد بوائی کریں۔"]
  ),
  
  // GRAM
  D("Gram", "ascochyta_blight", "Ascochyta Blight", "اسکوکائیٹا بلائٹ",
    ["Circular to elongated lesions with dark margins on leaves.", "Small black dots (pycnidia) in the center of lesions.", "Stem girdling leading to plant death."],
    ["پتوں پر گہرے کناروں والے گول یا لمبے دھبے۔", "دھبوں کے درمیان چھوٹے سیاہ نقطے (pycnidia)۔", "تنے کے گرد دائرہ بن کر پودے کی موت۔"],
    "Ascochyta rabiei", "اسکوکائیٹا ربی",
    "Can cause 100% loss under high humidity and cool weather.", "زیادہ نمی اور ٹھنڈے موسم میں 100 فیصد تک نقصان ہو سکتا ہے۔",
    [{productName: "Chlorothalonil 75 WP", activeIngredient: "Chlorothalonil", dosage: "500 g/acre", priceRange: "PKR 1800", timing: "At first sign of disease", applicationMethod: "Foliar spray"}],
    "Spraying of Trichoderma viride formulations.", "ٹرائیکوڈرما وریڈی کا سپرے کریں۔",
    ["Deep ploughing to bury debris.", "Use tolerant varieties.", "Intercropping with wheat or barley."],
    ["گہری ہل چلا کر باقیات کو دبا دیں۔", "قوت مدافعت والی اقسام کا استعمال کریں۔", "گندم یا جو کے ساتھ ملا کر کاشت کریں۔"]
  ),
  D("Gram", "fusarium_wilt", "Fusarium Wilt", "فیوزیریم ولٹ",
    ["Sudden drooping and drying of leaves.", "Roots turn black and decay.", "Internal stem tissues show dark brown discoloration."],
    ["پتوں کا اچانک مرجھا جانا اور سوکھنا۔", "جڑیں کالی ہو کر گل جاتی ہیں۔", "تنے کے اندرونی حصے گہرے بھورے ہو جاتے ہیں۔"],
    "Fusarium oxysporum", "فیوزیریم آکسیسپورم",
    "Major yield losses in patches, up to 50%.", "مخصوص حصوں میں بڑا نقصان، 50 فیصد تک۔",
    [{productName: "Carbendazim 50 WP", activeIngredient: "Carbendazim", dosage: "2 g/kg seed", priceRange: "PKR 1000", timing: "Before sowing", applicationMethod: "Seed treatment"}],
    "Bio-priming seeds with Trichoderma spp.", "بیج کو ٹرائیکوڈرما کے ساتھ ٹریٹ کریں۔",
    ["Avoid early sowing in warm soils.", "Maintain good soil moisture.", "5-year crop rotation."],
    ["گرم مٹی میں جلد بوائی سے گریز کریں۔", "مٹی میں مناسب نمی برقرار رکھیں۔", "5 سالہ فصل کی گردش۔"]
  ),

  // BARLEY
  D("Barley", "loose_smut", "Loose Smut", "کھلی دودھی (جو)",
    ["Black, powdery masses replace grains in the head.", "Spores blow away, leaving a bare spike stalk.", "Infected heads emerge earlier than healthy ones."],
    ["سٹے میں دانوں کی جگہ کالا پاؤڈر بن جاتا ہے۔", "پاؤڈر اڑنے کے بعد صرف خالی ڈنٹھل رہ جاتا ہے۔", "بیمار سٹے صحت مند سٹوں سے پہلے نکل آتے ہیں۔"],
    "Ustilago nuda", "اسٹیلاگو نوڈا",
    "Direct loss equal to the percentage of infected heads.", "نقصان بیمار سٹوں کے فیصد کے برابر ہوتا ہے۔",
    [{productName: "Vitavax 200 WP", activeIngredient: "Carboxin", dosage: "2.5 g/kg seed", priceRange: "PKR 800", timing: "Before sowing", applicationMethod: "Seed treatment"}],
    "Hot water seed treatment (54°C for 10 mins).", "بیج کو گرم پانی (54 ڈگری) میں 10 منٹ تک ڈبوئیں۔",
    ["Sow certified healthy seed.", "Rogue out smutted heads early."],
    ["تصدیق شدہ صحت مند بیج بوئیں۔", "بیمار سٹوں کو جلد نکال دیں۔"]
  ),

  // SUGARCANE
  D("Sugarcane", "red_rot", "Red Rot", "لال سڑاند",
    ["Yellowing and drying of upper leaves.", "Internal stalks show red tissue with white cross bands.", "Sour or alcoholic smell from split canes."],
    ["اوپری پتوں کا پیلا ہونا اور سوکھنا۔", "تنے کے اندر لال رنگ اور سفید پٹیاں۔", "تنے کو چیرنے پر کھٹی یا الکحل جیسی بو۔"],
    "Colletotrichum falcatum", "کولیٹوٹریچم فالکیٹم",
    "Devastating; can wipe out entire fields (100% loss).", "انتہائی تباہ کن؛ پوری فصل کو تباہ کر سکتی ہے (100 فیصد نقصان)۔",
    [{productName: "Thiophanate Methyl", activeIngredient: "Thiophanate Methyl 70% WP", dosage: "2 g/L", priceRange: "PKR 1200", timing: "Seed dipping", applicationMethod: "Set treatment"}],
    "Soak sets in Trichoderma enriched water.", "بیج (سیٹس) کو ٹرائیکوڈرما والے پانی میں بھگوئیں۔",
    ["Use disease-free seed sets.", "Plant resistant varieties.", "Uproot and burn diseased clumps."],
    ["بیماری سے پاک بیج استعمال کریں۔", "قوت مدافعت رکھنے والی اقسام لگائیں۔", "بیمار پودوں کو جڑ سے اکھاڑ کر جلا دیں۔"]
  ),

  // MAIZE
  D("Maize", "stalk_rot", "Stalk Rot", "تنے کا سڑنا",
    ["Lower stem becomes soft and brown.", "Premature drying of plants.", "Pith disintegrates, leaving only vascular bundles."],
    ["نچلا تنا نرم اور بھورا ہو جاتا ہے۔", "پودے وقت سے پہلے سوکھ جاتے ہیں۔", "تنے کا گودا گل جاتا ہے، صرف ریشے بچتے ہیں۔"],
    "Macrophomina phaseolina", "میکروفومینا فیسیولینا",
    "Severe lodging and poor grain filling, 20-30% loss.", "پودے گر جاتے ہیں اور دانے کمزور، 20-30 فیصد نقصان۔",
    [{productName: "Captan or Thiram", activeIngredient: "Thiram", dosage: "3 g/kg seed", priceRange: "PKR 600", timing: "Before sowing", applicationMethod: "Seed treatment"}],
    "Apply neem cake to soil.", "مٹی میں نیم کی کھلی استعمال کریں۔",
    ["Avoid water stress during flowering.", "Balanced potassium fertilizer.", "Plant at recommended density."],
    ["پھول آنے پر پانی کی کمی نہ ہونے دیں۔", "پوٹاشیم کی متوازن کھاد دیں۔", "مناسب فاصلے پر بوائی کریں۔"]
  ),

  // MANGO
  D("Mango", "powdery_mildew", "Powdery Mildew", "پاؤڈری پھپھوندی (آم)",
    ["White powdery growth on panicles, leaves, and young fruits.", "Infected flowers drop before fruit set.", "Young fruits turn brown and fall off."],
    ["پھولوں، پتوں اور کچے پھلوں پر سفید پاؤڈر کی تہہ۔", "متاثرہ پھول پھل بننے سے پہلے گر جاتے ہیں۔", "کچے پھل بھورے ہو کر گر جاتے ہیں۔"],
    "Oidium mangiferae", "اوڈیم مینگیفیری",
    "Can cause 20-90% crop loss due to flower and fruit drop.", "پھول اور پھل گرنے سے 20-90 فیصد نقصان ہو سکتا ہے۔",
    [{productName: "Sulfur 80 WP", activeIngredient: "Sulfur", dosage: "2.5 g/L", priceRange: "PKR 900", timing: "At panicle emergence", applicationMethod: "Foliar spray"}],
    "Spray cow urine diluted in water (1:10).", "گائے کا پیشاب پانی میں ملا کر سپرے کریں (1:10)۔",
    ["Prune trees for better air flow.", "Avoid dense planting.", "Monitor during cloudy weather."],
    ["ہوا کے گزر کے لیے شاخ تراشی کریں۔", "درختوں کو زیادہ قریب نہ لگائیں۔", "بادل والے موسم میں نگرانی کریں۔"]
  )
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
    let existing = [];
    if (fs.existsSync('temp_diseases.json')) {
      existing = JSON.parse(fs.readFileSync('temp_diseases.json', 'utf8'));
    }

    const allDiseases = [...existing, ...newDiseases];
    console.log(`Found ${existing.length} existing and ${newDiseases.length} new diseases.`);
    console.log(`Starting upload of ${allDiseases.length} diseases to Firebase...`);

    let count = 0;
    for (const d of allDiseases) {
      // Create a clean object for Firestore
      const docRef = doc(db, 'diseases', d.id);
      await setDoc(docRef, d);
      count++;
      if (count % 10 === 0) console.log(`Uploaded ${count}/${allDiseases.length}`);
    }

    console.log("✅ All diseases uploaded successfully!");
    process.exit(0);
  } catch (err) {
    console.error("Upload failed:", err);
    process.exit(1);
  }
}

upload();
