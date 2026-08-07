import admin from "firebase-admin";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import path from "path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Lazily initializes the Firebase Admin SDK.
 * Firebase is only required for admin auth (Step 6+).
 *
 * Credentials are resolved in this order:
 * 1. FIREBASE_SERVICE_ACCOUNT_JSON env var (used on Render) — the complete
 *    Firebase service-account JSON as a single env var value.
 * 2. FIREBASE_SERVICE_ACCOUNT_PATH env var (local/other) — a path to a JSON file.
 * 3. Default local path ./firebase-service-account.json.
 *
 * Never logs any secret (private_key, tokens, or the JSON content).
 */
const resolveServiceAccount = () => {
  // Prefer the env-var JSON (production-safe, no file needed on the filesystem).
  const envJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (envJson) {
    // Never log the contents. Only log whether parsing succeeds and resulting project_id.
    try {
      const parsed = JSON.parse(envJson);
      console.log(
        `[FIREBASE-DEBUG] FIREBASE_SERVICE_ACCOUNT_JSON present=true jsonParse=OK project_id=${parsed.project_id}`
      );
      return parsed;
    } catch (e) {
      console.error(
        `[FIREBASE-DEBUG] FIREBASE_SERVICE_ACCOUNT_JSON present=true jsonParse=FAILED msg=${e.message}`
      );
      throw e;
    }
  }

  console.log("[FIREBASE-DEBUG] FIREBASE_SERVICE_ACCOUNT_JSON present=false");

  // Fall back to a local service-account file for development.
  const serviceAccountPath = path.resolve(
    __dirname,
    "..",
    process.env.FIREBASE_SERVICE_ACCOUNT_PATH || "./firebase-service-account.json"
  );

  try {
    const parsed = JSON.parse(readFileSync(serviceAccountPath, "utf8"));
    console.log(
      `[FIREBASE-DEBUG] file fallback path=${serviceAccountPath} jsonParse=OK project_id=${parsed.project_id}`
    );
    return parsed;
  } catch (e) {
    console.error(
      `[FIREBASE-DEBUG] file fallback path=${serviceAccountPath} jsonParse=FAILED msg=${e.message}`
    );
    throw e;
  }
};

const initFirebase = () => {
  if (admin.apps.length) {
    console.log("[FIREBASE-DEBUG] already initialized (reusing existing app)");
    return admin;
  }

  const serviceAccount = resolveServiceAccount();

  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });

  console.log("[FIREBASE-DEBUG] Firebase Admin initialized successfully");
  return admin;
};

export default initFirebase;
