// This script seeds Firestore with sample data
// Run with: node scripts/seedFirestore.js

const { initializeApp } = require('firebase/app');
const { getFirestore, collection, addDoc, setDoc, doc } = require('firebase/firestore');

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

// Disease data
const diseaseData = [
  {
    id: 1,
    crop: "Wheat",
    name: "Wheat Rust (کنگی)",
    symptoms: "Orange/brown fungal powder on leaves.",
    solution: "Apply Propiconazole fungicide.",
    severity: "High",
    color: "#FF5252"
  },
  {
    id: 2,
    crop: "Cotton",
    name: "Leaf Curl Virus (مروڑی)",
    symptoms: "Upward curling of leaves and thickened veins.",
    solution: "Control Whitefly; remove infected plants.",
    severity: "Critical",
    color: "#D32F2F"
  },
  {
    id: 3,
    crop: "Mango",
    name: "Anthracnose (آم کا جھلساؤ)",
    symptoms: "Black spots on leaves and fruit skin.",
    solution: "Prune affected twigs; spray Copper Oxychloride.",
    severity: "Medium",
    color: "#F57C00"
  },
  {
    id: 4,
    crop: "Sugarcane",
    name: "Red Rot (گنے کا کینسر)",
    symptoms: "Reddish discoloration inside the stalk.",
    solution: "Use disease-free seeds; improve drainage.",
    severity: "High",
    color: "#C62828"
  }
];

// Weather tips data
const weatherTipsData = [
  {
    id: 1,
    category: "Rain & Humidity (بارش)",
    icon: "🌧️",
    points: [
      "Avoid pesticide spraying if rain is expected within 24 hours.",
      "Ensure proper drainage in Cotton fields to avoid root rot.",
      "Postpone urea application during heavy rainfall to prevent leaching."
    ],
    color: "#BBDEFB"
  },
  {
    id: 2,
    category: "Heat & Sun (گرمی)",
    icon: "☀️",
    points: [
      "Irrigate crops during early morning or late evening.",
      "Watch for 'Heat Stress' in Mango orchards during May/June.",
      "Apply mulch to retain soil moisture during peak Punjab summer."
    ],
    color: "#FFF9C4"
  },
  {
    id: 3,
    category: "Wind & Storm (اندھی)",
    icon: "💨",
    points: [
      "Avoid tall-crop irrigation (like Sugarcane) during high winds.",
      "Check orchard supports before the Monsoon storm season.",
      "Secure loose farming equipment and temporary shelters."
    ],
    color: "#F5F5F5"
  }
];

// Market prices data
const marketData = [
  {
    id: 1,
    crop: "Wheat (گندم)",
    price: "2,800",
    unit: "40kg",
    trend: "↑ Stable",
    color: "#FFA726"
  },
  {
    id: 2,
    crop: "Cotton (روئی)",
    price: "9,200",
    unit: "maund",
    trend: "↓ Declining",
    color: "#EF5350"
  },
  {
    id: 3,
    crop: "Sugarcane (گنا)",
    price: "350",
    unit: "maund",
    trend: "↑ Rising",
    color: "#AB47BC"
  },
  {
    id: 4,
    crop: "Rice (چاول)",
    price: "5,500",
    unit: "40kg",
    trend: "↑ Stable",
    color: "#5C6BC0"
  }
];

// Soil data
const soilData = [
  {
    id: 1,
    name: "Checklist for Soil Health",
    tips: [
      "Test soil pH yearly (Wheat: 6.5-7.5, Cotton: 6.0-7.5)",
      "Add organic matter (rotted compost) to increase fertility",
      "Avoid waterlogging; ensure drainage after heavy rain",
      "Rotate crops to prevent soil exhaustion"
    ],
    icon: "🌱"
  }
];

// Advice data
const adviceData = [
  {
    id: 1,
    title: "Seasonal Planting Guide",
    season: "Rabi (October-March)",
    crops: "Wheat, Chickpea, Linseed",
    action: "Start plowing fields in September for October sowing",
    icon: "🌾"
  },
  {
    id: 2,
    title: "Seasonal Planting Guide",
    season: "Kharif (May-September)",
    crops: "Rice, Cotton, Sugarcane, Maize",
    action: "Prepare fields by May pre-monsoon; sow by early June",
    icon: "🌊"
  }
];

async function seedData() {
  try {
    console.log("🌱 Starting Firestore data seeding...\n");

    // Add diseases
    console.log("Adding diseases...");
    for (const disease of diseaseData) {
      await setDoc(doc(db, "diseases", String(disease.id)), disease);
      console.log(`✓ Added disease: ${disease.name}`);
    }

    // Add weather tips
    console.log("\nAdding weather tips...");
    for (const tip of weatherTipsData) {
      await setDoc(doc(db, "weather_tips", String(tip.id)), tip);
      console.log(`✓ Added weather tip: ${tip.category}`);
    }

    // Add market data
    console.log("\nAdding market prices...");
    for (const market of marketData) {
      await setDoc(doc(db, "market_prices", String(market.id)), market);
      console.log(`✓ Added market data: ${market.crop}`);
    }

    // Add soil data
    console.log("\nAdding soil tips...");
    for (const soil of soilData) {
      await setDoc(doc(db, "soil_tips", String(soil.id)), soil);
      console.log(`✓ Added soil tip: ${soil.name}`);
    }

    // Add advice data
    console.log("\nAdding seasonal advice...");
    for (const advice of adviceData) {
      await setDoc(doc(db, "seasonal_advice", String(advice.id)), advice);
      console.log(`✓ Added advice: ${advice.title}`);
    }

    console.log("\n✅ All data seeded successfully!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Error seeding data:", error);
    process.exit(1);
  }
}

seedData();
