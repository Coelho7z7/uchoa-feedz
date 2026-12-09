// Only scripts carrying this request's nonce run, so a script injected into a post or a name can't.
export function buildContentSecurityPolicy(nonce: string) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const supabaseRealtimeUrl = supabaseUrl.replace(/^http/, "ws");
  // React's development build evaluates code to rebuild stack traces, which production never needs.
  const developmentOnlyScriptSources = process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : "";
  const sentryDsn = process.env.NEXT_PUBLIC_SENTRY_DSN;
  const sentryConnectSources = sentryDsn ? ` ${new URL(sentryDsn).origin}` : "";

  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${developmentOnlyScriptSources}`,
    // Next.js and the UI libraries set inline styles, which can't carry a nonce.
    "style-src 'self' 'unsafe-inline'",
    // blob: previews a photo before upload, data: is the blurred placeholder of local images.
    `img-src 'self' blob: data: ${supabaseUrl}`,
    "font-src 'self'",
    `connect-src 'self' ${supabaseUrl} ${supabaseRealtimeUrl}${sentryConnectSources}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    // Every browser still sends report-uri; Chrome would ignore it if report-to were also present.
    "report-uri /csp-report",
  ].join("; ");
}
