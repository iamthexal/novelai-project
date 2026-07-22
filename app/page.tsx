import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import ArchiveApp from "@/components/ArchiveApp";

export default async function Home() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  // A Google session alone grants nothing — membership is the gate, and it's
  // enforced by RLS regardless of what the UI does.
  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, email, avatar_url, is_member")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile?.is_member) redirect("/invite");

  return (
    <ArchiveApp
      userId={user.id}
      displayName={profile.display_name || user.email?.split("@")[0] || "You"}
      email={profile.email || user.email || ""}
      avatarUrl={profile.avatar_url || ""}
    />
  );
}
