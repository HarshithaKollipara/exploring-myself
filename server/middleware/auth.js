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
  try {
    // Dev bypass: allow requests through when auth is disabled.
    if (process.env.DEV_AUTH_DISABLED === "true") {
      req.user = { uid: "dev-user", email: process.env.ADMIN_EMAIL || "dev@example.com" };
      return next();
    }
    const admin = initFirebase();

    const header = req.headers.authorization;

    if (!header || !header.startsWith("Bearer ")) {
      return res
        .status(401)
        .json({ success: false, message: "Not authorized, token missing" });
    }

    const token = header.split(" ")[1];

    // Verify the Firebase ID token
    const decodedToken = await admin.auth().verifyIdToken(token);

    const email = decodedToken.email;
    const adminEmail = process.env.ADMIN_EMAIL;

    // Only the owner's email is allowed access
    if (!email || email.toLowerCase() !== adminEmail?.toLowerCase()) {
      return res.status(403).json({
        success: false,
        message: "Access denied. You are not the admin.",
      });
    }

    // Attach the verified user to the request for downstream use
    req.user = {
      uid: decodedToken.uid,
      email,
      name: decodedToken.name,
    };

    next();
  } catch (error) {
    console.error("Auth error:", error.message);
    res.status(401).json({ success: false, message: "Invalid or expired token" });
  }
};
