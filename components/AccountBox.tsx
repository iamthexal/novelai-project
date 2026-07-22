"use client";

import { useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { CheckIcon, CopyIcon, PersonIcon, PlusIcon } from "./icons";

const ACCENT = "#37dcc8";

export default function AccountBox({
  displayName,
  email,
  avatarUrl,
  onToast,
}: {
  displayName: string;
  email: string;
  avatarUrl: string;
  onToast: (msg: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const makeInvite = async () => {
    if (busy) return;
    setBusy(true);

    const supabase = createClient();
    const { data, error } = await supabase.rpc("create_invite", { p_label: "" });

    setBusy(false);

    if (error || !data) {
      onToast("Couldn’t create an invite");
      return;
    }

    setCode(data as string);
    setCopied(false);
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      onToast("Invite code copied");
    } catch {
      onToast("Copy failed — select it manually");
    }
  };

  return (
    <div style={{ position: "relative", padding: "10px 12px 0" }}>
      {open && (
        <div
          style={{
            position: "absolute",
            left: 12,
            right: 12,
            bottom: "calc(100% - 4px)",
            background: "#151a24",
            border: "1px solid rgba(255,255,255,.1)",
            borderRadius: 12,
            padding: 6,
            boxShadow: "0 16px 44px rgba(0,0,0,.55)",
            animation: "naiPop .14s ease both",
            zIndex: 12,
          }}
        >
          {code ? (
            <div style={{ padding: "8px 9px 6px" }}>
              <div
                style={{
                  fontSize: 10.5,
                  letterSpacing: ".11em",
                  fontWeight: 700,
                  color: "#4f5666",
                  marginBottom: 8,
                }}
              >
                SINGLE-USE CODE
              </div>
              <div
                onClick={copyCode}
                className="nai-seed"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  background: "#101520",
                  border: "1px solid rgba(55,220,200,.22)",
                  borderRadius: 10,
                  padding: "10px 11px",
                  cursor: "pointer",
                }}
              >
                <span
                  style={{
                    flex: 1,
                    fontFamily: "var(--font-space-grotesk), sans-serif",
                    fontSize: 13,
                    fontWeight: 700,
                    letterSpacing: ".06em",
                    color: "#e7eaf0",
                  }}
                >
                  {code}
                </span>
                <span style={{ color: copied ? ACCENT : "#6b7385", flex: "none" }}>
                  {copied ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
                </span>
              </div>
              <div
                style={{
                  fontSize: 10.5,
                  lineHeight: 1.5,
                  color: "#5a6273",
                  marginTop: 8,
                  fontWeight: 500,
                }}
              >
                Works once. Share it with the person you&apos;re inviting.
              </div>
              <div
                onClick={() => setCode("")}
                className="nai-hover-menu"
                style={{
                  marginTop: 8,
                  padding: "8px 9px",
                  borderRadius: 9,
                  cursor: "pointer",
                  fontSize: 12,
                  fontWeight: 600,
                  color: "#c6ccd8",
                }}
              >
                Done
              </div>
            </div>
          ) : (
            <div
              onClick={makeInvite}
              className="nai-hover-menu"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 11,
                padding: "10px 11px",
                borderRadius: 9,
                cursor: busy ? "default" : "pointer",
                color: "#e7eaf0",
              }}
            >
              <PlusIcon />
              <div style={{ lineHeight: 1.3 }}>
                <div style={{ fontSize: 12.5, fontWeight: 600 }}>
                  {busy ? "Creating…" : "Invite someone"}
                </div>
                <div style={{ fontSize: 10.5, color: "#6b7385" }}>
                  Generate a single-use code
                </div>
              </div>
            </div>
          )}

          <form action="/auth/signout" method="post">
            <button
              type="submit"
              className="nai-hover-menu"
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                gap: 11,
                padding: "10px 11px",
                borderRadius: 9,
                cursor: "pointer",
                color: "#e7eaf0",
                background: "none",
                border: "none",
                fontFamily: "var(--font-manrope), sans-serif",
                fontSize: 12.5,
                fontWeight: 600,
                textAlign: "left",
              }}
            >
              <span style={{ width: 15, display: "flex", justifyContent: "center" }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M15 12H4m0 0 3.5-3.5M4 12l3.5 3.5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M10 7V5a2 2 0 012-2h6a2 2 0 012 2v14a2 2 0 01-2 2h-6a2 2 0 01-2-2v-2"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              Sign out
            </button>
          </form>
        </div>
      )}

      <div
        onClick={() => setOpen((o) => !o)}
        className="nai-hover-menu"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "8px 9px",
          borderRadius: 10,
          cursor: "pointer",
          background: open ? "rgba(255,255,255,.06)" : "transparent",
        }}
      >
        {avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={avatarUrl}
            alt=""
            width={28}
            height={28}
            referrerPolicy="no-referrer"
            style={{ borderRadius: "50%", flex: "none", background: "#0e1118" }}
          />
        ) : (
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: "50%",
              flex: "none",
              background: "rgba(55,220,200,.13)",
              color: ACCENT,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <PersonIcon size={15} />
          </div>
        )}

        <div style={{ minWidth: 0, flex: 1, lineHeight: 1.25 }}>
          <div
            style={{
              fontSize: 12.5,
              fontWeight: 600,
              color: "#e7eaf0",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {displayName}
          </div>
          <div
            style={{
              fontSize: 10.5,
              color: "#6b7385",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {email}
          </div>
        </div>

        <span style={{ color: "#5a6273", flex: "none", transform: open ? "rotate(180deg)" : "none" }}>
          <svg width="11" height="11" viewBox="0 0 12 12">
            <path
              d="M2 8l4-4 4 4"
              stroke="currentColor"
              strokeWidth="1.8"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </div>
    </div>
  );
}
