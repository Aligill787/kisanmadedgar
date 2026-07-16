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
import { type TranslationKey } from "../constants/translation";

// --- DATA STRUCTURES ---

const CARD_COLORS = ["#E8F5E9", "#FFFDE7", "#E3F2FD", "#FCE4EC", "#F3E5F5"];

const STAGE_TRANSLATIONS: Record<string, string> = {
  // Names
  "Crown Root Initiation": "تاج اور جڑ کی نشوونما",
  "Tillering": "شاخیں نکلنا",
  "Booting": "گوبھ کا مرحلہ",
  "Grain Filling": "دانہ بھرنا",
  "After Transplanting": "منتقلی کے بعد",
  "Panicle Initiation": "منجر بننا",
  "Flowering": "پھول آنا",
  "First Irrigation": "پہلی آبپاشی",
  "Squaring": "ڈوڈی بننا",
  "Boll Formation": "ٹینڈے بننا",
  "Germination": "اُگاؤ",
  "Knee High Stage": "گھٹنے تک اونچائی",
  "Tasseling": "بور نکلنا",
  "Silking": "چھلی کے بال بننا",
  "Grand Growth": "بڑھوتری کا اہم وقت",
  "Maturation": "پکنا",

  // Notes
  "Most critical stage. Must not delay.": "انتہائی اہم مرحلہ۔ تاخیر نہ کریں۔",
  "Apply nitrogen fertilizer here.": "یہاں نائٹروجن کھاد ڈالیں۔",
  "Maintain moisture for head development.": "سٹے بننے کے لیے نمی برقرار رکھیں۔",
  "Last irrigation. Stops heat stress.": "آخری آبپاشی۔ گرمی کے دباؤ کو روکتی ہے۔",
  "Maintain standing water.": "کھڑا پانی برقرار رکھیں۔",
  "Apply nitrogen.": "نائٹروجن ڈالیں۔",
  "Crucial for grain count.": "دانے کی تعداد کے لیے اہم ہے۔",
  "Avoid any water stress.": "پانی کی کسی بھی کمی سے بچیں۔",
  "Avoid over-watering early.": "شروع میں زیادہ پانی دینے سے گریز کریں۔",
  "Crucial for boll development.": "ٹینڈے کی نشوونما کے لیے اہم ہے۔",
  "Peak water requirement.": "پانی کی سب سے زیادہ ضرورت کا وقت۔",
  "Maintain moisture.": "نمی برقرار رکھیں۔",
  "Light irrigation.": "ہلکی آبپاشی۔",
  "Apply fertilizer.": "کھاد ڈالیں۔",
  "Most critical stage.": "انتہائی اہم مرحلہ۔",
  "Ensures proper grain setting.": "دانے کی مناسب تشکیل کو یقینی بناتا ہے۔",
  "Frequent light irrigations.": "بار بار ہلکی آبپاشی۔",
  "Crucial for stalk count.": "تنے کی تعداد کے لیے اہم ہے۔",
  "Highest water demand.": "پانی کی سب سے زیادہ مانگ۔",
  "Reduce water to increase sugar.": "چینی کی مقدار بڑھانے کے لیے پانی کم کریں۔",

  // Water
  "2 inches": "2 انچ",
  "2.5 inches": "2.5 انچ",
  "1.5 inches": "1.5 انچ",
  "3 inches": "3 انچ",
  "2-3 cm": "2-3 سینٹی میٹر",
  "3 cm": "3 سینٹی میٹر",
  "5 cm": "5 سینٹی میٹر",
  "5-10 cm": "5-10 سینٹی میٹر",
};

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
  const { t, language } = useTranslation();
  const isUrdu = language === "ur";

  // Translate helper
  const translate = (text: string) => {
    if (isUrdu && STAGE_TRANSLATIONS[text]) {
      return STAGE_TRANSLATIONS[text];
    }
    return text;
  };

  const { currentCnic } = useAuth();
  
  const [activeTab, setActiveTab] = useState("irrigation"); // irrigation, expert, video

  // Irrigation State
  const [selectedIrrigationCrop, setSelectedIrrigationCrop] = useState("wheat");

  // Ask Expert State
  const [questionText, setQuestionText] = useState("");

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







  const playVoice = async (url: string) => {
    try {
      const { sound } = await Audio.Sound.createAsync({ uri: url });
      await sound.playAsync();
      // Unload after playback finishes
      sound.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded && status.didJustFinish) {
          sound.unloadAsync();
        }
      });
    } catch (err) {
      console.error('Error playing voice:', err);
      Alert.alert(
        isUrdu ? 'پلے بیک کی خرابی' : 'Playback Error',
        isUrdu ? 'آواز کی ریکارڈنگ نہیں چلائی جا سکی۔' : 'Could not play the voice recording.'
      );
    }
  };


  const submitTextQuestion = async () => {
    if (!questionText.trim()) {
      Alert.alert(t('adviceErrEmptyTitle'), t('adviceErrEmpty'));
      return;
    }

    if (!currentCnic) {
      Alert.alert(t('adviceErrError'), t('adviceErrNoLogin'));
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
      Alert.alert(t('adviceSuccessTitle'), t('adviceSuccessText'));
    } catch (err) {
      console.error("Error submitting text question:", err);
      Alert.alert(t('adviceErrError'), getFirebaseErrorMessage(err, t('adviceErrGeneral')));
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
    { id: "irrigation", label: t('adviceTabIrrigation'), icon: "💧" },
    { id: "expert", label: t('adviceTabExpert'), icon: "🎤" },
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
              <Text style={[styles.irrigationHeaderTitle, isUrdu && styles.urduText]}>{t('adviceIrrigationTitle')}</Text>
              <Text style={[styles.irrigationHeaderSub, isUrdu && styles.urduText]}>{t('adviceIrrigationSub')}</Text>
            </LinearGradient>

            <View style={[styles.cropSelector, isUrdu && styles.urduRow]}>
              {["wheat", "rice", "cotton", "maize", "sugarcane"].map((crop) => {
                const cropKeys: Record<string, TranslationKey> = {
                  wheat: 'adviceCropWheat',
                  rice: 'adviceCropRice',
                  cotton: 'adviceCropCotton',
                  maize: 'adviceCropMaize',
                  sugarcane: 'adviceCropSugarcane'
                };
                return (
                  <TouchableOpacity
                    key={crop}
                    style={[styles.cropSelectorButton, selectedIrrigationCrop === crop && styles.cropSelectorButtonActive]}
                    onPress={() => setSelectedIrrigationCrop(crop)}
                  >
                    <Text style={[styles.cropSelectorText, selectedIrrigationCrop === crop && styles.cropSelectorTextActive]}>
                      {t(cropKeys[crop])}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={styles.card}>
              <Text style={[styles.cardTitle, isUrdu && styles.urduText]}>{t('adviceWaterReqTitle')}</Text>
              <Text style={[styles.waterRequirement, isUrdu && styles.urduText]}>
                {t('adviceTotalIrr', { n: IRRIGATION_DATA[selectedIrrigationCrop]?.totalIrrigations })}
              </Text>
              <Text style={[styles.subText, isUrdu && styles.urduText]}>
                {t('adviceAvgWater', { n: selectedIrrigationCrop === "rice" ? "1200-1500" : selectedIrrigationCrop === "sugarcane" ? "2000-2500" : "400-600" })}
              </Text>
            </View>

            <View style={styles.card}>
              <Text style={[styles.cardTitle, isUrdu && styles.urduText]}>{t('adviceScheduleTitle')}</Text>
              {IRRIGATION_DATA[selectedIrrigationCrop]?.schedule.map((item: any, idx: number) => (
                <View key={idx} style={[styles.scheduleRow, isUrdu && styles.urduRow]}>
                  <View style={[{ flex: 1 }, isUrdu && { alignItems: "flex-end" }]}>
                    <Text style={[styles.scheduleDays, isUrdu && styles.urduText]}>
                      {t('adviceScheduleDay', { d: item.days, name: translate(item.name) })}
                    </Text>
                    <Text style={[styles.scheduleNote, isUrdu && styles.urduText]}>{translate(item.note)}</Text>
                  </View>
                  <Text style={[styles.scheduleWater, isUrdu && styles.urduText]}>{translate(item.water)}</Text>
                </View>
              ))}
            </View>

            <View style={styles.card}>
              <Text style={[styles.cardTitle, isUrdu && styles.urduText]}>{t('adviceWaterSavingTitle')}</Text>
              <View style={[styles.tipRow, isUrdu && styles.urduRow]}>
                <Text style={[styles.bullet, isUrdu && { marginLeft: 10, marginRight: 0 }]}>💧</Text>
                <Text style={[styles.tipText, isUrdu && styles.urduText]}>{t('adviceWaterTip1')}</Text>
              </View>
              <View style={[styles.tipRow, isUrdu && styles.urduRow]}>
                <Text style={[styles.bullet, isUrdu && { marginLeft: 10, marginRight: 0 }]}>💧</Text>
                <Text style={[styles.tipText, isUrdu && styles.urduText]}>{t('adviceWaterTip2')}</Text>
              </View>
              <View style={[styles.tipRow, isUrdu && styles.urduRow]}>
                <Text style={[styles.bullet, isUrdu && { marginLeft: 10, marginRight: 0 }]}>💧</Text>
                <Text style={[styles.tipText, isUrdu && styles.urduText]}>{t('adviceWaterTip3')}</Text>
              </View>
              <View style={[styles.tipRow, isUrdu && styles.urduRow]}>
                <Text style={[styles.bullet, isUrdu && { marginLeft: 10, marginRight: 0 }]}>💧</Text>
                <Text style={[styles.tipText, isUrdu && styles.urduText]}>{t('adviceWaterTip4')}</Text>
              </View>
            </View>

            <LinearGradient colors={["#E8F5E9", "#C8E6C9"]} style={styles.dripCard}>
              <Text style={[styles.dripTitle, isUrdu && styles.urduText]}>{t('adviceDripTitle')}</Text>
              <Text style={[styles.dripText, isUrdu && styles.urduText]}>{t('adviceDripLine1')}</Text>
              <Text style={[styles.dripText, isUrdu && styles.urduText]}>{t('adviceDripLine2')}</Text>
              <Text style={[styles.dripText, isUrdu && styles.urduText]}>{t('adviceDripLine3')}</Text>
              <Text style={[styles.dripText, isUrdu && styles.urduText]}>{t('adviceDripLine4')}</Text>
              <Text style={[styles.dripText, isUrdu && styles.urduText]}>{t('adviceDripLine5')}</Text>
              <Text style={[styles.dripText, isUrdu && styles.urduText]}>{t('adviceDripLine6')}</Text>
            </LinearGradient>
          </>
        )}

        {/* ASK EXPERT TAB */}
        {activeTab === "expert" && (
          <>
            <LinearGradient colors={["#FF9800", "#F57C00"]} style={styles.expertHeader}>
              <Text style={[styles.expertHeaderTitle, isUrdu && styles.urduText]}>{t('adviceExpertTitle')}</Text>
              <Text style={[styles.expertHeaderSub, isUrdu && styles.urduText]}>{t('adviceExpertSub')}</Text>
            </LinearGradient>

            {firestoreError && (
              <View style={styles.errorBanner}>
                <Text style={[styles.errorBannerText, isUrdu && styles.urduText]}>⚠️ {firestoreError}</Text>
              </View>
            )}

            <View style={styles.card}>
              <Text style={[styles.cardTitle, isUrdu && styles.urduText]}>{t('adviceAskCardTitle')}</Text>

              <TextInput
                style={[styles.input, styles.textArea, isUrdu && styles.urduText]}
                placeholder={t('adviceInputPlaceholder')}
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
                    {isSubmitting ? t('adviceSubmittingBtn') : t('adviceSubmitBtn')}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>

            <View style={styles.card}>
              <Text style={[styles.cardTitle, isUrdu && styles.urduText]}>
                {t('adviceQuestionsTitle', { n: questions.length })}
              </Text>
              {isSubmitting && (
                <ActivityIndicator size="small" color="#FF9800" style={{ marginBottom: 15 }} />
              )}
              {loadingQuestions ? (
                <ActivityIndicator size="large" color="#FF9800" style={{ padding: 20 }} />
              ) : questions.length === 0 ? (
                <Text style={[styles.emptyText, isUrdu && styles.urduText]}>{t('adviceEmptyQuestions')}</Text>
              ) : (
                questions.map((q) => {
                  const formatDate = (ts: any) => {
                    if (!ts) return t('adviceJustNow');
                    if (ts.toDate) return ts.toDate().toLocaleString(language === 'ur' ? 'ur-PK' : undefined);
                    return new Date(ts).toLocaleString(language === 'ur' ? 'ur-PK' : undefined);
                  };
                  return (
                    <View key={q.id} style={styles.questionItem}>
                      {q.voiceRecordingUrl && (
                        <TouchableOpacity 
                          onPress={() => playVoice(q.voiceRecordingUrl!)} 
                          style={[styles.playVoiceBtn, isUrdu && { alignSelf: "flex-end" }]}
                        >
                          <Text style={styles.playVoiceText}>
                            {isUrdu ? "▶️ آواز سنیں" : "▶️ Play Voice"}
                          </Text>
                        </TouchableOpacity>
                      )}
                      <Text style={[styles.questionText, isUrdu && styles.urduText]}>
                        {q.voiceRecordingUrl ? "🎙️ " : ""}{q.questionText}
                      </Text>
                      <Text style={[styles.questionDate, isUrdu && styles.urduText]}>{formatDate(q.createdAt)}</Text>
                      
                      <View style={[styles.statusContainer, isUrdu && styles.urduRow]}>
                        <Text style={[
                          styles.questionStatus, 
                          q.status === "answered" ? { color: "#2E7D32" } : { color: "#FF9800" },
                          isUrdu && styles.urduText
                        ]}>
                          {t('adviceStatusLabel')}{q.status === "answered" ? t('adviceStatusAnswered') : t('adviceStatusPending')}
                        </Text>
                      </View>

                      {q.status === "answered" && q.answer && (
                        <View style={styles.answerContainer}>
                          <Text style={[styles.answerTitle, isUrdu && styles.urduText]}>{t('adviceAnswerTitle')}</Text>
                          <Text style={[styles.answerText, isUrdu && styles.urduText]}>{q.answer}</Text>
                        </View>
                      )}
                    </View>
                  );
                })
              )}
            </View>
            
            <LinearGradient colors={["#E8F5E9", "#C8E6C9"]} style={styles.expertNoteCard}>
              <Text style={[styles.expertNoteTitle, isUrdu && styles.urduText]}>{t('adviceNoteTitle')}</Text>
              <Text style={[styles.expertNoteText, isUrdu && styles.urduText]}>
                {t('adviceNoteText')}
              </Text>
            </LinearGradient>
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
  playVoiceBtn: { backgroundColor: "#E8F5E9", paddingVertical: 6, paddingHorizontal: 12, borderRadius: 15, alignSelf: "flex-start", marginBottom: 8 },
  playVoiceText: { color: "#2E7D32", fontWeight: "bold", fontSize: 12 },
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
  urduText: {
    textAlign: "right",
    writingDirection: "rtl",
    lineHeight: 22,
  },
  urduRow: {
    flexDirection: "row-reverse",
  },
});