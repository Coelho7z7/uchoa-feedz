import type { EmailOtpType } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

// The only e-mails the app sends: HR invites (supabase/templates/invite.html) and password resets (recovery.html).
const EMAIL_LINK_TYPES = ["invite", "recovery"] as const satisfies readonly EmailOtpType[];

type EmailLinkType = (typeof EMAIL_LINK_TYPES)[number];

function isEmailLinkType(type: string | null): type is EmailLinkType {
  return EMAIL_LINK_TYPES.some((emailLinkType) => emailLinkType === type);
}

export async function GET(request: NextRequest) {
  const tokenHash = request.nextUrl.searchParams.get("token_hash");
  const type = request.nextUrl.searchParams.get("type");

  if (!tokenHash || !isEmailLinkType(type)) {
    redirect("/login?error=invalid_link");
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });

  if (error) {
    console.error("Failed to verify e-mail link", error);
    redirect("/login?error=invalid_link");
  }

  if (type === "invite") {
    redirect("/welcome");
  }

  redirect("/reset-password");
}
