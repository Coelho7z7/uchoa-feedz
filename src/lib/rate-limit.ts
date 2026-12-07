// The database refuses inserts past a per-minute limit with this code (see the limit_action_rate migration).
const RATE_LIMIT_ERROR_CODE = "PT429";

export const RATE_LIMIT_MESSAGE = "Você fez muitas ações em pouco tempo. Espere um minuto e tente de novo.";

export function isRateLimitError(error: { code?: string } | null) {
  return error?.code === RATE_LIMIT_ERROR_CODE;
}
