import { formatFullDate, formatRelativeTime } from "@/lib/format-relative-time";

type RelativeTimeProps = {
  isoDate: string;
};

export function RelativeTime({ isoDate }: RelativeTimeProps) {
  return (
    // The server and the browser compute "time ago" a few moments apart, so the text may legitimately differ.
    <time dateTime={isoDate} title={formatFullDate(isoDate)} suppressHydrationWarning>
      {formatRelativeTime(isoDate)}
    </time>
  );
}
