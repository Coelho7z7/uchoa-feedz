const REFRESH_DELAY_IN_MILLISECONDS = 400;

let refreshTimeout: ReturnType<typeof setTimeout> | undefined;

// A burst of changes (several reactions in a row, or a comment that also notifies the viewer) becomes a single
// refresh, even when it reaches more than one live listener.
export function scheduleLiveRefresh(refresh: () => void) {
  clearTimeout(refreshTimeout);
  refreshTimeout = setTimeout(refresh, REFRESH_DELAY_IN_MILLISECONDS);
}
