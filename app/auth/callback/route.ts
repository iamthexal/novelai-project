import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/utils/supabase/server";

/**
 * Exchanges the OAuth code for a session, then routes by membership: existing
 * members land in the archive, everyone else at the invite gate.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next");

  if (!code) return NextResponse.redirect(`${origin}/login?error=auth`);

  const supabase = await createClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);

  if (error || !data.user) return NextResponse.redirect(`${origin}/login?error=auth`);

  const { data: profile } = await supabase
    .from("profiles")
    .select("is_member")
    .eq("id", data.user.id)
    .maybeSingle();

  if (!profile?.is_member) return NextResponse.redirect(`${origin}/invite`);

  return NextResponse.redirect(`${origin}${next ?? "/"}`);
}
