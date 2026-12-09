import * as Sentry from "@sentry/nextjs/cloudflare";
// .open-next/worker.js only exists after `opennextjs-cloudflare build`, so it can't be type-checked before that.
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import handler from "./.open-next/worker.js";
import { SENTRY_DATA_COLLECTION } from "./src/lib/sentry";

type WorkerEnvironment = { SENTRY_DSN?: string };

// Without the SENTRY_DSN secret, Sentry stays off and the app works the same.
export default Sentry.withSentry(
  (environment: WorkerEnvironment) => ({
    dsn: environment.SENTRY_DSN,
    dataCollection: SENTRY_DATA_COLLECTION,
    // The app logs failures it handles with console.error, so those reach Sentry as well as the thrown ones.
    integrations: [Sentry.captureConsoleIntegration({ levels: ["error"] })],
  }),
  handler,
);
