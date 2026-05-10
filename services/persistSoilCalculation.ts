import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase";
import type { LanguageCode } from "../constants/translation";
import { getOrCreateDeviceId } from "./deviceId";

export type SoilResultRow = {
  nutrient: string;
  level: string;
  fertilizer: string;
  kgPerAcre: string | number;
  instruction: string;
};

export type SoilInputsSnapshot = {
  nitrogen?: string | null;
  phosphorus?: string | null;
  potassium?: string | null;
  zinc?: string | null;
  organicMatter?: string | null;
  yieldTarget: string;
  crop: string;
};

/** Fire-and-forget save of one calculator run so admins can analyse usage offline. */
export async function persistSoilCalculation(opts: {
  language: LanguageCode;
  crop: string;
  userCnic?: string | null;
  inputs: SoilInputsSnapshot;
  parsed: {
    n: number | null;
    p: number | null;
    k: number | null;
    zn: number | null;
    om: number | null;
    yieldTarget: number | null;
  };
  recommendations: SoilResultRow[];
}) {
  try {
    const deviceId = await getOrCreateDeviceId();
    await addDoc(collection(db, "soil_calculations"), {
      deviceId,
      userCnic: opts.userCnic ?? null,
      language: opts.language,
      crop: opts.crop,
      inputs: opts.inputs,
      parsed: opts.parsed,
      recommendations: opts.recommendations,
      createdAt: serverTimestamp(),
      source: "mobile_soil_calc",
    });
  } catch (e) {
    console.warn("[soil_calculations] save skipped:", e);
  }
}
