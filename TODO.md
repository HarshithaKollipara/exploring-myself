# Deployment/API Connection Fix

## Steps
- [x] 1. Analyze the issue (read api.js, server.js, vite.config.js, .env)
- [x] 2. Get plan approved
- [x] 3. Update src/services/api.js fallback to localhost:5000/api
- [x] 4. Update server/server.js CORS to allow dev + production origins
- [x] 5. Add VITE_API_URL to .env (not committed to git)
- [x] 6. Verify changes and report redeploy needs
