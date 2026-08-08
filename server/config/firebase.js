import admin from "firebase-admin";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import path from "path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Lazily initializes the Firebase Admin SDK.
 * Firebase is only required for admin auth.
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
    try {
      return JSON.parse(envJson);
    } catch (e) {
      console.error(`[FIREBASE] FIREBASE_SERVICE_ACCOUNT_JSON could not be parsed: ${e.message}`);
      throw e;
    }
  }

  // Fall back to a local service-account file for development.
  const serviceAccountPath = path.resolve(
    __dirname,
    "..",
    process.env.FIREBASE_SERVICE_ACCOUNT_PATH || "./firebase-service-account.json"
  );

  try {
    return JSON.parse(readFileSync(serviceAccountPath, "utf8"));
  } catch (e) {
    console.error(`[FIREBASE] Could not read service-account file: ${e.message}`);
    throw e;
  }
};

const initFirebase = () => {
  if (admin.apps.length) {
    return admin;
  }

  const serviceAccount = resolveServiceAccount();

  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });

  console.log("[FIREBASE] Firebase Admin initialized successfully");
  return admin;
};

export default initFirebase;
