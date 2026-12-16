import { Talaria } from "@newtalaria/browser";

// Docs browser telemetry. Empty NEXT_PUBLIC_TALARIA_BROWSER_API_KEY keeps the SDK off.
// Only a publishable (tal_pk_) key belongs here; it is public by design.
const apiKey = process.env.NEXT_PUBLIC_TALARIA_BROWSER_API_KEY ?? "";

if (apiKey) {
  Talaria.init({
    apiKey,
    release: process.env.NEXT_PUBLIC_TALARIA_RELEASE,
    commitSha: process.env.NEXT_PUBLIC_TALARIA_COMMIT_SHA,
    minLevel: "warning",
    publicAnalytics: true,
    tags: {
      service: "docs",
      runtime: "browser",
    },
  });
}
