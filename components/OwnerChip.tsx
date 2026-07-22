"use client";

import type { Member } from "@/lib/types";

const ACCENT = "#37dcc8";

/**
 * Attribution for a generation. `compact` is the grid-card form (tiny, muted);
 * the default form is used in the lightbox header.
 */
export default function OwnerChip({
  owner,
  isYou,
  compact,
  onClick,
}: {
  owner: Member | undefined;
  isYou: boolean;
  compact?: boolean;
  onClick?: () => void;
}) {
  const name = isYou ? "You" : owner?.displayName || "Unknown member";
  const avatar = owner?.avatarUrl;
  const size = compact ? 14 : 22;

  const initial = (owner?.displayName || "?").slice(0, 1).toUpperCase();

  return (
    <div
      onClick={
        onClick
          ? (e) => {
              e.stopPropagation();
              onClick();
            }
          : undefined
      }
      title={compact ? `Uploaded by ${name}` : undefined}
      className={onClick ? "nai-edit-link" : undefined}
      style={{
        display: "flex",
        alignItems: "center",
        gap: compact ? 5 : 8,
        minWidth: 0,
        cursor: onClick ? "pointer" : "default",
      }}
    >
      {avatar ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={avatar}
          alt=""
          width={size}
          height={size}
          referrerPolicy="no-referrer"
          style={{ borderRadius: "50%", flex: "none", background: "#0e1118" }}
        />
      ) : (
        <div
          style={{
            width: size,
            height: size,
            borderRadius: "50%",
            flex: "none",
            background: "rgba(55,220,200,.13)",
            color: ACCENT,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: "var(--font-space-grotesk), sans-serif",
            fontWeight: 700,
            fontSize: compact ? 8 : 11,
          }}
        >
          {initial}
        </div>
      )}

      <span
        style={{
          fontSize: compact ? 10.5 : 12.5,
          fontWeight: 600,
          color: compact ? "#8b93a3" : "#c6ccd8",
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
          textShadow: compact ? "0 1px 4px rgba(0,0,0,.6)" : undefined,
        }}
      >
        {name}
      </span>
    </div>
  );
}
