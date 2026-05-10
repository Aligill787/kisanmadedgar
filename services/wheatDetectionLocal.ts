import Constants from "expo-constants";
import { Platform } from "react-native";
import type { LanguageCode } from "../constants/translation";

export type WheatDiseaseAnalysis = {
  crop: string;
  diseaseOrCondition: string;
  severity: string;
  visibleSymptoms: string;
  farmerActions: string[];
  preventiveNotes: string;
  whenToConsultExpert: string;
  confidenceNote: string;
};

const BACKEND_HOST_OVERRIDE = ""; // Set your PC IP here when testing on a real device, e.g. "192.168.1.100"

function getBackendHost(): string {
  const manifest = Constants.manifest as any;
  const expoConfig = Constants.expoConfig as any;

  const hostCandidates = [
    manifest?.debuggerHost,
    manifest?.hostUri,
    expoConfig?.extra?.backendUrl,
    expoConfig?.hostUri,
    expoConfig?.debuggerHost,
  ];

  const hostFromManifest = hostCandidates.find((value) => typeof value === "string") as string | undefined;
  const host = hostFromManifest?.split(":")[0];

  if (host) {
    return host;
  }

  if (Platform.OS === "android") {
    return "10.0.2.2";
  }

  return "localhost";
}

const BACKEND_URL = BACKEND_HOST_OVERRIDE || `http://${getBackendHost()}:3000`;

export async function analyzeWheatPhoto(
  base64: string,
  language: LanguageCode
): Promise<WheatDiseaseAnalysis> {
  try {
    console.log("Sending image to backend for analysis...", BACKEND_URL);
    
    const response = await fetch(`${BACKEND_URL}/api/analyze`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        image: base64,
        language: language,
      }),
    });

    if (!response.ok) {
      throw new Error(`Backend error: ${response.statusText}`);
    }

    const data = await response.json();

    if (!data.success || !data.result) {
      throw new Error(data.error || "Failed to analyze image");
    }

    return data.result;
  } catch (error) {
    console.error("Error analyzing photo:", error);
    throw new Error(
      `Failed to analyze image: ${error instanceof Error ? error.message : String(error)}`
    );
  }
}
