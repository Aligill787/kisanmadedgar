import { DEEPSEEK_API_KEY } from "../constants/cropAi";
import type { LanguageCode } from "../constants/translation";

export type CropDiseaseAnalysis = {
  crop: string;
  diseaseOrCondition: string;
  severity: string;
  visibleSymptoms: string;
  farmerActions: string[];
  preventiveNotes: string;
  whenToConsultExpert: string;
  confidenceNote: string;
};

function buildPrompt(lang: LanguageCode): string {
  const langRule =
    lang === "ur"
      ? "Write every string value in plain Urdu (Pakistan), short sentences farmers understand."
      : "Write every string value in clear English for Pakistani farmers.";

  return `You are an agricultural extension expert for Pakistan (Punjab and similar agro-ecologies).

${langRule}

The farmer uploaded a photo of a crop or plant part (leaf, boll, stem, ear, etc.).

Crop identification: Infer ONE primary crop from visible morphology (leaf shape and veins, stem habit, fruit/boll/ear/panicle if visible). Distinguish carefully among Pakistani staples when possible: wheat vs barley vs grassy weeds; maize vs sorghum; cotton vs similar broadleaf weeds; rice vs grassy weeds; sugarcane vs tall grasses. If two crops are plausible, pick the more likely and mention the ambiguity briefly in confidenceNote.

Health check: If foliage looks normal with no clear spots, rust, smut, wilts, insect damage, virus symptoms (e.g. leaf curl), or strong deficiency signs, say clearly that the crop looks OK or healthy in diseaseOrCondition (in the user's language). Set severity to "none" and use farmerActions for routine care (scouting, irrigation, balanced nutrition)—not chemical treatments for problems not visible.

Prioritize major Pakistani crops: wheat (گندم), cotton (کپاس), maize (مکئی), rice (چاول), sugarcane (گنا). If the image is not a crop or is too unclear, say so honestly.

Return ONLY valid JSON (no markdown fences) with this exact shape:
{
  "crop": "single best crop name or \"Unclear / not a crop\"",
  "diseaseOrCondition": "specific disease, pest, deficiency, OR a clear healthy/OK message when nothing wrong is visible",
  "severity": "none | mild | moderate | severe | uncertain",
  "visibleSymptoms": "1–3 sentences describing what you see",
  "farmerActions": ["step 1", "step 2", "step 3"],
  "preventiveNotes": "short prevention or IPM-style tip",
  "whenToConsultExpert": "when to visit extension officer, lab, or doctor of plants",
  "confidenceNote": "one sentence on uncertainty (lighting, blur, single leaf only, etc.)"
}

Use locally relevant advice where possible (irrigation, certified seed, balanced fertilizer, recommended fungicides/insecticides only by generic group — avoid brand names).
Never claim laboratory certainty; this is visual screening only.`;
}

function stripJsonFence(raw: string): string {
  const t = raw.trim();
  const fence = /^```(?:json)?\s*([\s\S]*?)```$/m.exec(t);
  if (fence) return fence[1].trim();
  return t;
}

function parseAnalysis(raw: string): CropDiseaseAnalysis {
  const text = stripJsonFence(raw);
  const data = JSON.parse(text) as Partial<CropDiseaseAnalysis>;
  const farmerActions = Array.isArray(data.farmerActions)
    ? data.farmerActions.map((x) => String(x)).filter(Boolean)
    : [];

  return {
    crop: String(data.crop ?? ""),
    diseaseOrCondition: String(data.diseaseOrCondition ?? ""),
    severity: String(data.severity ?? ""),
    visibleSymptoms: String(data.visibleSymptoms ?? ""),
    farmerActions,
    preventiveNotes: String(data.preventiveNotes ?? ""),
    whenToConsultExpert: String(data.whenToConsultExpert ?? ""),
    confidenceNote: String(data.confidenceNote ?? ""),
  };
}

export async function analyzeCropPhoto(base64: string, language: LanguageCode): Promise<CropDiseaseAnalysis> {
  if (!DEEPSEEK_API_KEY) {
    throw new Error("DEEPSEEK_API_KEY is not configured.");
  }

  const url = 'https://api.deepseek.com/chat/completions';

  const body = {
    model: "deepseek-chat",
    messages: [
      {
        role: "user",
        content: [
          { type: "text", text: buildPrompt(language) },
          { type: "image_url", image_url: { url: "data:image/jpeg;base64," + base64 } }
        ]
      }
    ],
    temperature: 0.25,
    response_format: { type: "json_object" }
  };

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${DEEPSEEK_API_KEY}`,
    },
    body: JSON.stringify(body),
  });

  const json = await res.json();

  if (!res.ok) {
    const msg = json.error?.message ?? res.statusText ?? "DeepSeek request failed";
    throw new Error(msg);
  }

  const text = json.choices?.[0]?.message?.content ?? "";
  if (!text.trim()) {
    throw new Error("Empty response from AI. Try another photo.");
  }

  try {
    return parseAnalysis(text);
  } catch {
    throw new Error("Could not read AI response. Try again.");
  }
}
