import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../lib/AuthContext";

type ProfileData = {
  name: string;
  cnic: string;
  mobile: string;
  address: string;
};

function profileKey(cnic: string) {
  return `profile_${cnic}`;
}

export default function ProfileScreen() {
  const router = useRouter();
  const { isAuthenticated, isLoading, currentCnic, storeProfileInFirebase } = useAuth();

  const [loadingProfile, setLoadingProfile] = useState(true);
  const [hasSavedProfile, setHasSavedProfile] = useState(false);
  const [editing, setEditing] = useState(true);
  const [form, setForm] = useState<ProfileData>({
    name: "",
    cnic: "",
    mobile: "",
    address: "",
  });

  const userCnic = useMemo(() => currentCnic ?? "", [currentCnic]);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, isLoading, router]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!userCnic) {
        if (mounted) {
          setLoadingProfile(false);
        }
        return;
      }
      try {
        const raw = await AsyncStorage.getItem(profileKey(userCnic));
        if (!mounted) return;

        if (raw) {
          const saved = JSON.parse(raw) as ProfileData;
          setForm({
            name: saved.name || "",
            cnic: userCnic,
            mobile: saved.mobile || "",
            address: saved.address || "",
          });
          setHasSavedProfile(true);
          setEditing(false);
        } else {
          setForm((prev) => ({ ...prev, cnic: userCnic }));
          setHasSavedProfile(false);
          setEditing(true);
        }
      } catch {
        if (mounted) {
          setForm((prev) => ({ ...prev, cnic: userCnic }));
          setHasSavedProfile(false);
          setEditing(true);
        }
      } finally {
        if (mounted) setLoadingProfile(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [userCnic]);

  const updateField = (field: keyof ProfileData, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const onSave = async () => {
    if (!form.name.trim()) {
      Alert.alert("Missing name", "Please enter your name.");
      return;
    }
    if (!form.cnic.trim()) {
      Alert.alert("Missing CNIC", "CNIC is required.");
      return;
    }

    try {
      const profileData = {
        name: form.name.trim(),
        cnic: form.cnic.trim(),
        mobile: form.mobile.trim(),
        address: form.address.trim(),
      };

      // Save to AsyncStorage
      await AsyncStorage.setItem(
        profileKey(form.cnic),
        JSON.stringify(profileData)
      );

      // Also save to Firebase for long-term records
      await storeProfileInFirebase(form.cnic, { name: form.name.trim() });

      setHasSavedProfile(true);
      setEditing(false);
      Alert.alert("Saved", "Profile saved successfully.");
    } catch {
      Alert.alert("Error", "Unable to save profile right now.");
    }
  };

  if (isLoading || loadingProfile) {
    return (
      <View style={styles.loadingBox}>
        <ActivityIndicator size="large" color="#1B5E20" />
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>👤 Profile</Text>
          <Text style={styles.subtitle}>
            {hasSavedProfile ? "Your saved information" : "Complete your profile details"}
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>Name</Text>
          <TextInput
            style={[styles.input, !editing && styles.inputDisabled]}
            value={form.name}
            onChangeText={(text) => updateField("name", text)}
            placeholder="Enter your name"
            editable={editing}
          />

          <Text style={styles.label}>CNIC</Text>
          <TextInput
            style={[styles.input, styles.inputDisabled]}
            value={form.cnic}
            editable={false}
            placeholder="CNIC"
          />

          <Text style={styles.label}>Mobile Number</Text>
          <TextInput
            style={[styles.input, !editing && styles.inputDisabled]}
            value={form.mobile}
            onChangeText={(text) => updateField("mobile", text)}
            placeholder="Enter mobile number"
            keyboardType="phone-pad"
            editable={editing}
          />

          <Text style={styles.label}>Address</Text>
          <TextInput
            style={[styles.input, styles.textArea, !editing && styles.inputDisabled]}
            value={form.address}
            onChangeText={(text) => updateField("address", text)}
            placeholder="Enter address"
            multiline
            numberOfLines={4}
            editable={editing}
          />

          {editing ? (
            <TouchableOpacity style={styles.primaryBtn} onPress={onSave}>
              <Text style={styles.primaryBtnText}>{hasSavedProfile ? "Update Profile" : "Save Profile"}</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.secondaryBtn} onPress={() => setEditing(true)}>
              <Text style={styles.secondaryBtnText}>Edit Profile</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F4F8F4" },
  content: { padding: 20, paddingBottom: 40 },
  loadingBox: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#FFFFFF" },
  loadingText: { marginTop: 10, fontSize: 14, color: "#666" },
  header: { marginBottom: 16 },
  title: { fontSize: 26, fontWeight: "900", color: "#1B5E20" },
  subtitle: { marginTop: 4, color: "#666", fontSize: 13 },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E8F5E9",
  },
  label: { fontSize: 13, fontWeight: "800", color: "#2E7D32", marginBottom: 6, marginTop: 10 },
  input: {
    borderWidth: 1,
    borderColor: "#DDE6DD",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    backgroundColor: "#FFFFFF",
    color: "#222",
  },
  inputDisabled: {
    backgroundColor: "#F5F5F5",
    color: "#666",
  },
  textArea: {
    minHeight: 90,
    textAlignVertical: "top",
  },
  primaryBtn: {
    marginTop: 20,
    backgroundColor: "#1B5E20",
    borderRadius: 10,
    alignItems: "center",
    paddingVertical: 13,
  },
  primaryBtnText: { color: "#FFFFFF", fontSize: 16, fontWeight: "800" },
  secondaryBtn: {
    marginTop: 20,
    backgroundColor: "#E8F5E9",
    borderRadius: 10,
    alignItems: "center",
    paddingVertical: 13,
  },
  secondaryBtnText: { color: "#1B5E20", fontSize: 16, fontWeight: "800" },
});
