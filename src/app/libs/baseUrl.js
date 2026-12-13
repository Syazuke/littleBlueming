// Alamat website untuk membuat tautan di email.
// Sengaja TIDAK memakai header Host dari request, supaya tautan tidak bisa dibelokkan ke domain lain.
export function getBaseUrl() {
  const fromEnv = process.env.NEXTAUTH_URL || process.env.APP_URL;
  if (fromEnv) return fromEnv.replace(/\/$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  return "http://localhost:3000";
}
