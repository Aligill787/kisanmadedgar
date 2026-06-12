const { initializeApp } = require("firebase/app");
const {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  updateDoc,
  doc,
  serverTimestamp,
  query,
  where,
} = require("firebase/firestore");

const app = initializeApp({
  apiKey: "AIzaSyDAa5pfQCyNpS7Nb6rJGEVS2fm2mKQ5Z48",
  authDomain: "agri-ai-assistant-admin.firebaseapp.com",
  projectId: "agri-ai-assistant-admin",
  storageBucket: "agri-ai-assistant-admin.firebasestorage.app",
});
const db = getFirestore(app);

(async () => {
  try {
    console.log("Testing questions collection (no auth, as mobile app uses)...");
    const testUser = "9999999999999";
    const ref = await addDoc(collection(db, "questions"), {
      userId: testUser,
      questionText: "Test question from diagnostic script",
      voiceRecordingUrl: null,
      status: "pending",
      createdAt: serverTimestamp(),
    });
    console.log("CREATE OK:", ref.id);

    const snap = await getDocs(
      query(collection(db, "questions"), where("userId", "==", testUser))
    );
    console.log("READ OK: found", snap.size, "docs");

    await updateDoc(doc(db, "questions", ref.id), {
      answer: "Test answer from admin",
      status: "answered",
      answeredAt: serverTimestamp(),
    });
    console.log("UPDATE OK");

    const all = await getDocs(collection(db, "questions"));
    console.log("ALL QUESTIONS count:", all.size);
  } catch (e) {
    console.error("ERROR:", e.code, e.message);
    process.exit(1);
  }
})();
