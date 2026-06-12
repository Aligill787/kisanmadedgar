// Script to read Mango crop data from Firestore
// Run with: node scripts/readMango.js

const { initializeApp } = require('firebase/app');
const { getFirestore, doc, getDoc } = require('firebase/firestore');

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

async function readMango() {
  try {
    console.log("Reading Mango crop data...");

    const docRef = doc(db, "crops", "k5");
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      console.log("Current Mango data:", JSON.stringify(docSnap.data(), null, 2));
    } else {
      console.log("No such document!");
    }

    process.exit(0);
  } catch (error) {
    console.error("❌ Error reading Mango data:", error);
    process.exit(1);
  }
}

readMango();