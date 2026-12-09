import * as Sentry from "@sentry/nextjs";
import { SENTRY_DATA_COLLECTION } from "@/lib/sentry";

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  // .env.local points at production and is also read by `npm run dev`, so local errors would land in Sentry.
  enabled: process.env.NODE_ENV === "production",
  dataCollection: SENTRY_DATA_COLLECTION,
  integrations: [Sentry.captureConsoleIntegration({ levels: ["error"] })],
});
