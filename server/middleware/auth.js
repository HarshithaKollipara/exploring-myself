import initFirebase from "../config/firebase.js";

/**
 * Middleware that protects admin-only routes.
 *
 * If DEV_AUTH_DISABLED === "true", authentication is bypassed
 * so the admin workflow can be developed without Firebase.
 *
 * Otherwise (Step 6+), it verifies the Firebase ID token from the
 * Authorization header, then checks that the authenticated email
 * matches ADMIN_EMAIL.
 */
export const protect = async (req, res, next) => {
  // Dev bypass: allow requests through when auth is disabled.
  if (process.env.DEV_AUTH_DISABLED === "true") {
    req.user = { uid: "dev-user", email: process.env.ADMIN_EMAIL || "dev@example.com" };
    return next();
  }

  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    console.log("[AUTH-DEBUG] AUTH_HEADER_MISSING");
    return res
      .status(401)
      .json({ success: false, code: "AUTH_HEADER_MISSING", message: "Not authorized, token missing" });
  }

  const token = header.split(" ")[1];

  // 1) Firebase Admin initialization
  let admin;
  try {
    admin = initFirebase(); // logs [FIREBASE-DEBUG] success/failure safely
    console.log("[AUTH-DEBUG] FIREBASE_ADMIN_INIT_OK");
  } catch (error) {
    console.error(
      `[AUTH-DEBUG] FIREBASE_ADMIN_INIT_FAILED code=${error.code || "(no code)"} name=${error.name} msg=${error.message}`
    );
    return res
      .status(500)
      .json({ success: false, code: "FIREBASE_ADMIN_INIT_FAILED", message: "Firebase Admin init failed" });
  }

  // 2) Verify the Firebase ID token
  let decodedToken;
  try {
    decodedToken = await admin.auth().verifyIdToken(token);
    console.log(
      `[AUTH-DEBUG] TOKEN_VERIFIED_OK email=${decodedToken.email} aud=${decodedToken.aud} iss=${decodedToken.iss} uid=${decodedToken.uid}`
    );
  } catch (error) {
    console.error(
      `[AUTH-DEBUG] TOKEN_VERIFICATION_FAILED code=${error.code || "(no code)"} name=${error.name} msg=${error.message}`
    );
    return res
      .status(401)
      .json({ success: false, code: "TOKEN_VERIFICATION_FAILED", message: "Invalid or expired token" });
  }

  // 3) ADMIN_EMAIL check
  const email = decodedToken.email;
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!email || email.toLowerCase() !== adminEmail?.toLowerCase()) {
    console.log(
      `[AUTH-DEBUG] ADMIN_EMAIL_MISMATCH tokenEmail="${email}" ADMIN_EMAIL="${adminEmail}"`
    );
    return res
      .status(403)
      .json({ success: false, code: "ADMIN_EMAIL_MISMATCH", message: "Access denied. You are not the admin." });
  }

  // 4) Success
  req.user = { uid: decodedToken.uid, email, name: decodedToken.name };
  console.log("[AUTH-DEBUG] AUTH_SUCCESS request reached protected route");
  next();
};
