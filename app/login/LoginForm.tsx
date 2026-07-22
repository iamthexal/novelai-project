"use client";

import { useState } from "react";
import { createClient } from "@/utils/supabase/client";

function GoogleMark({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M45.12 24.5c0-1.56-.14-3.06-.4-4.5H24v8.51h11.84c-.51 2.75-2.06 5.08-4.39 6.64v5.52h7.11c4.16-3.83 6.56-9.47 6.56-16.17z"
      />
      <path
        fill="#34A853"
        d="M24 46c5.94 0 10.92-1.97 14.56-5.33l-7.11-5.52c-1.97 1.32-4.49 2.1-7.45 2.1-5.73 0-10.58-3.87-12.31-9.07H4.34v5.7C7.96 41.07 15.4 46 24 46z"
      />
      <path
        fill="#FBBC05"
        d="M11.69 28.18c-.44-1.32-.69-2.73-.69-4.18s.25-2.86.69-4.18v-5.7H4.34C2.85 17.09 2 20.45 2 24s.85 6.91 2.34 9.88l7.35-5.7z"
      />
      <path
        fill="#EA4335"
        d="M24 10.75c3.23 0 6.13 1.11 8.41 3.29l6.31-6.31C34.91 4.18 29.93 2 24 2 15.4 2 7.96 6.93 4.34 14.12l7.35 5.7c1.73-5.2 6.58-9.07 12.31-9.07z"
      />
    </svg>
  );
}

export default function LoginForm({ authError }: { authError?: boolean }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(authError ? "Sign-in failed. Please try again." : "");

  const signIn = async () => {
    setBusy(true);
    setError("");

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });

    if (error) {
      setError(error.message);
      setBusy(false);
    }
    // On success the browser leaves for Google; no need to unset `busy`.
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
          maxWidth: 380,
          background: "#12151d",
          border: "1px solid rgba(255,255,255,.1)",
          borderRadius: 18,
          padding: 28,
          boxShadow: "0 40px 110px rgba(0,0,0,.65)",
          animation: "naiPop .18s ease both",
        }}
      >
        <div style={{ lineHeight: 1.15, marginBottom: 24 }}>
          <div
            style={{
              fontFamily: "var(--font-space-grotesk), sans-serif",
              fontWeight: 700,
              fontSize: 20,
              letterSpacing: "-.02em",
            }}
          >
            Archive
          </div>
          <div style={{ fontSize: 12, color: "#6b7385", fontWeight: 500, marginTop: 4 }}>
            NovelAI generations · invite only
          </div>
        </div>

        <button
          type="button"
          onClick={signIn}
          disabled={busy}
          className="nai-ghost"
          style={{
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
            padding: 12,
            borderRadius: 11,
            border: "1px solid rgba(255,255,255,.12)",
            background: "rgba(255,255,255,.06)",
            color: "#e7eaf0",
            fontFamily: "var(--font-manrope), sans-serif",
            fontSize: 13,
            fontWeight: 600,
            cursor: busy ? "default" : "pointer",
            opacity: busy ? 0.7 : 1,
          }}
        >
          <GoogleMark />
          {busy ? "Redirecting…" : "Continue with Google"}
        </button>

        {error && (
          <div style={{ marginTop: 14, fontSize: 12, lineHeight: 1.55, color: "#ff7a7a" }}>
            {error}
          </div>
        )}

        <div style={{ marginTop: 18, fontSize: 11, lineHeight: 1.6, color: "#5a6273" }}>
          Signing in doesn&apos;t grant access on its own. New members are asked
          for an invite code before their archive opens.
        </div>
      </div>
    </div>
  );
}
