import { LinearGradient } from "expo-linear-gradient";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState, useRef } from "react";
import {
    ActivityIndicator,
    Alert,
    Image,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as ImageManipulator from "expo-image-manipulator";
import MlkitOcr from "react-native-mlkit-ocr";
import type { TranslationKey } from "../constants/translation";
import { useTranslation } from "../context/LanguageContext";
import { useAuth } from "../lib/AuthContext";
import { persistSoilCalculation } from "../services/persistSoilCalculation";

type CropValue = "wheat" | "rice" | "cotton" | "maize" | "sugarcane";

const CROPS: { value: CropValue; labelKey: TranslationKey }[] = [
  { value: "wheat", labelKey: "soilCropWheat" },
  { value: "rice", labelKey: "soilCropRice" },
  { value: "cotton", labelKey: "soilCropCotton" },
  { value: "maize", labelKey: "soilCropMaize" },
  { value: "sugarcane", labelKey: "soilCropSugarcane" },
];

// Preprocess the captured image to optimize it for OCR
const preprocessImage = async (uri: string): Promise<string> => {
  try {
    const manipulated = await ImageManipulator.manipulateAsync(
      uri,
      [{ resize: { width: 1200 } }],
      { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG }
    );
    return manipulated.uri;
  } catch (error) {
    console.error("Image preprocessing error:", error);
    return uri; // Fallback to original URI if manipulation fails
  }
};

// OCR parser to extract numeric values from scanned lines of a report (supporting English and Urdu)
const parseSoilReportLines = (lines: string[]) => {
  const result: {
    nitrogen?: string;
    phosphorus?: string;
    potassium?: string;
    zinc?: string;
    organicMatter?: string;
  } = {};

  // Matches parenthesized/bracketed reference ranges (e.g., "(Normal: 10-20)", "[120-180]") to prevent false positive numbers
  const refRangeRegex = /\s*[\(\[][^\]\)]*(?:ref|normal|range|limit|حد|\d+\s*-\s*\d+)[^\]\)]*[\)\]]/gi;

  // Regexes for identifying the respective keys
  const nitrogenRegex = /(?:nitrogen|\bn\b|نائیٹروجن)/i;
  const phosphorusRegex = /(?:phosphorus|\bp\b|فاسفورس)/i;
  const potassiumRegex = /(?:potassium|\bk\b|پوٹاشیم)/i;
  const zincRegex = /(?:zinc|\bzn\b|زنک)/i;
  const organicMatterRegex = /(?:organic\s*matter|om|نامیاتی\s*مادہ)/i;

  const extractValue = (keyRegex: RegExp): string | undefined => {
    for (const line of lines) {
      if (keyRegex.test(line)) {
        // Remove reference range strings from the line
        let cleanLine = line.replace(refRangeRegex, "").trim();
        // Remove zero-width spaces or special character entities if any
        cleanLine = cleanLine.replace(/[\u200B-\u200D\uFEFF]/g, "").trim();

        // 1. If there's a colon or equals sign, look for the value after it
        if (cleanLine.includes(":") || cleanLine.includes("=")) {
          const separatorIndex = cleanLine.includes(":") ? cleanLine.indexOf(":") : cleanLine.indexOf("=");
          const afterSeparator = cleanLine.substring(separatorIndex + 1).trim();

          // Match first floating point or integer number
          const matchNum = afterSeparator.match(/^[^0-9\(]*(\d+(?:\.\d+)?)/);
          if (matchNum) return matchNum[1];

          // Fallback to match any number anywhere in the remainder
          const matchAnyNum = afterSeparator.match(/(\d+(?:\.\d+)?)/);
          if (matchAnyNum) return matchAnyNum[1];
        }

        // 2. Look relative to the keyword match position directly
        const match = cleanLine.match(keyRegex);
        if (match && match.index !== undefined) {
          const afterKey = cleanLine.substring(match.index + match[0].length).trim();
          
          // Match first number after keyword
          const matchNum = afterKey.match(/^[^0-9\(]*(\d+(?:\.\d+)?)/);
          if (matchNum) return matchNum[1];

          const matchAnyNum = afterKey.match(/(\d+(?:\.\d+)?)/);
          if (matchAnyNum) return matchAnyNum[1];

          // Check for a number immediately preceding the keyword
          const beforeKey = cleanLine.substring(0, match.index).trim();
          const matchBefore = beforeKey.match(/(\d+(?:\.\d+)?)[^0-9]*$/);
          if (matchBefore) return matchBefore[1];
        }
      }
    }
    return undefined;
  };

  result.nitrogen = extractValue(nitrogenRegex);
  result.phosphorus = extractValue(phosphorusRegex);
  result.potassium = extractValue(potassiumRegex);
  result.zinc = extractValue(zincRegex);
  result.organicMatter = extractValue(organicMatterRegex);

  return result;
};

export default function SoilCalculator() {
  const { t, language } = useTranslation();
  const { currentCnic } = useAuth();
  const router = useRouter();
  const params = useLocalSearchParams<{
    nitrogen?: string;
    phosphorus?: string;
    potassium?: string;
    zinc?: string;
    organicMatter?: string;
    yieldTarget?: string;
    crop?: CropValue;
  }>();
  const [nitrogen, setNitrogen] = useState("");
  const [phosphorus, setPhosphorus] = useState("");
  const [potassium, setPotassium] = useState("");
  const [zinc, setZinc] = useState("");
  const [organicMatter, setOrganicMatter] = useState("");
  const [selectedCrop, setSelectedCrop] = useState<CropValue>("wheat");
  const [yieldTarget, setYieldTarget] = useState("");
  const [loading, setLoading] = useState(false);
  const [scanValuesApplied, setScanValuesApplied] = useState(false);
  const [errors, setErrors] = useState({
    yieldTarget: "",
    nitrogen: "",
    phosphorus: "",
    potassium: "",
    zinc: "",
    organicMatter: "",
  });
  const [result, setResult] = useState<
    { nutrient: string; level: string; fertilizer: string; kgPerAcre: string | number; instruction: string }[] | null
  >(null);

  const [permission, requestPermission] = useCameraPermissions();
  const [showCamera, setShowCamera] = useState(false);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [ocrLoading, setOcrLoading] = useState(false);
  const cameraRef = useRef<any>(null);

  const handleStartScan = async () => {
    if (!permission || !permission.granted) {
      const res = await requestPermission();
      if (!res.granted) {
        Alert.alert(
          t("camErrorTitle") || "Permission Required",
          t("camNeedPermission") || "We need your permission to use the camera."
        );
        return;
      }
    }
    setShowCamera(true);
  };

  const handleCancelScan = () => {
    setShowCamera(false);
    setCapturedPhoto(null);
    setOcrLoading(false);
  };

  const handleTakePicture = async () => {
    if (!cameraRef.current) return;
    try {
      const data = await cameraRef.current.takePictureAsync({
        quality: 0.8,
      });
      setCapturedPhoto(data.uri);
    } catch (error) {
      console.error("Take picture error:", error);
      Alert.alert(
        t("camErrorTitle") || "Error",
        t("camErrorTakePicture") || "Failed to take picture. Please try again."
      );
    }
  };

  const handleRunOCR = async () => {
    if (!capturedPhoto) return;
    setOcrLoading(true);
    try {
      // 1. Preprocess the image
      const processedUri = await preprocessImage(capturedPhoto);
      
      // 2. Perform offline ML Kit OCR
      const result = await MlkitOcr.detectFromUri(processedUri);
      
      // 3. Extract text lines from ML Kit result
      let recognizedLines: string[] = [];
      result.forEach((block: any) => {
        if (block.lines) {
          block.lines.forEach((line: any) => {
            if (line.text) {
              recognizedLines.push(line.text);
            }
          });
        } else if (block.text) {
          recognizedLines.push(...block.text.split("\n"));
        }
      });
      
      // 4. Parse values from recognized lines
      const parsedValues = parseSoilReportLines(recognizedLines);
      
      // 5. Fill fields and check if any fields were found
      let foundValuesCount = 0;
      if (parsedValues.nitrogen) {
        setNitrogen(parsedValues.nitrogen);
        foundValuesCount++;
      }
      if (parsedValues.phosphorus) {
        setPhosphorus(parsedValues.phosphorus);
        foundValuesCount++;
      }
      if (parsedValues.potassium) {
        setPotassium(parsedValues.potassium);
        foundValuesCount++;
      }
      if (parsedValues.zinc) {
        setZinc(parsedValues.zinc);
        foundValuesCount++;
      }
      if (parsedValues.organicMatter) {
        setOrganicMatter(parsedValues.organicMatter);
        foundValuesCount++;
      }
      
      // 6. Alert user of results and close scanner
      if (foundValuesCount > 0) {
        Alert.alert(
          t("soilScanSuccess") || "Scan Successful",
          language === "ur"
            ? `مٹی کی رپورٹ سے ${foundValuesCount} قدریں حاصل کر کے فارم میں درج کر دی گئی ہیں۔`
            : `Successfully extracted ${foundValuesCount} values from the soil report.`
        );
        setShowCamera(false);
        setCapturedPhoto(null);
      } else {
        Alert.alert(
          t("camErrorTitle") || "Scan Failed",
          t("soilTextScanNoFields") || "Could not extract any soil values. Please make sure the photo is clear and try again, or enter values manually."
        );
      }
    } catch (error) {
      console.error("OCR extraction error:", error);
      Alert.alert(
        t("camErrorTitle") || "Error",
        t("soilTextScanError") || "An error occurred during OCR text extraction. Please enter values manually."
      );
    } finally {
      setOcrLoading(false);
    }
  };

  const getParamString = (raw?: string | string[]) => (Array.isArray(raw) ? raw[0] : raw ?? "");

  useEffect(() => {
    if (scanValuesApplied) return;

    const incomingNitrogen = getParamString(params.nitrogen);
    const incomingPhosphorus = getParamString(params.phosphorus);
    const incomingPotassium = getParamString(params.potassium);
    const incomingZinc = getParamString(params.zinc);
    const incomingOrganicMatter = getParamString(params.organicMatter);
    const incomingYieldTarget = getParamString(params.yieldTarget);
    const incomingCrop = getParamString(params.crop) as CropValue | undefined;

    if (
      !incomingNitrogen &&
      !incomingPhosphorus &&
      !incomingPotassium &&
      !incomingZinc &&
      !incomingOrganicMatter &&
      !incomingYieldTarget &&
      !incomingCrop
    ) {
      return;
    }

    if (incomingNitrogen) setNitrogen(incomingNitrogen);
    if (incomingPhosphorus) setPhosphorus(incomingPhosphorus);
    if (incomingPotassium) setPotassium(incomingPotassium);
    if (incomingZinc) setZinc(incomingZinc);
    if (incomingOrganicMatter) setOrganicMatter(incomingOrganicMatter);
    if (incomingYieldTarget) setYieldTarget(incomingYieldTarget);
    if (incomingCrop && CROPS.some((crop) => crop.value === incomingCrop)) {
      setSelectedCrop(incomingCrop);
    }

    setErrors({
      yieldTarget: "",
      nitrogen: "",
      phosphorus: "",
      potassium: "",
      zinc: "",
      organicMatter: "",
    });
    setResult(null);
    setScanValuesApplied(true);
    router.replace("/soil");
  }, [params, scanValuesApplied, router]);

  const parseNum = (val: string) => {
    const num = parseFloat(val);
    return isNaN(num) ? null : num;
  };

  const getCropNPerMaund = (crop: CropValue) => {
    switch (crop) {
      case "wheat":
        return 1.2;
      case "rice":
        return 1.0;
      case "cotton":
        return 1.4;
      case "maize":
        return 1.1;
      case "sugarcane":
        return 0.9;
      default:
        return 1.2;
    }
  };

  const getFixedDAP = (soilP: number | null) => {
    if (soilP === null) return 0;
    if (soilP >= 18) return 0;
    if (soilP >= 12) return 25;
    if (soilP >= 8) return 35;
    return 45;
  };

  const calculateRecommendation = () => {
    const nextErrors = {
      yieldTarget: yieldTarget.trim() ? "" : "Field required",
      nitrogen: nitrogen.trim() ? "" : "Field required",
      phosphorus: phosphorus.trim() ? "" : "Field required",
      potassium: potassium.trim() ? "" : "Field required",
      zinc: zinc.trim() ? "" : "Field required",
      organicMatter: organicMatter.trim() ? "" : "Field required",
    };
    const hasMissing = Object.values(nextErrors).some(Boolean);
    if (hasMissing) {
      setErrors(nextErrors);
      return;
    }

    const soilN = parseNum(nitrogen);
    const soilP = parseNum(phosphorus);
    const soilK = parseNum(potassium);
    const soilZn = parseNum(zinc);
    const om = parseNum(organicMatter);
    const target = parseNum(yieldTarget);

    if (target === null || target <= 0) {
      Alert.alert(t("soilAlertMissingTitle"), t("soilAlertMissingBody"));
      return;
    }
    if (
      (soilN !== null && soilN < 0) ||
      (soilP !== null && soilP < 0) ||
      (soilK !== null && soilK < 0) ||
      (soilZn !== null && soilZn < 0) ||
      (om !== null && om < 0)
    ) {
      Alert.alert("Invalid input", "Soil values cannot be negative.");
      return;
    }

    setLoading(true);
    setTimeout(() => {
      const recommendations: {
        nutrient: string;
        level: string;
        fertilizer: string;
        kgPerAcre: string | number;
        instruction: string;
      }[] = [];

      if (soilN !== null) {
        const nPerMaund = getCropNPerMaund(selectedCrop);
        const totalNRequired = target * nPerMaund;
        const soilNContribution = soilN * 1.0;
        let netNRequired = totalNRequired - soilNContribution;
        if (netNRequired < 0) netNRequired = 0;

        let ureaKg = netNRequired / 0.46;
        if (ureaKg > 120) ureaKg = 120;

        let nLevel = "";
        if (soilN < 15) nLevel = t("soilLevelLow");
        else if (soilN < 25) nLevel = t("soilLevelMedium");
        else nLevel = t("soilLevelOptimal");

        if (ureaKg > 10) {
          const half = Math.round(ureaKg / 2);
          recommendations.push({
            nutrient: t("soilNutrientN"),
            level: nLevel,
            fertilizer: t("soilFertUrea"),
            kgPerAcre: Math.round(ureaKg),
            instruction: t("soilInstrNSplit", { a: half, b: half }),
          });
        } else {
          recommendations.push({
            nutrient: t("soilNutrientN"),
            level: nLevel,
            fertilizer: t("soilFertNoUrea"),
            kgPerAcre: "0",
            instruction: t("soilInstrNSufficient"),
          });
        }
      }

      if (soilP !== null) {
        const dapKg = getFixedDAP(soilP);
        let pLevel = "";
        if (soilP < 10) pLevel = t("soilLevelLow");
        else if (soilP < 18) pLevel = t("soilLevelMedium");
        else pLevel = t("soilLevelOptimal");

        if (dapKg > 0) {
          recommendations.push({
            nutrient: t("soilNutrientP"),
            level: pLevel,
            fertilizer: t("soilFertDAP"),
            kgPerAcre: dapKg,
            instruction: t("soilInstrPFull"),
          });
        } else {
          recommendations.push({
            nutrient: t("soilNutrientP"),
            level: pLevel,
            fertilizer: t("soilFertNoDAP"),
            kgPerAcre: "0",
            instruction: t("soilInstrPSufficient"),
          });
        }
      }

      if (soilK !== null) {
        if (soilK >= 150) {
          recommendations.push({
            nutrient: t("soilNutrientK"),
            level: t("soilLevelOptimal"),
            fertilizer: t("soilFertNoSOP"),
            kgPerAcre: "0",
            instruction: t("soilInstrKSufficient"),
          });
        } else {
          let sopKg = 0;
          let kLevel = "";
          if (soilK < 80) {
            sopKg = 45;
            kLevel = t("soilLevelLow");
          } else if (soilK < 120) {
            sopKg = 30;
            kLevel = t("soilLevelMedium");
          } else if (soilK < 150) {
            sopKg = 20;
            kLevel = t("soilLevelAdequate");
          }
          if (sopKg > 0) {
            recommendations.push({
              nutrient: t("soilNutrientK"),
              level: kLevel,
              fertilizer: t("soilFertSOP"),
              kgPerAcre: sopKg,
              instruction: t("soilInstrKSowing"),
            });
          }
        }
      }

      if (soilZn !== null) {
        if (soilZn >= 1.5) {
          recommendations.push({
            nutrient: t("soilNutrientZn"),
            level: t("soilLevelOptimal"),
            fertilizer: t("soilFertNoZn"),
            kgPerAcre: "0",
            instruction: t("soilInstrZnSufficient"),
          });
        } else {
          let znKg = 0;
          let znLevel = "";
          if (soilZn < 0.8) {
            znKg = 8;
            znLevel = t("soilLevelLow");
          } else if (soilZn < 1.2) {
            znKg = 5;
            znLevel = t("soilLevelMedium");
          } else {
            znKg = 3;
            znLevel = t("soilLevelBorderline");
          }
          recommendations.push({
            nutrient: t("soilNutrientZn"),
            level: znLevel,
            fertilizer: t("soilFertZn"),
            kgPerAcre: znKg,
            instruction: t("soilInstrZnMix"),
          });
        }
      }

      if (om !== null) {
        if (om >= 0.8) {
          recommendations.push({
            nutrient: t("soilNutrientOM"),
            level: t("soilLevelOptimal"),
            fertilizer: t("soilFertNoOM"),
            kgPerAcre: "0",
            instruction: t("soilInstrOMSufficient"),
          });
        } else {
          const omKg = om < 0.5 ? t("soilFymHigh") : t("soilFymLow");
          recommendations.push({
            nutrient: t("soilNutrientOM"),
            level: om < 0.5 ? t("soilLevelVeryLow") : t("soilLevelLow"),
            fertilizer: t("soilFertFYM"),
            kgPerAcre: omKg,
            instruction: t("soilInstrOMPrep"),
          });
        }
      }

      if (recommendations.length === 0) {
        recommendations.push({
          nutrient: t("soilNutrientAll"),
          level: t("soilLevelBalanced"),
          fertilizer: t("soilFertMaintenance"),
          kgPerAcre: t("soilMaintDose"),
          instruction: t("soilInstrMaint"),
        });
      }

      void persistSoilCalculation({
        language,
        crop: selectedCrop,
        userCnic: currentCnic,
        inputs: {
          nitrogen: nitrogen.trim() || null,
          phosphorus: phosphorus.trim() || null,
          potassium: potassium.trim() || null,
          zinc: zinc.trim() || null,
          organicMatter: organicMatter.trim() || null,
          yieldTarget,
          crop: selectedCrop,
        },
        parsed: {
          n: soilN,
          p: soilP,
          k: soilK,
          zn: soilZn,
          om,
          yieldTarget: target,
        },
        recommendations,
      });

      setResult(recommendations);
      setLoading(false);
    }, 10);
  };

  const clearForm = () => {
    setNitrogen("");
    setPhosphorus("");
    setPotassium("");
    setZinc("");
    setOrganicMatter("");
    setYieldTarget("");
    setSelectedCrop("wheat");
    setErrors({
      yieldTarget: "",
      nitrogen: "",
      phosphorus: "",
      potassium: "",
      zinc: "",
      organicMatter: "",
    });
    setResult(null);
  };

  const onCropChange = (crop: CropValue) => {
    setSelectedCrop(crop);
    setNitrogen("");
    setPhosphorus("");
    setPotassium("");
    setZinc("");
    setOrganicMatter("");
    setYieldTarget("");
    setErrors({
      yieldTarget: "",
      nitrogen: "",
      phosphorus: "",
      potassium: "",
      zinc: "",
      organicMatter: "",
    });
    setResult(null);
  };

  const getStatusIcon = (value: string, target: number) => {
    const num = parseNum(value);
    if (num === null) return "⚪";
    return num >= target ? "🟢" : "🔴";
  };

  if (showCamera) {
    return (
      <SafeAreaView style={styles.cameraContainer}>
        <Stack.Screen
          options={{
            title: t("titleSoilScanner") || "Soil Scanner",
            headerShown: false,
          }}
        />
        {capturedPhoto ? (
          <View style={styles.previewContainer}>
            <Image source={{ uri: capturedPhoto }} style={styles.previewImage} />
            
            <View style={styles.previewActions}>
              <TouchableOpacity
                style={styles.scanButton}
                onPress={handleRunOCR}
                disabled={ocrLoading}
              >
                {ocrLoading ? (
                  <View style={styles.loadingContainer}>
                    <ActivityIndicator color="#FFF" />
                    <Text style={styles.loadingText}>{t("soilOcrRetrying") || "Scanning with retry..."}</Text>
                  </View>
                ) : (
                  <Text style={styles.scanButtonText}>
                    🔍 {t("soilTextScanButton") || "Scan Text"}
                  </Text>
                )}
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.retakeButton}
                onPress={() => setCapturedPhoto(null)}
                disabled={ocrLoading}
              >
                <Text style={styles.retakeButtonText}>
                  🔄 {t("soilScanRetake") || "Retake"}
                </Text>
              </TouchableOpacity>
            </View>
            
            <TouchableOpacity
              style={styles.cancelScanBtn}
              onPress={handleCancelScan}
              disabled={ocrLoading}
            >
              <Text style={styles.cancelScanBtnText}>✕ {t("alertClearCancel") || "Cancel"}</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <CameraView style={StyleSheet.absoluteFill} ref={cameraRef}>
            <View style={styles.cameraOverlay}>
              <Text style={styles.cameraInstructions}>
                📷 {t("soilTextScanInstructions") || "Take photo of a soil test report"}
              </Text>
              
              <View style={styles.targetFrame} />
              
              <View style={styles.cameraActions}>
                <TouchableOpacity style={styles.captureButton} onPress={handleTakePicture}>
                  <View style={styles.captureButtonInner} />
                </TouchableOpacity>
                
                <TouchableOpacity style={styles.closeCameraBtn} onPress={handleCancelScan}>
                  <Text style={styles.closeCameraBtnText}>✕ {t("alertClearCancel") || "Cancel"}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </CameraView>
        )}
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen
        options={{
          title: t("titleSoilCalc"),
          headerStyle: { backgroundColor: "#1B5E20" },
          headerTintColor: "#FBC02D",
        }}
      />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <LinearGradient colors={["#E8F5E9", "#FFFFFF"]} style={styles.headerCard}>
          <Text style={styles.title}>🌾 {t("soilScreenTitle")}</Text>
          <Text style={styles.subtitle}>{t("soilScreenSub")}</Text>
        </LinearGradient>

        <View style={styles.scanSection}>
          <TouchableOpacity style={styles.scanBtn} onPress={handleStartScan}> 
            <Text style={styles.scanBtnText}>{t("soilBtnScan")}</Text>
          </TouchableOpacity>
          <Text style={styles.scanHint}>{t("soilScanHint")}</Text>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>{t("soilSelectCrop")}</Text>
          <View style={styles.cropRow}>
            {CROPS.map((crop) => (
              <TouchableOpacity
                key={crop.value}
                style={[styles.cropButton, selectedCrop === crop.value && styles.cropButtonActive]}
                onPress={() => onCropChange(crop.value)}
              >
                <Text
                  style={[styles.cropButtonText, selectedCrop === crop.value && styles.cropButtonTextActive]}
                >
                  {t(crop.labelKey)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>{t("soilTargetYield")}</Text>
          <TextInput
            style={[styles.input, errors.yieldTarget ? styles.inputError : null]}
            placeholder={t("soilTargetPlaceholder")}
            keyboardType="numeric"
            value={yieldTarget}
            onChangeText={(v) => {
              setYieldTarget(v);
              if (errors.yieldTarget) setErrors((prev) => ({ ...prev, yieldTarget: "" }));
            }}
          />
          {errors.yieldTarget ? <Text style={styles.errorText}>{errors.yieldTarget}</Text> : null}
          <Text style={styles.hint}>{t("soilTargetHint")}</Text>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>{t("soilLabelN")}</Text>
          <TextInput
            style={[styles.input, errors.nitrogen ? styles.inputError : null]}
            placeholder={t("soilPlaceholderN")}
            keyboardType="numeric"
            value={nitrogen}
            onChangeText={(v) => {
              setNitrogen(v);
              if (errors.nitrogen) setErrors((prev) => ({ ...prev, nitrogen: "" }));
            }}
          />
          {errors.nitrogen ? <Text style={styles.errorText}>{errors.nitrogen}</Text> : null}
          <Text style={styles.hint}>
            {getStatusIcon(nitrogen, 25)} {t("soilHintN")}
          </Text>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>{t("soilLabelP")}</Text>
          <TextInput
            style={[styles.input, errors.phosphorus ? styles.inputError : null]}
            placeholder={t("soilPlaceholderP")}
            keyboardType="numeric"
            value={phosphorus}
            onChangeText={(v) => {
              setPhosphorus(v);
              if (errors.phosphorus) setErrors((prev) => ({ ...prev, phosphorus: "" }));
            }}
          />
          {errors.phosphorus ? <Text style={styles.errorText}>{errors.phosphorus}</Text> : null}
          <Text style={styles.hint}>
            {getStatusIcon(phosphorus, 14)} {t("soilHintP")}
          </Text>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>{t("soilLabelK")}</Text>
          <TextInput
            style={[styles.input, errors.potassium ? styles.inputError : null]}
            placeholder={t("soilPlaceholderK")}
            keyboardType="numeric"
            value={potassium}
            onChangeText={(v) => {
              setPotassium(v);
              if (errors.potassium) setErrors((prev) => ({ ...prev, potassium: "" }));
            }}
          />
          {errors.potassium ? <Text style={styles.errorText}>{errors.potassium}</Text> : null}
          <Text style={styles.hint}>
            {getStatusIcon(potassium, 150)} {t("soilHintK")}
          </Text>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>{t("soilLabelZn")}</Text>
          <TextInput
            style={[styles.input, errors.zinc ? styles.inputError : null]}
            placeholder={t("soilPlaceholderZn")}
            keyboardType="numeric"
            value={zinc}
            onChangeText={(v) => {
              setZinc(v);
              if (errors.zinc) setErrors((prev) => ({ ...prev, zinc: "" }));
            }}
          />
          {errors.zinc ? <Text style={styles.errorText}>{errors.zinc}</Text> : null}
          <Text style={styles.hint}>
            {getStatusIcon(zinc, 1.5)} {t("soilHintZn")}
          </Text>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>{t("soilLabelOM")}</Text>
          <TextInput
            style={[styles.input, errors.organicMatter ? styles.inputError : null]}
            placeholder={t("soilPlaceholderOM")}
            keyboardType="numeric"
            value={organicMatter}
            onChangeText={(v) => {
              setOrganicMatter(v);
              if (errors.organicMatter) setErrors((prev) => ({ ...prev, organicMatter: "" }));
            }}
          />
          {errors.organicMatter ? <Text style={styles.errorText}>{errors.organicMatter}</Text> : null}
          <Text style={styles.hint}>
            {getStatusIcon(organicMatter, 0.8)} {t("soilHintOM")}
          </Text>
        </View>

        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.calculateBtn} onPress={calculateRecommendation} disabled={loading}>
            {loading ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={styles.calculateBtnText}>{t("soilBtnCalculate")}</Text>
            )}
          </TouchableOpacity>
          <TouchableOpacity style={styles.clearBtn} onPress={clearForm}>
            <Text style={styles.clearBtnText}>{t("soilBtnClear")}</Text>
          </TouchableOpacity>
        </View>

        {result && (
          <View style={styles.resultContainer}>
            <Text style={styles.resultTitle}>📋 {t("soilResultTitle")}</Text>
            {result.map((item, idx) => (
              <View key={idx} style={styles.resultCard}>
                <Text style={styles.nutrientName}>{item.nutrient}</Text>
                <Text style={styles.status}>
                  {t("soilResultStatus")} {item.level}
                </Text>
                <Text style={styles.fertilizer}>🧪 {item.fertilizer}</Text>
                <Text style={styles.amount}>
                  📦 {item.kgPerAcre} {typeof item.kgPerAcre === "number" ? t("soilResultKgAcre") : ""}
                </Text>
                <Text style={styles.instruction}>💡 {item.instruction}</Text>
              </View>
            ))}
            <Text style={styles.disclaimer}>{t("soilResultDisclaimer")}</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F5F5F5" },
  scrollContent: { padding: 20, paddingBottom: 40 },
  headerCard: { padding: 20, borderRadius: 20, marginBottom: 25, alignItems: "center" },
  title: { fontSize: 22, fontWeight: "900", color: "#1B5E20" },
  subtitle: { fontSize: 13, color: "#666", marginTop: 5, textAlign: "center" },
  inputGroup: { marginBottom: 20 },
  label: { fontSize: 16, fontWeight: "700", color: "#333", marginBottom: 8 },
  input: {
    backgroundColor: "#FFF",
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#DDD",
  },
  inputError: {
    borderColor: "#D32F2F",
    borderWidth: 1.5,
  },
  errorText: { color: "#D32F2F", fontSize: 12, marginTop: 5, marginLeft: 3, fontWeight: "700" },
  hint: { fontSize: 11, color: "#888", marginTop: 4, marginLeft: 5 },
  cropRow: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  cropButton: {
    backgroundColor: "#E0E0E0",
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 10,
    marginBottom: 10,
  },
  cropButtonActive: { backgroundColor: "#1B5E20" },
  cropButtonText: { fontSize: 14, fontWeight: "600", color: "#333" },
  cropButtonTextActive: { color: "#FFF" },
  scanSection: { marginBottom: 20, alignItems: "center" },
  scanBtn: {
    backgroundColor: "#FBC02D",
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    width: "100%",
    alignItems: "center",
  },
  scanBtnText: { color: "#1B5E20", fontWeight: "bold", fontSize: 16 },
  scanHint: { fontSize: 12, color: "#555", marginTop: 8, textAlign: "center" },
  actionRow: { flexDirection: "row", justifyContent: "space-between", marginVertical: 15, gap: 10 },
  calculateBtn: {
    backgroundColor: "#1B5E20",
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    flex: 1,
    alignItems: "center",
  },
  calculateBtnText: { color: "#FFF", fontWeight: "bold", fontSize: 16 },
  clearBtn: {
    backgroundColor: "#F0F0F0",
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#CCC",
  },
  clearBtnText: { color: "#555", fontWeight: "bold", fontSize: 16 },
  resultContainer: { marginTop: 20, backgroundColor: "#FFF", borderRadius: 20, padding: 15, elevation: 4 },
  resultTitle: { fontSize: 20, fontWeight: "900", color: "#1B5E20", marginBottom: 15 },
  resultCard: {
    backgroundColor: "#F9F9F9",
    borderRadius: 15,
    padding: 15,
    marginBottom: 15,
    borderLeftWidth: 5,
    borderLeftColor: "#FBC02D",
  },
  nutrientName: { fontSize: 18, fontWeight: "800", color: "#333" },
  status: { fontSize: 13, color: "#D32F2F", marginTop: 4, fontWeight: "600" },
  fertilizer: { fontSize: 15, fontWeight: "700", color: "#1B5E20", marginTop: 8 },
  amount: { fontSize: 16, fontWeight: "800", color: "#F57C00", marginTop: 4 },
  instruction: { fontSize: 13, color: "#555", marginTop: 6, fontStyle: "italic" },
  disclaimer: { fontSize: 11, color: "#999", textAlign: "center", marginTop: 10 },
  cameraContainer: {
    flex: 1,
    backgroundColor: "#000",
  },
  previewContainer: {
    flex: 1,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
  },
  previewImage: {
    width: "100%",
    height: "75%",
    resizeMode: "contain",
  },
  previewActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    paddingHorizontal: 20,
    marginTop: 15,
    gap: 15,
  },
  scanButton: {
    flex: 2,
    backgroundColor: "#FBC02D",
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  scanButtonText: {
    color: "#1B5E20",
    fontWeight: "bold",
    fontSize: 16,
  },
  retakeButton: {
    flex: 1,
    backgroundColor: "#444",
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  retakeButtonText: {
    color: "#FFF",
    fontWeight: "bold",
    fontSize: 16,
  },
  cancelScanBtn: {
    marginTop: 15,
    paddingVertical: 10,
    paddingHorizontal: 30,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    borderRadius: 20,
  },
  cancelScanBtnText: {
    color: "#FFF",
    fontWeight: "600",
    fontSize: 14,
  },
  cameraOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.35)",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 40,
  },
  cameraInstructions: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
    overflow: "hidden",
    marginTop: 20,
  },
  targetFrame: {
    width: 280,
    height: 380,
    borderWidth: 2,
    borderColor: "#FBC02D",
    borderRadius: 16,
    backgroundColor: "transparent",
    borderStyle: "dashed",
  },
  cameraActions: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    position: "relative",
    paddingBottom: 20,
  },
  captureButton: {
    width: 74,
    height: 74,
    borderRadius: 37,
    borderWidth: 4,
    borderColor: "#FFF",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.3)",
  },
  captureButtonInner: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: "#FFF",
  },
  closeCameraBtn: {
    position: "absolute",
    right: 30,
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    borderRadius: 20,
  },
  closeCameraBtnText: {
    color: "#FFF",
    fontWeight: "bold",
    fontSize: 14,
  },
  loadingContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  loadingText: {
    color: "#FFF",
    fontWeight: "bold",
    fontSize: 15,
  },
});
