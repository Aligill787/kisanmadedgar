/**
 * deploy-rules.js
 * Deploys Firestore and Storage security rules using the Firebase REST API.
 * Run with: node deploy-rules.js
 */

const https = require("https");
const { execSync } = require("child_process");
const fs = require("fs");

// ── Project config (from firebase.js) ───────────────────────────────────────
const PROJECT_ID = "agri-ai-assistant-admin";

// ── Rules content ────────────────────────────────────────────────────────────
const FIRESTORE_RULES = fs.readFileSync("firestore.rules", "utf8");
const STORAGE_RULES = fs.readFileSync("storage.rules", "utf8");

// ── Helper: make an HTTPS request ────────────────────────────────────────────
function request(options, body) {
  return new Promise((resolve, reject) => {
    const req = https.request(options, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });
    req.on("error", reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

// ── Get Firebase CLI token ────────────────────────────────────────────────────
function getToken() {
  try {
    // Try to get token from firebase-tools credential store
    const configDir =
      process.env.APPDATA ||
      (process.platform === "darwin" ? `${process.env.HOME}/Library/Application Support` : `${process.env.HOME}/.config`);
    const credFile = `${configDir}/firebase-tools/credentials.json`;

    if (fs.existsSync(credFile)) {
      const creds = JSON.parse(fs.readFileSync(credFile, "utf8"));
      const tokens = Object.values(creds);
      if (tokens.length > 0 && tokens[0].tokens) {
        return tokens[0].tokens.access_token;
      }
    }
  } catch (e) {
    console.log("Could not load token from file:", e.message);
  }

  try {
    // Try using gcloud token
    const token = execSync("gcloud auth print-access-token", { encoding: "utf8" }).trim();
    if (token) return token;
  } catch {
    // gcloud not available
  }

  return null;
}

async function deployRuleset(token, service, source, sourceDescription) {
  console.log(`\n📋 Deploying ${sourceDescription}...`);

  // Step 1: Create a new ruleset
  const createOptions = {
    hostname: "firebaserules.googleapis.com",
    path: `/v1/projects/${PROJECT_ID}/rulesets`,
    method: "POST",
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  };

  const rulesetBody = {
    source: {
      files: [{ content: source, name: "firestore.rules" }],
    },
  };

  const createRes = await request(createOptions, rulesetBody);

  if (createRes.status !== 200) {
    console.error(`❌ Failed to create ruleset: ${JSON.stringify(createRes.body)}`);
    return false;
  }

  const rulesetName = createRes.body.name;
  console.log(`  ✅ Ruleset created: ${rulesetName}`);

  // Step 2: Update the release to point to new ruleset
  const releaseName = `projects/${PROJECT_ID}/releases/${service}`;
  const updateOptions = {
    hostname: "firebaserules.googleapis.com",
    path: `/v1/${releaseName}`,
    method: "PUT",
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  };

  const releaseBody = {
    release: {
      name: releaseName,
      rulesetName,
    },
  };

  const updateRes = await request(updateOptions, releaseBody);

  if (updateRes.status !== 200) {
    // Try PATCH if PUT fails
    const patchOptions = { ...updateOptions, method: "PATCH" };
    const patchRes = await request(patchOptions, releaseBody);
    if (patchRes.status !== 200) {
      console.error(`❌ Failed to update release: ${JSON.stringify(patchRes.body)}`);
      return false;
    }
  }

  console.log(`  ✅ Release updated for ${service}!`);
  return true;
}

async function main() {
  console.log("🔥 Firebase Security Rules Deployer");
  console.log("====================================");

  const token = getToken();

  if (!token) {
    console.log("\n❌ No Firebase auth token found.");
    console.log("\nTo fix this, please run one of these commands manually:");
    console.log("  1. npx firebase-tools login");
    console.log("  2. npx firebase-tools deploy --only firestore:rules,storage --project agri-ai-assistant-admin");
    console.log("\nOR manually copy the rules from these files to Firebase Console:");
    console.log("  - firestore.rules → https://console.firebase.google.com/project/agri-ai-assistant-admin/firestore/rules");
    console.log("  - storage.rules   → https://console.firebase.google.com/project/agri-ai-assistant-admin/storage/rules");
    return;
  }

  console.log("✅ Auth token found. Deploying rules...");

  const firestoreOk = await deployRuleset(
    token,
    "cloud.firestore",
    FIRESTORE_RULES,
    "Firestore Rules"
  );

  const storageOk = await deployRuleset(
    token,
    `firebase.storage/${PROJECT_ID}.firebasestorage.app`,
    STORAGE_RULES,
    "Storage Rules"
  );

  console.log("\n====================================");
  if (firestoreOk && storageOk) {
    console.log("✅ All rules deployed successfully!");
  } else {
    console.log("⚠️  Some rules may not have deployed. Check errors above.");
    console.log("\nFallback: Run this command to deploy with the CLI:");
    console.log("  npx firebase-tools login && npx firebase-tools deploy --only firestore:rules,storage --project agri-ai-assistant-admin");
  }
}

main().catch(console.error);
