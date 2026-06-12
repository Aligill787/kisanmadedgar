import { CameraView, useCameraPermissions } from "expo-camera";
import { Stack, useRouter } from "expo-router";
import { useRef, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Button,
    Image,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";
import { useTranslation } from "../context/LanguageContext";

type SoilScanParams = {
  nitrogen?: string;
  phosphorus?: string;
  potassium?: string;
  zinc?: string;
  organicMatter?: string;
  yieldTarget?: string;
  crop?: string;
};

const CROP_VALUES = ["wheat", "rice", "cotton", "maize", "sugarcane"];

const parseSoilReport = (raw: string): SoilScanParams | null => {
  const normalized = raw.replace(/\r?\n/g, " ").trim();
  const result: SoilScanParams = {};

  const extract = (regex: RegExp) => {
    const match = normalized.match(regex);
    return match?.[1]?.trim() ?? "";
  };

  result.nitrogen = extract(/\b(?:nitrogen|n)\s*[:=]?\s*([0-9]+(?:\.[0-9]+)?)/i) || undefined;
  result.phosphorus = extract(/\b(?:phosphorus|p)\s*[:=]?\s*([0-9]+(?:\.[0-9]+)?)/i) || undefined;
  result.potassium = extract(/\b(?:potassium|k)\s*[:=]?\s*([0-9]+(?:\.[0-9]+)?)/i) || undefined;
  result.zinc = extract(/\b(?:zinc|zn)\s*[:=]?\s*([0-9]+(?:\.[0-9]+)?)/i) || undefined;
  result.organicMatter = extract(/\b(?:organic\s*matter|om)\s*[:=]?\s*([0-9]+(?:\.[0-9]+)?)/i) || undefined;
  result.yieldTarget = extract(/\b(?:yield|target)\s*[:=]?\s*([0-9]+(?:\.[0-9]+)?)/i) || undefined;

  const cropCandidate = normalized.match(/\b(wheat|rice|cotton|maize|sugarcane)\b/i)?.[1]?.toLowerCase();
  if (cropCandidate && CROP_VALUES.includes(cropCandidate)) {
    result.crop = cropCandidate;
  }

  const hasValue = Object.values(result).some((value) => typeof value === "string" && value.length > 0);
  return hasValue ? result : null;
};

export default function SoilScannerScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [mode, setMode] = useState<"barcode" | "text" | "manual">("barcode");
  const [photo, setPhoto] = useState<string | null>(null);
  const [photoBase64, setPhotoBase64] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(true);
  const [ocrLoading, setOcrLoading] = useState(false);
  const [ocrError, setOcrError] = useState("");
  const [manualValues, setManualValues] = useState<SoilScanParams>({});
  const [manualError, setManualError] = useState("");
  const cameraRef = useRef<any>(null);

  if (!permission) return <View style={styles.container} />;

  const submitManualValues = () => {
    const values = Object.entries(manualValues).reduce<Record<string, string>>((acc, [key, value]) => {
      const trimmed = value?.trim();
      if (trimmed) acc[key] = trimmed;
      return acc;
    }, {});

    if (Object.keys(values).length === 0) {
      setManualError(t("soilManualError"));
      return;
    }

    const query = new URLSearchParams(values).toString();
    router.replace(`/soil?${query}`);
  };

  const handleManualChange = (field: keyof SoilScanParams, value: string) => {
    setManualValues((prev) => ({ ...prev, [field]: value }));
    if (manualError) setManualError("");
  };

  const OCR_API_KEY = "helloworld";
  const OCR_API_URL = "https://api.ocr.space/parse/image";
  const BACKUP_OCR_URL = "https://ocr.space/api/OCRSpace/OCR"; // Backup OCR endpoint

  // Retry logic with exponential backoff
  const retryWithBackoff = async (
    fn: () => Promise<string | null>,
    maxAttempts: number = 3,
    initialDelay: number = 1000
  ): Promise<string | null> => {
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        console.log(`OCR attempt ${attempt}/${maxAttempts}...`);
        const result = await fn();
        if (result) {
          console.log(`OCR succeeded on attempt ${attempt}`);
          return result;
        }
      } catch (error) {
        console.warn(`OCR attempt ${attempt} failed:`, error);
      }

      if (attempt < maxAttempts) {
        const delay = initialDelay * Math.pow(2, attempt - 1); // Exponential backoff
        console.log(`Retrying in ${delay}ms...`);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
    return null;
  };

  // Primary OCR service
  const scanWithPrimaryOCR = async (base64Image: string): Promise<string | null> => {
    try {
      const payload = {
        apikey: OCR_API_KEY,
        language: "eng",
        isTable: false,
        base64Image: `data:image/jpeg;base64,${base64Image}`,
      };

      const response = await fetch(OCR_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const json = await response.json();

      if (json.IsErroredOnProcessing) {
        throw new Error(json.ErrorMessage || "Processing error");
      }

      const parsedText = json?.ParsedResults?.[0]?.ParsedText;
      if (!parsedText || parsedText.trim().length === 0) {
        return null;
      }

      return parsedText;
    } catch (error) {
      console.warn("Primary OCR failed:", error);
      throw error;
    }
  };

  // Backup OCR service
  const scanWithBackupOCR = async (base64Image: string): Promise<string | null> => {
    try {
      const formData = new FormData();
      formData.append("apikey", OCR_API_KEY);
      formData.append("language", "eng");
      formData.append("base64Image", `data:image/jpeg;base64,${base64Image}`);

      const response = await fetch(BACKUP_OCR_URL, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const json = await response.json();

      if (json.IsErroredOnProcessing) {
        throw new Error(json.ErrorMessage || "Processing error");
      }

      const parsedText = json?.ParsedResults?.[0]?.ParsedText;
      if (!parsedText || parsedText.trim().length === 0) {
        return null;
      }

      return parsedText;
    } catch (error) {
      console.warn("Backup OCR failed:", error);
      throw error;
    }
  };

  // Main OCR function with retry and fallback
  const scanTextWithOCR = async (base64Image: string): Promise<string | null> => {
    // Try primary OCR with retries
    console.log("Starting primary OCR with retries...");
    let result = await retryWithBackoff(() => scanWithPrimaryOCR(base64Image), 2, 500);

    if (result) {
      return result;
    }

    // Try backup OCR with retries
    console.log("Primary OCR exhausted, trying backup OCR...");
    result = await retryWithBackoff(() => scanWithBackupOCR(base64Image), 2, 500);

    if (result) {
      return result;
    }

    console.warn("All OCR attempts failed");
    return null;
  };

  const takePicture = async () => {
    if (!cameraRef.current) return;

    try {
      const data = await cameraRef.current.takePictureAsync({ quality: 0.7, base64: true });
      setPhoto(data.uri);
      setPhotoBase64(data.base64 ?? null);
      setCameraActive(false);
      setOcrError("");
    } catch {
      Alert.alert(t("soilPhotoError"));
    }
  };

  const resetCamera = () => {
    setPhoto(null);
    setPhotoBase64(null);
    setCameraActive(true);
    setOcrError("");
    setScanned(false);
  };

  const scanTextFromPhoto = async () => {
    if (!photoBase64) {
      setOcrError(t("soilNoPhotoError"));
      return;
    }

    setOcrLoading(true);
    setOcrError("");

    try {
      const recognizedText = await scanTextWithOCR(photoBase64);

      if (!recognizedText) {
        setOcrError(
          t("soilOcrServiceDown") ||
          "Text recognition failed after multiple attempts. Please try:\n• Better lighting\n• Manual entry\n• Or try again"
        );
        setOcrLoading(false);
        return;
      }

      const parsed = parseSoilReport(recognizedText);
      if (!parsed) {
        setOcrError(t("soilTextScanNoFields") || "Recognized text but no soil values found. Please try manual entry.");
        setOcrLoading(false);
        return;
      }

      const query = new URLSearchParams(
        Object.entries(parsed).reduce<Record<string, string>>((acc, [key, value]) => {
          if (value) acc[key] = value;
          return acc;
        }, {})
      ).toString();

      router.replace(`/soil?${query}`);
    } catch (error) {
      console.error("Text scan error:", error);
      setOcrError(t("soilTextScanError") || "Unexpected error during text recognition");
    } finally {
      setOcrLoading(false);
    }
  };

  const handleBarCodeScanned = ({ data }: { data: string }) => {
    if (scanned) return;
    setScanned(true);
    const parsed = parseSoilReport(data);

    if (!parsed) {
      Alert.alert(t("soilScanError"));
      setTimeout(() => setScanned(false), 1200);
      return;
    }

    const query = new URLSearchParams(
      Object.entries(parsed).reduce<Record<string, string>>((acc, [key, value]) => {
        if (value) acc[key] = value;
        return acc;
      }, {})
    ).toString();

    Alert.alert(t("soilScanSuccess"));
    router.replace(`/soil?${query}`);
  };

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: t("titleSoilScanner"),
        }}
      />
      {!permission.granted ? (
        <View style={styles.permissionBox}>
          <Text style={styles.permissionText}>{t("camNeedPermission")}</Text>
          <Button title={t("camGrantPermission")} onPress={requestPermission} />
        </View>
      ) : (
        <>
          <View style={styles.modeRow}>
            {[
              { key: "barcode", label: t("soilScanModeBarcode") },
              { key: "text", label: t("soilScanModeText") },
              { key: "manual", label: t("soilScanModeManual") },
            ].map((button) => (
              <TouchableOpacity
                key={button.key}
                style={[
                  styles.modeButton,
                  mode === button.key ? styles.modeButtonActive : null,
                ]}
                onPress={() => {
                  setMode(button.key as "barcode" | "text" | "manual");
                  setOcrError("");
                  setManualError("");
                  if (button.key !== "text") resetCamera();
                }}
              >
                <Text
                  style={[
                    styles.modeButtonText,
                    mode === button.key ? styles.modeButtonTextActive : null,
                  ]}
                >
                  {button.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {mode === "manual" ? (
            <View style={styles.manualForm}>
              <Text style={styles.instructions}>{t("soilManualInstructions")}</Text>
              <TextInput
                style={styles.input}
                placeholder={t("soilLabelN")}
                keyboardType="numeric"
                value={manualValues.nitrogen ?? ""}
                onChangeText={(text) => handleManualChange("nitrogen", text)}
              />
              <TextInput
                style={styles.input}
                placeholder={t("soilLabelP")}
                keyboardType="numeric"
                value={manualValues.phosphorus ?? ""}
                onChangeText={(text) => handleManualChange("phosphorus", text)}
              />
              <TextInput
                style={styles.input}
                placeholder={t("soilLabelK")}
                keyboardType="numeric"
                value={manualValues.potassium ?? ""}
                onChangeText={(text) => handleManualChange("potassium", text)}
              />
              <TextInput
                style={styles.input}
                placeholder={t("soilLabelZn")}
                keyboardType="numeric"
                value={manualValues.zinc ?? ""}
                onChangeText={(text) => handleManualChange("zinc", text)}
              />
              <TextInput
                style={styles.input}
                placeholder={t("soilLabelOM")}
                keyboardType="numeric"
                value={manualValues.organicMatter ?? ""}
                onChangeText={(text) => handleManualChange("organicMatter", text)}
              />
              <TextInput
                style={styles.input}
                placeholder={t("soilTargetYield")}
                keyboardType="numeric"
                value={manualValues.yieldTarget ?? ""}
                onChangeText={(text) => handleManualChange("yieldTarget", text)}
              />
              <TextInput
                style={styles.input}
                placeholder={t("soilSelectCrop")}
                value={manualValues.crop ?? ""}
                onChangeText={(text) => handleManualChange("crop", text.toLowerCase())}
              />
              {manualError ? <Text style={styles.manualError}>{manualError}</Text> : null}
              <TouchableOpacity style={styles.submitButton} onPress={submitManualValues}>
                <Text style={styles.submitButtonText}>{t("soilManualSubmit")}</Text>
              </TouchableOpacity>
            </View>
          ) : mode === "text" ? (
            <> 
              <Text style={styles.instructions}>{t("soilTextScanInstructions")}</Text>
              {cameraActive ? (
                <CameraView style={styles.camera} ref={cameraRef}>
                  <View style={styles.captureButtonContainer}>
                    <TouchableOpacity style={styles.captureButton} onPress={takePicture}>
                      <Text style={styles.captureButtonText}>{t("soilScanTakePhoto")}</Text>
                    </TouchableOpacity>
                  </View>
                </CameraView>
              ) : (
                <View style={styles.previewContainer}>
                  {photo ? <Image source={{ uri: photo }} style={styles.previewImage} /> : null}
                  <View style={styles.previewActions}>
                    <TouchableOpacity style={styles.scanButton} onPress={scanTextFromPhoto} disabled={ocrLoading}>
                      {ocrLoading ? (
                        <View style={styles.loadingContainer}>
                          <ActivityIndicator color="#FFF" />
                          <Text style={styles.loadingText}>{t("soilOcrRetrying") || "Scanning with retry..."}</Text>
                        </View>
                      ) : (
                        <Text style={styles.scanButtonText}>{t("soilTextScanButton")}</Text>
                      )}
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.retakeButton} onPress={resetCamera}>
                      <Text style={styles.retakeButtonText}>{t("soilScanRetake")}</Text>
                    </TouchableOpacity>
                  </View>
                  {ocrError ? (
                    <View style={styles.errorContainer}>
                      <Text style={styles.ocrError}>{ocrError}</Text>
                      <TouchableOpacity
                        style={styles.manualFallbackButton}
                        onPress={() => {
                          setMode("manual");
                          resetCamera();
                        }}
                      >
                        <Text style={styles.manualFallbackText}>{t("soilOcrFallbackManual") || "Enter manually instead"}</Text>
                      </TouchableOpacity>
                    </View>
                  ) : null}
                </View>
              )}
            </>
          ) : (
            <>
              <Text style={styles.instructions}>{t("soilScanInstructions")}</Text>
              <CameraView style={styles.camera} onBarcodeScanned={handleBarCodeScanned} />
            </>
          )}

          <View style={styles.footer}> 
            <TouchableOpacity style={styles.cancelButton} onPress={() => router.back()}>
              <Text style={styles.cancelButtonText}>{t("alertClearCancel")}</Text>
            </TouchableOpacity>
            <Text style={styles.statusText}>{scanned ? t("soilScanScanning") : t("soilScanReady")}</Text>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  permissionBox: { flex: 1, justifyContent: "center", alignItems: "center", padding: 20 },
  permissionText: { color: "white", fontSize: 16, marginBottom: 16, textAlign: "center" },
  modeRow: { flexDirection: "row", justifyContent: "center", padding: 16, backgroundColor: "#121212" },
  modeButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#333",
    backgroundColor: "#111",
    marginHorizontal: 4,
  },
  modeButtonActive: { backgroundColor: "#FBC02D", borderColor: "#FBC02D" },
  modeButtonText: { color: "#DDD", fontWeight: "700" },
  modeButtonTextActive: { color: "#1B5E20" },
  instructions: { color: "#F5F5F5", fontSize: 15, paddingHorizontal: 16, paddingTop: 16, textAlign: "center" },
  manualForm: { padding: 16, backgroundColor: "#111", flex: 1 },
  input: {
    backgroundColor: "#222",
    color: "#FFF",
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#333",
  },
  manualError: { color: "#FF8A65", marginBottom: 12, textAlign: "center" },
  submitButton: { backgroundColor: "#FBC02D", paddingVertical: 14, borderRadius: 12, alignItems: "center", marginTop: 8 },
  submitButtonText: { color: "#1B5E20", fontWeight: "700", fontSize: 16 },
  camera: { flex: 1 },
  captureButtonContainer: { flex: 1, justifyContent: "flex-end", alignItems: "center", paddingBottom: 24 },
  captureButton: { backgroundColor: "rgba(251, 192, 45, 0.9)", paddingVertical: 14, paddingHorizontal: 22, borderRadius: 32 },
  captureButtonText: { color: "#1B5E20", fontWeight: "700", fontSize: 16 },
  previewContainer: { flex: 1, backgroundColor: "#000", justifyContent: "center", alignItems: "center" },
  previewImage: { width: "100%", height: "70%", resizeMode: "contain" },
  previewActions: { flexDirection: "row", justifyContent: "space-between", width: "100%", padding: 16, gap: 12 },
  scanButton: { flex: 1, backgroundColor: "#FBC02D", paddingVertical: 14, borderRadius: 12, alignItems: "center" },
  scanButtonText: { color: "#1B5E20", fontWeight: "700", fontSize: 16 },
  retakeButton: { flex: 1, backgroundColor: "#444", paddingVertical: 14, borderRadius: 12, alignItems: "center" },
  retakeButtonText: { color: "#FFF", fontWeight: "700", fontSize: 16 },
  loadingContainer: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  loadingText: { color: "#FFF", fontWeight: "700", fontSize: 14, marginLeft: 8 },
  errorContainer: { marginTop: 12, paddingHorizontal: 16, alignItems: "center" },
  ocrError: { color: "#FF8A65", textAlign: "center", marginBottom: 12 },
  manualFallbackButton: { backgroundColor: "#555", paddingVertical: 10, paddingHorizontal: 20, borderRadius: 12 },
  manualFallbackText: { color: "#FFF", fontWeight: "700", fontSize: 14 },
  footer: { padding: 16, backgroundColor: "#121212", alignItems: "center" },
  cancelButton: { backgroundColor: "#FBC02D", paddingVertical: 12, paddingHorizontal: 24, borderRadius: 12, marginBottom: 12 },
  cancelButtonText: { color: "#1B5E20", fontWeight: "700", fontSize: 16 },
  statusText: { color: "#DDD", fontSize: 14 },
});
