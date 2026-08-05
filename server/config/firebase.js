import admin from "firebase-admin";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import path from "path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Lazily initializes the Firebase Admin SDK.
 * Firebase is only required for admin auth (Step 6+).
 * This allows the server to run for public blog APIs before
 * the service account file is provided.
 */
const initFirebase = () => {
  if (admin.apps.length) return admin;

  const serviceAccountPath = path.resolve(
    __dirname,
    "..",
    process.env.FIREBASE_SERVICE_ACCOUNT_PATH || "./firebase-service-account.json"
  );

  const serviceAccount = JSON.parse(readFileSync(serviceAccountPath, "utf8"));

  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });

  return admin;
};

export default initFirebase;
