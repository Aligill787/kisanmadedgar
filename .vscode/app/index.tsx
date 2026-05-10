import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
   Dimensions,
   Platform,
   SafeAreaView,
   ScrollView,
   StatusBar,
   StyleSheet,
   Text,
   TouchableOpacity,
   View
} from "react-native";

const { width } = Dimensions.get("window");

export default function Home() {
  const [lang, setLang] = useState("en");
  const [currentTime, setCurrentTime] = useState(new Date());
  const router = useRouter();

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const formatDate = () => {
    return currentTime.toLocaleDateString(lang === "en" ? 'en-US' : 'ur-PK', { 
      day: 'numeric', month: 'short' 
    });
  };

  // ✅ Fixed: add leading slash to all routes
  const navigateTo = (screen: string) => router.push(screen);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" translucent backgroundColor="transparent" />
      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <View style={styles.headerWrapper}>
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.brandTitle}>Kisaan<Text style={{color: '#2E7D32'}}>Pro</Text></Text>
              <View style={styles.locationRow}>
                <Text style={styles.locationIcon}>📍</Text>
                <Text style={styles.headerSub}>Multan, Pakistan</Text>
              </View>
            </View>
            <View style={styles.headerActions}>
              <TouchableOpacity style={styles.langBtn} onPress={() => setLang(lang === "en" ? "ur" : "en")}>
                <Text style={styles.langBtnText}>{lang === "en" ? "Urdu" : "EN"}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.profileBtn}>
                <Text style={{fontSize: 18}}>👤</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
          
          {/* Date & Weather Summary */}
          <View style={styles.dashboardSummary}>
             <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>{formatDate()}</Text>
                <Text style={styles.summaryValue}>{currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
             </View>
             <View style={styles.summaryDivider} />
             <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>Condition</Text>
                <Text style={styles.summaryValue}>32°C ☀️</Text>
             </View>
          </View>

          {/* Hero Scanner Banner */}
          <TouchableOpacity style={styles.heroContainer} activeOpacity={0.9} onPress={() => navigateTo("/camera")}>
            <LinearGradient colors={['#1B5E20', '#388E3C']} style={styles.heroContent} start={{x: 0, y:0}} end={{x: 1, y:1}}>
               <View style={styles.heroLeft}>
                  <View style={styles.proBadge}><Text style={styles.proBadgeText}>NEW</Text></View>
                  <Text style={styles.heroHeading}>Crop Doctor</Text>
                  <Text style={styles.heroSubHeading}>Identify diseases instantly</Text>
                  <View style={styles.heroBtn}>
                     <Text style={styles.heroBtnText}>Scan Now</Text>
                  </View>
               </View>
               <View style={styles.heroRight}>
                  <View style={styles.scannerCircle}>
                     <Text style={{fontSize: 40}}>🔍</Text>
                  </View>
               </View>
            </LinearGradient>
          </TouchableOpacity>

          {/* Farmer Services Grid */}
          <Text style={[styles.sectionTitle, { marginLeft: 25, marginTop: 10, marginBottom: 15 }]}>
            {lang === "en" ? "Farmer Services" : "کسان سروسز"}
          </Text>
          <View style={styles.serviceGrid}>
             <TouchableOpacity style={styles.serviceItem} onPress={() => navigateTo("/crop")}>
                <View style={[styles.serviceIcon, {backgroundColor: '#E8F5E9'}]}><Text style={{fontSize: 24}}>📘</Text></View>
                <Text style={styles.serviceLabel}>Crop Info</Text>
             </TouchableOpacity>
             <TouchableOpacity style={styles.serviceItem} onPress={() => navigateTo("/weather")}>
                <View style={[styles.serviceIcon, {backgroundColor: '#E3F2FD'}]}><Text style={{fontSize: 24}}>🌦️</Text></View>
                <Text style={styles.serviceLabel}>Weather</Text>
             </TouchableOpacity>
             <TouchableOpacity style={styles.serviceItem} onPress={() => navigateTo("/market")}>
                <View style={[styles.serviceIcon, {backgroundColor: '#F3E5F5'}]}><Text style={{fontSize: 24}}>💰</Text></View>
                <Text style={styles.serviceLabel}>Mandi</Text>
             </TouchableOpacity>
             <TouchableOpacity style={styles.serviceItem} onPress={() => navigateTo("/advice")}>
                <View style={[styles.serviceIcon, {backgroundColor: '#E8F5E9'}]}><Text style={{fontSize: 24}}>🧪</Text></View>
                <Text style={styles.serviceLabel}>Expert Advice</Text>
             </TouchableOpacity>
             <TouchableOpacity style={styles.serviceItem} onPress={() => navigateTo("/advice")}>
                <View style={[styles.serviceIcon, {backgroundColor: '#FFF3E0'}]}><Text style={{fontSize: 24}}>📞</Text></View>
                <Text style={styles.serviceLabel}>Consult</Text>
             </TouchableOpacity>
             <TouchableOpacity style={styles.serviceItem} onPress={() => navigateTo("/disease")}>
                <View style={[styles.serviceIcon, {backgroundColor: '#FFEBEE'}]}><Text style={{fontSize: 24}}>🦠</Text></View>
                <Text style={styles.serviceLabel}>Disease</Text>
             </TouchableOpacity>
             <TouchableOpacity style={styles.serviceItem} onPress={() => navigateTo("/soil")}>
                <View style={[styles.serviceIcon, {backgroundColor: '#FFF9C4'}]}><Text style={{fontSize: 24}}>🧪</Text></View>
                <Text style={styles.serviceLabel}>Soil Test</Text>
             </TouchableOpacity>
          </View>
        </ScrollView>

        {/* Floating Tab Bar */}
        <View style={styles.navBar}>
           <TouchableOpacity style={styles.navItem} onPress={() => navigateTo("/index")}>
              <Text style={styles.navIconActive}>🏠</Text>
           </TouchableOpacity>
           <TouchableOpacity style={styles.navItem} onPress={() => navigateTo("/crop")}>
              <Text style={styles.navIcon}>🌾</Text>
           </TouchableOpacity>
           <View style={styles.fabPlaceholder}>
              <TouchableOpacity style={styles.fabBtn} onPress={() => navigateTo("/camera")}>
                 <LinearGradient colors={['#FBC02D', '#FFA000']} style={styles.fabGradient}>
                    <Text style={{fontSize: 26, color: '#1B5E20'}}>📸</Text>
                 </LinearGradient>
              </TouchableOpacity>
           </View>
           <TouchableOpacity style={styles.navItem} onPress={() => navigateTo("/market")}>
              <Text style={styles.navIcon}>📊</Text>
           </TouchableOpacity>
           <TouchableOpacity style={styles.navItem} onPress={() => navigateTo("/settings")}>
              <Text style={styles.navIcon}>⚙️</Text>
           </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  safeArea: { flex: 1 },
  headerWrapper: { paddingHorizontal: 25, paddingTop: Platform.OS === 'android' ? 45 : 10, paddingBottom: 15, backgroundColor: '#FFFFFF' },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  brandTitle: { fontSize: 26, fontWeight: '900', color: '#1A1A1A', letterSpacing: -0.5 },
  locationRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  locationIcon: { fontSize: 10, marginRight: 4 },
  headerSub: { fontSize: 12, color: '#888', fontWeight: '700' },
  headerActions: { flexDirection: 'row', alignItems: 'center' },
  langBtn: { backgroundColor: '#F0F0F0', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, marginRight: 12 },
  langBtnText: { fontWeight: '800', fontSize: 12, color: '#2E7D32' },
  profileBtn: { width: 44, height: 44, backgroundColor: '#F5F5F5', borderRadius: 15, justifyContent: 'center', alignItems: 'center' },
  dashboardSummary: { flexDirection: 'row', marginHorizontal: 25, backgroundColor: '#F8F9FA', borderRadius: 20, padding: 15, marginBottom: 20, borderWidth: 1, borderColor: '#F0F0F0' },
  summaryItem: { flex: 1, alignItems: 'center' },
  summaryLabel: { fontSize: 10, color: '#999', fontWeight: '800', textTransform: 'uppercase' },
  summaryValue: { fontSize: 15, fontWeight: '900', color: '#333', marginTop: 2 },
  summaryDivider: { width: 1, height: '100%', backgroundColor: '#E0E0E0' },
  heroContainer: { marginHorizontal: 25, height: 170, borderRadius: 28, overflow: 'hidden', elevation: 12, shadowColor: '#1B5E20', shadowOpacity: 0.3, shadowRadius: 10, marginBottom: 25 },
  heroContent: { flex: 1, flexDirection: 'row', padding: 25, alignItems: 'center' },
  heroLeft: { flex: 1.5 },
  proBadge: { backgroundColor: '#FBC02D', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, alignSelf: 'flex-start', marginBottom: 10 },
  proBadgeText: { color: '#1B5E20', fontSize: 10, fontWeight: '900' },
  heroHeading: { color: '#FFF', fontSize: 24, fontWeight: '900' },
  heroSubHeading: { color: '#E8F5E9', fontSize: 13, marginTop: 4, fontWeight: '500', opacity: 0.9 },
  heroBtn: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 12, alignSelf: 'flex-start', marginTop: 15 },
  heroBtnText: { color: '#FFF', fontSize: 12, fontWeight: '800' },
  heroRight: { flex: 1, alignItems: 'flex-end' },
  scannerCircle: { width: 85, height: 85, borderRadius: 42.5, backgroundColor: 'rgba(255,255,255,0.15)', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)' },
  
  sectionTitle: { fontSize: 19, fontWeight: '900', color: '#222' },
  serviceGrid: { 
    flexDirection: 'row', 
    flexWrap: 'wrap', 
    justifyContent: 'space-around', 
    paddingHorizontal: 15,
    rowGap: 20,
    columnGap: 10
  },
  serviceItem: { 
    alignItems: 'center', 
    width: '30%',
    marginBottom: 0
  },
  serviceIcon: { width: 62, height: 62, borderRadius: 22, justifyContent: 'center', alignItems: 'center', marginBottom: 10, elevation: 4, shadowColor: '#000', shadowOpacity: 0.05 },
  serviceLabel: { fontSize: 12, fontWeight: '800', color: '#555', textAlign: 'center' },
  navBar: { position: 'absolute', bottom: 25, left: 20, right: 20, height: 75, backgroundColor: '#FFF', borderRadius: 30, flexDirection: 'row', elevation: 25, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 15 },
  navItem: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  navIcon: { fontSize: 22, opacity: 0.25 },
  navIconActive: { fontSize: 22 },
  fabPlaceholder: { width: 80, alignItems: 'center' },
  fabBtn: { top: -35, width: 75, height: 75, borderRadius: 37.5, backgroundColor: '#FFF', padding: 6, elevation: 15 },
  fabGradient: { flex: 1, borderRadius: 32, justifyContent: 'center', alignItems: 'center' },
});