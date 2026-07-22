"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

export default function InviteForm({
  displayName,
  email,
  avatarUrl,
}: {
  displayName: string;
  email: string;
  avatarUrl: string;
}) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || busy) return;

    setBusy(true);
    setError("");

    const supabase = createClient();
    const { data, error: rpcError } = await supabase.rpc("redeem_invite", {
      p_code: code.trim(),
    });

    if (rpcError) {
      setError(rpcError.message);
      setBusy(false);
      return;
    }

    const result = data as { ok: boolean; error: string | null } | null;

    if (result?.ok) {
      // Membership drives RLS, so a full server re-render is what unlocks data.
      router.replace("/");
      router.refresh();
      return;
    }

    setError(result?.error ?? "That code isn’t valid.");
    setBusy(false);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
        background: "radial-gradient(120% 90% at 100% 0%, #0d1016 0%, #08090d 55%)",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 400,
          background: "#12151d",
          border: "1px solid rgba(255,255,255,.1)",
          borderRadius: 18,
          padding: 28,
          boxShadow: "0 40px 110px rgba(0,0,0,.65)",
          animation: "naiPop .18s ease both",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 11, marginBottom: 22 }}>
          {avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={avatarUrl}
              alt=""
              width={38}
              height={38}
              style={{ borderRadius: "50%", flex: "none", background: "#0e1118" }}
            />
          ) : (
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: "50%",
                flex: "none",
                background: "rgba(55,220,200,.13)",
                color: "#37dcc8",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: "var(--font-space-grotesk), sans-serif",
                fontWeight: 700,
                fontSize: 15,
              }}
            >
              {(displayName || "?").slice(0, 1).toUpperCase()}
            </div>
          )}
          <div style={{ minWidth: 0, lineHeight: 1.25 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#e7eaf0" }}>{displayName}</div>
            <div
              style={{
                fontSize: 11.5,
                color: "#6b7385",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {email}
            </div>
          </div>
        </div>

        <div
          style={{
            fontFamily: "var(--font-space-grotesk), sans-serif",
            fontSize: 18,
            fontWeight: 700,
            letterSpacing: "-.01em",
            marginBottom: 8,
          }}
        >
          Enter your invite code
        </div>
        <div
          style={{
            fontSize: 13,
            lineHeight: 1.6,
            color: "#8b93a3",
            marginBottom: 20,
            textWrap: "pretty",
          }}
        >
          You&apos;re signed in, but the archive is invite-only. Ask an existing
          member for a code to finish joining.
        </div>

        <form onSubmit={submit}>
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="XXXX-XXXX-XXXX"
            autoFocus
            autoComplete="off"
            spellCheck={false}
            className="nai-input"
            style={{
              width: "100%",
              padding: "12px 14px",
              borderRadius: 11,
              border: "1px solid rgba(255,255,255,.09)",
              background: "#0e1118",
              color: "#e7eaf0",
              fontFamily: "var(--font-space-grotesk), sans-serif",
              fontSize: 15,
              fontWeight: 600,
              letterSpacing: ".08em",
              outline: "none",
            }}
          />

          <button
            type="submit"
            disabled={busy || !code.trim()}
            className="nai-hover-bright"
            style={{
              width: "100%",
              marginTop: 14,
              padding: 12,
              borderRadius: 11,
              border: "none",
              fontFamily: "var(--font-manrope), sans-serif",
              fontSize: 12.5,
              fontWeight: 700,
              color: "#0a2925",
              background: "linear-gradient(140deg,#37dcc8,#2fbcb0)",
              cursor: busy || !code.trim() ? "default" : "pointer",
              opacity: busy || !code.trim() ? 0.6 : 1,
            }}
          >
            {busy ? "Checking…" : "Join the archive"}
          </button>
        </form>

        {error && (
          <div style={{ marginTop: 14, fontSize: 12, lineHeight: 1.55, color: "#ff7a7a" }}>
            {error}
          </div>
        )}

        <form action="/auth/signout" method="post" style={{ marginTop: 20 }}>
          <button
            type="submit"
            style={{
              background: "none",
              border: "none",
              padding: 0,
              fontFamily: "var(--font-manrope), sans-serif",
              fontSize: 11.5,
              fontWeight: 600,
              color: "#5a6273",
              cursor: "pointer",
            }}
          >
            Sign out
          </button>
        </form>
      </div>
    </div>
  );
}
