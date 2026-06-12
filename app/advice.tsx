import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Linking,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Speech from "expo-speech";
import { useTranslation } from "../context/LanguageContext";
import { useAuth } from "../lib/AuthContext";
import { db, storage } from "../firebase";
import { collection, addDoc, onSnapshot, query, where, serverTimestamp } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { Audio } from "expo-av";

// --- DATA STRUCTURES ---

const CARD_COLORS = ["#E8F5E9", "#FFFDE7", "#E3F2FD", "#FCE4EC", "#F3E5F5"];

// Irrigation data
const IRRIGATION_DATA: Record<string, any> = {
  wheat: {
    totalIrrigations: 4,
    schedule: [
      { days: 21, name: "Crown Root Initiation", water: "2 inches", note: "Most critical stage. Must not delay." },
      { days: 45, name: "Tillering", water: "2 inches", note: "Apply nitrogen fertilizer here." },
      { days: 70, name: "Booting", water: "2.5 inches", note: "Maintain moisture for head development." },
      { days: 90, name: "Grain Filling", water: "2 inches", note: "Last irrigation. Stops heat stress." },
    ]
  },
  rice: {
    totalIrrigations: 12,
    schedule: [
      { days: 5, name: "After Transplanting", water: "2-3 cm", note: "Maintain standing water." },
      { days: 25, name: "Tillering", water: "3 cm", note: "Apply nitrogen." },
      { days: 50, name: "Panicle Initiation", water: "5 cm", note: "Crucial for grain count." },
      { days: 75, name: "Flowering", water: "5-10 cm", note: "Avoid any water stress." },
    ]
  },
  cotton: {
    totalIrrigations: 6,
    schedule: [
      { days: 30, name: "First Irrigation", water: "2 inches", note: "Avoid over-watering early." },
      { days: 50, name: "Squaring", water: "2.5 inches", note: "Crucial for boll development." },
      { days: 75, name: "Flowering", water: "3 inches", note: "Peak water requirement." },
      { days: 100, name: "Boll Formation", water: "2.5 inches", note: "Maintain moisture." },
    ]
  },
  maize: {
    totalIrrigations: 7,
    schedule: [
      { days: 15, name: "Germination", water: "1.5 inches", note: "Light irrigation." },
      { days: 35, name: "Knee High Stage", water: "2 inches", note: "Apply fertilizer." },
      { days: 55, name: "Tasseling", water: "3 inches", note: "Most critical stage." },
      { days: 75, name: "Silking", water: "2.5 inches", note: "Ensures proper grain setting." },
    ]
  },
  sugarcane: {
    totalIrrigations: 18,
    schedule: [
      { days: 30, name: "Germination", water: "2 inches", note: "Frequent light irrigations." },
      { days: 90, name: "Tillering", water: "2.5 inches", note: "Crucial for stalk count." },
      { days: 150, name: "Grand Growth", water: "3 inches", note: "Highest water demand." },
      { days: 250, name: "Maturation", water: "2 inches", note: "Reduce water to increase sugar." },
    ]
  },
};

// Video tutorials data
const VIDEO_TUTORIALS = [
  { id: 1, title: "Wheat Crop Management", category: "Crop Management", duration: "10:15", link: "https://www.youtube.com/watch?v=kYJqRkK3Vn8" },
  { id: 2, title: "Rice Crop Management", category: "Crop Management", duration: "8:45", link: "https://www.youtube.com/watch?v=T_sY5K9XoRk" },
  { id: 3, title: "Cotton Crop Guide", category: "Crop Management", duration: "12:20", link: "https://www.youtube.com/watch?v=F0O5Q-H3KRE" },
  { id: 4, title: "Wheat Rust Identification & Control", category: "Disease Prevention", duration: "6:30", link: "https://www.youtube.com/watch?v=QfL7B4AOYP0" },
  { id: 5, title: "Cotton Leaf Curl Virus", category: "Disease Prevention", duration: "7:15", link: "https://www.youtube.com/watch?v=E-bW1s19wM8" },
  { id: 6, title: "Rice Blast Control", category: "Disease Prevention", duration: "5:50", link: "https://www.youtube.com/watch?v=Zf_x2-O_7Gg" },
  { id: 7, title: "Proper Urea Application", category: "Fertilizer Demos", duration: "4:20", link: "https://www.youtube.com/watch?v=QhH_L3-O9C8" },
  { id: 8, title: "DAP Fertilizer Guide", category: "Fertilizer Demos", duration: "5:10", link: "https://www.youtube.com/watch?v=8l4M_hW_T-w" },
  { id: 9, title: "Drip Irrigation Installation", category: "Modern Techniques", duration: "15:00", link: "https://www.youtube.com/watch?v=D-xN_P4lHSE" },
  { id: 10, title: "Laser Land Leveling", category: "Modern Techniques", duration: "8:00", link: "https://www.youtube.com/watch?v=8O9H9J2l9S8" },
];

type Question = {
  id: string;
  userId: string;
  questionText: string;
  voiceRecordingUrl: string | null;
  status: "pending" | "answered";
  answer?: string;
  createdAt: any;
};

export default function Advice() {
  const { t } = useTranslation();
  const { currentCnic } = useAuth();
  
  const [activeTab, setActiveTab] = useState("irrigation"); // irrigation, expert, video

  // Irrigation State
  const [selectedIrrigationCrop, setSelectedIrrigationCrop] = useState("wheat");

  // Ask Expert State
  const [questionText, setQuestionText] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadingQuestions, setLoadingQuestions] = useState(true);
  const [firestoreError, setFirestoreError] = useState<string | null>(null);

  const getFirebaseErrorMessage = (err: unknown, fallback: string) => {
    const code = typeof err === "object" && err !== null && "code" in err ? String((err as { code?: string }).code) : "";
    if (code === "permission-denied") {
      return "Server permissions are not configured. Please ask the admin to deploy Firestore rules for the questions collection.";
    }
    return fallback;
  };

  // Subscribe to real-time questions from Firestore
  useEffect(() => {
    if (!currentCnic) {
      setQuestions([]);
      setLoadingQuestions(false);
      return;
    }

    const q = query(
      collection(db, "questions"),
      where("userId", "==", currentCnic)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setFirestoreError(null);
      const list: Question[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        list.push({
          id: doc.id,
          userId: data.userId || "",
          questionText: data.questionText || "",
          voiceRecordingUrl: data.voiceRecordingUrl || null,
          status: data.status || "pending",
          answer: data.answer || "",
          createdAt: data.createdAt,
        });
      });

      // Sort locally by createdAt desc to avoid Firestore composite index requirement
      const sorted = list.sort((a, b) => {
        const timeA = a.createdAt?.seconds || 0;
        const timeB = b.createdAt?.seconds || 0;
        return timeB - timeA;
      });

      setQuestions(sorted);
      setLoadingQuestions(false);
    }, (error) => {
      console.error("Firestore onSnapshot error:", error);
      setFirestoreError(getFirebaseErrorMessage(error, "Could not load your questions. Please check your internet connection."));
      setLoadingQuestions(false);
    });

    return () => unsubscribe();
  }, [currentCnic]);

  const startRecording = async () => {
    try {
      const permission = await Audio.requestPermissionsAsync();
      if (permission.status !== "granted") {
        Alert.alert("Permission Denied", "Microphone access is required to record voice questions.");
        return;
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const { recording: newRecording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      setRecording(newRecording);
      setIsRecording(true);
    } catch (err) {
      console.error("Failed to start recording:", err);
      Alert.alert("Error", "Could not start audio recording.");
    }
  };

  const stopRecording = async () => {
    if (!recording) return;
    try {
      setIsRecording(false);
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      setRecording(null);

      if (uri) {
        Alert.alert(
          "Send Voice Question",
          "Would you like to submit this voice recording to our experts?",
          [
            { text: "Cancel", style: "cancel" },
            { text: "Submit", onPress: () => uploadAndSubmitVoice(uri) }
          ]
        );
      }
    } catch (err) {
      console.error("Failed to stop recording:", err);
      Alert.alert("Error", "Could not stop audio recording.");
    }
  };

  const handleVoiceRecording = async () => {
    if (isRecording) {
      await stopRecording();
    } else {
      await startRecording();
    }
  };

  const uploadAndSubmitVoice = async (uri: string) => {
    if (!currentCnic) {
      Alert.alert("Error", "You must be logged in to submit a question.");
      return;
    }

    setIsSubmitting(true);
    try {
      // 1. Fetch file from local URI and get blob
      const response = await fetch(uri);
      const blob = await response.blob();
      
      // 2. Upload blob to Firebase Storage
      const filename = `voice_${Date.now()}.m4a`;
      const storageRef = ref(storage, `questions/${currentCnic}/${filename}`);
      const uploadResult = await uploadBytes(storageRef, blob);
      const downloadUrl = await getDownloadURL(uploadResult.ref);

      await addDoc(collection(db, "questions"), {
        userId: currentCnic,
        questionText: "[Voice Message] Audio attached.",
        voiceRecordingUrl: downloadUrl,
        status: "pending",
        createdAt: serverTimestamp(),
      });

      Alert.alert("Success", "Your voice question has been submitted successfully!");
    } catch (err) {
      console.error("Error submitting voice question:", err);
      Alert.alert("Error", getFirebaseErrorMessage(err, "Failed to upload or submit your voice question."));
    } finally {
      setIsSubmitting(false);
    }
  };

  const submitTextQuestion = async () => {
    if (!questionText.trim()) {
      Alert.alert("Empty Question", "Please type your question.");
      return;
    }

    if (!currentCnic) {
      Alert.alert("Error", "You must be logged in to submit a question.");
      return;
    }

    setIsSubmitting(true);
    try {
      await addDoc(collection(db, "questions"), {
        userId: currentCnic,
        questionText: questionText.trim(),
        voiceRecordingUrl: null,
        status: "pending",
        createdAt: serverTimestamp(),
      });

      setQuestionText("");
      Alert.alert("Submitted", "Your question has been sent to agricultural experts!");
    } catch (err) {
      console.error("Error submitting text question:", err);
      Alert.alert("Error", getFirebaseErrorMessage(err, "Failed to submit your question. Please try again."));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenVideo = (link: string) => {
    Linking.canOpenURL(link).then(supported => {
      if (supported) {
        Linking.openURL(link);
      } else {
        Alert.alert("Error", "Cannot open video link.");
      }
    });
  };

  const tabs = [
    { id: "irrigation", label: "💧 Irrigation", icon: "💧" },
    { id: "expert", label: "🎤 Ask Expert", icon: "🎤" },
    { id: "video", label: "📹 Videos", icon: "📹" },
  ];

  return (
    <SafeAreaView style={styles.container}>
      {/* Tab Navigation */}
      <View style={styles.tabBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {tabs.map((tab) => (
            <TouchableOpacity
              key={tab.id}
              style={[styles.tab, activeTab === tab.id && styles.tabActive]}
              onPress={() => setActiveTab(tab.id)}
            >
              <Text style={[styles.tabText, activeTab === tab.id && styles.tabTextActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        

        {/* IRRIGATION GUIDANCE TAB */}
        {activeTab === "irrigation" && (
          <>
            <LinearGradient colors={["#1E88E5", "#1565C0"]} style={styles.irrigationHeader}>
              <Text style={styles.irrigationHeaderTitle}>💧 Irrigation Guidance</Text>
              <Text style={styles.irrigationHeaderSub}>Smart water management for better yields</Text>
            </LinearGradient>

            <View style={styles.cropSelector}>
              {["wheat", "rice", "cotton", "maize", "sugarcane"].map((crop) => (
                <TouchableOpacity
                  key={crop}
                  style={[styles.cropSelectorButton, selectedIrrigationCrop === crop && styles.cropSelectorButtonActive]}
                  onPress={() => setSelectedIrrigationCrop(crop)}
                >
                  <Text style={[styles.cropSelectorText, selectedIrrigationCrop === crop && styles.cropSelectorTextActive]}>
                    {crop.charAt(0).toUpperCase() + crop.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>🚰 Water Requirements</Text>
              <Text style={styles.waterRequirement}>Total Irrigations: {IRRIGATION_DATA[selectedIrrigationCrop]?.totalIrrigations} per season</Text>
              <Text style={styles.subText}>Average water needed: {selectedIrrigationCrop === "rice" ? "1200-1500" : selectedIrrigationCrop === "sugarcane" ? "2000-2500" : "400-600"} mm</Text>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>📅 Irrigation Schedule</Text>
              {IRRIGATION_DATA[selectedIrrigationCrop]?.schedule.map((item: any, idx: number) => (
                <View key={idx} style={styles.scheduleRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.scheduleDays}>Day {item.days} - {item.name}</Text>
                    <Text style={styles.scheduleNote}>{item.note}</Text>
                  </View>
                  <Text style={styles.scheduleWater}>{item.water}</Text>
                </View>
              ))}
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>💡 Water-Saving Techniques</Text>
              <View style={styles.tipRow}><Text style={styles.bullet}>💧</Text><Text style={styles.tipText}>Laser land leveling (saves 20-30% water)</Text></View>
              <View style={styles.tipRow}><Text style={styles.bullet}>💧</Text><Text style={styles.tipText}>Alternate wetting and drying (AWD) for rice</Text></View>
              <View style={styles.tipRow}><Text style={styles.bullet}>💧</Text><Text style={styles.tipText}>Raised bed planting & furrow irrigation</Text></View>
              <View style={styles.tipRow}><Text style={styles.bullet}>💧</Text><Text style={styles.tipText}>Mulching to reduce evaporation</Text></View>
            </View>

            <LinearGradient colors={["#E8F5E9", "#C8E6C9"]} style={styles.dripCard}>
              <Text style={styles.dripTitle}>🌊 Drip Irrigation Guide</Text>
              <Text style={styles.dripText}>• What it is: Water is delivered directly to plant roots through pipes and emitters.</Text>
              <Text style={styles.dripText}>• Benefits: Saves 40-60% water, increases yield by 20-30%, saves fertilizer.</Text>
              <Text style={styles.dripText}>• Cost: Rs. 60,000-80,000 per acre.</Text>
              <Text style={styles.dripText}>• Government Subsidy: Up to 80% cost covered by Punjab Govt schemes.</Text>
              <Text style={styles.dripText}>• Best Crops: Cotton, Maize, Vegetables, Orchards.</Text>
              <Text style={styles.dripText}>• Soil Advice: Sandy soils require frequent short irrigations; Clay soils require less frequent deep irrigations.</Text>
            </LinearGradient>
          </>
        )}

        {/* ASK EXPERT TAB */}
        {activeTab === "expert" && (
          <>
            <LinearGradient colors={["#FF9800", "#F57C00"]} style={styles.expertHeader}>
              <Text style={styles.expertHeaderTitle}>🎤 Ask an Expert</Text>
              <Text style={styles.expertHeaderSub}>Get personalized answers from agricultural experts</Text>
            </LinearGradient>

            {firestoreError && (
              <View style={styles.errorBanner}>
                <Text style={styles.errorBannerText}>⚠️ {firestoreError}</Text>
              </View>
            )}

            <View style={styles.card}>
              <Text style={styles.cardTitle}>📝 Ask Your Question</Text>

              <TouchableOpacity
                style={[styles.voiceButton, isRecording && styles.voiceButtonActive, isSubmitting && styles.buttonDisabled]}
                onPress={handleVoiceRecording}
                disabled={isSubmitting}
              >
                <Text style={[styles.voiceButtonText, isRecording && styles.voiceButtonTextActive]}>
                  {isRecording ? "⏹️ Stop Recording" : "🎙️ Record Voice Question"}
                </Text>
                {isRecording && <ActivityIndicator size="small" color="#FFF" style={styles.recordingIcon} />}
              </TouchableOpacity>

              <Text style={styles.orText}>━━━━ OR ━━━━</Text>

              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Type your farming question here..."
                multiline
                numberOfLines={4}
                value={questionText}
                onChangeText={setQuestionText}
              />

              <TouchableOpacity
                style={[styles.submitButton, isSubmitting && styles.buttonDisabled]}
                onPress={submitTextQuestion}
                disabled={isSubmitting || !questionText.trim()}
              >
                <LinearGradient colors={["#FF9800", "#F57C00"]} style={styles.submitButtonGradient}>
                  <Text style={styles.submitButtonText}>
                    {isSubmitting ? "Submitting..." : "Submit Text Question"}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>📋 Your Questions ({questions.length})</Text>
              {isSubmitting && (
                <ActivityIndicator size="small" color="#FF9800" style={{ marginBottom: 15 }} />
              )}
              {loadingQuestions ? (
                <ActivityIndicator size="large" color="#FF9800" style={{ padding: 20 }} />
              ) : questions.length === 0 ? (
                <Text style={styles.emptyText}>No questions yet. Ask an expert above!</Text>
              ) : (
                questions.map((q) => {
                  const formatDate = (ts: any) => {
                    if (!ts) return "Just now";
                    if (ts.toDate) return ts.toDate().toLocaleString();
                    return new Date(ts).toLocaleString();
                  };
                  return (
                    <View key={q.id} style={styles.questionItem}>
                      <Text style={styles.questionText}>
                        {q.voiceRecordingUrl ? "🎙️ " : ""}{q.questionText}
                      </Text>
                      <Text style={styles.questionDate}>{formatDate(q.createdAt)}</Text>
                      
                      <View style={styles.statusContainer}>
                        <Text style={[
                          styles.questionStatus, 
                          q.status === "answered" ? { color: "#2E7D32" } : { color: "#FF9800" }
                        ]}>
                          Status: {q.status === "answered" ? "✅ Answered" : "⏳ Pending"}
                        </Text>
                      </View>

                      {q.status === "answered" && q.answer && (
                        <View style={styles.answerContainer}>
                          <Text style={styles.answerTitle}>💡 Expert Answer:</Text>
                          <Text style={styles.answerText}>{q.answer}</Text>
                        </View>
                      )}
                    </View>
                  );
                })
              )}
            </View>
            
            <LinearGradient colors={["#E8F5E9", "#C8E6C9"]} style={styles.expertNoteCard}>
              <Text style={styles.expertNoteTitle}>👨‍🌾 Expert Response Time</Text>
              <Text style={styles.expertNoteText}>
                Our agricultural experts will respond to your questions within 24-48 hours. Voice questions are transcribed automatically.
              </Text>
            </LinearGradient>
          </>
        )}

        {/* VIDEO TUTORIALS TAB */}
        {activeTab === "video" && (
          <>
            <LinearGradient colors={["#9C27B0", "#7B1FA2"]} style={styles.videoHeader}>
              <Text style={styles.videoHeaderTitle}>📹 Video Tutorials</Text>
              <Text style={styles.videoHeaderSub}>Learn from expert demonstrations on YouTube</Text>
            </LinearGradient>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>🎥 By Category</Text>

              {["Crop Management", "Disease Prevention", "Fertilizer Demos", "Modern Techniques"].map((category) => (
                <View key={category}>
                  <Text style={styles.categoryTitle}>{category}</Text>
                  {VIDEO_TUTORIALS
                    .filter(v => v.category === category)
                    .map((video) => (
                      <TouchableOpacity key={video.id} style={styles.videoItem} onPress={() => handleOpenVideo(video.link)}>
                        <Text style={styles.videoIcon}>▶️</Text>
                        <View style={styles.videoInfo}>
                          <Text style={styles.videoTitle}>{video.title}</Text>
                          <Text style={styles.videoDuration}>YouTube Video • {video.duration}</Text>
                        </View>
                        <Text style={styles.videoPlay}>Open ↗</Text>
                      </TouchableOpacity>
                    ))}
                </View>
              ))}
            </View>
          </>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F5F7F5" },
  scrollContent: { padding: 20, paddingBottom: 40 },

  // Tab styles
  tabBar: { backgroundColor: "#FFF", borderBottomWidth: 1, borderBottomColor: "#E0E0E0", paddingHorizontal: 16 },
  tab: { paddingVertical: 14, paddingHorizontal: 20, marginRight: 8 },
  tabActive: { borderBottomWidth: 2, borderBottomColor: "#1B5E20" },
  tabText: { fontSize: 15, fontWeight: "600", color: "#666" },
  tabTextActive: { color: "#1B5E20" },



  // General Shared
  card: { backgroundColor: "#FFF", padding: 20, borderRadius: 15, marginBottom: 20, elevation: 2, shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 5 },
  cardTitle: { fontSize: 18, fontWeight: "bold", color: "#333", marginBottom: 15 },
  input: { backgroundColor: "#F5F5F5", padding: 15, borderRadius: 10, fontSize: 16, marginBottom: 15, borderWidth: 1, borderColor: "#E0E0E0" },

  // Irrigation
  irrigationHeader: { padding: 20, borderRadius: 15, marginBottom: 20 },
  irrigationHeaderTitle: { color: "#FFF", fontSize: 22, fontWeight: "bold" },
  irrigationHeaderSub: { color: "#E3F2FD", fontSize: 14, marginTop: 5 },
  cropSelector: { flexDirection: "row", flexWrap: "wrap", marginBottom: 20 },
  cropSelectorButton: { backgroundColor: "#E0E0E0", paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20, marginRight: 10, marginBottom: 10 },
  cropSelectorButtonActive: { backgroundColor: "#1B5E20" },
  cropSelectorText: { color: "#333", fontWeight: "600" },
  cropSelectorTextActive: { color: "#FFF" },
  waterRequirement: { fontSize: 16, fontWeight: "600", color: "#1565C0", marginBottom: 5 },
  subText: { fontSize: 14, color: "#666" },
  scheduleRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#F0F0F0" },
  scheduleDays: { fontWeight: "bold", color: "#333", fontSize: 15 },
  scheduleNote: { color: "#666", fontSize: 13, marginTop: 4 },
  scheduleWater: { fontWeight: "bold", color: "#1976D2", fontSize: 15, marginTop: 2 },
  tipRow: { flexDirection: "row", marginBottom: 15, alignItems: "flex-start" },
  bullet: { fontSize: 16, marginRight: 10, color: "#1B5E20" },
  tipText: { flex: 1, fontSize: 14, color: "#444", lineHeight: 20, fontWeight: "500" },
  dripCard: { padding: 20, borderRadius: 15, marginBottom: 20 },
  dripTitle: { fontSize: 18, fontWeight: "bold", color: "#2E7D32", marginBottom: 10 },
  dripText: { fontSize: 14, color: "#333", marginBottom: 8, lineHeight: 22 },

  // Expert
  expertHeader: { padding: 20, borderRadius: 15, marginBottom: 20 },
  expertHeaderTitle: { color: "#FFF", fontSize: 22, fontWeight: "bold" },
  expertHeaderSub: { color: "#FFF3E0", fontSize: 14, marginTop: 5 },
  errorBanner: { backgroundColor: "#FFEBEE", borderColor: "#EF5350", borderWidth: 1, borderRadius: 10, padding: 14, marginBottom: 16 },
  errorBannerText: { color: "#C62828", fontSize: 14, lineHeight: 20 },
  buttonDisabled: { opacity: 0.6 },
  voiceButton: { backgroundColor: "#E8F5E9", padding: 15, borderRadius: 10, alignItems: "center", flexDirection: "row", justifyContent: "center", borderWidth: 1, borderColor: "#A5D6A7" },
  voiceButtonActive: { backgroundColor: "#D32F2F", borderColor: "#D32F2F" },
  voiceButtonText: { color: "#2E7D32", fontWeight: "bold", fontSize: 16 },
  voiceButtonTextActive: { color: "#FFF" },
  recordingIcon: { marginLeft: 10 },
  orText: { textAlign: "center", color: "#999", marginVertical: 15, fontSize: 12 },
  textArea: { height: 100, textAlignVertical: "top" },
  submitButton: { marginTop: 5 },
  submitButtonGradient: { padding: 15, borderRadius: 10, alignItems: "center" },
  submitButtonText: { color: "#FFF", fontSize: 16, fontWeight: "bold" },
  emptyText: { textAlign: "center", color: "#999", fontStyle: "italic", padding: 20 },
  questionItem: { backgroundColor: "#F9F9F9", padding: 15, borderRadius: 10, marginBottom: 10, borderWidth: 1, borderColor: "#EEEEEE" },
  questionText: { color: "#333", fontSize: 15, marginBottom: 5 },
  questionDate: { color: "#888", fontSize: 12, marginBottom: 8 },
  questionStatus: { fontSize: 12, fontWeight: "bold" },
  statusContainer: { marginTop: 5, flexDirection: "row", alignItems: "center" },
  answerContainer: { marginTop: 10, padding: 10, backgroundColor: "#E8F5E9", borderRadius: 8, borderLeftWidth: 4, borderLeftColor: "#2E7D32" },
  answerTitle: { fontWeight: "bold", color: "#2E7D32", fontSize: 13, marginBottom: 4 },
  answerText: { color: "#333", fontSize: 14, lineHeight: 20 },
  expertNoteCard: { padding: 20, borderRadius: 15, marginBottom: 20 },
  expertNoteTitle: { fontWeight: "bold", color: "#2E7D32", marginBottom: 5, fontSize: 16 },
  expertNoteText: { color: "#333", fontSize: 14, lineHeight: 20 },

  // Video
  videoHeader: { padding: 20, borderRadius: 15, marginBottom: 20 },
  videoHeaderTitle: { color: "#FFF", fontSize: 22, fontWeight: "bold" },
  videoHeaderSub: { color: "#F3E5F5", fontSize: 14, marginTop: 5 },
  categoryTitle: { fontSize: 16, fontWeight: "bold", color: "#555", marginTop: 15, marginBottom: 10 },
  videoItem: { flexDirection: "row", alignItems: "center", backgroundColor: "#F9F9F9", padding: 12, borderRadius: 10, marginBottom: 10, borderWidth: 1, borderColor: "#EEE" },
  videoIcon: { fontSize: 24, marginRight: 15 },
  videoInfo: { flex: 1 },
  videoTitle: { fontSize: 15, fontWeight: "600", color: "#333", marginBottom: 4 },
  videoDuration: { fontSize: 12, color: "#888" },
  videoPlay: { fontSize: 14, fontWeight: "bold", color: "#9C27B0", paddingLeft: 10 },
});