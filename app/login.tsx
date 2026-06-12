import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../lib/AuthContext";

export default function LoginScreen() {
  const router = useRouter();
  const [cnic, setCnic] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [address, setAddress] = useState("");
  const [cnicError, setCnicError] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);
  const { login, register, guestLogin } = useAuth();

  const handleCnicChange = (text: string) => {
    const digitsOnly = text.replace(/\D/g, "");
    const limited = digitsOnly.slice(0, 13);
    setCnic(limited);
    if (digitsOnly.length > 13) {
      setCnicError("CNIC must be exactly 13 digits");
    } else if (digitsOnly.length > 0 && digitsOnly.length < 13) {
      setCnicError("CNIC must be exactly 13 digits");
    } else {
      setCnicError("");
    }
  };

  const handleSubmit = async () => {
    const cnicDigits = cnic.replace(/\D/g, "");
    if (!cnicDigits || !password.trim()) {
      Alert.alert("Error", "Please fill all fields");
      return;
    }

    if (cnicDigits.length !== 13) {
      setCnicError("CNIC must be exactly 13 digits");
      Alert.alert("Error", "CNIC must be exactly 13 digits");
      return;
    }

    if (isRegistering) {
      if (!name.trim() || !mobile.trim() || !address.trim()) {
        Alert.alert("Error", "Name, mobile number and address are required");
        return;
      }
      const success = await register(cnic, password);
      if (success) {
        try {
          await AsyncStorage.setItem(
            `profile_${cnicDigits}`,
            JSON.stringify({
              name: name.trim(),
              cnic: cnicDigits,
              mobile: mobile.trim(),
              address: address.trim(),
            })
          );
        } catch (e) {
          console.warn("[login] profile save during register failed:", e);
        }
        Alert.alert("Success", "Account created successfully");
        router.replace("/");
      } else {
        Alert.alert("Error", "CNIC already registered or error occurred");
      }
    } else {
      const success = await login(cnic, password);
      if (success) {
        router.replace("/");
      } else {
        Alert.alert("Error", "Invalid CNIC or password");
      }
    }
  };

  const handleGuestLogin = async () => {
    await guestLogin();
    router.replace("/");
  };

  const toggleAuthMode = () => {
    setIsRegistering((prev) => !prev);
    setCnic("");
    setPassword("");
    setName("");
    setMobile("");
    setAddress("");
    setCnicError("");
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <LinearGradient colors={["#1B5E20", "#2E7D32", "#4CAF50"]} style={styles.header}>
            <Text style={styles.title}>🌾 KisanMadedgar</Text>
            <Text style={styles.subtitle}>Login to access your farm tools</Text>
          </LinearGradient>

          <View style={styles.form}>
            <Text style={styles.label}>CNIC (Login ID)</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your 13-digit CNIC"
              value={cnic}
              onChangeText={handleCnicChange}
              keyboardType="number-pad"
            />
            {cnicError ? <Text style={styles.errorText}>{cnicError}</Text> : null}

            <Text style={styles.label}>Password</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />

            {isRegistering ? (
              <>
                <Text style={styles.label}>Name</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter your full name"
                  value={name}
                  onChangeText={setName}
                />

                <Text style={styles.label}>Mobile Number</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter mobile number"
                  value={mobile}
                  onChangeText={setMobile}
                  keyboardType="phone-pad"
                />

                <Text style={styles.label}>Address</Text>
                <TextInput
                  style={[styles.input, styles.addressInput]}
                  placeholder="Enter address"
                  value={address}
                  onChangeText={setAddress}
                  multiline
                  numberOfLines={3}
                />
              </>
            ) : null}

            <TouchableOpacity style={styles.button} onPress={handleSubmit}>
              <Text style={styles.buttonText}>{isRegistering ? "Register" : "Login"}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.switchButton}
              onPress={toggleAuthMode}
            >
              <Text style={styles.switchText}>
                {isRegistering ? "Already have an account? Login" : "New user? Register"}
              </Text>
            </TouchableOpacity>

            <View style={styles.divider}>
              <Text style={styles.dividerText}>OR</Text>
            </View>

            <TouchableOpacity style={styles.guestButton} onPress={handleGuestLogin}>
              <Text style={styles.guestButtonText}>Continue as Guest</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FDF8F0" },
  scrollContent: { flexGrow: 1 },
  header: {
    paddingVertical: 50,
    paddingHorizontal: 20,
    alignItems: "center",
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  title: { fontSize: 28, fontWeight: "bold", color: "#FBC02D", marginBottom: 10 },
  subtitle: { fontSize: 16, color: "#FFF", opacity: 0.9 },
  form: { padding: 20 },
  label: { fontSize: 16, fontWeight: "600", color: "#2E5A2B", marginBottom: 8, marginTop: 20 },
  input: {
    backgroundColor: "#FFF",
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#E2DCD3",
  },
  addressInput: {
    minHeight: 90,
    textAlignVertical: "top",
  },
  button: {
    backgroundColor: "#1B5E20",
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 30,
  },
  buttonText: { color: "#FFF", fontSize: 18, fontWeight: "bold" },
  switchButton: { alignItems: "center", marginTop: 20 },
  switchText: { color: "#1B5E20", fontSize: 16 },
  divider: { alignItems: "center", marginVertical: 30 },
  dividerText: { fontSize: 16, color: "#666" },
  guestButton: {
    backgroundColor: "#FBC02D",
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  guestButtonText: { color: "#1B5E20", fontSize: 18, fontWeight: "bold" },
  errorText: {
    color: "#D32F2F",
    marginTop: 8,
    fontSize: 14,
  },
});
