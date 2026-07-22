import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import InviteForm from "./InviteForm";

export const metadata = { title: "Invite code · Archive" };

export default async function InvitePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, email, avatar_url, is_member")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.is_member) redirect("/");

  return (
    <InviteForm
      displayName={profile?.display_name || user.email?.split("@")[0] || "You"}
      email={profile?.email || user.email || ""}
      avatarUrl={profile?.avatar_url || ""}
    />
  );
}
