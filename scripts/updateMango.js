// Script to update Mango crop data in Firestore
// Run with: node scripts/updateMango.js

const { initializeApp } = require('firebase/app');
const { getFirestore, doc, updateDoc } = require('firebase/firestore');

const firebaseConfig = {
  apiKey: "AIzaSyDAa5pfQCyNpS7Nb6rJGEVS2fm2mKQ5Z48",
  authDomain: "agri-ai-assistant-admin.firebaseapp.com",
  projectId: "agri-ai-assistant-admin",
  storageBucket: "agri-ai-assistant-admin.firebasestorage.app",
  messagingSenderId: "855110885361",
  appId: "1:855110885361:web:2474aa0c106f8c19c26e50",
  measurementId: "G-0GXHF65S45"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const mangoData = {
  id: "k5",
  name: "Mango",
  season: "kharif",
  emoji: "🥭",
  infoTitle: "Mango – Complete Information",
  intro: "Mango is one of the most famous and delicious tropical fruits in the world, known as the \"King of Fruits.\" Mango (*Mangifera indica*) is a tropical fruit tree belonging to the family Anacardiaceae. It is widely grown in warm climates and is loved for its sweet taste, aroma, and nutritional value.",
  basicInfo: {
    englishName: "Mango",
    urduName: "آم",
    scientificName: "Mangifera indica",
    family: "Anacardiaceae"
  },
  importance: [
    "High-value fruit crop",
    "Important export product for Pakistan and India",
    "Supports farmers and fruit industry"
  ],
  climate: [
    "Requires warm tropical climate",
    "Ideal temperature: 24°C to 30°C",
    "Sensitive to frost and extreme cold",
    "Needs dry weather during flowering"
  ],
  soil: [
    "Well-drained sandy loam soil is best",
    "Soil should be deep and fertile",
    "Avoid waterlogging",
    "Slightly acidic to neutral soil is ideal"
  ],
  sowingTime: "Best planting time: February to March",
  stages: [
    "Grown from grafting or seedlings"
  ],
  water: "Needs regular watering in early stages. Mature trees require less water. Excess water can damage roots.",
  commonDiseases: [
    "Mango hopper",
    "Fruit fly",
    "Anthracnose disease",
    "Powdery mildew"
  ],
  uses: [
    "Eaten fresh as fruit",
    "Used in juices, smoothies, and desserts",
    "Used in pickles (raw mango)",
    "Mango pulp used in juices and jams",
    "Used in ice creams and sweets"
  ],
  nutrition: [
    "Rich in vitamins A and C",
    "Improves digestion and immunity"
  ],
  productionAreas: [
    "India (largest producer)",
    "Pakistan",
    "China",
    "Thailand",
    "Mexico",
    "Philippines"
  ],
  productionNote: "In Pakistan, famous mango varieties come from Punjab and Sindh."
};

async function updateMango() {
  try {
    console.log("Updating Mango crop data...");

    const docRef = doc(db, "crops", "k5");
    await updateDoc(docRef, mangoData);

    console.log("✅ Mango data updated successfully!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Error updating Mango data:", error);
    process.exit(1);
  }
}

updateMango();