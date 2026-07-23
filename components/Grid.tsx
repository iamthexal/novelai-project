"use client";

import type { Generation, Member } from "@/lib/types";
import { modelShort } from "@/lib/nai/png-meta";
import { CheckIcon, CopyIcon, EmptyImageIcon, PersonIcon, StarIcon } from "./icons";
import OwnerChip from "./OwnerChip";

const ACCENT = "#37dcc8";

/** Caption text: character prompts when present, else the main prompt. */
function promptShort(im: Generation): string {
  const t = im.charPrompts.length ? im.charPrompts.join("  ·  ") : im.prompt;
  return t.length > 90 ? `${t.slice(0, 90)}…` : t;
}

type Props = {
  images: Generation[];
  archiveEmpty: boolean;
  gridColumns: string;
  gridPad: string;
  selectMode: boolean;
  chosen: Record<string, boolean>;
  currentUserId: string;
  ownerById: Map<string, Member>;
  showOwners: boolean;
  onOpen: (id: string) => void;
  onToggleChosen: (id: string) => void;
  onToggleFav: (im: Generation) => void;
  onCopy: (im: Generation) => void;
};

export default function Grid({
  images,
  archiveEmpty,
  gridColumns,
  gridPad,
  selectMode,
  chosen,
  currentUserId,
  ownerById,
  showOwners,
  onOpen,
  onToggleChosen,
  onToggleFav,
  onCopy,
}: Props) {
  if (!images.length) {
    return (
      <div
        style={{
          height: "100%",
          minHeight: "60vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 14,
          color: "#5a6273",
        }}
      >
        <EmptyImageIcon />
        <div
          style={{
            fontFamily: "var(--font-space-grotesk), sans-serif",
            fontSize: 16,
            fontWeight: 600,
            color: "#8b93a3",
          }}
        >
          {archiveEmpty ? "Your archive is empty" : "Nothing here yet"}
        </div>
        <div style={{ fontSize: 13 }}>
          {archiveEmpty
            ? "Import generations and they’ll be organized by year, month and day."
            : "No generations match this view."}
        </div>
      </div>
    );
  }

  return (
    // CSS Grid with auto-fill + 1fr tracks: columns always stretch to fill the
    // full width. (Multi-column's balancing could leave a whole empty column on
    // the right at wider viewports.) align-items:start keeps each card at its
    // natural image height instead of stretching to the row.
    <div
      style={{
        display: "grid",
        gridTemplateColumns: gridColumns,
        gap: 14,
        alignItems: "start",
        padding: gridPad,
      }}
    >
      {images.map((im) => {
        const isChosen = !!chosen[im.id];
        const isOwner = im.userId === currentUserId;
        const hasChar = im.tags.length > 0;

        return (
          <div
            key={im.id}
            onClick={() => (selectMode ? onToggleChosen(im.id) : onOpen(im.id))}
            className="nai-card"
            style={{
              position: "relative",
              borderRadius: 13,
              overflow: "hidden",
              cursor: "pointer",
              background: "#12151d",
              border: `1px solid ${isChosen ? "rgba(55,220,200,.9)" : "rgba(255,255,255,.06)"}`,
              animation: "naiFade .3s ease both",
            }}
          >
            {/* Signed Storage URLs are remote and short-lived — a plain <img> keeps
                them out of the Next image optimizer, which would cache them. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={im.url ?? ""}
              alt={promptShort(im)}
              loading="lazy"
              style={{ display: "block", width: "100%", height: "auto", background: "#0e1118" }}
            />

            {selectMode && (
              <div
                style={{
                  position: "absolute",
                  top: 10,
                  left: 10,
                  width: 26,
                  height: 26,
                  borderRadius: 8,
                  background: isChosen ? ACCENT : "rgba(12,14,20,.72)",
                  border: `2px solid ${isChosen ? ACCENT : "rgba(255,255,255,.55)"}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  zIndex: 3,
                  boxShadow: "0 2px 8px rgba(0,0,0,.4)",
                }}
              >
                <CheckIcon style={{ color: isChosen ? "#0a2925" : "transparent" }} />
              </div>
            )}

            <div
              style={{
                position: "absolute",
                inset: 0,
                background:
                  "linear-gradient(to top, rgba(6,7,10,.92) 0%, rgba(6,7,10,.35) 32%, transparent 55%)",
                display: "flex",
                flexDirection: "column",
                justifyContent: "flex-end",
                padding: 12,
              }}
            >
              {hasChar && (
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 7 }}>
                  <PersonIcon style={{ color: ACCENT, flex: "none" }} />
                  <span
                    style={{
                      fontFamily: "var(--font-space-grotesk), sans-serif",
                      fontSize: 12.5,
                      fontWeight: 700,
                      color: "#fff",
                      textShadow: "0 1px 6px rgba(0,0,0,.6)",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {im.tags.join(", ")}
                  </span>
                </div>
              )}

              <div
                style={{
                  fontSize: 11.5,
                  lineHeight: 1.45,
                  color: "#d3d8e2",
                  fontWeight: 500,
                  textWrap: "pretty",
                  display: "-webkit-box",
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: "vertical",
                  overflow: "hidden",
                }}
              >
                {promptShort(im)}
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 7,
                  marginTop: 7,
                  flexWrap: "wrap",
                }}
              >
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 600,
                    color: ACCENT,
                    background: "rgba(55,220,200,.13)",
                    padding: "2.5px 7px",
                    borderRadius: 20,
                  }}
                >
                  {modelShort(im.model)}
                </span>
                <span style={{ fontSize: 10.5, color: "#8b93a3", fontWeight: 500 }}>
                  {im.timeLabel}
                </span>

                {/* Only when browsing everyone — a filtered view already names the owner. */}
                {showOwners && (
                  <div style={{ marginLeft: "auto", minWidth: 0, maxWidth: "60%" }}>
                    <OwnerChip
                      owner={ownerById.get(im.userId)}
                      isYou={isOwner}
                      compact
                    />
                  </div>
                )}
              </div>
            </div>

            <div style={{ position: "absolute", top: 10, right: 10, display: "flex", gap: 6 }}>
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  onCopy(im);
                }}
                title="Copy prompt"
                className="nai-glass-btn"
                style={{
                  width: 30,
                  height: 30,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: 8,
                  background: "rgba(12,14,20,.72)",
                  backdropFilter: "blur(6px)",
                  border: "1px solid rgba(255,255,255,.1)",
                  color: "#c6ccd8",
                  cursor: "pointer",
                }}
              >
                <CopyIcon />
              </div>

              {/* Favoriting writes to the owner's row — hidden on other members' images. */}
              {isOwner && (
                <div
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleFav(im);
                  }}
                  title="Favorite"
                  className="nai-glass-btn"
                  style={{
                    width: 30,
                    height: 30,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: 8,
                    background: "rgba(12,14,20,.72)",
                    backdropFilter: "blur(6px)",
                    border: "1px solid rgba(255,255,255,.1)",
                    cursor: "pointer",
                    color: im.favorite ? "#fbbf24" : "#c6ccd8",
                  }}
                >
                  <StarIcon size={14} fill={im.favorite ? "#fbbf24" : "none"} />
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
